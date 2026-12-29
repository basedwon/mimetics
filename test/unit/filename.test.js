// test/unit/filename.test.js

const Mimetics = require('../../lib/mimetics')
const { path, fixturesDir, testFiles, asyncFiles, expectType } =
  require('../helpers/fixtures')

describe('fromName()', () => {
  testFiles.concat(asyncFiles).forEach(({ filename, expected }) => {
    it(`should identify file type from name: ${filename}`, () => {
      const filePath = path.join(fixturesDir, filename)

      const result = Mimetics.fromName(filePath)

      if (expected) {
        expect(result).to.be.an('object')
        expect(result.tag).to.equal(expected.tag)
        if (Array.isArray(result.ext)) expect(result.ext).to.include(expected.ext)
        else expect(result.ext).to.equal(expected.ext)
        expect(result.mime).to.equal(expected.mime)
      } else {
        expect(result).to.be.null
      }
    })
  })
})

describe('filename hints', () => {
  it('honors name hints on the callable singleton', () => {
      const ebml = Buffer.from([0x1a, 0x45, 0xdf, 0xa3])
      expectType(Mimetics(ebml, 'CLIP.WEBM'), 'webm')
      expect(new Mimetics()).to.equal(new Mimetics())
    })

  it('handles case and filename boundaries', () => {
    expectType(Mimetics.fromName('IMAGE.PNG'), 'png')
    expectType(Mimetics.fromName('folder.png/file'), 'text')
    expectType(Mimetics.fromName('.png'), 'text')
    expectType(Mimetics.fromName('png'), 'text')
    expect(Mimetics.parseFileName('C:\\folder\\IMAGE.PNG')).to.deep.equal({
      name: 'IMAGE.PNG', slug: 'IMAGE',
      path: 'C:\\folder\\IMAGE.PNG', ext: 'PNG',
    })
  })
})
