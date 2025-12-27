export type TokenType = 'variable' | 'default' | 'list' | 'label' | 'custom' | 'unknown' | 'pipe' | 'whitespace'

export type Dynamic<T> = T | ((value: string) => T)

export type SafeTokenStyle = {
  color?: Dynamic<string>
  backgroundColor?: Dynamic<string>
  textDecoration?: Dynamic<string>
  opacity?: Dynamic<number>
  cursor?: Dynamic<string>
  outline?: Dynamic<string>
}

export type ParserConfig<G extends readonly GrammarRule[] = readonly GrammarRule[]> = {
  prefix: string // ex: {{
  suffix: string // ex: }}
  grammar: G // As regras de tokenização
}

export type GrammarRule<Name extends string = string, Extracted = unknown> = {
  name: Name
  start: string | RegExp
  end?: string | RegExp
  style?: SafeTokenStyle
  extract?: (raw: string) => Extracted
}

export type GrammarNames<G extends readonly GrammarRule[]> = G[number]['name']


export type RuleValue<R extends GrammarRule> =
  R extends { extract: (...args: any[]) => infer R }
    ? R
    : string

export type TokenPropertiesFromGrammar<
  G extends readonly GrammarRule[]
> = {
  [R in G[number] as R['name']]?: RuleValue<R>
}


export interface TokenData<T = any> {
  id: string
  name: string // ex: 'variable'
  value: string // ex: '1500'
  raw: string // ex: '{{ score | =1500 }}'
  isValid: boolean
  start: number // Posição no texto
  end: number
  properties: T
  parts: ParsedPart[]
}

export interface ParsedPart<Value = unknown> {
  definitionName?: string // Nome da regra que deu match (undefined se for lixo/wrapper)
  type: TokenType
  raw: string // O texto original
  value: string // O valor processado (sem delimitadores)
  extractedValue?: Value // Valor extraído via função extract, se houver
}

export interface TokenResult {
  isValid: boolean
  parts: ParsedPart[]
  raw: string
}

export interface TextBlock {
  id: string // Identificador único (ótimo para keys do React/Vue)
  isToken: boolean
  content: string // O texto cru do bloco
  parts?: ParsedPart[] // Se for token, aqui estão as partes parseadas
}

export interface ParseResult<TProps = unknown> {
  blocks: TextBlock[]
  tokens: TokenData<TProps>[]
}
