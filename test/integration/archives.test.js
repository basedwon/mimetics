// test/integration/archives.test.js

const Mimetics = require('../../lib/mimetics')
const { fs, path, fixturesDir, testFiles, asyncFiles } = require('../helpers/fixtures')
const { readFixture, expectType } = require('../helpers/fixtures')
const zipFiles = new Set(['compressed.zip', 'epub.epub'])

describe('parseAsync()', () => {
  testFiles.filter(({ filename }) => zipFiles.has(filename)).concat(asyncFiles).forEach(({ filename, expected }) => {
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

describe('ZIP member inspection and overlapping requests', () => {
  const png = readFixture('image.png')
  it('qualifies mixed real files across overlapping async and sync calls',
    async () => {
      const rows = [
        ['word-doc.docx', 'word', 'wrong.xlsx'],
        ['spreadsheet.xlsx', 'excel', 'wrong.docx'],
        ['powerpoint.pptx', 'powerpoint', 'wrong.zip'],
        ['compressed.zip', 'zip', 'wrong.docx'],
        ['incomplete.docx', 'zip', 'wrong.docx'],
        ['image.png', 'png', 'wrong.docx'],
      ]
      const inputs = rows.map(([file, type, name]) => ({
        bytes: fs.readFileSync(path.join(fixturesDir, file)),
        type, name,
      }))
      const pending = inputs.map(({ bytes, name }) =>
        Mimetics.parseAsync(bytes, name))
      expect(Mimetics.parse(inputs[5].bytes).type).to.equal('png')
      const results = await Promise.all(pending)
      expect(results.map(result => result.type))
        .to.deep.equal(inputs.map(input => input.type))
    })
  it('keeps overlapping archive requests isolated', async () => {
    const zip = fs.readFileSync(path.join(fixturesDir, 'compressed.zip'))
    const pending = Mimetics.parseAsync(zip)
    expectType(Mimetics.parse(png, 'example.docx'), 'png')
    expectType(await pending, 'zip')
  })

  it('does not parse a PNG as an archive from its misleading name', async () => {
    expectType(await Mimetics.parseAsync(png, 'example.docx'), 'png')
  })

  it('rejects malformed ZIP payloads after a ZIP signature match', async () => {
    let error = null
    try {
      await Mimetics.parseAsync(fs.readFileSync(
        path.join(fixturesDir, 'truncated.zip')
      ))
    } catch (caught) {
      error = caught
    }
    expect(error).to.be.an('error')
  })
  it('requires ZIP member evidence despite misleading names', async () => {
    const rows = [
      ['compressed.zip', 'wrong.docx', 'zip'],
      ['word-doc.docx', 'wrong.xlsx', 'word'],
      ['incomplete.docx', 'wrong.docx', 'zip'],
    ]
    for (const [file, name, type] of rows) {
      const bytes = fs.readFileSync(path.join(fixturesDir, file))
      expectType(await Mimetics.parseAsync(bytes, name), type)
    }
  })
})
