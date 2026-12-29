// test/unit/inputs.test.js

const Mimetics = require('../../lib/mimetics')
const { fs, path, fixturesDir, readFixture, expectType } = require('../helpers/fixtures')

describe('byte inputs and result contracts', () => {
  const png = readFixture('image.png')
  it('detects PNG ArrayBuffers synchronously and asynchronously', async () => {
    const arrayBuffer = png.buffer.slice(
      png.byteOffset,
      png.byteOffset + png.byteLength
    )
    expectType(Mimetics.parse(arrayBuffer), 'png')
    expectType(await Mimetics.parseAsync(arrayBuffer), 'png')
  })

  it('detects JavaScript Uint8Arrays synchronously and asynchronously', async () => {
    const input = new Uint8Array(fs.readFileSync(
      path.join(fixturesDir, 'code.js')
    ))
    expectType(Mimetics.parse(input), 'javascript')
    expectType(await Mimetics.parseAsync(input), 'javascript')
  })

  it('detects sliced Uint8Array views', async () => {
    const input = new Uint8Array([0, ...png, 0]).subarray(1, png.length + 1)
    expectType(Mimetics.parse(input), 'png')
    expectType(await Mimetics.parseAsync(input), 'png')
  })

  it('preserves direct and fallback response shapes', async () => {
    const rawKeys = ['ext', 'id', 'magic', 'mime', 'pattern', 'tag', 'type']
    const responseKeys = ['ext', 'exts', 'mime', 'tag', 'type']
    const unknown = Buffer.from('unknown')

    expect(Object.keys(Mimetics.parse(png)).sort()).to.deep.equal(rawKeys)
    expect(Object.keys(Mimetics.parseSync(png)[0]).sort())
      .to.deep.equal(rawKeys)
    expect(Object.keys(await Mimetics.parseAsync(png)).sort())
      .to.deep.equal(responseKeys)
    expect(Object.keys(Mimetics.parse(unknown)).sort())
      .to.deep.equal(responseKeys)
    expect(Object.keys(Mimetics.parseSync(unknown)[0]).sort())
      .to.deep.equal(responseKeys)
    expect(Object.keys(await Mimetics.parseAsync(unknown)).sort())
      .to.deep.equal(responseKeys)
  })

  it('rejects invalid parse inputs', () => {
    const invalidInputs = [null, undefined, 'text', {}, []]
    invalidInputs.forEach((input) => {
      expect(() => Mimetics.parse(input)).to.throw('Invalid input')
    })
  })
})
