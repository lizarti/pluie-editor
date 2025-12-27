<script setup lang="ts">
import { ref, computed } from 'vue';
import { HighlightedEditor, type ParserConfig } from '@pluie/highlighted-editor-vue';

// --- 1. Configuração da Gramática (Mesma lógica do React) ---
const emailConfig: ParserConfig = {
  prefix: '{{',
  suffix: '}}',
  grammar: [
    {
      name: 'variable',
      start: /^[a-zA-Z]+[\w]*/,
      style: {
        color: '#7c3aed', // violet-600
        backgroundColor: '#f5f3ff',
        outline: '1px solid #ddd6fe',
      },
    },
    {
      name: 'defaultValue',
      start: '=',
      end: ' ',
      style: {
        // Lógica Dinâmica baseada no valor do token
        color: (value: string) => {
          const isNumber = !isNaN(Number(value)) && value.trim() !== '';
          return isNumber ? '#ea580c' : '#059669'; // Laranja ou Verde
        },
        // Mudança de cursor dinâmica
        cursor: (value: string) => value === 'Bloqueado' ? 'not-allowed' : 'text'
      }
    },
    {
      name: 'pipe',
      start: '|',
      style: { color: '#9ca3af' }
    },
        {
      name: 'comment',
      start: '(',
      end: ')',
      style: {
        color: '#AAA',
      }
    },
    {
        name: 'action',
        start: '[',
        end: ']',
        style: {
            color: '#ffffff',
            backgroundColor: '#db2777',
            outline: '2px solid #db2777',
        }
    }
  ]
};

// --- Estado Reativo ---
const content = ref(`Olá {{ firstName | =Visitante }},

Sua pontuação é {{ score | =1500 (Uma descrição)}}.
Status: {{ status | =Bloqueado }}

{{ [RESGATAR AGORA] }}`);
</script>

<template>
  <div class="min-h-screen bg-gray-100 p-8 flex flex-col items-center">
    
    <header class="mb-8 text-center">
      <h1 class="text-3xl font-bold text-gray-800">Pluie Editor + Vue 3</h1>
      <p class="text-gray-500 mt-2">A mesma engine, a mesma performance, agora no Vue.</p>
    </header>

    <main class="w-full max-w-6xl bg-white rounded-xl shadow-xl overflow-hidden h-[500px] border border-gray-200">
      
      <div class="flex flex-col h-full border-r border-slate-200 bg-white relative">
        <div class="bg-slate-50 px-4 py-2 border-b border-slate-200 flex justify-between items-center">
          <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Template Editor</span>
        </div>
        
        <div class="flex-1 relative">
          <HighlightedEditor
            v-model="content"
            :config="emailConfig"
            textarea-class="font-editor-metrics p-6 outline-none text-gray-700"
            placeholder="Escreva seu template..."
          />
        </div>
      </div>

      

    </main>

    <footer class="mt-6 text-gray-400 text-sm">
      Dica: Digite um número após o sinal de "=" para vê-lo ficar laranja.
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