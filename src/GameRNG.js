export class GameRNG {
	constructor(seed, state = 0) {
		this.seed = seed
		this.state = state
	}

	/**
	 * Converts the seed string to a numeric value for use in the LCG algorithm
	 */
	_seedToNumber() {
		let hash = 0
		for (let i = 0; i < this.seed.length; i++) {
			const char = this.seed.charCodeAt(i)
			hash = ((hash << 5) - hash) + char
			hash = hash & hash
		}
		return Math.abs(hash)
	}

	/**
	 * Linear Congruential Generator - produces a decimal between 0 and 1
	 * (basically a pseudo-random number generator based on the seed and state)
	 */
	random() {
		const seedNum = this._seedToNumber()
		const a = 1664525
		const c = 1013904223
		const m = 2 ** 32
		const x = (a * (seedNum + this.state) + c) % m
		this.state++
		return x / m
	}

	/**
	 * Returns a new random seed string based on the current seed and RNG state
	 */
	generateSeed() {
		const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'
		let newSeed = ''
		for (let i = 0; i < 12; i++) {
			const randomIndex = this.randInt(0, chars.length - 1)
			newSeed += chars[randomIndex]
		}
		return newSeed
	}

	/**
	 * Returns a random integer between int1 and int2 (inclusive)
	 */
	randInt(int1, int2) {
		const min = Math.min(int1, int2)
		const max = Math.max(int1, int2)
		return Math.floor(this.random() * (max - min + 1)) + min
	}

	/**
	 * returns a random subset array of the provided array with a random number of elements.
	 * ensures no duplicate elements are included in the subset.
	 * negative maxSubset will choose a number of elements to be UNselected from the array.
	 */
	pick(array, maxSubset = 1) {
		if(typeof array !== "object" || !Array.isArray(array)) {
			console.warn(`pick was called with a non-array value: "${array}"`)
			return []
		}
		if (!array || array.length === 0) {
			return []
		}
		
		// if maxSubset is negative, we exclude AT LEAST that many elements from the array.
		// e.g., maxSubset = -2 and array.length = 5 will result in maxSubset = 3
		// (meaning we will pick up to 3 elements from the array, therefore excluding 2 or more)
		maxSubset = maxSubset < 0 ? array.length + maxSubset : maxSubset
		
		// number of elements to ACTUALLY pick from the array
		const subsetSize = this.randInt(1, Math.min(maxSubset, array.length))
		
		// ensure the original array is not modified by working on a copy
		let arrayCopy = array.slice()
		
		// shuffle the array copy (this is called the Fisher-Yates algorithm)
		for (let i = arrayCopy.length - 1; i > 0; i--) {
			const j = this.randInt(0, i)
			[arrayCopy[i], arrayCopy[j]] = [arrayCopy[j], arrayCopy[i]]
		}

		// return the first subsetSize elements as the random subset
		return arrayCopy.slice(0, subsetSize)
	}
}
