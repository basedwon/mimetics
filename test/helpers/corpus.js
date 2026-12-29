// test/helpers/corpus.js

const Mimetics = require('../../lib/mimetics')
const { readFixture, path } = require('./fixtures')
function load(row) {
  const [file, type, mime, evidence, name] = row
  const hint = evidence.includes('name') ? name || file : undefined
  const bytes = readFixture(file)
  return { file, type, mime, evidence, hint, bytes }
}

function verify(rows) {
  for (const row of rows) {
    const { file, type, mime, evidence, hint, bytes } = load(row)
    it(`${file} -> ${type} (${evidence}${hint ? ': ' + hint : ''})`,
      async () => {
        const direct = Mimetics.parse(bytes, hint)
        const candidates = Mimetics.parseSync(bytes, hint)
        const async = await Mimetics.parseAsync(bytes, hint)
        expect(direct).to.deep.equal(candidates[0])
        expect(async.type).to.equal(type)
        expect(async.mime).to.equal(mime)
        if (evidence === 'archive') {
          expect(direct.type).to.equal('zip')
        } else {
          expect(direct.type).to.equal(type)
          expect(direct.mime).to.equal(mime)
          expect(async.tag).to.equal(direct.tag)
        }
        if (hint) {
          expect(Mimetics.fromName(hint).type).to.equal(type)
          expect(async.exts).to.include(path.extname(hint).slice(1))
        }
      })
  }
}

const isZip = row => row[1] === 'zip' || row[3] === 'archive'
module.exports = { load, verify, isZip }
