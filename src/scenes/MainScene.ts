import Phaser from "phaser"
import bg from "../assets/bg.png"
import bird from "../assets/bird.png"
import pipe from "../assets/pipe.png"

import { 
    resizeBird, 
    handleResize, 
    spawnPipes,
    gameOver,
 } from "../utils/gameHelpers"

export default class MainScene extends Phaser.Scene {

    // variables
    private background!: Phaser.GameObjects.TileSprite
    bird!: Phaser.Physics.Arcade.Sprite
    private spaceKey?: Phaser.Input.Keyboard.Key
    pipes!: Phaser.Physics.Arcade.Group
    pipeTimer?: Phaser.Time.TimerEvent

    constructor() {
        super("MainScene")
    }

    preload() {
        this.load.image("background", bg)
        this.load.image("bird", bird)
        this.load.image("pipe", pipe)
    }

    create() {
        // bg
        this.background = this.add
            .tileSprite(0, 0, this.scale.width, 0, "background")
            .setOrigin(0, 0)

        const bgHeight = this.background.height
        const bgScale = this.scale.height / bgHeight
        this.background.setScale(bgScale).setOrigin(0, 1).setY(this.scale.height)

        // birdy 
        this.bird = this.physics.add.sprite(100, 450, "bird")
        this.bird.setGravityY(300)
        this.bird.setCollideWorldBounds(true)
        resizeBird(this.bird, this.scale)

        // resize handler
        this.scale.on("resize", (gameSize: Phaser.Structs.Size) =>
            handleResize(gameSize, this.background, this.bird)
        )

        // pipe group
        this.pipes = this.physics.add.group({
            allowGravity: false,
            immovable: true,
        })

        // spawn pipes every 2 seconds
        this.pipeTimer = this.time.addEvent({
            delay: 2000, // ms
            callback: () => spawnPipes(this, this.pipes, this.scale),
            loop: true,
        })
        
        // space bar
        this.spaceKey = this.input.keyboard!.addKey(
            Phaser.Input.Keyboard.KeyCodes.SPACE
        )

        // jumps
        this.spaceKey.on("down", () => {
            this.bird.setVelocityY(-250)
        })

        // collision detection
        this.physics.add.collider(this.bird, this.pipes, () => {
            gameOver(this)
        }, undefined, this)
    }

    update() {
        // side scrolling
        this.background.tilePositionX += 2

        // move pipes left
        Phaser.Actions.Call(this.pipes.getChildren(), (pipe: any) => {
            if (pipe.x < -pipe.width) {
                pipe.destroy()
            }
        }, this)
    }
}