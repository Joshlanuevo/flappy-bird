import Phaser from "phaser";

export default class GameOverScene extends Phaser.Scene {
    constructor() {
        super("GameOverScene");
    }

    create() {
        const { width, height } = this.scale;

        // Semi-transparent background overlay
        this.add.rectangle(0, 0, width, height, 0x000000, 0.8)
            .setOrigin(0, 0);

        // Game Over title
        const gameOverText = this.add.text(width / 2, height / 2 - 100, "GAME OVER", {
            fontSize: "48px",
            color: "#ff0000",
            fontFamily: "Arial",
            stroke: "#000",
            strokeThickness: 4
        }).setOrigin(0.5);

        // Pulsing effect for game over text
        this.tweens.add({
            targets: gameOverText,
            scaleX: 1.1,
            scaleY: 1.1,
            duration: 500,
            yoyo: true,
            repeat: -1
        });

        // Get scores
        const lastScore = this.registry.get("lastScore") || 0;
        const highScore = this.registry.get("highScore") || 0;
        const playerName = this.registry.get("playerName") || "Player";

        // Score display
        this.add.text(width / 2, height / 2 - 30, `${playerName}'s Score: ${lastScore}`, {
            fontSize: "24px",
            color: "#fff",
            fontFamily: "Arial",
            stroke: "#000",
            strokeThickness: 2
        }).setOrigin(0.5);

        // High score display
        const highScoreColor = lastScore === highScore ? "#ffd700" : "#fff";
        const highScoreText = lastScore === highScore ? "NEW HIGH SCORE!" : `High Score: ${highScore}`;
        
        this.add.text(width / 2, height / 2 + 10, highScoreText, {
            fontSize: "20px",
            color: highScoreColor,
            fontFamily: "Arial",
            stroke: "#000",
            strokeThickness: 2
        }).setOrigin(0.5);

        // Instructions
        const restartText = this.add.text(width / 2, height / 2 + 60, "Press SPACE to Play Again", {
            fontSize: "18px",
            color: "#0f0",
            fontFamily: "Arial"
        }).setOrigin(0.5);

        const nameText = this.add.text(width / 2, height / 2 + 90, "Press N to Change Name", {
            fontSize: "16px",
            color: "#fff",
            fontFamily: "Arial"
        }).setOrigin(0.5);

        // Blinking effect for instructions
        this.tweens.add({
            targets: [restartText, nameText],
            alpha: 0.3,
            duration: 800,
            yoyo: true,
            repeat: -1
        });

        // Input handlers
        const spaceKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        const nKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.N);

        spaceKey.on("down", () => this.restartGame());
        nKey.on("down", () => this.changeName());

        // Click/touch to restart
        this.input.on("pointerdown", () => this.restartGame());
    }

    private restartGame() {
        this.scene.start("MainScene");
    }

    private changeName() {
        this.scene.start("NameInputScene");
    }
}