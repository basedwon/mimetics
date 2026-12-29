// lib/mimetics.js

const JSZip = require('jszip')
const fileDefinitions = require('./definitions')
const { CONSTANTS, ERRORS } = require('./constants')

class Mimetics {
  /**
   * Initializes a singleton instance of Mimetics.
   * @param {Array<Object>} customDefinitions - Optional array of custom definitions to add.
   * @param {Object} scoringValues - Custom scoring values for different detection methods.
   * @returns {Mimetics} - Singleton instance of Mimetics class
   */
  constructor(
    customDefinitions = [],
    scoringValues = {
      magic: CONSTANTS.MAGIC_NUMBER_SCORE,
      content: 1,
      fileExtension: 1,
      zipHeader: CONSTANTS.ZIP_HEADER_SCORE,
    }
  ) {
    if (Mimetics.instance) {
      if (customDefinitions.length)
        Mimetics.instance.addDefinitions(customDefinitions)
      return Mimetics.instance
    }

    this.fileDefinitions = fileDefinitions
    if (customDefinitions.length) this.addDefinitions(customDefinitions)

    this.scoringValues = scoringValues

    Mimetics.instance = this
  }

  /**
   * Initializes the scores for each file definition.
   * Sets the score of each file definition to 0.
   * 
   * @method initScores
   * @memberof Mimetics
   */
  initScores() {
    return this.fileDefinitions.reduce((scores, def) => {
      scores[def.id] = 0

      return scores
    }, {})
  }

  /**
   * Adds custom file definitions.
   * @param {Array<Object>} definitions - Array of custom definitions to add.
   */
  addDefinitions(definitions) {
    if (!Array.isArray(definitions)) definitions = [definitions]
    this.fileDefinitions.push(
      ...definitions.map((def) => {
        if(!def.id) def.id = Symbol(def.type)

        return def
      })
    )
  }

  /**
   * Parses the buffer synchronously and returns the first matching file type.
   * @param {Uint8Array|ArrayBuffer} buffer - The file buffer to parse.
   * @param {string} name - Optional name of the file.
   * @returns {Object} - File type object or generic text fallback.
   */
  parse(buffer, name) {
    const results = this.parseSync(buffer, name)
    return results[0] || null
  }

  /**
   * Parses the buffer and returns all matching file types.
   * @param {Uint8Array|ArrayBuffer} buffer - The file buffer to parse.
   * @param {string} name - Optional name of the file.
   * @returns {Array<Object>} - List of matching file types.
   */
  parseSync(buffer, name) {
    buffer = this.normalizeBuffer(buffer)
    const scores = this.initScores()
    this.calculateTotalScore(buffer, name, scores)

    const matches = this.fileDefinitions.filter((def) => scores[def.id] > 0)

    return matches.length
      ? this.sortMatches(matches, scores)
      : [this.defaultResponse()]
  }

  /**
   * Parses the buffer asynchronously, analyzing ZIP contents if necessary.
   * @param {Uint8Array|ArrayBuffer} buffer - The file buffer to parse.
   * @param {string} name - Optional name of the file.
   * @returns {Promise<Object>} - Promise resolving to a file type object.
   */
  async parseAsync(buffer, name) {
    buffer = this.normalizeBuffer(buffer)
    const scores = this.initScores()
    this.calculateTotalScore(buffer, name, scores)

    const matches = this.fileDefinitions.filter((def) => scores[def.id] > 0)
    const results = matches.length
      ? this.sortMatches(matches, scores)
      : [this.defaultResponse()]
    const winner = results[0]

    if (winner.zipped && this.hasZipMagic(buffer)) {
      const zipMatches = await this.analyzeZipContents(buffer, results, scores)
      return this.buildResponse(this.sortMatches(zipMatches, scores)[0])
    }
    return this.buildResponse(winner)
  }

  /**
   * Calculates scores based on the provided buffer and name.
   *
   * @param {Uint8Array} buffer - The buffer containing the data to be scored.
   * @param {string} name - Optional. The name associated with the data to be scored.
   */
  calculateTotalScore(buffer, name, scores) {
    this.scoreByMagicNumber(buffer, scores)
    this.scoreByContent(buffer, scores)
    if (name) this.scoreByName(name, scores)
  }

