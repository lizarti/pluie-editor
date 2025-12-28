import { Dynamic, GrammarPlugin, ParsedPart, SolveDynamic, StyleMap, GrammarRuleWithPlugin } from '@pluie/parser'

export type HighlightConfig = {
  color?: Dynamic<string>
  backgroundColor?: Dynamic<string>
  textDecoration?: Dynamic<string>
  opacity?: Dynamic<number>
  cursor?: Dynamic<string>
  outline?: Dynamic<string>
}

export type WithHighlightPlugin = GrammarRuleWithPlugin<{
  highlight: HighlightConfig
}>;

function resolveStyleFromConfig<T>(config: T, raw: string): SolveDynamic<T> {
  if (typeof config === "function") {
    return config(raw);
  }
  return config as SolveDynamic<T>;
}

export class HighlightPlugin implements GrammarPlugin<HighlightConfig> {
  name = "highlight";

  apply(part: ParsedPart) {
    const style = this.toStyleMap(part);
    return style  
  }

  private toStyleMap(part: ParsedPart) {
    const style: StyleMap<HighlightConfig> = {};

    const highlightConfig = part.plugin?.['highlight'] as HighlightConfig;
    if (!highlightConfig) return style;

    if (highlightConfig.color !== undefined) {
      style.color = resolveStyleFromConfig(highlightConfig.color, part.raw);
    }
    if (highlightConfig.backgroundColor !== undefined) {
      style.backgroundColor = resolveStyleFromConfig(highlightConfig.backgroundColor, part.raw);
    }
    if (highlightConfig.textDecoration !== undefined) {
      style.textDecoration = resolveStyleFromConfig(highlightConfig.textDecoration, part.raw);
    }
    if (highlightConfig.opacity !== undefined) {
      style.opacity = resolveStyleFromConfig(highlightConfig.opacity, part.raw);
    }
    if (highlightConfig.cursor !== undefined) {
      style.cursor = resolveStyleFromConfig(highlightConfig.cursor, part.raw);
    }
    if (highlightConfig.outline !== undefined) {
      style.outline = resolveStyleFromConfig(highlightConfig.outline, part.raw);
    }

    return style;
  }
}
