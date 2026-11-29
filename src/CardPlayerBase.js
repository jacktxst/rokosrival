/*

	[CardPlayer] <-> [CardGame] <-> [CardPlayer]

*/
import { DeployedCard } from './DeployedCard.js'
import {TriggerCardEvent, ReturnControlEvent, eventQueue, DeployCardEvent, clearEvents} from './ResolveCardPlay.js'
import { CardDeck } from './CardDeck.js'
import {endGame} from "./views/GameOver.js";
import { Selection, Targets } from './CardDefinitions.js';

export class CardPlayerBase {

	constructor(args) {

		this.name        = args.name || "Default Name"
		this.deck        = args.deck || new CardDeck()
		this.discard     = args.discard || new CardDeck()
		this.cardGame    = args.game || null
		this.activeCards = []
		this.opponent = null
		this.type = { kind: "player" }

	}

	/** called by CardGame when the game begins */
	beginGame() {

		this.health = 100
		this.baseMana = 100
		this.shield = 0
		this.mana = this.baseMana
		this.deck.unshuffleCards()
		this.deck.shuffleCards()
		this.hand = this.deck.drawCards(5)
	}

	/*
	==================================================================================
		deployCardFromHand(i : int, func : Callable)
	==================================================================================
		i: the index of the card in the player's hand to be played
		
		func: a callback function which will be called once all the animations
		from playing this card are finished
	==================================================================================
		this function incurs the cost of a card,
		deploys the card to the board,
		triggers the card's ENTRY trigger,
		triggers any applicable GREET triggers, (TODO not yet implemented)
		removes card from hand and draws,
		reshuffles if necessary,
		plays an animation,
		re-renders the board,
		then returns control to the player so they can play more cards.

		this function can result in player death if they are out of
		cards and have already reshuffled. (TODO not yet implemented)
	==================================================================================
	*/
	deployCardFromHand(i, func) {

		let card = this.hand[i]

		if (card.arcane) {
			for (let fieldCard of this.activeCards) {
				if (fieldCard.arcane) {
					eventQueue.push(
						new ReturnControlEvent()
					)
					return
				}
			}
		}

		for (let cost of card.costs) {	
			if (cost.kind === "payMana") {
				if (this.mana < cost.amount) {
					return
				} else {
					this.mana -= cost.amount
				}
			}
			if (cost.kind === "payLife") {
				if (this.health < cost.amount) {
					return
				} else {
					this.health -= cost.amount
				}
			}
			if (cost.kind === "paySacrifice") { // select sacrifice from between hand and friendly active cards
				if (this.hand.length + this.activeCards.length < cost.amount) {
					return
				} else {
					const candidates = getSelectionCandidates(
						new Selection("sacrifice",
							new Targets("any", "sacrifice")
						 ), this.originator)
					
					this.originator.owner.selectFromCandidates(cost.amount, candidates, (targets)=>{
						eventQueue.splice(0,1)
						eventQueue[0].targetList = targets
					})
				}
			}
		}

		this.played_card_i = i
		this.played_card = this.hand[i]
		


		eventQueue.push(
			new DeployCardEvent(i,this) // deploy card logic actually handled by this event
		)

		eventQueue.push(
			new ReturnControlEvent()
		)

		this.view.renderBoard()

	}

	attack(attacker, damage) {
		if (this.shield !== 0) { // got a weird error message: cant read .shield from undefined
			if (this.shield < damage) {
				damage -= this.shield
				this.shield = 0
			} else {
				this.shield -= damage
				damage = 0
			}
		}
		this.health -= damage;
		for (let card of this.activeCards) {
			if (card.type.kind === "spell") {
				eventQueue.splice(1,0, new TriggerCardEvent(card, "thorn", attacker))
			}
		}
		if (this.health <= 0) {
			this.fizzle()
		}
	}

	fizzle() {
		clearEvents()
		endGame(this.opponent)
	}

}