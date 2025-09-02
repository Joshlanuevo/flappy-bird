import Phaser from "phaser"

export function resizeBird(
  bird: Phaser.Physics.Arcade.Sprite,
  scale: Phaser.Scale.ScaleManager,
) {
  bird.setPosition(scale.width / 6, scale.height / 2)

  const scaleFactor = Math.min(scale.width, scale.height) / 800
  bird.setScale(scaleFactor * 3)
}

export function handleResize(
    gameSize: Phaser.Structs.Size,
    background: Phaser.GameObjects.TileSprite,
    bird: Phaser.Physics.Arcade.Sprite,
) {
    const { width, height } = gameSize

    // resize bg tile
    const bgHeight = background.height
    const bgScale = height / bgHeight
    background.setDisplaySize(width, bgHeight * bgScale)
    background.setY(height)

    // reposition + rescale bird
    bird.setPosition(width / 6, height / 2)
    const scaleFactor = Math.min(width, height) / 800
    bird.setScale(scaleFactor * 3)
}

export function spawnPipes(
  scene: Phaser.Scene,
  pipes: Phaser.Physics.Arcade.Group,
  scale: Phaser.Scale.ScaleManager,
) {
  const gap = 150
  const minY = 100
  const maxY = scale.height - 100 - gap
  const pipeY = Phaser.Math.Between(minY, maxY)
  const pipeWidth = 60

  // Calculate proper pipe heights to fill screen
  const topPipeHeight = pipeY + 50  // +50 to extend beyond screen edge
  const bottomPipeHeight = scale.height - (pipeY + gap) + 50

  // Top pipe
  const topPipe = pipes.create(scale.width, pipeY, "pipe") as Phaser.Physics.Arcade.Image
  topPipe.setDisplaySize(pipeWidth, topPipeHeight)
  topPipe.setOrigin(0.5, 1) // Bottom-center anchor
  topPipe.setFlipY(true)
  topPipe.setVelocityX(-200)

  // Bottom pipe  
  const bottomPipe = pipes.create(scale.width, pipeY + gap, "pipe") as Phaser.Physics.Arcade.Image
  bottomPipe.setDisplaySize(pipeWidth, bottomPipeHeight)
  bottomPipe.setOrigin(0.5, 0) // Top-center anchor
  bottomPipe.setVelocityX(-200)
}

export function gameOver(scene: Phaser.Scene & {
  bird: Phaser.Physics.Arcade.Sprite,
  pipes: Phaser.Physics.Arcade.Group,
  pipeTimer?: Phaser.Time.TimerEvent,
}) {
    // stop bird
    scene.bird.setTint(0xff0000)
    scene.bird.setVelocity(0)
    scene.bird.body!.enable = false

    // stop pipes
    scene.pipes.setVelocityX(0)
    scene.pipes.children.iterate((pipe: any) => {
        pipe.body.enable = false
        pipe.setVelocity(0)
        return true
    })

    // stop spawning new pipes
    if (scene.pipeTimer) {
        scene.pipeTimer.remove(false)
    }

    // game over text
    const gameOverText = scene.add.text(
        scene.scale.width / 2,
        scene.scale.height / 2,
        "GAME OVER",
        { fontSize: "48px", color: "#ff0000" },
    ).setOrigin(0.5)

    // countdown text
    const countdownText = scene.add.text(
        scene.scale.width / 2,
        gameOverText.y + 60,
        "Restarting in 3...",
        { fontSize: "32px", color: "#000000" },
    ).setOrigin(0.5)

    let counter = 3

    // countdown timer
    const countdownEvent = scene.time.addEvent({
        delay: 1000, // 1 second
        repeat: 2,  // will run 3 times total (0,1,2 → 3 ticks)
        callback: () => {
            counter--
            if (counter > 0) {
                countdownText.setText(`Restarting in ${counter}...`)
            } else {
                countdownText.setVisible(false)

                // show restart message AFTER countdown
                scene.add.text(
                scene.scale.width / 2,
                gameOverText.y + 60,
                "Click SPACE to Restart",
                { fontSize: "28px", color: "#000000" },
                ).setOrigin(0.5)

                // allow restart
                scene.input.keyboard!.once("keydown-SPACE", () => {
                    scene.scene.restart()
                })
            }
        },
    })
}