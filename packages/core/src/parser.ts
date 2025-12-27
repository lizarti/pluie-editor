// packages/core/src/GenericParser.ts
import type { ParserConfig, TokenResult, ParsedPart, TextBlock, TokenData, ParseResult, GrammarRule, TokenPropertiesFromGrammar } from './tokenizer.types'

function setProperty<
  G extends readonly GrammarRule[],
  K extends keyof TokenPropertiesFromGrammar<G>
>(
  props: TokenPropertiesFromGrammar<G>,
  key: K,
  value: TokenPropertiesFromGrammar<G>[K]
) {
  props[key] = value
}

export class GenericParser<const G extends readonly GrammarRule[]> {
  private splitRegex: RegExp

  constructor(private config: ParserConfig<G>) {
    // 1. Otimização: Cacheamos o Regex de split no construtor
    const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    // Cria: ({{[\s\S]*?}})
    this.splitRegex = new RegExp(`(${escape(config.prefix)}[\\s\\S]*?${escape(config.suffix)})`, 'g')
  }

  /**
   * Pega uma string crua (ex: "{{ var | =10 }}") e a divide em tokens
   */
  parseBlock(rawToken: string): TokenResult {
    // 1. Validar e remover o envelope externo
    const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const prefixRegex = escape(this.config.prefix)
    const suffixRegex = escape(this.config.suffix)

    // Regex que valida se começa com prefix e termina com suffix
    const wrapperRegex = new RegExp(`^(${prefixRegex})([\\s\\S]*?)(${suffixRegex})$`)

    const match = rawToken.match(wrapperRegex)

    if (!match) {
      // Se não tem os bigodes corretos, não é válido, mas retornamos o raw
      return { isValid: false, parts: [], raw: rawToken }
    }

    const [_, prefix, innerContent, suffix] = match

    // 2. O Loop de Consumo (Lexer)
    let remaining = innerContent
    // Nota: Mantemos espaços originais para preservar o layout visual exato

    const parts: ParsedPart[] = []

    // Adiciona o prefixo como "token" visual
    parts.push({ type: 'unknown', raw: prefix, value: prefix })

    while (remaining.length > 0) {
      let matchedSomething = false

      // Primeiro, checa se é espaço em branco (otimização)
      const spaceMatch = remaining.match(/^\s+/)
      if (spaceMatch) {
        const spaces = spaceMatch[0]
        parts.push({ type: 'whitespace', raw: spaces, value: spaces })
        remaining = remaining.substring(spaces.length)
        matchedSomething = true
        continue // Volta pro início do while
      }

      // Tenta encaixar em alguma regra da gramática do usuário
      for (const rule of this.config.grammar) {
        let rawPart: string | null = null
        let value: string | null = null

        // Caso A: Regra por String (ex: Começa com "[")
        if (typeof rule.start === 'string') {
          if (remaining.startsWith(rule.start)) {
            if (rule.end) {
              // Tem fim definido (ex: "]")
              const endLen = typeof rule.end === 'string' ? rule.end.length : 0 // Regex end não suportado simples aqui pra manter perf

              // Busca o fim...
              let endIndex = -1
              if (typeof rule.end === 'string') {
                endIndex = remaining.indexOf(rule.end, rule.start.length)
              }

              if (endIndex !== -1) {
                rawPart = remaining.substring(0, endIndex + endLen)
                value = rawPart.substring(rule.start.length, rawPart.length - endLen)
              }
            } else {
              // Sem fim definido: vai até o próximo espaço ou fim da string
              // Ex: =valorDefault
              const nextSpace = remaining.search(/\s/)
              if (nextSpace === -1) {
                rawPart = remaining // Até o fim
              } else {
                rawPart = remaining.substring(0, nextSpace)
              }
              value = rawPart.substring(rule.start.length)
            }
          }
        }
        // Caso B: Regra por Regex (ex: variável no início)
        else if (rule.start instanceof RegExp) {
          const regexMatch = remaining.match(rule.start)
          if (regexMatch && regexMatch.index === 0) {
            rawPart = regexMatch[0]
            value = regexMatch[1] || regexMatch[0] // Captura grupo se houver
          }
        }

        // Se deu Match
        if (rawPart) {
          const extractedValue = value ? rule.extract?.(value) : undefined
          parts.push({
            definitionName: rule.name,
            type: 'custom', // ou mapear do rule.type se adicionarmos depois
            raw: rawPart,
            value: value || '',
            extractedValue
          })

          remaining = remaining.substring(rawPart.length)
          matchedSomething = true
          break // Sai do for e volta pro while
        }
      }

      // Se passou por todas as regras e nada bateu...
      if (!matchedSomething) {
        // Consome 1 char como "lixo" para evitar loop infinito
        // Ou trata pipe "|" como caso especial se quiser hardcoded
        const char = remaining[0]
        parts.push({ type: char === '|' ? 'pipe' : 'unknown', raw: char, value: char })
        remaining = remaining.substring(1)
      }
    }

    // Adiciona o sufixo
    parts.push({ type: 'unknown', raw: suffix, value: suffix })

    return { isValid: true, parts, raw: rawToken }
  }

  public parse(fullText: string): ParseResult<TokenPropertiesFromGrammar<G>> {
    if (!fullText) return { blocks: [], tokens: [] }

    const rawBlocks = fullText.split(this.splitRegex)

    const blocks: TextBlock[] = []
    const tokens: TokenData<TokenPropertiesFromGrammar<G>>[] = []

    let currentCursor = 0

    rawBlocks.forEach((content, index) => {
      // Pula blocos vazios gerados pelo split (comum no começo/fim)
      if (content === '') return

      const isToken = content.startsWith(this.config.prefix) && content.endsWith(this.config.suffix)
      const id = `blk-${index}`

      if (isToken) {
        // Processa o token
        const { parts, isValid } = this.parseBlock(content)

        // Adiciona ao Render (Blocks)
        blocks.push({
          id,
          isToken: true,
          content,
          parts
        })

        // Adiciona aos Dados (Tokens)
        // Pega a parte mais relevante (geralmente a primeira que tem definitionName)
        const mainPart = parts.find((p) => p.definitionName)

        // Constrói o objeto de propriedades dinamicamente
        const properties = {} as TokenPropertiesFromGrammar<G>

        parts.forEach((part) => {
          if (!part.definitionName) return

          const key = part.definitionName as keyof TokenPropertiesFromGrammar<G>

          const value =
            part.extractedValue !== undefined
              ? part.extractedValue
              : part.value

          setProperty(properties, key, value as TokenPropertiesFromGrammar<G>[typeof key])
        })

        tokens.push({
          id,
          name: mainPart?.definitionName || 'unknown',
          value: mainPart?.value || content,
          raw: content,
          isValid,
          start: currentCursor,
          end: currentCursor + content.length,
          properties,
          parts
        })
      } else {
        // É texto comum
        blocks.push({
          id,
          isToken: false,
          content
        })
      }

      currentCursor += content.length
    })

    return { blocks, tokens }
  }

  declare readonly types: {
    TokenProperties: TokenPropertiesFromGrammar<G>
  }
}
