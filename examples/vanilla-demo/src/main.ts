import { HighlightedEditor, type ParserConfig } from '../../../packages/editor-vanilla/dist'

const emailConfig = {
  prefix: '{{',
  suffix: '}}',
  grammar: [
    {
      name: 'variable',
      start: /^[a-zA-Z]+[\w]*/,
      style: {
        color: '#7c3aed', // violet-600
        backgroundColor: '#f5f3ff',
        outline: '1px solid #ddd6fe'
      }
    },
    {
      name: 'defaultValue',
      start: '=',
      end: ' ',
      style: {
        // Lógica Dinâmica baseada no valor do token
        color: (value: string) => {
          const isNumber = !isNaN(Number(value)) && value.trim() !== ''
          return isNumber ? '#ea580c' : '#059669' // Laranja ou Verde
        },
        // Mudança de cursor dinâmica
        cursor: (value: string) => (value === 'Bloqueado' ? 'not-allowed' : 'text')
      }
    },
    {
      name: 'pipe',
      start: '|',
      style: { color: '#9ca3af' },
    },
    {
      name: 'comment',
      start: '(',
      end: ')',
      style: {
        color: '#AAA'
      }
    },
    {
      name: 'action',
      start: '[',
      end: ']',
      style: {
        color: '#ffffff',
        backgroundColor: '#db2777',
        outline: '2px solid #db2777'
      },
      extract: (value: string) => value.split(',')
    },
  ]
} as const satisfies ParserConfig

const initialText = `Teste {{ fruit (O nome da fruta) [Maçã, Laranja, Morango] }}`;

const editor = new HighlightedEditor<typeof emailConfig['grammar']>('#he-editor', emailConfig, initialText)

editor.onInput = ((_value, tokens) => {
  const actionsAmount = tokens[0].properties.action?.length || 0
  console.log('Ação tem', actionsAmount, 'itens')
})