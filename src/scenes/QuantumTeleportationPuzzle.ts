
import Phaser from "phaser";
import AudioManager from "../utils/AudioManager";

type GameButton = {
    box: Phaser.GameObjects.Rectangle;
    text: Phaser.GameObjects.Text;
};

export default class QuantumTeleportationPuzzle extends Phaser.Scene {
    private stage = 0;
    private classicalBits = "";
    private correctGate = "";
    private bitsDelivered = false;
    private isSending = false;
    private completed = false;

    private alice!: Phaser.GameObjects.Text;
    private bob!: Phaser.GameObjects.Text;
    private quantumLink!: Phaser.GameObjects.Line;
    private networkStatus!: Phaser.GameObjects.Text;
    private instruction!: Phaser.GameObjects.Text;
    private feedback!: Phaser.GameObjects.Text;
    private bitsDisplay!: Phaser.GameObjects.Text;

    private entangleButton!: GameButton;
    private measureButton!: GameButton;
    private sendButton!: GameButton;
    private gateButtons: Record<string, GameButton> = {};
    private continueButton!: GameButton;

    constructor() {
        super("QuantumTeleportationPuzzle");
    }

    create() {
        AudioManager.play(this, "puzzleMusic", 0.05);

        const width = this.scale.width;
        const height = this.scale.height;

        this.cameras.main.setBackgroundColor("#100820");

        // Background decoration
        const background = this.add.graphics();
        background.fillStyle(0x241044, 0.5);
        background.fillCircle(100, 120, 150);
        background.fillCircle(width - 100, height - 80, 180);

        // Header
        this.add.text(width / 2, 28, "QUANTUM COMMUNICATION NETWORK", {
            fontFamily: "monospace",
            fontSize: "27px",
            color: "#FFD84D",
            fontStyle: "bold"
        }).setOrigin(0.5);

        this.add.text(width / 2, 63,
            "A quantum teleportation challenge: Alice → Bob", {
                fontFamily: "monospace",
                fontSize: "14px",
                color: "#C9B6F5"
            }).setOrigin(0.5);

        // Instruction panel
        const instructionPanel = this.add.rectangle(
            width / 2, 119, width - 100, 76, 0x28164A
        ).setStrokeStyle(2, 0x8C61D9);

        instructionPanel.setAlpha(0.95);

        this.instruction = this.add.text(
            width / 2, 119,
            "STEP 1 — CREATE AN ENTANGLED PAIR\nClick ENTANGLE to establish the quantum connection.",
            {
                fontFamily: "monospace",
                fontSize: "15px",
                color: "#FFFFFF",
                align: "center",
                lineSpacing: 7,
                wordWrap: { width: width - 150 }
            }
        ).setOrigin(0.5);

        // Alice and Bob panels
        const panelY = 310;
        const panelWidth = 245;
        const panelHeight = 180;
        const aliceX = width * 0.22;
        const bobX = width * 0.78;

        this.add.rectangle(
            aliceX, panelY, panelWidth, panelHeight, 0x233D79
        ).setStrokeStyle(3, 0x55D9FF);

        this.add.rectangle(
            bobX, panelY, panelWidth, panelHeight, 0x233D79
        ).setStrokeStyle(3, 0x55D9FF);

        this.add.text(aliceX, panelY - 62, "ALICE", {
            fontFamily: "monospace",
            fontSize: "23px",
            color: "#FFFFFF",
            fontStyle: "bold"
        }).setOrigin(0.5);

        this.add.text(bobX, panelY - 62, "BOB", {
            fontFamily: "monospace",
            fontSize: "23px",
            color: "#FFFFFF",
            fontStyle: "bold"
        }).setOrigin(0.5);

        this.alice = this.add.text(aliceX, panelY, "|ψ⟩", {
            fontFamily: "monospace",
            fontSize: "43px",
            color: "#00F5FF"
        }).setOrigin(0.5);

        this.bob = this.add.text(bobX, panelY, "|0⟩", {
            fontFamily: "monospace",
            fontSize: "43px",
            color: "#00F5FF"
        }).setOrigin(0.5);

        // Quantum channel
        this.quantumLink = this.add.line(
            width / 2, panelY, 0, 0,
            bobX - aliceX - panelWidth, 0, 0x777777
        ).setLineWidth(8).setAlpha(0.35);

        this.add.text(width / 2, panelY - 45, "QUANTUM CHANNEL", {
            fontFamily: "monospace",
            fontSize: "13px",
            color: "#BBA5E8"
        }).setOrigin(0.5);

        // Network status
        this.networkStatus = this.add.text(
            width / 2, panelY + 38, "● OFFLINE", {
                fontFamily: "monospace",
                fontSize: "17px",
                color: "#FF6666",
                fontStyle: "bold"
            }
        ).setOrigin(0.5);

        // Measurement information
        this.bitsDisplay = this.add.text(
            width / 2, 425, "CLASSICAL BITS: NOT GENERATED", {
                fontFamily: "monospace",
                fontSize: "16px",
                color: "#64FFD0",
                fontStyle: "bold"
            }
        ).setOrigin(0.5);

        this.feedback = this.add.text(
            width / 2, 465, "Follow the steps to teleport Alice's quantum state.", {
                fontFamily: "monospace",
                fontSize: "13px",
                color: "#E5D9FF",
                align: "center",
                wordWrap: { width: width - 100 }
            }
        ).setOrigin(0.5);

        // Main action buttons
        const actionY = 535;
        const actionWidth = 190;

        this.entangleButton = this.createButton(
            width * 0.22, actionY, actionWidth, 52,
            "ENTANGLE", () => this.entangle()
        );

        this.measureButton = this.createButton(
            width * 0.43, actionY, actionWidth, 52,
            "MEASURE", () => this.measure()
        );

        this.sendButton = this.createButton(
            width * 0.64, actionY, actionWidth, 52,
            "SEND BITS", () => this.sendBits()
        );

        this.createButton(
            width * 0.86, actionY, 135, 52,
            "RESET", () => this.resetPuzzle()
        );

        // Correction gates
        this.add.text(width / 2, 595,
            "SELECT BOB'S CORRECTION GATE", {
                fontFamily: "monospace",
                fontSize: "15px",
                color: "#FFD84D",
                fontStyle: "bold"
            }).setOrigin(0.5);

        const gateWidth = 150;
        const gateY = 655;
        const gateGap = 175;
        const startX = width / 2 - gateGap * 1.5;

        const gates = [
            { key: "I", description: "No correction" },
            { key: "X", description: "Bit flip" },
            { key: "Z", description: "Phase flip" },
            { key: "XZ", description: "Both flips" }
        ];

        gates.forEach((gate, index) => {
            const x = startX + index * gateGap;

            this.gateButtons[gate.key] = this.createButton(
                x, gateY, gateWidth, 55,
                gate.key + "  ·  " + gate.description,
                () => this.checkGate(gate.key),
                0x42236F,
                12
            );
        });

        this.continueButton = this.createButton(
            width / 2, 705, 230, 38,
            "CONTINUE TO QUIZ 9",
            () => this.goToQuiz(),
            0x167D65,
            13
        );

        this.setButtonEnabled(this.continueButton, false);
        this.updateControls();
    }

