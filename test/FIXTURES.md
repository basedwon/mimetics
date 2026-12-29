# Independent file fixture corpus

The checked-in corpus has 77 files totaling 67,928 bytes. Its 75 explicit
identification cases exercise all 66 existing definitions, including multiple
real formats sharing a header and cases that require filename hints.
The expectations in helpers/fixture-cases.js are independent of the definition table.
They are not generated from its patterns, magic bytes or extension lists.

## Provenance and scope

- Tiny synthetic images (including both GIF versions and TIFF byte orders):
  Pillow 10.2.0; independently decoded using Pillow.
- Six tiny black-frame videos and three silent audio samples:
  FFmpeg 7.0.2, independently examined with ffprobe for codec/stream presence.
- ZIP, empty ZIP, gzip and tar: Python standard library. The existing small
  Word, Excel, PowerPoint and EPUB specimens were retained unchanged; ZIP
  members and CRCs checked with Python zipfile. Incomplete OOXML and truncated
  ZIP intentionally represent negative cases.
- RAR4: complete empty archive with valid header CRCs, checked with rarfile
  4.2. 7z: complete archive with note.txt, checked by py7zr 0.22.0.
- Compound OLE: valid empty container independently opened with olefile;
  legacy Office filename hints exercise the shared container signature, not
  validation of real legacy Office documents.
- Text, markup, language and configuration examples: minimal original
  specimens; the PEM public key was checked with OpenSSL.
- Three explicit header-only files (.header) test partial signatures rather
  than purporting to be valid complete files. Unknown and ambiguous samples,
  a false filename hint, empty and malformed inputs exercise negative paths.

The generated media contain no third-party music or artwork. The default
authoring generator in Forge (projects/mimetics/scripts/generate-fixtures.py)
reproduced the committed generated specimens byte-for-byte using the stated
tools; optional 7z generation can contain timestamps. These tools are authoring
and independent-verification tools, not package dependencies or test runtime
requirements. The actual checked-in bytes are the canonical test specimens.

Run the existing npm test command or a named spec with testr. The tests
are organized under test/unit and test/integration; test/test.js only loads
the suites. The FileReader adapter uses an inert asynchronous fake, not a
browser substitute. Identification is not a substitute for a
format validator. The suite deliberately documents legacy gaps: generic
unknown bytes fall back to text, some textual formats need extensions, a
PostScript header can be mistaken for PowerShell, and @echo off can be mistaken
for Swift. The existing PowerShell definition recognizes the historical .ps
hint rather than the correct .ps1. These are not new guarantees of correctness.
A complete document container can require async inspection, and an ambiguous
shared header cannot prove a subtype without additional evidence.
