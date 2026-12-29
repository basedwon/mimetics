// test/unit/async-identification.test.js

const Mimetics = require('../../lib/mimetics')
const { fs, path, fixturesDir, testFiles, asyncFiles } = require('../helpers/fixtures')
const zipFiles = new Set(['compressed.zip', 'epub.epub'])

describe('parseAsync()', () => {
  testFiles.filter(({ filename }) => !zipFiles.has(filename)).forEach(({ filename, expected }) => {
    it(`should correctly identify ${filename}`, async () => {
      const filePath = path.join(fixturesDir, filename)
      const buffer = fs.readFileSync(filePath)
      const result = await Mimetics.parseAsync(buffer)
      if (expected) {
        expect(result).to.be.an('object')
        expect(result.tag).to.equal(expected.tag)
        expect(result.type).to.equal(expected.type)
        if (Array.isArray(result.ext)) expect(result.ext).to.include(expected.ext)
        else expect(result.ext).to.equal(expected.ext)
        expect(result.mime).to.equal(expected.mime)
      } else {
        expect(result).to.be.null
      }
    })
  })
})
