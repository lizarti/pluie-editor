// EditorCore.ts
import {
  GenericParser,
  type ParserConfig,
  type ParsedPart,
  type StyleMap,
  GrammarPlugin
} from '@pluie/parser'

import type {
  EditorState,
  RenderBlock,
} from './editor.types'

export class EditorCore<P extends GrammarPlugin = GrammarPlugin> {
  private parser: GenericParser<any>
  private state: EditorState
  private listeners = new Set<() => void>()
  private plugins: P[]

  constructor(
    config: ParserConfig,
    plugins: P[] = [],
    initialValue = ''
  ) {
    this.parser = new GenericParser(config)
    this.plugins = plugins
    this.state = {
      value: initialValue,
      parsed: this.parser.parse(initialValue)
    }
  }

  // ──────────────────────────────────────────────
  // State
  // ──────────────────────────────────────────────

  getValue() {
    return this.state.value
  }

  getState() {
    return this.state
  }

  setValue(value: string) {
    if (value === this.state.value) return

    this.state = {
      value,
      parsed: this.parser.parse(value)
    }

    this.notify()
  }

  // ──────────────────────────────────────────────
  // Subscriptions
  // ──────────────────────────────────────────────

  subscribe(fn: () => void) {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  private notify() {
    for (const listener of this.listeners) {
      listener()
    }
  }

  onChange(fn: (state: EditorState) => void) {
    fn(this.state)

    const wrapped = () => fn(this.state)
    this.listeners.add(wrapped)

    return () => this.listeners.delete(wrapped)
  }


  // ──────────────────────────────────────────────
  // Render Model (para React / Vue / Vanilla)
  // ──────────────────────────────────────────────

  getRenderBlocks(): RenderBlock[] {
    const { blocks } = this.state.parsed

    return blocks.map((block) => {
      if (!block.isToken || !block.parts) {
        return {
          id: block.id,
          isToken: false,
          content: block.content
        }
      }

      return {
        id: block.id,
        isToken: true,
        parts: block.parts.map((part) => {
          const styleMap = this.resolveGrammarPlugins(part)

          return {
            raw: part.raw,
            decoration: styleMap
              ? { styleMap }
              : undefined
          }
        })
      }
    })
  }

  // ──────────────────────────────────────────────
  // Plugin resolution
  // ──────────────────────────────────────────────

  private resolveGrammarPlugins(part: ParsedPart): StyleMap | undefined {
    if (!part.plugin) {
      return undefined
    }
    
    const styleMap: StyleMap = {}

    for (const pluginName in part.plugin) {
      
      const plugin = this.plugins.find(p => p.name === pluginName)
      if (!plugin) continue
      
      const pluginStyleMap = plugin.apply(part)
      Object.assign(styleMap, pluginStyleMap)
    }

    return styleMap
  }
}
