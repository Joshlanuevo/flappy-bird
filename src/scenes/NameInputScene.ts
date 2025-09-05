import Phaser from "phaser";
import { loadCommonAssets } from "../utils/loadAssets"

export default class NameInputScene extends Phaser.Scene {
    private inputElement?: HTMLInputElement;
    
    constructor() {
        super("NameInputScene");
    }

    preload() {
        loadCommonAssets(this)
    }

    create() {
        const { width, height } = this.scale;

        // background
        const background = this.add
            .tileSprite(0, 0, width, height, "background")
            .setOrigin(0, 0);

        // semi-transparent overlay for better text readability
        this.add.rectangle(0, 0, width, height, 0x000000, 0.5)
            .setOrigin(0, 0);

        // Title text centered horizontally
        this.add.text(width / 2, height / 2 - 100, "Enter your name:", {
            fontSize: "32px",     
            color: "#fff",
            fontFamily: "Arial",
            stroke: "#000",
            strokeThickness: 2
        }).setOrigin(0.5);

        // Instruction text centered below
        const instructionText = this.add.text(width / 2, height / 2 + 80, "Press ENTER to continue", {
            fontSize: "18px",
            color: "#0f0",
            fontFamily: "Arial"
        }).setOrigin(0.5);

        // Add blinking effect to instruction text
        this.tweens.add({
            targets: instructionText,
            alpha: 0.3,
            duration: 800,
            yoyo: true,
            repeat: -1
        });

        this.createInputElement();

        // Listen for Enter key
        const enterKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
        enterKey.on("down", () => this.handleEnterKey());

        // Handle scene resize
        this.scale.on("resize", this.handleResize, this);

        // cleanup into scene lifecycle
        this.events.on(Phaser.Scenes.Events.SHUTDOWN, this.cleanupInput, this);
        this.events.on(Phaser.Scenes.Events.DESTROY, this.cleanupInput, this);
    }

    private createInputElement() {
        const { width, height } = this.scale;
        
        // Create HTML input element
        this.inputElement = document.createElement("input");
        this.inputElement.type = "text";
        this.inputElement.placeholder = "Your name...";
        this.inputElement.maxLength = 20;
        this.inputElement.style.position = "absolute";
        this.inputElement.style.fontSize = "20px";
        this.inputElement.style.width = "250px";
        this.inputElement.style.height = "40px";
        this.inputElement.style.padding = "8px";
        this.inputElement.style.borderRadius = "5px";
        this.inputElement.style.border = "2px solid #0f0";
        this.inputElement.style.backgroundColor = "#000";
        this.inputElement.style.color = "#fff";
        this.inputElement.style.textAlign = "center";
        this.inputElement.style.outline = "none";
        this.inputElement.style.zIndex = "1000";

        this.positionInputElement();
        document.body.appendChild(this.inputElement);
        
        // Focus the input
        setTimeout(() => {
            this.inputElement?.focus();
        }, 100);

        // Handle Enter key on input element as well
        this.inputElement.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
                this.handleEnterKey();
            }
        });
    }

    private positionInputElement() {
        if (!this.inputElement) return;

        const canvas = this.game.canvas;
        const rect = canvas.getBoundingClientRect();
        const { width, height } = this.scale;

        // Center the input box
        this.inputElement.style.left = rect.left + window.scrollX + (rect.width / 2 - 125) + "px";
        this.inputElement.style.top = rect.top + window.scrollY + (rect.height / 2 - 20) + "px";
    }

    private handleResize() {
        this.positionInputElement();
    }

    private handleEnterKey() {
        if (!this.inputElement || this.inputElement.value.trim() === "") {
            // Shake effect for empty input
            if (this.inputElement) {
                this.inputElement.style.border = "2px solid #f00";
                setTimeout(() => {
                    if (this.inputElement) {
                        this.inputElement.style.border = "2px solid #0f0";
                    }
                }, 200);
            }
            return;
        }

        let playerName = this.inputElement.value.trim();
        let playerId = Phaser.Math.Between(1000, 9999);

        // Handle special ID format
        if (playerName.includes("&id=")) {
            const parts = playerName.split("&id=");
            playerName = parts[0];
            const customId = parseInt(parts[1], 10);
            if (!isNaN(customId)) {
                playerId = customId;
            }
        }

        // Cleanup
        this.cleanupInput();

        // Save player info globally
        this.registry.set("playerName", playerName);
        this.registry.set("playerId", playerId);
        this.registry.set("highScore", 0);

        // Transition to main game
        this.scene.start("MainScene");
    }

    private cleanupInput() {
        if (this.inputElement && this.inputElement.parentNode) {
            this.inputElement.parentNode.removeChild(this.inputElement);
            this.inputElement = undefined;
        }
        this.input.keyboard!.removeAllListeners();
        this.scale.off("resize", this.handleResize, this);
    }
}