    private createButton(
        x: number,
        y: number,
        width: number,
        height: number,
        label: string,
        callback: () => void,
        color = 0x6814A8,
        fontSize = 15
    ): GameButton {
        const box = this.add.rectangle(
            x, y, width, height, color
        )
            .setStrokeStyle(2, 0xD6B7FF)
            .setInteractive({ useHandCursor: true });

        const text = this.add.text(x, y, label, {
            fontFamily: "monospace",
            fontSize: `${fontSize}px`,
            color: "#FFFFFF",
            fontStyle: "bold",
            align: "center",
            wordWrap: { width: width - 12 }
        }).setOrigin(0.5);

        box.on("pointerover", () => {
            if (box.input?.enabled) {
                box.setStrokeStyle(3, 0xFFFFFF);
            }
        });

        box.on("pointerout", () => {
            box.setStrokeStyle(2, 0xD6B7FF);
        });

        box.on("pointerdown", () => {
            if (box.input?.enabled) callback();
        });

        return { box, text };
    }

    private setButtonEnabled(button: GameButton, enabled: boolean) {
        if (enabled) {
            button.box.setInteractive({ useHandCursor: true });
            button.box.setAlpha(1);
            button.text.setAlpha(1);
        } else {
            button.box.disableInteractive();
            button.box.setAlpha(0.35);
            button.text.setAlpha(0.45);
        }
    }