  /**
   * Matches a buffer against a specified magic byte sequence.
   * @param {Array<number>|Array<Array<number>>} magic - Expected magic byte(s).
   * @param {Uint8Array|ArrayBuffer} buffer - The buffer to match against.
   * @returns {boolean} - True if magic bytes match, otherwise false.
   */
  magicMatch(magic, buffer) {
    if (Array.isArray(magic[0]))
      return magic.some((arr) => this.magicMatch(arr, buffer))
    if (buffer instanceof ArrayBuffer) buffer = new Uint8Array(buffer)
    if (!magic.length || buffer.length < magic.length) return false
    for (let index = 0; index < magic.length; index++) {
      const magi = magic[index]
      const buff = buffer[index]
      if (magi !== "*" && magi !== buff) return false
    }
    return true
  }

  /**
   * Scores file type based on magic numbers within the buffer.
   * @param {Uint8Array|ArrayBuffer} buffer - The file buffer.
   */
  scoreByMagicNumber(buffer, scores) {
    this.fileDefinitions.forEach((def) => {
      if (def.magic && this.magicMatch(def.magic, buffer)) {
        scores[def.id] += this.scoringValues.magic
      }
    })
  }

  /**
   * Sorts matches by their score in descending order.
   * @param {Array<Object>} matches - List of matches to sort.
   * @returns {Array<Object>} - Sorted matches.
   */
  sortMatches(matches, scores) {
    return matches.sort((a, b) => scores[b.id] - scores[a.id])
  }

  /**
   * Analyzes ZIP contents for matching definitions based on required internal files.
   * @param {Uint8Array|ArrayBuffer} buffer - The ZIP file buffer.
   * @param {Array<Object>} matches - List of initial matches to verify.
   * @returns {Promise<Array<Object>>} - Array of verified matches with updated scores.
   */
  async analyzeZipContents(buffer, matches, scores) {
    const zip = await JSZip.loadAsync(buffer)
    const verified = []
    for (const match of matches.filter((def) => def.zipped)) {
      const rules = typeof match.zipped === "string"
        ? [match.zipped]
        : match.zipped
      if (rules === true) verified.push(match)
      else if (Array.isArray(rules) && rules.length &&
        rules.every((rule) => !!zip.file(rule))) {
        scores[match.id] += this.scoringValues.zipHeader
        verified.push(match)
      }
    }
    return verified.length ? verified : [this.defaultResponse()]
  }

  /**
   * Attempts to score file type based on content patterns.
   * @param {Uint8Array|ArrayBuffer} buffer - The file buffer.
   */
  scoreByContent(buffer, scores) {
    const content = this.decodeBufferToString(buffer)

    this.fileDefinitions
      .filter((def) => def.pattern && content.match(def.pattern))
      .forEach((def) => {
        scores[def.id] += this.scoringValues.content
      })
  }

