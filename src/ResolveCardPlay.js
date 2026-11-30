import { Card } from "./Card.js";
import { DeployedCard } from './DeployedCard.js'

import "./CardDefinitions.js";
import { game } from './Game.js'
import {assert, cardMatchesTargets, getSelectionCandidates, randomInt} from "./Helpers.js"

/*

	Outside of this module, events come from two places:

	the play card function in CardPlayerBase

	and the yieldTurn function in CardGame.js

*/

export function clearEvents() {
	eventQueue = []
}

export class GamePlayEvent {
	constructor() {
		this.state = "hasnt-started"
		this.age = 0
	}
	process(deltaTime){
		this.age += deltaTime
	}
}

export class DeployCardEvent extends GamePlayEvent{
	constructor(num,player) {
		super()
		this.num = num
		this.player = player
	}
	process(deltaTime){

		const animTime = 500

		if (this.state === "hasnt-started"){
			this.state = "in-progress"

			/* add the card to the board */
			let deployedCard = new DeployedCard(this.player.hand[this.num], this.player)
			this.player.activeCards.push(deployedCard)

			/* remove from players hand */
			this.player.hand.splice(this.num, 1)
			if (this.player.hand.length < 5) this.player.hand = [...this.player.deck.drawCards(1), ...this.player.hand ]

			/* trigger this card's entry effect */

			eventQueue.splice(1,0,

				new TriggerCardEvent( deployedCard, "entry" ),


			)

			/* trigger all greets */

			for (let card of [...this.player.activeCards, ...this.player.opponent.activeCards]) {
				if (card !== deployedCard) {
					eventQueue.splice(1,0,new TriggerCardEvent( card, "greet", deployedCard ))
				}
			}


			let handDiv = document.getElementById(this.player === this.player.cardGame.player1?"p1-hand":"p2-hand")

			let shadowDiv = document.createElement("div")
			shadowDiv.style.height = this.player.playerKind==="Human"?"150px":"90px"

			let shadowDiv2 = document.createElement("div")
			shadowDiv2.style.height = "150px"

			/* add the shadow to the active cards */
			document.getElementById(this.player === this.player.cardGame.player1?"p1-deployed-cards":"p2-deployed-cards").append(shadowDiv2)

			/* remove the card from the hand and replace it with the shadow */
			this.divFromHand = handDiv.children[this.num]
			let rect = this.divFromHand.getBoundingClientRect()
			handDiv.replaceChild(shadowDiv, this.divFromHand)

			/* add the card to the screen as a free floating object */
			document.body.appendChild(this.divFromHand)
			this.divFromHand.style.position = "absolute"
			this.divFromHand.style.top = rect.top + "px"
			this.divFromHand.style.left = rect.left + "px"

			/* calculate the vector of the deployed card's movement */
			let newRect = shadowDiv2.getBoundingClientRect()
			let dX = ( newRect.left - rect.left ) - 50
			let dY =  newRect.top - rect.top
			// if (this.player === this.player.cardGame.player2) dY += 15
			/* trigger the card to float to its spot on the board */
			this.divFromHand.animate([
				{ transform: 'translateY(0)'},
				{ transform: `translateY(${dY}px) translateX(${dX}px)`},
			],{
				duration: animTime,
				easing: 'ease-in-out',
				iterations: 1,
				fill: 'forwards'
			})

			/* trigger the card to grow */
			if (this.player === this.player.cardGame.player2) {
				this.divFromHand.animate([
					{ width: "50px", height: "90px" },
					{ width: "100px", height: "150px" },
				],{
					duration: animTime,
					easing: 'ease-in-out',
					iterations: 1,
					fill: 'forwards'
				})
			}

			/* trigger the shadow card to shrink */
			shadowDiv.animate([
				{ width: this.player === this.player.cardGame.player1?'100px':'50px'},
				{ width: '0'},
			],{
				duration: animTime,
				easing: 'ease-in-out',
				iterations: 1,
				fill: 'forwards'
			})

			/* trigger the other shadow card to grow */
			shadowDiv2.animate([
				{ width: '0'},
				{ width: '100px'},
			],{
				duration: animTime,
				easing: 'ease-in-out',
				iterations: 1,
				fill: 'forwards'
			})

		}

		super.process(deltaTime)

		if (this.age > animTime) {
			game.renderer.renderBoard()
			eventQueue.splice(0,1)
		}
	}
}

