export * from './highlighted-editor.component';

// Opcional: Re-exportar tipos do core para facilitar a vida do dev
export type { 
 TokenType,
  SafeTokenStyle,
  GrammarRule,
  TokenData,
  ParserConfig,
  TokenResult,
  ParsedPart,
  TextBlock,
  ParseResult
 } from '@pluie/highlighted-editor-core';