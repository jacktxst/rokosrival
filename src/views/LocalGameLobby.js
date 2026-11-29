import MainMenu from "./MainMenu.js";

export default {


    makeActive() {

        document.body.replaceChildren()

        document.body.innerHTML = `

		<div id="lobby">

			<div id="exit-button" class="main-menu-button">
				Exit To Main Menu
			</div> 
			
			
			<div id="ready-button" class="main-menu-button">
				Ready
			</div> 
							
		</div>

	    `

        document.getElementById("exit-button").addEventListener("click",(e)=>{

            MainMenu.makeActive()

        })

        document.getElementById("ready-button").addEventListener("click",(e)=>{

            game.beginLocalPvp()

        })


    }


}