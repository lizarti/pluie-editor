import { useState } from 'react';
import { HighlightedEditor, type ParserConfig } from '@pluie/highlighted-editor-react';

// --- 1. Configuração da Gramática (API Segura & Dinâmica) ---
const emailConfig: ParserConfig = {
  prefix: '{{',
  suffix: '}}',
  grammar: [
    // 1. Variável: Estilo Estático (Roxo)
    {
      name: 'variable',
      start: /^[a-zA-Z]+[\w]*/, // Começa com letra
      style: {
        color: '#7c3aed', // violet-600
        backgroundColor: '#f5f3ff', // violet-50
        outline: '1px solid #ddd6fe', // Borda que não ocupa espaço
      },
    },
    // 2. Valor Padrão (=): Estilo DINÂMICO
    {
      name: 'defaultValue',
      start: '=',
      style: {
        // Propriedade estática
        
        // Propriedade Dinâmica: Cor baseada no valor
        color: (value: string) => {
          // Remove espaços e verifica se é número
          const isNumber = !isNaN(Number(value)) && value.trim() !== '';
          
          if (isNumber) return '#ea580c'; // Laranja (Números)
          return '#059669'; // Verde (Textos)
        },

        // Propriedade Dinâmica: Cursor
        cursor: (value: string) => {
           // Exemplo bobo: se o valor for "Bloqueado", muda o cursor
           return value === 'Bloqueado' ? 'not-allowed' : 'text';
        }
      }
    },
    // 3. Pipe (|): Apenas suavizar a cor
    {
      name: 'pipe',
      start: '|',
      style: { color: '#9ca3af' } // gray-400
    },
    // 4. Botões/Ações especiais entre colchetes [ ]
    {
        name: 'action',
        start: '[',
        end: ']',
        style: {
            color: '#ffffff',
            backgroundColor: '#db2777', // pink-600
            outline: '2px solid #db2777', // Simula um botão cheio
        }
    }
  ]
};

// Texto inicial para demonstração
const initialText = 
`Olá {{ firstName | =Visitante }},

Sua pontuação atual é {{ score | =1500 }} pontos!
Isso equivale a {{ discount | =10 }}% de desconto.

Status da conta: {{ status | =Bloqueado }}

{{ [RESGATAR AGORA] }}`;

function App() {
  const [content, setContent] = useState(initialText);

  return (
    <div className="min-h-screen bg-slate-100 p-8 flex flex-col items-center font-sans">
      
      <header className="mb-6 text-center max-w-2xl">
        <h1 className="text-3xl font-bold text-slate-800">Editor Dinâmico Pluie</h1>
        <p className="text-slate-500 mt-2 text-sm">
          Teste a estilização dinâmica: Mude o número <b>1500</b> para um texto e veja a cor mudar de laranja para verde.
        </p>
      </header>

      {/* Container Principal */}
      <main className="bg-white w-full max-w-5xl rounded-xl shadow-2xl overflow-hidden h-[500px] border border-slate-200">
        
        <div className="flex flex-col h-full border-r border-slate-200 bg-white relative">
          <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex justify-between items-center">
             <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Template Source</span>
          </div>
          
          <div className="flex-1 relative group">
            {/* AQUI ESTÁ A MÁGICA 
              textareaClassName aplica as métricas da fonte monoespaçada 
              tanto no backdrop quanto no textarea
            */}
            <HighlightedEditor
              value={content}
              onChange={setContent}
              config={emailConfig}
              className="w-full h-full"
              textareaClassName="font-editor-metrics p-6 w-full h-full outline-none resize-none text-slate-700"
              placeholder="Digite seu template..."
            />
          </div>
        </div>
    
      </main>
    </div>
  );
}

export default App;