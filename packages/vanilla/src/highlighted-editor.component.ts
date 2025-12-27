import { GenericParser, type ParserConfig, type TokenData, type TextBlock, SafeTokenStyle, GrammarRule, TokenPropertiesFromGrammar } from '@pluie/highlighted-editor-core'
import './styles.css'

// Helper para converter CamelCase para kebab-case (ex: backgroundColor -> background-color)
const toKebabCase = (str: string) => str.replace(/([a-z0-9]|(?=[A-Z]))([A-Z])/g, '$1-$2').toLowerCase()

export class HighlightedEditor<const G extends readonly GrammarRule[]> {
  private container: HTMLElement
  private backdrop: HTMLDivElement
  private textarea: HTMLTextAreaElement
  private parser: GenericParser<G>
  private config: ParserConfig

  /**
   * Callback disparado quando o usuário digita.
   * Recebe o novo texto E a lista atualizada de tokens.
   */
  public onInput?: (value: string, tokens: TokenData<TokenPropertiesFromGrammar<G>>[]) => void

  constructor(selectorOrElement: string | HTMLElement, config: ParserConfig<G>, initialValue: string = '') {
    // 1. Resolver o Elemento Pai
    if (typeof selectorOrElement === 'string') {
      const el = document.querySelector(selectorOrElement)
      if (!el) throw new Error(`Pluie Editor: Elemento ${selectorOrElement} não encontrado.`)
      this.container = el as HTMLElement
    } else {
      this.container = selectorOrElement
    }

    this.config = config
    this.parser = new GenericParser(config)

    // 2. Construir a estrutura do DOM
    this.container.classList.add('he_container')

    this.backdrop = document.createElement('div')
    this.backdrop.className = 'he_backdrop'
    this.backdrop.setAttribute('aria-hidden', 'true')

    this.textarea = document.createElement('textarea')
    this.textarea.className = 'he_textarea'
    this.textarea.value = initialValue
    this.textarea.spellcheck = false

    // Configurações de estabilidade (mobile e browser behavior)
    this.textarea.setAttribute('autocomplete', 'off')
    this.textarea.setAttribute('autocorrect', 'off')
    this.textarea.setAttribute('autocapitalize', 'off')
    this.textarea.placeholder = config.prefix ? `Digite usando ${config.prefix}...` : ''

    // 3. Inserir no DOM
    this.container.appendChild(this.backdrop)
    this.container.appendChild(this.textarea)

    // 4. Bindar Eventos
    this.bindEvents()

    // 5. Render Inicial
    this.update(initialValue)
  }

  private bindEvents() {
    // Sincronia de Scroll (Backdrop segue o Textarea)
    this.textarea.addEventListener('scroll', () => {
      this.backdrop.scrollTop = this.textarea.scrollTop
      this.backdrop.scrollLeft = this.textarea.scrollLeft
    })

    // Input do Usuário
    this.textarea.addEventListener('input', () => {
      const value = this.textarea.value
      // Chamamos o método update que centraliza a lógica
      this.update(value, true)
    })
  }

  /**
   * Método central que processa o texto, renderiza e notifica
   * @param value O texto atual
   * @param shouldNotify Se deve disparar o callback onInput (evita loop infinito se setado via código)
   */
  private update(value: string, shouldNotify: boolean = false) {
    // SINGLE PASS: O parser devolve tudo o que precisamos de uma vez
    const { blocks, tokens } = this.parser.parse(value)

    // 1. Renderiza o Visual
    this.renderBackdrop(blocks, value)

    // 2. Notifica a API de Dados
    if (shouldNotify && this.onInput) {
      this.onInput(value, tokens)
    }
  }

  private renderBackdrop(blocks: TextBlock[], rawValue: string) {
    let html = ''

    blocks.forEach((block) => {
      if (block.isToken && block.parts) {
        html += `<span class="he_token_wrapper">`

        block.parts.forEach((part) => {
          const rule = this.config.grammar.find((r) => r.name === part.definitionName)
          const styleStr = this.resolveStyleString(rule?.style, part.value)
          const baseClass = !part.definitionName ? 'he_token_base' : ''

          // Styles inline de segurança para evitar quebras de layout
          const safetyStyles = 'padding:0; margin:0; border:none; display:inline-block;'

          html += `<span style="${safetyStyles}${styleStr}" class="${baseClass}">${this.escapeHtml(part.raw)}</span>`
        })

        html += `</span>`
      } else {
        html += `<span>${this.escapeHtml(block.content)}</span>`
      }
    })

    // Correção essencial para quebra de linha no final
    if (rawValue.endsWith('\n')) {
      html += '<br />'
    }

    this.backdrop.innerHTML = html
  }

  // Transforma o objeto de estilo em string CSS (ex: { color: 'red' } -> "color:red;")
  private resolveStyleString(styleConfig: SafeTokenStyle | undefined, tokenValue: string): string {
    if (!styleConfig) return ''

    // Lista de propriedades permitidas para iterar
    const allowedProps: (keyof SafeTokenStyle)[] = ['color', 'backgroundColor', 'textDecoration', 'opacity', 'cursor', 'outline']

    return allowedProps
      .map((key) => {
        const val = styleConfig[key]
        if (val === undefined) return null

        // Executa a função se for dinâmico, ou usa o valor direto
        const resolvedVal = typeof val === 'function' ? val(tokenValue) : val

        return `${toKebabCase(key)}:${resolvedVal}`
      })
      .filter(Boolean)
      .join(';')
  }

  private escapeHtml(unsafe: string): string {
    return unsafe.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;')
  }

  // --- API Pública ---

  public getValue(): string {
    return this.textarea.value
  }

  public setValue(newValue: string) {
    this.textarea.value = newValue
    // Atualiza visualmente, mas NÃO dispara o evento onInput (padrão de inputs JS)
    this.update(newValue, false)
  }

  public destroy() {
    this.textarea.remove()
    this.backdrop.remove()
    this.container.classList.remove('he_container')
    this.container.innerHTML = ''
  }
}



// const rules = [
//   { name: 'banana', start: '1' },
//   { name: 'apple', start: '2' }
// ] as const satisfies readonly GrammarRule[]

// // const p: TokenPropertiesFromGrammar<typeof rules> = {}

// const editor = new HighlightedEditor('#he-editor', {
//   prefix: '{{',
//   suffix: '}}',
//   grammar: rules
// })


// editor.onInput = ((value, tokens) => {
//   tokens[0].properties
// }