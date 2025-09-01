import Phaser from "phaser"
import bg from "../assets/bg.png"
import bird from "../assets/bird.png"

export default class MainScene extends Phaser.Scene {

    // variables
    private background!: Phaser.GameObjects.Image
    private bird!: Phaser.Physics.Arcade.Sprite
    private spaceKey?: Phaser.Input.Keyboard.Key

    constructor() {
        super("MainScene");
    }

    preload() {
        this.load.image("background", bg)
        this.load.image("bird", bird)
    }

    create() {
        // bg
        this.background = this.add.image(0, 0, "background").setOrigin(0, 0)
        this.resizeBackground();

        // birdy 
        this.bird = this.physics.add.sprite(100, 450, "bird")
        this.bird.setGravityY(300)
        this.bird.setCollideWorldBounds(true)
        this.resizeBird()

        this.scale.on("resize", this.handleResize, this)
        
        // space bar
        this.spaceKey = this.input.keyboard!.addKey(
            Phaser.Input.Keyboard.KeyCodes.SPACE
        )

        // jumps
        this.spaceKey.on("down", () => {   
            this.bird.setVelocityY(-250)
        })
    }

    update() {}


    // helpers
    private resizeBackground() {
        if (!this.background) return
        this.background.displayWidth = this.scale.width
        this.background.displayHeight = this.scale.height
    }

    private resizeBird() {
        if (!this.bird) return
        this.bird.setPosition(this.scale.width / 6, this.scale.height / 2) // positioning birdy

        // scale bird relative to screen size
        const scaleFactor = Math.min(this.scale.width, this.scale.height) / 800
        this.bird.setScale(scaleFactor * 3) // tweak multiplier (3) if too small/big
    }

    private handleResize(gameSize: Phaser.Structs.Size) {
        const { width, height } = gameSize

        // resize bg
        this.background.displayWidth = width
        this.background.displayHeight = height

        // reposition + rescale bird
        this.bird.setPosition(width / 2, height / 2)
        const scaleFactor = Math.min(width, height) / 800
        this.bird.setScale(scaleFactor * 3)
    }

}