import Phaser from "phaser"
import MainScene from "./scenes/MainScene"
import NameInputScene from "./scenes/NameInputScene"
import GameOverScene from "./scenes/GameOverScene"

const configurations: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        min: {
            width: 400,
            height: 300
        },
        max: {
            width: 1600,
            height: 1200
        }
    },
    physics: {
        default: "arcade",
        arcade: {
            gravity: { y: 300 },
            debug: false,
        },
    },
    scene: [NameInputScene, MainScene, GameOverScene],
    backgroundColor: '#000000'
}

const game = new Phaser.Game(configurations)

export default game