import bg from "../assets/bg.png"
import bird from "../assets/bird.png"
import pipe from "../assets/pipe.png"

export function loadCommonAssets(scene: Phaser.Scene) {
    scene.load.image("background", bg)
    scene.load.image("bird", bird)
    scene.load.image("pipe", pipe)
}