
import Phaser from "phaser";
import AudioManager from "../utils/AudioManager";

export default class QuantumTeleportationPuzzle extends Phaser.Scene {
    private stage = 0;

    private quantumLink!: Phaser.GameObjects.Line;
    private bobBox!: Phaser.GameObjects.Rectangle;

    private info!: Phaser.GameObjects.Text;
    private alice!: Phaser.GameObjects.Text;
    private bob!: Phaser.GameObjects.Text;
    private networkStatus!: Phaser.GameObjects.Text;
    private feedback!: Phaser.GameObjects.Text;
    private bitsDisplay!: Phaser.GameObjects.Text;

    private classicalBits = "";
    private correctGate = "";

    constructor() {
        super("QuantumTeleportationPuzzle");
    }

    create() {
        AudioManager.play(this, "puzzleMusic", 0.05);
        localStorage.setItem("currentScene", "QuantumTeleportationPuzzle");

        const width = this.scale.width;

        this.cameras.main.setBackgroundColor("#12082A");

        // TITLE
        this.add.text(
            width / 2,
            35,
            "QUANTUM TELEPORTATION",
            {
                fontSize: "30px",
                color: "#FFD700",
                fontStyle: "bold"
            }
        ).setOrigin(0.5);

        this.add.text(
            width / 2,
            72,
            "Transfer a quantum state from Alice to Bob",
            {
                fontSize: "16px",
                color: "#C9B8FF"
            }
        ).setOrigin(0.5);

        // INSTRUCTIONS
        this.info = this.add.text(
            width / 2,
            125,
            "STEP 1: Establish an entangled quantum pair.\nClick ENTANGLE to begin.",
            {
                fontSize: "19px",
                color: "#FFFFFF",
                align: "center",
                lineSpacing: 8,
                wordWrap: { width: 850 }
            }
        ).setOrigin(0.5);

        // ALICE
        this.add.rectangle(
            230,
            315,
            210,
            155,
            0x253B80
        ).setStrokeStyle(3, 0x66CCFF);

        this.add.text(
            230,
            250,
            "ALICE",
            {
                fontSize: "25px",
                color: "#FFFFFF",
                fontStyle: "bold"
            }
        ).setOrigin(0.5);

        this.alice = this.add.text(
            230,
            315,
            "|ψ⟩",
            {
                fontSize: "42px",
                color: "#00FFFF"
            }
        ).setOrigin(0.5);

        // BOB
        this.bobBox = this.add.rectangle(
            width - 230,
            315,
            210,
            155,
            0x253B80
        ).setStrokeStyle(3, 0x66CCFF);

        this.add.text(
            width - 230,
            250,
            "BOB",
            {
                fontSize: "25px",
                color: "#FFFFFF",
                fontStyle: "bold"
            }
        ).setOrigin(0.5);

        this.bob = this.add.text(
            width - 230,
            315,
            "|0⟩",
            {
                fontSize: "42px",
                color: "#00FFFF"
            }
        ).setOrigin(0.5);

        // QUANTUM CHANNEL
        this.quantumLink = this.add.line(
            width / 2,
            315,
            -280,
            0,
            280,
            0,
            0x555555
        )
        .setLineWidth(8)
        .setAlpha(0.3);

        this.add.text(
            width / 2,
            260,
            "QUANTUM CHANNEL",
            {
                fontSize: "16px",
                color: "#AAAAAA"
            }
        ).setOrigin(0.5);

        // NETWORK STATUS
        this.networkStatus = this.add.text(
            width / 2,
            345,
            "🔴 OFFLINE",
            {
                fontSize: "19px",
                color: "#FF5555",
                fontStyle: "bold"
            }
        ).setOrigin(0.5);

        // CLASSICAL BITS
        this.bitsDisplay = this.add.text(
            width / 2,
            415,
            "",
            {
                fontSize: "25px",
                color: "#00FFAA",
                fontStyle: "bold"
            }
        ).setOrigin(0.5);

        // FEEDBACK
        this.feedback = this.add.text(
            width / 2,
            455,
            "",
            {
                fontSize: "17px",
                color: "#FFFFFF",
                align: "center",
                wordWrap: { width: 850 }
            }
        ).setOrigin(0.5);

        // MAIN ACTION BUTTONS
        this.createButton(190, 530, "ENTANGLE", () => this.entangle());
        this.createButton(420, 530, "MEASURE", () => this.measure());
        this.createButton(650, 530, "SEND BITS", () => this.sendBits());

        // CORRECTION GATES
        this.add.text(
            width / 2,
            600,
            "SELECT BOB'S CORRECTION GATE",
            {
                fontSize: "17px",
                color: "#FFD700",
                fontStyle: "bold"
            }
        ).setOrigin(0.5);

        const gates = [
            { x: 260, label: "I", description: "No flip" },
            { x: 490, label: "X", description: "Bit flip" },
            { x: 720, label: "Z", description: "Phase flip" },
            { x: 950, label: "XZ", description: "Both flips" }
        ];

        gates.forEach(gate => {
            const button = this.add.rectangle(
                gate.x,
                665,
                170,
                55,
                0x54238C
            )
            .setStrokeStyle(2, 0xB99AFF)
            .setInteractive({ useHandCursor: true });

            this.add.text(
                gate.x,
                650,
                gate.label,
                {
                    fontSize: "23px",
                    color: "#FFFFFF",
                    fontStyle: "bold"
                }
            ).setOrigin(0.5);

            this.add.text(
                gate.x,
                677,
                gate.description,
                {
                    fontSize: "13px",
                    color: "#D8C8FF"
                }
            ).setOrigin(0.5);

            button.on("pointerdown", () => {
                this.checkGate(gate.label);
            });
        });
    }

