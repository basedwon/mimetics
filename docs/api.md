# API reference

`mimetics` is a CommonJS module that identifies data from signatures, content
patterns, and optional filenames. It accepts `Buffer` (a `Uint8Array`),
`Uint8Array`, and `ArrayBuffer` inputs.

```javascript
const Mimetics = require('mimetics')
const buffer = Uint8Array.of(0x89, 0x50, 0x4e, 0x47)
const result = Mimetics.parse(buffer, 'image.png')
```

The export is callable as `Mimetics(buffer, name)`, constructable as `new Mimetics()`, and exposes the singleton methods directly. The constructor and custom definitions share one process-wide instance.

## Results

A normalized result has this shape:

```javascript
{
  tag: 'image',
  type: 'png',
  ext: 'png',
  exts: ['png'],
  mime: 'image/png',
}
```

Unknown data and unknown filenames fall back to the `text/plain` text
definition. They do not return `null` for valid inputs.

`parse` and `parseSync` preserve the matched definition object for a direct
match. Its `ext` can be a string or an array and it can include definition
fields such as `id`, `magic`, `pattern`, and `zipped`. Their fallback is the
normalized text result. `parseAsync` and `fromName` always return normalized
results.

## `parse(buffer, name?)`

Synchronously returns the first matching definition, or the text fallback.
`name` contributes extension scoring but does not replace a stronger signature
match.

## `parseSync(buffer, name?)`

Synchronously returns every matching definition ordered by score, or one text
fallback result. This is useful when formats intentionally share signatures.

## `parseAsync(buffer, name?)`

Returns a promise for a normalized result. When the winning candidate is a ZIP
format and the payload has a ZIP signature, it inspects the archive for Office
Open XML entries. Subtypes whose required files are absent are excluded from asynchronous selection, even with a matching filename. Malformed ZIP payloads with a ZIP signature reject with the
underlying archive error.

## `fromName(filePath)`

Returns a normalized result based on the filename extension, or the text
fallback when no extension is known. Both path separators are accepted; extension matching is case-insensitive and extensionless or dot-only names do not invent an extension.

## `fromFile(file)`

Browser-only helper that reads a `File` or `Blob` with `FileReader`, detects its bytes,
and adds `name`, `slug`, `path`, and `ext` filename metadata when available.
It returns a promise for a raw or normalized result with optional filename metadata. A named file's observed extension is retained as metadata; this helper does not perform ZIP member analysis.

## `addDefinitions(definitions)`

Adds one definition or an array of definitions to the process-wide singleton.
Definitions provide `tag`, `type`, `ext`, `mime`, and optional `magic`,
`pattern`, or `zipped` matching fields. Definitions without an `id` receive
one automatically.

## Compatibility notes

ZIP is the result for EPUB input under the current table. PDF remains in the
current `image` tag. MKV and WebM share an EBML signature; without a helpful
filename, definition ordering selects MKV. Legacy OLE Office formats likewise
share a signature and use filename scoring or definition ordering.

MP4 and QuickTime are distinguished by recognized major brands rather than file-type box length. Unrecognized brands and incomplete headers are not identified from those bytes alone. Detection is advisory and does not validate file integrity, contents or safety. Content patterns are bounded to the first 100 bytes, and filename-only hints may be wrong.
