
import { CardLibrary } from './CardLibrary.js'
import { CardDeck } from './CardDeck.js'
import { GameRNG } from './GameRNG.js'
import { CardGenerator } from './CardGeneratorProcedural.js'

/*

	Holds the state of an entire 
	Roko's Rival game, not just 
	one match. This is the data 
	that will be saved and loaded 
	once that's implemented.

*/

export class GameState {
	constructor({ 
		// destructured parameters
		masterSeed = null,
		matchNumber = 0,
		playerDeck = null,
		rngStates = {
			master: null,
			cardGen: null,
			shuffling: null,
			selection: null,
			deckAssembly: null,
			ai: null
		},
	} = {}) {

		/* Initialize the game state with the provided parameters or defaults */

		// initialize the RNG streams with the provided states or new seeds
		this.rng = {
			master: new GameRNG(masterSeed ?? this.randomMasterSeed(), rngStates.master ?? 0),
			cardGen: null,
			shuffling: null,
			selection: null,
			deckAssembly: null,
			ai: null
		};

		// initialize the other RNG streams using seeds generated from the master RNG
		for (let key in this.rng) {
			if (key !== 'master') {
				// generate a seed for each stream using the master RNG, and the state from rngStates if provided
				this.rng[key] = new GameRNG(this.rng.master.generateSeed(), rngStates[key] ?? 0);
			}
		}

		// initialize other game state properties with defaults or provided values
		this.matchNumber = matchNumber;
		this.currentState = "";
		this.currentGameView = null;

		this.cardGenerator = new CardGenerator({
			rng: new GameRNG(this.rng.cardGen.generateSeed()),
		});

		this.cardLibrary = new CardLibrary({ 
			rng: this.rng.deckAssembly,
			cards: this.makeCards(100)
		});

		this.playerDeck = this.cardLibrary.getRandomDeck(50);
	}

	// uses the cardGen RNG stream to create
	// a new RNG with a new seed, and uses it to generate
	// the specified number of cards using the card generator.
	makeCards(numCards, state = 0) {
		let cardSeed = this.rng.cardGen.generateSeed();
		let cardStream = new GameRNG(cardSeed, state);
		this.cardGenerator.rng = cardStream;
		this.cardGenerator.scaling = this.matchNumber; // TODO: scale card generation based on the current match number		

    	let newCards = [];
		for (let i = 0; i < numCards; i++) { 
			newCards.push(
				this.cardGenerator.generateCard()
			); 
		}

		return newCards;
	}

	// this function should only be used to generate a random master seed when the user doesn't provide one
	randomMasterSeed() {
		const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'
		let seed = ''
		for (let i = 0; i < 12; i++) {
			seed += chars[Math.floor(Math.random() * chars.length)]
		}
		return seed
	}

	loadSaveData() {
		const savedGame = localStorage.getItem("savedGame")
		if(savedGame) {
			const data = JSON.parse(savedGame)
			this.matchNumber = data.matchNumber
			this.currentState = data.currentState
			// Load other necessary properties as needed
		}
	}
	
	hasSavedGame() {
		return localStorage.getItem("savedGame") !== null
	}
}

export let gameState = null;