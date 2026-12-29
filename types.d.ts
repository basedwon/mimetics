declare namespace mimetics {
  type MagicByte = number | '*'

  interface FileType {
    id?: symbol
    score?: number
    tag: string
    type: string
    ext: string | string[]
    mime: string
    magic?: MagicByte[] | MagicByte[][] | null
    pattern?: RegExp | null
    zipped?: boolean | string | string[]
  }

  interface Detection {
    tag: string
    type: string
    ext: string | null
    exts: string[]
    mime: string
  }

  type FileDetection = (FileType | Detection) & {
    name?: string
    slug?: string
    path?: string
  }

  interface ScoringValues {
    magic: number
    content: number
    fileExtension: number
    zipHeader: number
  }

  interface Mimetics {
    parse(
      buffer: Uint8Array | ArrayBuffer,
      name?: string
    ): FileType | Detection

    parseSync(
      buffer: Uint8Array | ArrayBuffer,
      name?: string
    ): Array<FileType | Detection>

    parseAsync(
      buffer: Uint8Array | ArrayBuffer,
      name?: string
    ): Promise<Detection>

    fromName(filePath: string): Detection

    fromFile(file: File | Blob): Promise<FileDetection>

    addDefinitions(definitions: FileType | FileType[]): void
    magicMatch(magic: MagicByte[] | MagicByte[][],
      buffer: Uint8Array | ArrayBuffer): boolean
  }

  interface MimeticsExport extends Mimetics {
    (buffer: Uint8Array | ArrayBuffer,
      name?: string): FileType | Detection
    new(customDefinitions?: FileType[],
      scoringValues?: ScoringValues): Mimetics
  }

}

declare const mimetics: mimetics.MimeticsExport
export = mimetics
