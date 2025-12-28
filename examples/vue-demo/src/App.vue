<script setup lang="ts">
import { computed } from 'vue';
import { Editor, useEditor, type GrammarRule, type ParserConfig } from '@pluie/editor-vue';
import { EditorCore } from '@pluie/editor-core';

type WithPlugin<T> = {
  plugin: T
};

type HighlightPlugin = {
  highlight: {
    color?: string | ((value: string) => string);
    backgroundColor?: string;
    outline?: string;
    cursor?: string | ((value: string) => string);
  }
}

type WithHighlightPlugin = WithPlugin<HighlightPlugin>;

const c: WithHighlightPlugin = {
  plugin: {
    highlight: {
      color: 'red'
    }
  }
}

class ParserConfig2 {
  constructor(
    public prefix: string,
    public suffix: string,
    public grammar: GrammarRule[],
    public plugins: any[],
  ) {}
}

type GrammarRuleWithHighlightPlugin = GrammarRule & WithHighlightPlugin;

const emailConfig = {
  prefix: '{{',
  suffix: '}}',
  grammar: [
    {
      name: 'variable',
      start: /^[a-zA-Z]+[\w]*/,
      plugin: {
        highlight: {
          color: '#2563eb'
        }
      }
    },
    {
      name: 'defaultValue',
      start: '=',
      end: ' ',
      plugin: {
        highlight: {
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
        highlight: {
          color: '#9ca3af'
        }
      }
    },
    {
      name: 'comment',
      start: '(',
      end: ')',
      plugin: {
        highlight: {
          color: '#AAA'
        }
      }
    },
    {
      name: 'action',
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
  ]
} as const satisfies ParserConfig<GrammarRuleWithHighlightPlugin[]>

// Texto inicial para demonstração
const initialText = `Teste {{ fruit (O nome da fruta) [Maçã, Laranja, Morango] }}`;

const editor = computed(() => new EditorCore(
  emailConfig,
  [{
    decorations: [
      {
        name: 'variable',
        decorate: (token) => {
          console.log({ token })
          return {
            style: {
              color: 'red',
            }
          }
          return 
        }
      }
    ]
  }],
  initialText
))

console.log(editor.value.getRenderBlocks())

const state = useEditor(editor.value)
</script>

<template>
  <div className="min-h-screen bg-slate-100 p-8 flex flex-col items-center font-sans">
    
    <header className="mb-6 text-center max-w-2xl">
      <h1 className="text-3xl font-bold text-slate-800">Pluie Editor + Vue 3</h1>
      <p className="text-slate-500 mt-2 text-sm">
        Teste a estilização dinâmica: Mude o número <b>1500</b> para um texto e veja a cor mudar de laranja para verde.
      </p>
    </header>

    <main className="bg-white w-full max-w-5xl rounded-xl shadow-2xl overflow-hidden h-[500px] border border-slate-200">
      
      <div class="flex flex-col h-full border-r border-slate-200 bg-white relative">
        <div class="bg-slate-50 px-4 py-2 border-b border-slate-200 flex justify-between items-center">
          <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Template Editor</span>
        </div>
        
        <div class="flex-1 relative">
          <Editor
            :editor="editor"
            class="w-full h-full"
            textarea-class="font-editor-metrics p-6 w-full h-full outline-none resize-none text-slate-700"
            placeholder="Escreva seu template..."
          />
        </div>
      </div>

    </main>

    <footer>
<pre class="mt-6 text-sm text-slate-500">
        {{JSON.stringify(state.parsed.tokens.map(t => t.properties), null, 2)}}
      </pre>
    </footer>
  </div>
</template>

<style>
/* Reset básico para o playground funcionar bem */
body {
  margin: 0;
  -webkit-font-smoothing: antialiased;
}

/* Opcional: Efeito de pulso no cursor que configuramos no core */
.he-textarea {
  caret-color: #7c3aed; /* Cor do cursor combinando com as variáveis */
}
</style>