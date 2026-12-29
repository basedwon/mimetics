// test/helpers/fixtures.js

const asyncFiles = [
  { filename: 'powerpoint.pptx',
    expected: { tag: 'office', type: 'powerpoint', ext: 'pptx',
      mime: 'application/vnd.openxmlformats-officedocument' }},
  { filename: 'spreadsheet.xlsx',
    expected: { tag: 'office', type: 'excel', ext: 'xlsx',
      mime: 'application/vnd.openxmlformats-officedocument' }},
  { filename: 'word-doc.docx',
    expected: { tag: 'office', type: 'word', ext: 'docx',
      mime: 'application/vnd.openxmlformats-officedocument' }},
]

const testFiles = [
  { filename: 'code.js',
    expected: { tag: 'code', type: 'javascript', ext: 'js', mime: 'application/javascript' } },
  { filename: 'compressed.zip',
    expected: { tag: 'compressed', type: 'zip', ext: 'zip', mime: 'application/zip' } },
  { filename: 'epub.epub',
    expected: { tag: 'compressed', type: 'zip', ext: 'zip', mime: 'application/zip' } },
  { filename: 'image.gif',
    expected: { tag: 'image', type: 'gif89a', ext: 'gif', mime: 'image/gif' } },
  { filename: 'image.jpeg',
    expected: { tag: 'image', type: 'jpeg', ext: 'jpg', mime: 'image/jpeg' } },
  { filename: 'webp.webp',
    expected: { tag: 'image', type: 'webp', ext: 'webp', mime: 'image/webp' } },
  { filename: 'image.png',
    expected: { tag: 'image', type: 'png', ext: 'png', mime: 'image/png' } },
  { filename: 'PDF.pdf',
    expected: { tag: 'image', type: 'pdf', ext: 'pdf', mime: 'application/pdf' } },
  { filename: 'RTF.rtf',
    expected: { tag: 'text', type: 'rtf', ext: 'rtf', mime: 'application/rtf' } },
  { filename: 'txt.txt',
    expected: { tag: 'text', type: 'text', ext: 'txt', mime: 'text/plain' } },
  { filename: 'unknown',
    expected: { tag: 'text', type: 'text', ext: 'txt', mime: 'text/plain' } },
  { filename: 'music.wav',
    expected: { tag: 'audio', type: 'wav', ext: 'wav', mime: 'audio/wav' } },
  { filename: 'music.mp3',
    expected: { tag: 'audio', type: 'mp3', ext: 'mp3', mime: 'audio/mpeg' } },
]

const fs = require('fs')
const path = require('path')
const fixturesDir = path.join(__dirname, '../fixtures')
const readFixture = file => fs.readFileSync(path.join(fixturesDir, file))
const expectType = (result, type) => expect(result.type).to.equal(type)

module.exports = {
  fs, path, fixturesDir, readFixture, expectType, asyncFiles, testFiles,
}