export class TriggerCardEvent extends GamePlayEvent {
	constructor(triggeredCard, triggerKind, triggerArg=null) {
		super()
		this.kind = "trigger-card"

		this.triggeredCard = triggeredCard
		this.triggerKind = triggerKind
		this.triggerArg = triggerArg
	}
	process(deltaTime){
		// console.log(`${e.triggeredCard.type.kind} card triggered! trigger kind: ${e.triggerKind}`)
		let newEvents = []

		for (let trigger of this.triggeredCard.triggers || []) { // this || check makes sure that if e.triggeredCard is a player, and thus .triggers is null, iterate over an empty list instead of null to prevent crash
			if (trigger.kind === this.triggerKind && (!this.triggerArg || cardMatchesTargets( this.triggerArg, trigger.targets, this.triggeredCard.owner ) )  ) { // TODO fix this shit
				console.log(`matching trigger found on card! ${this.triggeredCard.type.kind} ${this.triggerKind}`)
				for (let effect of trigger.effects) {
					console.log(`${effect.kind} effect queued...`)
					newEvents.push(
						new GatherTargetsEvent(this.triggeredCard, effect),
						new AnimateEffectEvent(this.triggeredCard, effect)
					)
				}
			}
		}
		eventQueue.splice(0,1)
		eventQueue = [...newEvents, ...eventQueue]
	}
}

export class GatherTargetsEvent extends GamePlayEvent {
	constructor(originator, effect) {
		super()
		this.kind = "gather-targets"

		this.originator = originator
		this.effect = effect
	}
	process(deltaTime){
		if (this.state === "in-progress") return;

		this.state = "in-progress"
		// console.log(`${this.originator.owner.name} gather targets for ${this.effect.kind}`)
		if (!this.effect.selection) {
			// console.log("no selection required, skipping...")
			eventQueue.splice(0,1)
			return
		}

		switch( this.effect.selection.kind ) {
			case "specified":
			case "split among":
			{

				if (this.originator.owner.playerKind === "Human")
				{
					this.originator.div?.animate([
						{ boxShadow: "0px 0px 75px 5px rgba(45,255,196,0.0)" },
						{ boxShadow: "0px 0px 75px 5px rgba(45,255,196,0.9)" },
					],{
						duration: 125,
						easing: 'ease-in-out',
						iterations: 1,
						fill: 'forwards'
					});
					eventQueue[1].skipFadeIn = true;
				}

				const candidates = getSelectionCandidates(this.effect.selection, this.originator)

				this.originator.owner.selectFromCandidates(this.effect.selection.kind==="split among"?99 : 1, candidates, (targets)=>{
					eventQueue.splice(0,1)
					eventQueue[0].targetList = targets
				})
			}
				break;
			case "random":
			{
				const candidates = getSelectionCandidates(this.effect.selection, this.originator)
				eventQueue.splice(0,1)
				eventQueue[0].targetList = [ candidates[ randomInt( Math.random, 0, candidates.length - 1 ) ] ]
			}
				break;
			case "each":
			{
				const candidates = getSelectionCandidates(this.effect.selection, this.originator)
				eventQueue.splice(0,1)
				eventQueue[0].targetList = candidates
			}
				break;

			case "self":
			{
				eventQueue.splice(0,1)
				if (this.originator.type.kind === "spell") {
					eventQueue[0].targetList = [this.originator.owner]
				} else {
					eventQueue[0].targetList = [this.originator]
				}
			}
				break;
			default:
				console.log(`unknown selection mode! ${this.effect.selection.kind}`)
				break;
		}

	}
}

