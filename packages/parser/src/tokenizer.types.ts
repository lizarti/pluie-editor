export type TokenType = 'variable' | 'default' | 'list' | 'label' | 'custom' | 'unknown' | 'pipe' | 'whitespace'

export type ParserConfig<G extends readonly GrammarRule[] = readonly GrammarRule[]> = {
  prefix: string // ex: {{
  suffix: string // ex: }}
  grammar: G // As regras de tokenização
}

export type GrammarRule<Name extends string = string, Extracted = unknown, PluginConfig = Record<string, unknown>> = {
  name: Name
  start: string | RegExp
  end?: string | RegExp
  plugin?: Record<string, PluginConfig>
  onMatch?: 'stop' | 'continue' // 'stop': break after match, 'continue': try next rules
  extract?: (raw: string) => Extracted
}

export type Dynamic<T> = T | ((value: string) => T)

export type GrammarNames<G extends readonly GrammarRule[]> = G[number]['name']
export type SolveDynamic <T> = T extends Dynamic<infer U> ? U : never


export type StyleMap<Config = unknown> = {
  [K in keyof Config]: SolveDynamic<Config[K]>
}

export type GrammarPlugin<Config = unknown> = {
  name: string;
  apply(part: ParsedPart): StyleMap<Config>;
}

export type GrammarPluginMap = Record<string, GrammarPlugin>

export type GrammarRuleWithPlugin<T> = GrammarRule & {
  plugin: T
};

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
  plugin?: Record<string, unknown> // Configuração do plugin aplicada a essa parte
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