    private updateControls() {
        this.setButtonEnabled(this.entangleButton, this.stage === 0);
        this.setButtonEnabled(this.measureButton, this.stage === 1);
        this.setButtonEnabled(
            this.sendButton, this.stage === 2 && !this.isSending
        );

        Object.entries(this.gateButtons).forEach(([gate, button]) => {
            this.setButtonEnabled(
                button,
                this.stage === 3 && this.bitsDelivered && !this.completed
            );
        });

        this.setButtonEnabled(this.continueButton, this.completed);
    }

    private entangle() {
        if (this.stage !== 0) return;

        this.stage = 1;

        this.alice.setText("|Φ+⟩");
        this.bob.setText("|Φ+⟩");

        this.networkStatus.setText("● QUANTUM LINK ACTIVE");
        this.networkStatus.setColor("#54FF9B");

        this.quantumLink.setStrokeStyle(8, 0x00F5FF);
        this.quantumLink.setAlpha(1);

        this.tweens.add({
            targets: this.quantumLink,
            alpha: { from: 0.35, to: 1 },
            duration: 800,
            yoyo: true,
            repeat: -1
        });

        this.instruction.setText(
            "STEP 2 — MEASURE ALICE'S ENTANGLED QUBITS\nThe shared entangled pair is ready. Click MEASURE."
        );

        this.feedback.setColor("#75FFD1");
        this.feedback.setText(
            "Entanglement established! Alice and Bob now share a Bell pair."
        );

        this.updateControls();
    }

    private measure() {
        if (this.stage !== 1) return;

        this.stage = 2;

        const outcomes = ["00", "01", "10", "11"];
        this.classicalBits = Phaser.Utils.Array.GetRandom(outcomes);

        const corrections: Record<string, string> = {
            "00": "I",
            "01": "X",
            "10": "Z",
            "11": "XZ"
        };

        this.correctGate = corrections[this.classicalBits];

        this.alice.setText("MEASURED\n" + this.classicalBits);

        this.bitsDisplay.setText(
            "MEASUREMENT RESULT:  " + this.classicalBits
        );

        this.instruction.setText(
            "STEP 3 — TRANSMIT THE CLASSICAL BITS\nAlice has measured the pair. Send the two bits to Bob."
        );

        this.feedback.setColor("#E5D9FF");
        this.feedback.setText(
            "Alice obtained " + this.classicalBits +
            ". Bob needs these two classical bits to determine the correction."
        );

        this.updateControls();
    }

