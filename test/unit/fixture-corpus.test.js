// test/unit/fixture-corpus.test.js

const Mimetics = require('../../lib/mimetics')
const definitions = require('../../lib/definitions')
const fixtureCases = require('../helpers/fixture-cases')
const { load, verify, isZip } = require('../helpers/corpus')

describe('independent byte identification corpus', () => {
  verify(fixtureCases.filter(row => !isZip(row)))
  it('exercises every definition through independent fixture candidates', () => {
    const covered = new Set()
    for (const row of fixtureCases) {
      const { bytes, hint } = load(row)
      for (const candidate of Mimetics.parseSync(bytes, hint)) {
        if (definitions.includes(candidate)) covered.add(candidate)
      }
    }
    expect(definitions).to.have.lengthOf(66)
    expect(definitions.filter(def => !covered.has(def))
      .map(def => def.type)).to.deep.equal([])
  })
})
