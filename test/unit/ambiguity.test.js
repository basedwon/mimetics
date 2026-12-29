// test/unit/ambiguity.test.js

const Mimetics = require('../../lib/mimetics')
const { fs, path, fixturesDir, readFixture, expectType } = require('../helpers/fixtures')

describe('shared signatures and legacy ambiguity', () => {
  it('preserves actual shared-container ambiguity without name hints', () => {
    for (const file of ['video.webm', 'video.mkv']) {
      const bytes = fs.readFileSync(path.join(fixturesDir, file))
      expect(Mimetics.parseSync(bytes).map(def => def.type))
        .to.include.members(['mkv', 'webm'])
      expect(Mimetics.parse(bytes).type).to.equal('mkv')
    }
  })

  it('preserves legacy PowerShell extension limitation explicitly', () => {
    const bytes = fs.readFileSync(path.join(fixturesDir, 'sample.ps1'))
    expect(Mimetics.parse(bytes, 'sample.ps1').type).to.equal('text')
    expect(Mimetics.fromName('sample.ps1').type).to.equal('text')
  })

  // Characterize existing limitations; these are not desired outcomes.
  // Plan 02 owns the taxonomy and ambiguity corrections.
  it('records known legacy text and filename identification gaps', async () => {
    const rows = [
      ['other.json', undefined, 'text'],
      ['sample.yaml', undefined, 'text'],
      ['svg-prolog.svg', undefined, 'xml'],
      ['postscript.ps', 'postscript.ps', 'powershell'],
      ['echo-off.bat', 'echo-off.bat', 'swift'],
    ]
    for (const [file, name, type] of rows) {
      const bytes = fs.readFileSync(path.join(fixturesDir, file))
      expect(Mimetics.parse(bytes, name).type).to.equal(type)
      expect((await Mimetics.parseAsync(bytes, name)).type).to.equal(type)
    }
  })

  it('preserves intentional ambiguous outcomes', () => {
    expectType(Mimetics.parse(Buffer.from([0x1a, 0x45, 0xdf, 0xa3])), 'mkv')
    expectType(Mimetics.parse(
      Buffer.from([0x1a, 0x45, 0xdf, 0xa3]),
      'video.webm'
    ), 'webm')
    expectType(Mimetics.parse(Buffer.from([0xd0, 0xcf, 0x11, 0xe0])), 'word')
    expectType(Mimetics.parse(Buffer.from('%PDF')), 'pdf')
    expectType(Mimetics.parse(Buffer.from('unknown')), 'text')
  })
})
