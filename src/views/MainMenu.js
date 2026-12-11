import Lobby from './Lobby.js'
import { game } from '../Game.js'
import LocalGameLobby from "./LocalGameLobby.js";

export default {
	makeActive() {

		if (1){
			game.init()
			Lobby.makeActive()
			return;
		}


		document.body.style.backgroundColor = '#000000'

		document.body.replaceChildren()

		document.body.innerHTML = `

		<div id="main-menu">

			<div id="main-menu-title">Roko's Rival</div>
			<div id="main-menu-version">pre-alpha build</div>
			<div id="new-game-button" class="main-menu-button">
				New Game
			</div>
			
			<div id="local-game-button" class="main-menu-button">
				Local Game
			</div>

			<div id="continue-button" class="main-menu-button">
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


