import Lobby from "./Lobby.js";
import MainMenu from "./MainMenu.js";

export function endGame(winner) {

    document.body.replaceChildren()

    if (game.isLocal) {
        game.isLocal = false;
        document.body.innerHTML = `

		<div id="main-menu">

            <h1 class="shadow-bg"> ${winner.name} won! </h1>
            
            <div id="main-menu-button" class="stone-button">
				Return To Main Menu
			</div>

		</div>
	    `

        document.getElementById("main-menu-button").addEventListener("click",(e)=>{
            MainMenu.makeActive()
        })
    } else if (winner.pNumStr === "p1") {
        document.body.innerHTML = `

		<div id="main-menu">

            <h1 class="shadow-bg"> You won! </h1>
            
            <div id="continue-button" class="stone-button">
				Continue
			</div>

		</div>

	    `
        game.matchNumber++;

        document.getElementById("continue-button").addEventListener("click",(e)=>{
            Lobby.makeActive()
        })

    } else if (winner.pNumStr === "p2") {
        document.body.innerHTML = `

		<div id="main-menu">

            <h1 class="shadow-bg"> You lost! </h1>
            
            <div id="main-menu-button" class="stone-button">
				Return To Main Menu
			</div>

		</div>
	    `

        document.getElementById("main-menu-button").addEventListener("click",(e)=>{
            MainMenu.makeActive()
        })
    }

}

