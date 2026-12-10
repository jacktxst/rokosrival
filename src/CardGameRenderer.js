/*

	This is the code responsible for 
	rendering the ongoing card match 
	as visible HTML elements.

*/


/*

	Main board rendering code:	

*/

import {showCardsInDiv} from "./Helpers.js";

export class CardGameRenderer {


	constructor(cardGame) {
		
		this.cardGame = cardGame
		this.cardGame.view = this
		
	}

	/*	
	=========================================
		renderBoard() 
	=========================================
		Clear the screen and render the 
		ongoing card match as visible 
		HTML elements. This function
		has the side effect of disabling
		player input even if it is their 
		turn.
	=========================================
	*/
	renderBoard(){ 

		const p2 = this.cardGame.player2;
		const p1 = this.cardGame.player1;

		document.body.innerHTML = `

			<div id="board">

				<div id="opponent-hud" class="shadow-bg" style="display: flex; justify-content: space-between;">

					<div id="p2-hand">
					
					
					</div>

					<div id="p2-stats" class="player-stats">
						<h3>${p2.name}</h3>
						<div>H P</div>
						<div style="background-color:red; width: ${p2.health}%; height: 5px;"></div>
						<div>M A N A</div>
						<div style="background-color:purple; width: ${p2.mana*10}%; height: 5px;"></div>
						<div>S H I E L D</div>
						<div style="background-color:orange; width: ${p2.shield}%; height: 5px;"></div>
					</div>
				</div>

				<div class="deployed-cards" id="p2-deployed-cards">
					
				</div>
	
				<div id="frontline">
						<div id="selection-prompt"> </div>
						<div id="end-turn-button" class="stone-button"> ... </div>
				</div>
	
				<div class="deployed-cards" id="p1-deployed-cards">
					
				</div>
				
				<div id="player-hud" class="shadow-bg" style="display:flex;justify-content: space-between;">

					<div id="p1-stats" class="player-stats">
						<h3>${p1.name}</h3>
						<div>H P</div>
						<div style="background-color:red; width: ${p1.health}%; height: 5px;"></div>
						<div>M A N A</div>
						<div style="background-color:purple; width: ${p1.mana*10}%; height: 5px;"></div>
						<div>S H I E L D</div>
						<div style="background-color:orange; width: ${p1.shield}%; height: 5px;"></div>

					</div>

					<div id="p1-hand">
					
					</div>

				</div>	
			</div>
			
		`;

		p1.div = document.getElementById("p1-stats");
		p2.div = document.getElementById("p2-stats");

		showCardsInDiv(
			p2.hand,
			document.getElementById("p2-hand"),
			(this.cardGame.currentPlayer === p2)&&(p2.playerKind==="Human")?"card":"opponent-card"
		);
		showCardsInDiv(
			p2.activeCards,
			document.getElementById("p2-deployed-cards"),
			"card"
		);
		showCardsInDiv(
			p1.activeCards,
			document.getElementById("p1-deployed-cards"),
			"card"
		);
		showCardsInDiv(
			p1.hand,
			document.getElementById("p1-hand"),
			((this.cardGame.currentPlayer === p1)&&(p1.playerKind==="Human"))||(!game.isLocal)?"card":"opponent-card"
		);

		// setupCheats()

	}



}




	
