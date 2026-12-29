// test/integration/fixture-corpus.test.js

const fixtureCases = require('../helpers/fixture-cases')
const { verify, isZip } = require('../helpers/corpus')

describe('independent ZIP and Office corpus', () => {
  verify(fixtureCases.filter(isZip))
})
