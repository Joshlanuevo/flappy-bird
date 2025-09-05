import Phaser from "phaser"
import { 
    resizeBird, 
    handleResize, 
    spawnPipes,
} from "../utils/gameHelpers"

export default class MainScene extends Phaser.Scene {
    private background!: Phaser.GameObjects.TileSprite
    bird!: Phaser.Physics.Arcade.Sprite
    private spaceKey?: Phaser.Input.Keyboard.Key
    pipes!: Phaser.Physics.Arcade.Group
    pipeTimer?: Phaser.Time.TimerEvent
    private score: number = 0
    private scoreText!: Phaser.GameObjects.Text
    private playerInfoText!: Phaser.GameObjects.Text
    private gameStarted: boolean = false
    private gameEnded: boolean = false

    constructor() {
        super("MainScene")
    }

    init() {
        // Reset game state when scene starts/restarts
        this.score = 0
        this.gameStarted = false
        this.gameEnded = false
    }

    preload() {
        // Assets loaded in NameInputScene
    }

    create() {
        const { width, height } = this.scale

        // Background
        this.background = this.add
            .tileSprite(0, 0, width, height, "background")
            .setOrigin(0, 0)

        // Bird
        this.bird = this.physics.add.sprite(100, height / 2, "bird")
        this.bird.setGravityY(300)
        this.bird.setCollideWorldBounds(true)
        this.bird.clearTint() // Clear any tint from previous game
        resizeBird(this.bird, this.scale)

        // Resize handler
        this.scale.on("resize", (gameSize: Phaser.Structs.Size) =>
            handleResize(gameSize, this.background, this.bird)
        )

        // Pipes group
        this.pipes = this.physics.add.group({
            allowGravity: false,
            immovable: true,
        })

        // Clear any existing pipes
        this.pipes.clear(true, true)

        // Controls
        this.spaceKey = this.input.keyboard!.addKey(
            Phaser.Input.Keyboard.KeyCodes.SPACE
        )

        this.spaceKey.on("down", () => this.flapBird())
        
        // Click/touch controls
        this.input.on("pointerdown", () => this.flapBird())

        // Collisions - this triggers game over
        this.physics.add.collider(this.bird, this.pipes, () => {
            if (!this.gameEnded) {
                this.triggerGameOver()
            }
        }, undefined, this)

        // UI Setup
        this.setupUI()

        // Start message
        this.showStartMessage()
    }

    private setupUI() {
        const { width } = this.scale
        
        // Player info
        const playerName = this.registry.get("playerName") || "???"
        const playerId = this.registry.get("playerId") || 0

        this.playerInfoText = this.add.text(10, 10, `ID: ${playerId}  Name: ${playerName}`, {
            fontSize: "18px",
            color: "#fff",
            fontFamily: "Arial",
            stroke: "#000",
            strokeThickness: 2
        })

        // Score
        this.scoreText = this.add.text(width - 10, 10, `Score: ${this.score}`, {
            fontSize: "20px",
            color: "#fff",
            fontFamily: "Arial",
            stroke: "#000",
            strokeThickness: 2
        }).setOrigin(1, 0)
    }

    private showStartMessage() {
        const { width, height } = this.scale
        
        const startText = this.add.text(width / 2, height / 2, 
            "PRESS SPACE OR TAP TO START", {
            fontSize: "24px",
            color: "#fff",
            fontFamily: "Arial",
            stroke: "#000",
            strokeThickness: 3
        }).setOrigin(0.5)

        // Blinking effect
        this.tweens.add({
            targets: startText,
            alpha: 0.3,
            duration: 800,
            yoyo: true,
            repeat: -1
        })

        // Remove text when game starts
        this.events.once('gameStart', () => {
            startText.destroy()
        })
    }

    private flapBird() {
        if (this.gameEnded) return

        if (!this.gameStarted) {
            this.startGame()
        }

        this.bird.setVelocityY(-250)
        
        // Add flap animation
        this.tweens.add({
            targets: this.bird,
            angle: -15,
            duration: 100,
            yoyo: true
        })
    }

    private startGame() {
        this.gameStarted = true
        this.events.emit('gameStart')

        // Start spawning pipes
        this.pipeTimer = this.time.addEvent({
            delay: 2000,
            callback: () => this.spawnPipeSet(),
            loop: true,
        })
    }

    private spawnPipeSet() {
        spawnPipes(this, this.pipes, this.scale)
        
        // Mark the newest pipe pair for scoring
        const children = this.pipes.getChildren()
        const newestPipes = children.slice(-2) // Get the last 2 pipes (top and bottom)
        
        // Set scoring data - only need to mark one pipe per pair for scoring
        if (newestPipes.length >= 2) {
            const topPipe = newestPipes[0] as Phaser.Physics.Arcade.Sprite
            topPipe.setData('scored', false)
            topPipe.setData('isPipeSet', true) // Mark this as the scoring pipe for this set
        }
    }

    private checkScoring() {
        // Check each pipe to see if bird has passed it
        this.pipes.getChildren().forEach((pipe: any) => {
            if (pipe.getData('isPipeSet') && !pipe.getData('scored')) {
                // If bird has passed the pipe horizontally
                if (this.bird.x > pipe.x + pipe.width) {
                    pipe.setData('scored', true)
                    this.incrementScore()
                }
            }
        })
    }

    private incrementScore() {
        this.score += 1
        this.scoreText.setText(`Score: ${this.score}`)
        
        // Increase difficulty every 5 points
        if (this.pipeTimer && this.score % 5 === 0) {
            const newDelay = Math.max(1200, this.pipeTimer.delay - 50)

            this.pipeTimer.reset({
                delay: newDelay,
                callback: () => this.spawnPipeSet(),
                callbackScope: this,
                loop: true,
            })
        }
    }

    private triggerGameOver() {
        this.gameEnded = true
        
        // Stop pipe spawning
        if (this.pipeTimer) {
            this.pipeTimer.destroy()
            this.pipeTimer = undefined
        }

        // Stop bird physics
        this.bird.setVelocity(0, 0)
        this.bird.setGravityY(0)
        this.bird.setTint(0xff0000) // Red tint to show bird is dead

        // Stop all pipes
        this.pipes.setVelocityX(0)

        // Save high score
        const currentHighScore = this.registry.get("highScore") || 0
        if (this.score > currentHighScore) {
            this.registry.set("highScore", this.score)
        }

        this.registry.set("lastScore", this.score)

        // Transition to GameOverScene after a brief delay
        this.time.delayedCall(1000, () => {
            this.scene.start("GameOverScene")
        })
    }

    update() {
        if (!this.gameStarted || this.gameEnded) return

        // Scroll background
        this.background.tilePositionX += 2

        // Check for scoring
        this.checkScoring()

        // Clean up off-screen pipes
        Phaser.Actions.Call(this.pipes.getChildren(), (pipe: any) => {
            if (pipe.x < -pipe.width) {
                pipe.destroy()
            }
        }, this)

        // Check if bird fell off screen
        if (this.bird.y > this.scale.height + 50) {
            if (!this.gameEnded) {
                this.triggerGameOver()
            }
        }
    }

    // Clean up when scene shuts down
    shutdown() {
        if (this.pipeTimer) {
            this.pipeTimer.destroy()
            this.pipeTimer = undefined
        }
        
        // Remove event listeners
        this.scale.off("resize")
        this.input.keyboard!.removeAllListeners()
        this.input.removeAllListeners()
        
        // Clear physics groups
        this.pipes.clear(true, true)
    }
}