export class AnimateEffectEvent extends GamePlayEvent {
	constructor(originator, effect) {
		super()
		this.kind = "animate-effect"

		this.originator = originator
		this.targetList = [] // will be filled when a GatherTargetsEvent runs beforehand
		this.effect = effect
	}
	process(deltaTime){

		if (this.state === "hasnt-started") {

			/* skip animating effects that have no targets/do nothing */
			if (this.effect.kind !== "deploySubcard" && this.targetList.length === 0) {
				eventQueue.splice(0,1);
				return;
			}

			/* glow animation around the card from which the effect originates */
			if (this.skipFadeIn)
				this.originator.div?.animate([
					{ boxShadow: "0px 0px 75px 5px rgba(45,255,196,0.9)" },
					{ boxShadow: "0px 0px 75px 5px rgba(45,255,196,0.0)" },
				],{
					duration: 1000,
					easing: 'ease-in-out',
					iterations: 1,
					fill: 'forwards'
				})
			else
				this.originator.div?.animate([
					{ boxShadow: "0px 0px 75px 5px rgba(45,255,196,0.0)" },
					{ boxShadow: "0px 0px 75px 5px rgba(45,255,196,0.9)" },
					{ boxShadow: "0px 0px 75px 5px rgba(45,255,196,0.0)" },
				],{
					duration: 1000,
					easing: 'ease-in-out',
					iterations: 1,
					fill: 'forwards'
				})

			for (let target of this.targetList) {
				target.div?.animate([
					{ boxShadow: "0px 0px 75px 5px rgba(255,49,196,0.0)" },
					{ boxShadow: "0px 0px 75px 5px rgba(255,49,196,0.9)" },
					{ boxShadow: "0px 0px 75px 5px rgba(255,49,196,0.0)" },
				],{
					duration: 1000,
					easing: 'ease-in-out',
					iterations: 1,
					fill: 'forwards'
				})
			}

			this.state = "in-progress"
			// console.log(`animate-effect ${this.effect.kind} ${this.targetList[0]?.type.kind || "none"}...`)
			let amount = this.effect.amount
			if (this.effect.kind !== "deploySubcard") {
				if (this.effect.selection.kind === "split among") {
					amount /= this.targetList.length
				}
			}
			switch (this.effect.kind) {

				case "attack":
					for (let target of this.targetList) {
						target.attack(this.originator, amount)
					}
					break;
				case "heal":
					for (let target of this.targetList) {
						target.health += amount
					}
					break;
				case "defend":

					for (let target of this.targetList) {
						target.shield += amount
					}
					break;
				case "surge":

					for (let target of this.targetList) {
						target.mana += amount

					}
					break;
				case "decay":
					for (let target of this.targetList) {
						target.mana -= amount
						if (target.mana <= 0) {target.fizzle()}
					}
					break;
				case "destroy": // can trigger: EXIT, GRIEVE
					for (let target of this.targetList) {
						target.fizzle()
					}
					break;
				case "draw":
					for (let target of this.targetList) {
						if (target.type.kind !== "player") continue;
						target.hand.push(...target.deck.drawCards(amount))
					}
					break;
				case "discard":
					for (let target of this.targetList) {
						if (target.type.kind !== "player") continue;
						for (let i = Math.min(target.hand.length-1, this.effect.amount); i>0; i--) {
							target.discard.placeCards([target.hand.pop()])
						}
					}
					break;
				case "deploySubcard": // can trigger: GREET, ENTRY
					console.log(`DEPLOYING SUBCARD..? ${this.effect.card.type.kind}`)
					this.effect.card.isSubcard = true
					let subcard = new DeployedCard(this.effect.card , this.originator.owner)
					this.originator.owner.activeCards.push(subcard)

					for (let card of [...this.originator.owner.activeCards, ...this.originator.owner.opponent.activeCards]) {

						eventQueue.splice(1,0,new TriggerCardEvent( card, "greet", subcard ))
					}

					eventQueue.splice(1,0,new TriggerCardEvent(subcard,"entry"))
					game.renderer.renderBoard()
					subcard.owner = this.originator.owner
					break;

			}
			this.state = "in-progress"
		}

		super.process(deltaTime)

		if (this.age > 1000) eventQueue.splice(0,1)

	}
}

export class ReturnControlEvent extends GamePlayEvent {
	constructor() {
		super()
		this.kind = "return-control"
	}
	process(deltaTime){
		console.log("return control")
		eventQueue.length=0;
		game.renderer.renderBoard()
		game.cardGame.currentPlayer.doTurn()
	}
}

export function renderQueueHTML() {
	let html = ""
	return html; // disabled
	for (let e of eventQueue){
		html += `
		<div>${e.kind}</div>
		`
	}

	return html;

}

export let eventQueue = []

let lastTime = null

function resolveLoop(timestamp) {

	if (!lastTime) lastTime = timestamp; 
	const deltaTime = (timestamp - lastTime);
	lastTime = timestamp;

	requestAnimationFrame(resolveLoop)

	let e = eventQueue[0]
	if (!e) return
	e.process(deltaTime)

}

resolveLoop()



