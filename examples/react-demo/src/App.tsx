import { Editor, useEditor, type ParserConfig } from '@pluie/editor-react';
import { EditorCore, HighlightPlugin, type WithHighlightPlugin } from '@pluie/editor-core';
import { useMemo } from 'react';

const emailConfig = {
  prefix: '{{',
  suffix: '}}',
  grammar: [
    {
      name: 'variable',
      start: /^[a-zA-Z]+[\w]*/,
      plugin: {
        highlight: {
          color: '#7c3aed', // violet-600
          backgroundColor: '#f5f3ff',
          outline: '1px solid #ddd6fe'
        }
      }
    },
    {
      name: 'defaultValue',
      start: '=',
      end: ' ',
      plugin: {
        highlight: {
          // Lógica Dinâmica baseada no valor do token
          color: (value: string) => {
            const isNumber = !isNaN(Number(value)) && value.trim() !== ''
            return isNumber ? '#ea580c' : '#059669' // Laranja ou Verde
          },
          // Mudança de cursor dinâmica
          cursor: (value: string) => (value === 'Bloqueado' ? 'not-allowed' : 'text')
        }
      }
    },
    {
      name: 'pipe',
      start: '|',
      plugin: {
        highlight: { color: '#9ca3af' }
      }
    },
    {
      name: 'comment',
      start: '(',
      end: ')',
      plugin: {
        highlight: { color: '#AAA' }
      }
    },
    {
      name: 'options',
      start: '[',
      end: ']',
      plugin: {
        highlight: {
          color: '#ffffff',
          backgroundColor: '#db2777',
          outline: '2px solid #db2777'
        }
      },
      extract: (value: string) => value.split(',').map(v => v.trim())
    },
    {
      name: 'required-options',
      start: '[',
      end: ']!',
      plugin: {
        highlight: {
          color: '#ffffff',
          backgroundColor: 'red',
          outline: '2px solid red'
        }
      },
      extract: (value: string) => value.split(',').map(v => v.trim())
    },
    {
      name: 'diamond',
      start: '<',
      end: '>',
      plugin: {
        highlight: {
          color: '#2563eb',
          textDecoration: 'underline'
        }
      }
    }
  ]
} as const satisfies ParserConfig<WithHighlightPlugin[]>

// Texto inicial para demonstração
// const initialText = `Teste {{ fruit (O nome da fruta) [Maçã, Laranja, Morango] }}`;
const initialText = `{{ number [1, 2, 3] [4, 5, 6]! }} é um número maior que {{ threshold=1500 }} | (Altere o valor para ver a cor mudar)`;

function App() {
  const editor = useMemo(() => new EditorCore(
    emailConfig,
    [new HighlightPlugin()],
    initialText
  ), [])
  const { parsed: { tokens }} = useEditor(editor)

  return (
    <div className="min-h-screen bg-slate-100 p-8 flex flex-col items-center font-sans">
      
      <header className="mb-6 text-center max-w-2xl">
        <h1 className="text-3xl font-bold text-slate-800">Pluie Editor + React</h1>
        <p className="text-slate-500 mt-2 text-sm">
          Teste a estilização dinâmica: Mude o número <b>1500</b> para um texto e veja a cor mudar de laranja para verde.
        </p>
      </header>

      {/* Container Principal */}
      <main className="bg-white w-full max-w-5xl rounded-xl shadow-2xl overflow-hidden h-[500px] border border-slate-200">
        
        <div className="flex flex-col h-full border-r border-slate-200 bg-white relative">
          <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex justify-between items-center">
             <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Template Editor</span>
          </div>
          
          <div className="flex-1 relative group">
            <Editor
              editor={editor}
              className="w-full h-full"
              textareaClassName="font-editor-metrics p-6 w-full h-full outline-none resize-none text-slate-700"
              placeholder="Digite seu template..."
            />
          </div>
        </div>
    
      </main>

      <footer>
        <pre className="mt-6 text-sm text-slate-500">
          {JSON.stringify(tokens.map(t => t.properties), null, 2)}
        </pre>
      </footer>
    </div>
  );
}

export default App;