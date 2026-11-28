import Lobby from './Lobby.js'
import { game } from '../Game.js'
import LocalGameLobby from "./LocalGameLobby.js";

export default {
	makeActive() {

		document.body.replaceChildren()

		document.body.innerHTML = `

		<div id="main-menu">

			<div id="new-game-button" class="stone-button">
				New Game
			</div>
			
			<div id="local-game-button" class="stone-button">
				Local Game
			</div>

			<div id="continue-button" class="stone-button">
				Continue
			</div>

		</div>

	`

		document.getElementById("new-game-button").addEventListener("click",(e)=>{

			game.init()
			Lobby.makeActive()

		})

		document.getElementById("local-game-button").addEventListener("click",(e)=>{

			LocalGameLobby.makeActive()

		})

		document.getElementById("continue-button").addEventListener("click",(e)=>{

			// gameState.loadFrom()

		})

	}
}


