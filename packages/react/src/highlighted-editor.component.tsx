import React, { useMemo, useRef, useCallback, CSSProperties } from 'react'
import { GenericParser, ParserConfig, SafeTokenStyle, TokenData } from '@pluie/highlighted-editor-core'
import './styles.css';

interface HighlightedEditorProps {
  value: string;
  onChange: (value: string, tokens: TokenData[]) => void;
  config: ParserConfig;
  className?: string;
  textareaClassName?: string;
  style?: CSSProperties;
  placeholder?: string;
}

type ForbiddenStyleProps = {
  padding: number;
  margin: number;
  border: string;
  fontSize: string;
}

type FinalStyle = ForbiddenStyleProps & Record<string, string | number>;

const forbiddenStyles: ForbiddenStyleProps = {
  padding: 0,
  margin: 0,
  border: 'none',
  fontSize: 'inherit'
}

const resolveStyles = (
  styleConfig: SafeTokenStyle | undefined,
  tokenValue: string // O valor limpo (ex: "100")
): React.CSSProperties => {
  if (!styleConfig) return {}

  const finalStyle: FinalStyle = {
    ...forbiddenStyles,
  }

  // Lista de propriedades permitidas para iterar
  const allowedProps: (keyof SafeTokenStyle)[] = ['color', 'backgroundColor', 'textDecoration', 'opacity', 'cursor', 'outline'];

  allowedProps.forEach((prop) => {
    const configValue = styleConfig[prop]

    if (configValue !== undefined) {
      if (typeof configValue === 'function') {
        // Se for função, executa passando o valor
        // @ts-ignore - TS as vezes reclama de chamar union types, mas validamos o typeof
        finalStyle[prop] = configValue(tokenValue)
      } else {
        finalStyle[prop] = configValue
      }
    }
  })

  return finalStyle as React.CSSProperties
}

export const HighlightedEditor: React.FC<HighlightedEditorProps> = ({ value, onChange, config, className = '', textareaClassName = '', placeholder, style }) => {
  const backdropRef = useRef<HTMLDivElement>(null)

  const parser = useMemo(() => new GenericParser(config), [config])

  // Handle Scroll Sync
  // Garante que o texto colorido role exatamente junto com o texto transparente
  const handleScroll = useCallback((e: React.UIEvent<HTMLTextAreaElement>) => {
    if (backdropRef.current) {
      backdropRef.current.scrollTop = e.currentTarget.scrollTop
      backdropRef.current.scrollLeft = e.currentTarget.scrollLeft
    }
  }, [])

  const { blocks } = useMemo(() => parser.parse(value), [value, parser]);

  // Renderização do Texto Colorido
  const renderBackdrop = useMemo(() => {
    return blocks.map((block) => {
      if (block.isToken && block.parts) {
        return (
          <span key={block.id} className="he_token_wrapper">
            {block.parts.map((part, idx) => {
              // Lógica de estilo visual continua aqui (View Layer)
              const rule = config.grammar.find(r => r.name === part.definitionName);
              const isBase = !part.definitionName;
              
              return (
                <span
                  key={`${block.id}-${idx}`}
                  style={resolveStyles(rule?.style, part.value)}
                  className={isBase ? 'he_token_base' : ''}
                >
                  {part.raw}
                </span>
              );
            })}
          </span>
        );
      }
      // Texto comum
      return <span key={block.id}>{block.content}</span>;
    });
  }, [blocks, config]);

  const handleChange = (newValue: string) => {
    // Precisamos parsear o novo valor para enviar os tokens atualizados
    const result = parser.parse(newValue);
    
    // Envia valor E tokens novos
    onChange(newValue, result.tokens);
  };

  return (
    <div className={`he_container ${className}`} style={style}>
      {/* CAMADA 1: BACKDROP (Visual) 
        Deve ter EXATAMENTE as mesmas métricas de fonte/padding da textarea
      */}
      <div
        ref={backdropRef}
        className={`he_backdrop ${textareaClassName}`}
        aria-hidden="true"
        // Z-index baixo para ficar atrás
        style={{ zIndex: 0 }}
      >
        {renderBackdrop}
        {/* Quebra de linha extra para corrigir glitch visual no final do arquivo */}
        <br />
      </div>

      {/* CAMADA 2: TEXTAREA (Interativa)
        Transparente, mas com cursor visível e recebendo eventos
      */}
      <textarea
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        onScroll={handleScroll}
        placeholder={placeholder}
        className={`he_textarea ${textareaClassName}`}
        spellCheck={false}
        style={{
          zIndex: 1,
          // Garante que a cor do texto seja transparente, mas o cursor (caret) não
          color: 'transparent',
          caretColor: 'black'
        }}
      />
    </div>
  )
}
