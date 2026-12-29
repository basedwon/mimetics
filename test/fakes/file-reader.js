// test/fakes/file-reader.js

class FileReaderFake {
  readAsArrayBuffer(file) {
    queueMicrotask(() => {
      if (file.error) {
        this.error = file.error
        this.onerror()
      } else {
        this.result = file.bytes
        this.onload()
      }
    })
  }
}
async function withFileReader(fn) {
  const previous = Object.getOwnPropertyDescriptor(global, 'FileReader')
  Object.defineProperty(global, 'FileReader', {
    configurable: true, writable: true, value: FileReaderFake,
  })
  try {
    return await fn()
  } finally {
    if (previous) Object.defineProperty(global, 'FileReader', previous)
    else delete global.FileReader
  }
}
module.exports = { withFileReader }
