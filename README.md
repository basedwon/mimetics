# Mimetics

> Know thy files

[![npm](https://img.shields.io/npm/v/mimetics?style=flat&logo=npm)](https://www.npmjs.com/package/mimetics)
[![repository](https://img.shields.io/badge/source-GitHub-24292f)](https://github.com/basedwon/mimetics)
[![license](https://img.shields.io/npm/l/mimetics)](https://github.com/basedwon/mimetics/blob/master/LICENSE)
[![downloads](https://img.shields.io/npm/dw/mimetics)](https://www.npmjs.com/package/mimetics) 

[![Gitlab](https://img.shields.io/badge/Gitlab%20-%20?logo=gitlab&color=%23383a40)](https://gitlab.com/basedwon/mimetics)
[![Github](https://img.shields.io/badge/Github%20-%20?logo=github&color=%23383a40)](https://github.com/basedwon/mimetics)
[![Twitter](https://img.shields.io/badge/@basdwon%20-%20?logo=twitter&color=%23383a40)](https://twitter.com/basdwon)
[![Discord](https://img.shields.io/badge/Basedwon%20-%20?logo=discord&color=%23383a40)](https://discordapp.com/users/basedwon)

Mimetics estimates file types from signatures, content patterns, filename hints, and ZIP member names. It provides an intuitive API for both synchronous and asynchronous file type detection, supporting various file formats including text, image, audio, video, and archive types.

## Installation

For Node.js 16 or later (CommonJS), or a browser application with a CommonJS-capable bundler:

```bash
npm install mimetics
```

## Usage

Mimetics allows you to detect file types from file buffers, file names, and even File objects in browser environments. You can also extend its functionality by adding custom definitions.

### Basic Example

```javascript
const Mimetics = require('mimetics')
const buffer = Buffer.from([0x89, 0x50, 0x4e, 0x47])
const mimetics = new Mimetics()

// Synchronous file type detection
const fileType = mimetics.parse(buffer)
console.log(fileType.type) // png

// Asynchronous file type detection (for ZIP files, etc.)
mimetics.parseAsync(buffer).then(fileType => {
  console.log(fileType.mime) // image/png
})
```

### Adding Custom Definitions

You can extend Mimetics with custom definitions for additional file types.

```javascript

const Mimetics = require('mimetics')

const customDefinitions = [
  {
    tag: 'custom',
    type: 'myfiletype',
    ext: 'myft',
    mime: 'application/x-myfiletype',
    magic: [0x12, 0x34, 0x56],
    pattern: /^MYFILE/i,
  }
]

const mimetics = new Mimetics()
mimetics.addDefinitions(customDefinitions)

const buffer = Buffer.from([0x12, 0x34, 0x56])
const fileType = mimetics.parse(buffer)
console.log(fileType.type) // myfiletype
```

### Browser Example

```javascript
const Mimetics = require('mimetics')

// Use a bundler and an input element with id="fileInput".
const fileInput = document.querySelector('#fileInput')
fileInput.addEventListener('change', async (event) => {
  const file = event.target.files[0]
  if (!file) return
  const mimetics = new Mimetics()
  
  const fileType = await mimetics.fromFile(file)
  console.log(fileType) // Output: file type information
})
```

## Supported File Types

Identification is heuristic, not file validation. Short headers and shared container signatures can be ambiguous. A name is only a hint; extension-only formats cannot be identified reliably from bytes alone. Unknown input, including unknown binary data, retains the historical `text/plain` fallback. Never use this result alone to authorize uploads or execute files.

Mimetics currently supports a variety of formats, including but not limited to:

- **Text**: Plain text (`txt`), Markdown (`md`), LaTeX (`tex`), RTF (`rtf`)
- **Image**: JPEG (`jpg`, `jpeg`), PNG (`png`), GIF (`gif`), BMP (`bmp`), ICON (`ico`), WebP (`webp`), PDF (`pdf`), SVG (`svg`)
- **Audio**: MP3 (`mp3`), OGG (`ogg`), WAV (`wav`)
- **Video**: MP4 (`mp4`, common major brands), QuickTime (`mov`, QuickTime major brand), AVI (`avi`), MKV (`mkv`), WebM (`webm`), FLV (`flv`)
- **Archive**: ZIP (`zip`), RAR (`rar`), GZIP (`gz`), 7ZIP (`7z`), TAR (`tar`)
- **Ebook**: EPUB (`epub`, currently detected as ZIP)

## API Reference

The CommonJS export is callable, constructable, and exposes singleton methods. Custom definitions are shared within a process. Byte APIs accept Buffer, Uint8Array (including slices), and ArrayBuffer.

```javascript
const mimetics = require('mimetics')
const header = Buffer.from([0x1a, 0x45, 0xdf, 0xa3])
console.log(mimetics(header, 'clip.webm').type) // webm
console.log(mimetics.parseSync(header).map(match => match.type))
```

### `parse(buffer, name)`

Synchronously parses a buffer to identify the file type.

- **Parameters**:
  - `buffer` (Uint8Array | ArrayBuffer): The file buffer to parse.
  - `name` (string, optional): The file name, which can help in detection.

- **Returns**: The first matching definition, or the `text/plain` fallback for valid unknown input.

### `parseSync(buffer, name)`

Returns all positively scored definitions, ordered by score, or a one-element fallback array. A shared signature can produce multiple candidates.

### `parseAsync(buffer, name)`

Asynchronously parses a buffer to identify the file type, with ZIP member analysis. Office subtypes require their expected members; a misleading filename alone does not establish a subtype. Malformed ZIP data can reject the promise.

- **Parameters**:
  - `buffer` (Uint8Array | ArrayBuffer): The file buffer to parse.
  - `name` (string, optional): The file name, which can assist in detection.

- **Returns**: A promise resolving to a normalized file type object. Valid unknown input falls back to `text/plain`.

### `fromName(filePath)`

Determines file type from the final filename extension, case-insensitively.

- **Parameters**:
  - `filePath` (string): The file path or name.

- **Returns**: A normalized file type object based on the extension, or the `text/plain` fallback.

### `fromFile(file)`

Reads a browser File or Blob with FileReader and performs synchronous content detection. Named files also return original filename metadata (`name`, `slug`, `path`, and observed `ext`). Use `parseAsync` on bytes if ZIP member analysis is necessary.

- **Parameters**:
  - `file` (File | Blob): Browser object to analyze.

- **Returns**: A promise resolving to a file type object.

### `addDefinitions(definitions)`

Adds one definition or an array to the process-wide singleton definition set.

- **Parameters**:
  - `definitions` (Object | Array<Object>): Custom file definitions to add, with each object containing properties like `tag`, `type`, `ext`, `mime`, `magic`, and `pattern`.


`parse` and `parseSync` return the matched definition for direct matches;
`parseAsync` and `fromName` return normalized results with `ext` and `exts`.
All byte APIs accept `Buffer`, `Uint8Array`, and `ArrayBuffer`, including
sliced `Uint8Array` views.

For more detailed API documentation, see the [API reference](https://github.com/basedwon/mimetics/blob/master/docs/api.md) and the comments in the code.

## Contributing

Contributions are welcome. Submit a Pull Request or open an Issue to discuss any changes. Please read [contributing.md](https://github.com/basedwon/mimetics/blob/master/docs/contributing.md) for details on our code of conduct, and the process for submitting merge requests to us.

## Testing

Mimetics includes a test suite built with [testr](https://npmjs.com/package/@basd/testr).

To run the tests, first clone the repository:

```sh
git clone https://github.com/basedwon/mimetics.git
```

Install the dependencies, then run `npm test`:

```bash
npm install
npm test
```

## Donations

If you find this project useful and want to help support further development, please send us some coin. We greatly appreciate any and all contributions. Thank you!

**Bitcoin (BTC):**
```
1JUb1yNFH6wjGekRUW6Dfgyg4J4h6wKKdF
```

**Monero (XMR):**
```
46uV2fMZT3EWkBrGUgszJCcbqFqEvqrB4bZBJwsbx7yA8e2WBakXzJSUK8aqT4GoqERzbg4oKT2SiPeCgjzVH6VpSQ5y7KQ
```

## License

Mimetics is [MIT licensed](https://github.com/basedwon/mimetics/blob/master/LICENSE).
