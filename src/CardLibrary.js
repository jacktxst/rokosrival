/*
  The card library represents the entire universe of cards that currently exist.
  New cards should be generated at the beginning of each "Ante."
  The player and enemy decks must be a random subset of the card library.
*/
import { CardDeck } from "./CardDeck.js";

export class CardLibrary {
  constructor({cards = [], rng} = {}) {
    this.rng = rng;
    this.cards = cards;
  }

  /* Randomly chooses n cards from the existing card library to form a deck. May contain repeats. */
  getRandomDeck(n){
    let deck = [];
    for (let i=0; i<n; i++) { 
      let cardIndex = this.rng.randInt(0, this.cards.length - 1);
      deck.push(this.cards[cardIndex]); 
    }
    return new CardDeck(deck);
  }

}