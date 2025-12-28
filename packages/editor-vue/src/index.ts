import Editor from './editor.component.vue';

// Exporta o componente padrão
export { Editor };
export * from './use-editor.composition';

// Opcional: Re-exportar tipos do core para facilitar a vida do dev
export type { 
 TokenType,
  GrammarRule,
  TokenData,
  ParserConfig,
  TokenResult,
  ParsedPart,
  TextBlock,
  ParseResult
 } from '@pluie/parser';