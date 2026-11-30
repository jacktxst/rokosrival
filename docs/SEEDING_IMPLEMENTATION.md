# Seeding System Implementation

## Overview
This document describes the reproducible randomness system implemented in Roko's Rival. The system uses a "master" seed (seed for the "entire run") to generate independent RNG queues for different aspects of gameplay to different aspects of gameplay (such as Card Generation) remain independent from others (i.e. the number of times a "Random" selection occurs does not affect the text on the next card generated)

## Architecture

### Master Seed
- User-provided seed from the main menu (12 characters max, 0-9 and A-Z only)
- If not provided, a random seed is generated automatically
- Stored in `gameState.rng.master.seed`

### GameRNG Class (src/GameRNG.js)

Implements a seeded random number generator with the following features:
- Uses Linear Congruential Generator (LCG) algorithm
- Takes a string seed and maintains internal state counter
- Each call to `random()` increments the state

**Methods:**
- `random()` - Returns decimal 0-1
- `generateSeed()` - Generates new 12-char seed for sub-generators
- `randInt(int1, int2)` - Random integer between two values (inclusive)
- `pick(array, maxSubset)` - Random subset of array

### Independent RNG Instances
From the master seed, several independent RNG streams are derived:

1. **cardGen** 
   - not DIRECTLY used for generating card properties.
   - Used to generate the seed of a new RNG stream each time cards are generated.
   - The new stream is used to determine card properties.

2. **deckAssembly**
   - Used by the card Library to randomly pick a subset of its cards as a deck
   
3. **shuffling**
   - Initial deck shuffle at game start
   - Should be used any other time we shuffle a deck

4. **selection** 
   - Used for the selection mode "RANDOM" to decide which random target is selected

5. **ai**
   - Used for when the AI Bot opponent player performs target selection




