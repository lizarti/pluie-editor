// editor.types.ts
import type { ParseResult, StyleMap } from '@pluie/parser'

export type DecoratedPart = {
  raw: string
  decoration?: {
    styleMap?: StyleMap
  }
}

export type RenderBlock =
  | {
      id: string
      isToken: false
      content: string
    }
  | {
      id: string
      isToken: true
      parts: DecoratedPart[]
    }

export type EditorState = {
  value: string
  parsed: ParseResult
}
