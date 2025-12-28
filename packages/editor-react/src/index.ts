export * from './editor.component';
export * from './use-editor.hook';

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