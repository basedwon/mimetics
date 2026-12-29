// test/unit/file-reader.test.js

const assert = require('assert')
const Mimetics = require('../../lib/mimetics')
const { readFixture, testFiles } = require('../helpers/fixtures')
const { withFileReader } = require('../fakes/file-reader')

const file = (name, fixture) => ({
  name, bytes: Uint8Array.from(readFixture(fixture)).buffer,
})
describe('FileReader adapter', () => {
  it('reads FileReader output and preserves filename metadata', async () => {
    const result = await withFileReader(() =>
      Mimetics.fromFile(file('picture.PNG', 'image.png')))
    expect(result.type).to.equal('png')
    expect(result.name).to.equal('picture.PNG')
    expect(result.ext).to.equal('PNG')
    expect(result.slug).to.equal('picture')
  })
  for (const { filename, expected } of testFiles) {
    it(`identifies ${filename} through the FileReader adapter`, async () => {
      const result = await withFileReader(() =>
        Mimetics.fromFile(file(filename, filename)))
      expect(result.tag).to.equal(expected.tag)
      expect(result.type).to.equal(expected.type)
      expect(result.mime).to.equal(expected.mime)
      expect(result.name).to.equal(filename)
      expect(result.ext).to.equal(filename.split('.').length > 1 ?
        filename.split('.').pop() : '')
    })
  }
  it('returns detection without inventing a filename for bare blobs',
    async () => {
      const result = await withFileReader(() =>
        Mimetics.fromFile(file(undefined, 'image.png')))
      expect(result.type).to.equal('png')
      expect(result).not.to.have.property('name')
    })
  it('preserves relative path metadata when no name is present', async () => {
    const input = file(undefined, 'image.png')
    input.webkitRelativePath = 'folder/mismatched.docx'
    const result = await withFileReader(() => Mimetics.fromFile(input))
    expect(result.type).to.equal('png')
    expect(result.path).to.equal(input.webkitRelativePath)
    expect(result.ext).to.equal('docx')
  })
  it('propagates a FileReader error rather than guessing a type', async () => {
    const error = new Error('Read failed')
    await withFileReader(() =>
      assert.rejects(Mimetics.fromFile({ error }), caught => caught === error))
  })
})
