/*

	This is the code responsible for 
	rendering the ongoing card match 
	as visible HTML elements.

*/


/*

	Main board rendering code:	

*/

import {renderQueueHTML} from './ResolveCardPlay.js'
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

			<div id="queue" style="background-color: white; position: absolute; display:flex; flex-direction: column;">${renderQueueHTML()}</div>

			<div id="board">

				<div id="opponent-hud" class="shadow-bg" style="display: flex; justify-content: space-between;">

					<div id="p2-hand">
					
					
					</div>

					<div id="p2-stats" class="player-stats">
					<h3>${p2.name}</h3>
					[${p2.health} Health] <br>
					[${p2.mana} Mana] <br>
					[${p2.shield} Shield] <br>
					</div>
				</div>

				
	
				<div class="deployed-cards" id="p2-deployed-cards">
					
				</div>
	
				<div id="frontline">
						<div id="selection-prompt" style="color:white;"> </div>
						<div id="end-turn-button" class="stone-button"> ... </div>
				</div>
	
				<div class="deployed-cards" id="p1-deployed-cards">
					
				</div>
				
				<div id="player-hud" class="shadow-bg" style="display:flex;justify-content: space-between;">

					<div id="p1-stats" class="player-stats">
					<h1>${p1.name}</h1>
					[${p1.health} Health] <br>
					[${p1.mana} Mana] <br>
					[${p1.shield} Shield] <br>
					</div>

					<div id="p1-hand">
					
					</div>

				</div>	
			</div>
			
		`;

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
			(this.cardGame.currentPlayer === p1)&&(p1.playerKind==="Human")?"card":"opponent-card"
		);

		// setupCheats()

	}



}




	
