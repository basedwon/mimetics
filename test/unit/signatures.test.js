// test/unit/signatures.test.js

const Mimetics = require('../../lib/mimetics')
const { expectType } = require('../helpers/fixtures')

describe('signature matching boundaries', () => {
  const avi = Buffer.from([
    0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0,
    0x41, 0x56, 0x49, 0x20,
  ])
  it('detects RIFF AVI headers synchronously and asynchronously', async () => {
    expectType(Mimetics.parse(avi), 'avi')
    expectType(await Mimetics.parseAsync(avi), 'avi')
  })

  it('requires all magic bytes, including trailing wildcards', () => {
    expect(Mimetics.magicMatch([1, '*'], Uint8Array.of(1))).to.equal(false)
    expect(Mimetics.magicMatch([], Uint8Array.of(1))).to.equal(false)
    expect(Mimetics.magicMatch([1, '*'], Uint8Array.of(1, 2).buffer))
      .to.equal(true)
  })

  it('distinguishes MP4 and QuickTime by major brand', async () => {
    const header = (size, brand) => Buffer.concat([
      Buffer.from([0, 0, 0, size]), Buffer.from('ftyp' + brand),
    ])
    for (const size of [20, 24, 28, 32]) {
      expectType(Mimetics.parse(header(size, 'isom')), 'mp4')
      expectType(Mimetics.parse(header(size, 'qt  ')), 'quicktime')
    }
    expectType(await Mimetics.parseAsync(header(28, 'mp42')), 'mp4')
    expectType(Mimetics.parse(header(20, 'avif')), 'text')
    expectType(Mimetics.parse(header(28, '')), 'text')
  })

  it('recognizes XML declarations without confusing ordinary text', () => {
    expectType(Mimetics.parse(Buffer.from('<?xml version="1.0"?>')), 'xml')
    expectType(Mimetics.parse(Buffer.from('XML is a markup language')), 'text')
  })
})