    private sendBits() {
        if (this.stage !== 2 || this.isSending) return;

        this.stage = 3;
        this.isSending = true;
        this.bitsDelivered = false;

        this.instruction.setText(
            "STEP 4 — SENDING CLASSICAL INFORMATION\nWatch the two-bit message travel from Alice to Bob."
        );

        this.feedback.setText("Transmitting classical bits to Bob...");

        this.updateControls();

        const width = this.scale.width;
        const startX = width * 0.22;
        const endX = width * 0.78;
        const packet = this.add.text(
            startX, 310, this.classicalBits, {
                fontFamily: "monospace",
                fontSize: "28px",
                color: "#00FFB3",
                backgroundColor: "#251344",
                padding: { x: 12, y: 8 }
            }
        ).setOrigin(0.5);

        this.tweens.add({
            targets: packet,
            x: endX,
            duration: 1700,
            ease: "Sine.easeInOut",
            onComplete: () => {
                packet.destroy();

                this.isSending = false;
                this.bitsDelivered = true;

                this.bitsDisplay.setText(
                    "BOB RECEIVED CLASSICAL BITS:  " + this.classicalBits
                );

                this.instruction.setText(
                    "STEP 5 — CORRECT BOB'S QUBIT\nChoose the gate that matches Alice's measurement result."
                );

                this.feedback.setColor("#75FFD1");
                this.feedback.setText(
                    "Message received! Select the correct correction gate below."
                );

                this.updateControls();
            }
        });
    }

    private checkGate(choice: string) {
        if (
            this.stage !== 3 ||
            !this.bitsDelivered ||
            this.completed
        ) return;

        if (choice !== this.correctGate) {
            this.feedback.setColor("#FF7777");
            this.feedback.setText(
                "Not quite! Bob received " + this.classicalBits +
                ". Consider which bit-flip and phase-flip correction is required."
            );

            this.tweens.add({
                targets: this.gateButtons[choice].box,
                x: "+=6",
                duration: 60,
                yoyo: true,
                repeat: 2
            });

            return;
        }

        this.completePuzzle(choice);
    }

    private completePuzzle(choice: string) {
        this.completed = true;
        this.stage = 4;

        this.bob.setText("|ψ⟩");

        this.networkStatus.setText("● TELEPORTATION SUCCESSFUL");
        this.networkStatus.setColor("#54FF9B");

        this.instruction.setText(
            "SUCCESS! ALICE'S QUANTUM STATE HAS BEEN RECONSTRUCTED BY BOB."
        );

        this.bitsDisplay.setText(
            "BITS: " + this.classicalBits + "     CORRECTION: " + choice
        );

        this.feedback.setColor("#75FFD1");
        this.feedback.setText(
            "Excellent work! Bob has reconstructed Alice's original quantum state.\n" +
            "The original state is consumed during teleportation; it is not copied.\n" +
            "This is consistent with the No-Cloning Theorem."
        );

        this.tweens.add({
            targets: this.bob,
            scale: 1.25,
            duration: 350,
            yoyo: true
        });

        this.tweens.add({
            targets: this.quantumLink,
            alpha: { from: 0.4, to: 1 },
            duration: 350,
            yoyo: true,
            repeat: 2
        });

        this.updateControls();

        this.time.delayedCall(5000, () => {
            if (this.scene.isActive()) {
                this.goToQuiz();
            }
        });
    }

    private resetPuzzle() {
        this.tweens.killTweensOf(this.quantumLink);

        this.stage = 0;
        this.classicalBits = "";
        this.correctGate = "";
        this.bitsDelivered = false;
        this.isSending = false;
        this.completed = false;

        this.alice.setText("|ψ⟩");
        this.bob.setText("|0⟩");

        this.quantumLink.setStrokeStyle(8, 0x777777);
        this.quantumLink.setAlpha(0.35);

        this.networkStatus.setText("● OFFLINE");
        this.networkStatus.setColor("#FF6666");

        this.bitsDisplay.setText("CLASSICAL BITS: NOT GENERATED");

        this.instruction.setText(
            "STEP 1 — CREATE AN ENTANGLED PAIR\nClick ENTANGLE to establish the quantum connection."
        );

        this.feedback.setColor("#E5D9FF");
        this.feedback.setText("Puzzle reset. Start again!");

        this.updateControls();
    }

    private goToQuiz() {
        if (!this.completed) return;

        AudioManager.stop(this, "puzzleMusic");
        this.scene.start("Quiz9");
    }
}