    // BUTTON CREATION
    private createButton(
        x: number,
        y: number,
        label: string,
        callback: () => void
    ) {
        const button = this.add.rectangle(
            x,
            y,
            190,
            52,
            0x6A0DAD
        )
        .setStrokeStyle(2, 0xFFFFFF)
        .setInteractive({ useHandCursor: true });

        this.add.text(
            x,
            y,
            label,
            {
                fontSize: "18px",
                color: "#FFFFFF",
                fontStyle: "bold"
            }
        ).setOrigin(0.5);

        button.on("pointerdown", callback);
    }

    // STEP 1: ENTANGLEMENT
    private entangle() {
        if (this.stage !== 0) {
            this.feedback.setText(
                "The entangled pair has already been established."
            );
            return;
        }

        this.stage = 1;

        this.alice.setText("|Φ+⟩");
        this.bob.setText("|Φ+⟩");

        this.networkStatus.setText("🟢 ENTANGLED");
        this.networkStatus.setColor("#00FF88");

        this.quantumLink.setStrokeStyle(8, 0x00FFFF);
        this.quantumLink.setAlpha(1);

        this.tweens.add({
            targets: this.quantumLink,
            alpha: { from: 0.35, to: 1 },
            duration: 700,
            yoyo: true,
            repeat: -1
        });

        this.info.setText(
            "STEP 2: Perform a Bell-state measurement.\nAlice and Bob share an entangled pair."
        );

        this.feedback.setText(
            "Entanglement established! Now measure Alice's qubits."
        );
    }

    // STEP 2: MEASUREMENT
    private measure() {
        if (this.stage !== 1) {
            this.feedback.setText(
                "First establish the entangled pair."
            );
            return;
        }

        this.stage = 2;

        const outcomes = ["00", "01", "10", "11"];

        this.classicalBits =
            Phaser.Utils.Array.GetRandom(outcomes);

        const corrections: Record<string, string> = {
            "00": "I",
            "01": "X",
            "10": "Z",
            "11": "XZ"
        };

        this.correctGate = corrections[this.classicalBits];

        this.alice.setText(
            "MEASURED\n" + this.classicalBits
        );

        this.bitsDisplay.setText(
            "Measurement result: " + this.classicalBits
        );

        this.info.setText(
            "STEP 3: Send the two classical bits to Bob."
        );

        this.feedback.setText(
            "Alice's Bell measurement produced " +
            this.classicalBits +
            ". These bits determine Bob's correction."
        );
    }

    // STEP 3: CLASSICAL COMMUNICATION
    private sendBits() {
        if (this.stage !== 2) {
            this.feedback.setText(
                "Measure Alice's qubits first."
            );
            return;
        }

        this.stage = 3;

        this.info.setText(
            "STEP 4: Bob receives the classical information."
        );

        this.feedback.setText(
            "Transmitting classical bits..."
        );

        const width = this.scale.width;

        const packet = this.add.text(
            350,
            370,
            this.classicalBits,
            {
                fontSize: "30px",
                color: "#00FFAA",
                backgroundColor: "#222222",
                padding: {
                    x: 12,
                    y: 8
                }
            }
        ).setOrigin(0.5);

        this.tweens.add({
            targets: packet,
            x: width - 230,
            duration: 1600,
            ease: "Linear",

            onComplete: () => {
                packet.destroy();

                this.bitsDisplay.setText(
                    "BOB RECEIVED: " + this.classicalBits
                );

                this.feedback.setText(
                    "Classical bits successfully received!\n" +
                    "Choose the correction gate that matches the result."
                );
            }
        });
    }

    // STEP 4: CORRECTION GATE
    private checkGate(choice: string) {
        if (this.stage !== 3) {
            this.feedback.setText(
                "Complete entanglement, measurement and transmission first."
            );
            return;
        }

        if (choice !== this.correctGate) {
            this.feedback.setColor("#FF7777");

            this.feedback.setText(
                "Incorrect gate!\n" +
                "Bob received " + this.classicalBits +
                ". Think about the bit and phase corrections needed."
            );

            return;
        }

        this.stage = 4;

        this.feedback.setColor("#00FF88");

        this.bob.setText("|ψ⟩");

        this.networkStatus.setText(
            "🟢 TELEPORTATION COMPLETE"
        );

        this.info.setText(
            "🎉 QUANTUM TELEPORTATION SUCCESSFUL!"
        );

        this.bitsDisplay.setText(
            "Correct gate applied: " + choice
        );

        this.feedback.setText(
            "Bob has reconstructed Alice's original quantum state!\n" +
            "The original state is not copied. Teleportation consumes " +
            "the original state during the protocol.\n\n" +
            "This is consistent with the No-Cloning Theorem."
        );

        this.tweens.add({
            targets: this.bobBox,
            scaleX: 1.08,
            scaleY: 1.08,
            duration: 400,
            yoyo: true
        });

        // CONTINUE TO QUIZ 9
        this.time.delayedCall(5000, () => {
            AudioManager.stop(this, "puzzleMusic");
            this.scene.start("Quiz9");
        });
    }
}