  /**
   * Decodes a buffer into a string for pattern matching.
   * @param {Uint8Array|ArrayBuffer} buffer - The file buffer.
   * @returns {string} - Decoded string content.
   */
  decodeBufferToString(buffer) {
    const bytes = buffer.slice(0, CONSTANTS.BUFFER_CHECK_SIZE)
    return typeof window !== "undefined"
      ? new TextDecoder().decode(bytes)
      : Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength)
        .toString("utf8")
  }

  /**
   * Constructs a response object based on a file type definition.
   * @param {Object} definition - The file type definition.
   * @returns {Object|null} - Constructed response object, or null if no definition provided.
   */
  buildResponse(definition) {
    if (!definition) return null
    const { ext, mime, type, tag } = definition
    const exts = Array.isArray(ext)
      ? ext
      : typeof ext === "string"
      ? [ext]
      : []
    return {
      tag,
      type,
      ext: exts[0] || null,
      exts,
      mime,
    }
  }

  /**
   * Returns a default response, typically for unknown or generic text file types.
   * @returns {Object} - Default response object.
   */
  defaultResponse() {
    const definition = this.fileDefinitions.find((def) => def.type === "text")
    return this.buildResponse(definition)
  }

  /**
   * Validates the provided buffer to ensure it’s a valid file buffer.
   * @param {Uint8Array|ArrayBuffer} buffer - The buffer to validate.
   * @throws {Error} - Throws if buffer is invalid.
   */
  normalizeBuffer(buffer) {
    this.validateBuffer(buffer)
    return buffer instanceof ArrayBuffer ? new Uint8Array(buffer) : buffer
  }

  hasZipMagic(buffer) {
    return this.fileDefinitions.some((def) =>
      def.zipped && def.magic && this.magicMatch(def.magic, buffer)
    )
  }

  validateBuffer(buffer) {
    if (
      !buffer ||
      !(buffer instanceof Uint8Array || buffer instanceof ArrayBuffer)
    )
      throw new Error(ERRORS.INVALID_BUFFER)
  }

  /**
   * Parses a file name to extract metadata like extension and slug.
   * @param {string} filePath - Path or name of the file.
   * @returns {Object} - Object with parsed name, slug, path, and extension.
   */
  parseFileName(filePath) {
    const name = filePath.split(/[\\/]/).pop()
    const dot = name.lastIndexOf(".")
    const hasExt = dot > 0 && dot < name.length - 1
    const ext = hasExt ? name.slice(dot + 1) : ""
    const slug = hasExt ? name.slice(0, dot) : name
    return { name, slug, path: filePath, ext }
  }

  /**
   * Parses the file extension from a file path and recalculates the score for matching file definitions.
   * @param {string} filePath - The file path or name to parse.
   */
  scoreByName(filePath, scores) {
    const obj = this.parseFileName(filePath)
    if (!obj.ext) return
    const ext = obj.ext.toLowerCase()

    this.fileDefinitions
      .filter((def) =>
        Array.isArray(def.ext)
          ? def.ext.some(value =>
            typeof value === "string" && value.toLowerCase() === ext)
          : typeof def.ext === "string" && def.ext.toLowerCase() === ext
      )
      .forEach((def) => {
        scores[def.id] += this.scoringValues.fileExtension
      })
  }

  /**
   * Determines the file type based on the file extension from the file path.
   * Uses matches from parseFromName and builds a response object.
   * @param {string} filePath - The file path or name to parse.
   * @returns {Object} - File type definition object or default response if no match is found.
   */
  fromName(filePath) {
    const scores = this.initScores()
    this.scoreByName(filePath, scores)

    const matches = this.fileDefinitions.filter((def) => scores[def.id] > 0)
    if (matches.length === 1) {
      return this.buildResponse(matches[0])
    } else if (matches.length > 1) {
      return this.buildResponse(this.sortMatches(matches, scores)[0])
    } else {
      return this.defaultResponse()
    }
  }

  /**
   * Converts a file to a buffer asynchronously.
   * @param {File} file - The file object to read.
   * @returns {Promise<Uint8Array>} - Promise resolving to the file buffer.
   */
  async getBufferFromFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(new Uint8Array(reader.result))
      reader.onerror = () => reject(reader.error)
      reader.readAsArrayBuffer(file)
    })
  }

  /**
   * Determines file type from a file object by reading its buffer and name.
   * @param {File} file - The file object to analyze.
   * @returns {Promise<Object>} - Promise resolving to a file type definition.
   */
  async fromFile(file) {
    const buffer = await this.getBufferFromFile(file)
    const name = file.name || file.webkitRelativePath || null
    const obj = name ? this.parseFileName(name) : null
    const match = this.parse(buffer)
    return obj ? { ...match, ...obj } : { ...match }
  }
}

module.exports = new Proxy(Mimetics, {
  apply: (target, __, [buffer, name]) => new target().parse(
    buffer, typeof name === "string" ? name : undefined
  ),
  get(target, prop, receiver) {
    if (Reflect.has(target, prop)) return Reflect.get(target, prop, receiver)
    const mm = new target()
    if (typeof mm[prop] === "function") return mm[prop].bind(mm)
    return mm[prop]
  },
})
