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