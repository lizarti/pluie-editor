<script setup lang="ts">
import { computed, ref } from 'vue';
import { GenericParser, SafeTokenStyle, type ParserConfig, type TokenData } from '@pluie/highlighted-editor-core';

const props = defineProps<{
  modelValue: string;
  config: ParserConfig;
  textareaClass?: string;
  placeholder?: string;
}>();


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
};

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'update:tokens', tokens: TokenData[]): void;
}>();

const backdropRef = ref<HTMLDivElement | null>(null);

const parser = computed(() => new GenericParser(props.config));

const parseResult = computed(() => parser.value.parse(props.modelValue));

const resolveStyles = (styleConfig: SafeTokenStyle | undefined, tokenValue: string) => {
  if (!styleConfig) return {};
  
  const finalStyle: FinalStyle = {
    ...forbiddenStyles,
  }


  const allowedProps:  (keyof SafeTokenStyle)[] = [
    'color', 'backgroundColor', 'textDecoration', 
    'opacity', 'cursor', 'outline'
  ];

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
  
  return finalStyle;
};

const handleScroll = (event: Event) => {
  const target = event.target as HTMLTextAreaElement;
  if (backdropRef.value) {
    backdropRef.value.scrollTop = target.scrollTop;
    backdropRef.value.scrollLeft = target.scrollLeft;
  }
};

const handleInput = (event: Event) => {
  const target = event.target as HTMLTextAreaElement;
  const newValue = target.value;
  
  // Parseia imediatamente para emitir dados frescos
  const { tokens } = parser.value.parse(newValue);

  emit('update:modelValue', newValue);
  emit('update:tokens', tokens);
};

</script>

<template>
  <div class="he-container">
    <div
      ref="backdropRef"
      class="he-backdrop"
      :class="textareaClass"
      aria-hidden="true"
    >
      <template v-for="block in parseResult.blocks" :key="block.id">
        
        <span v-if="block.isToken" class="he-token-wrapper">
          <span 
            v-for="(part, pIndex) in block.parts" 
            :key="pIndex"
            :style="resolveStyles(
              config.grammar.find(r => r.name === part.definitionName)?.style, 
              part.value
            )"
            :class="{ 'he-token-base': !part.definitionName }"
          >
            {{ part.raw }}
          </span>
        </span>
        
        <span v-else>{{ block.content }}</span>

      </template>
      <br v-if="modelValue.endsWith('\n')" />
    </div>

    <textarea
      :value="modelValue"
      @input="handleInput"
      @scroll="handleScroll"
      :class="textareaClass"
      class="he-textarea"
      :placeholder="placeholder"
      spellcheck="false"
      autocomplete="off"
      autocorrect="off"
      autocapitalize="off"
    ></textarea>
  </div>
</template>

<style scoped>
.he-container {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  box-sizing: border-box;
}

.he-backdrop,
.he-textarea {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  border: none;
  box-sizing: border-box;
  overflow: auto;
  white-space: pre-wrap;
  word-wrap: break-word;
  background: transparent;
  /* Garante que a renderização da fonte seja idêntica */
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.he-backdrop {
  z-index: 0;
  pointer-events: none;
}

.he-textarea {
  z-index: 1;
  color: transparent;
  caret-color: black; /* Você pode customizar a cor do cursor aqui */
  resize: none;
  outline: none;
}

.he-token-base {
  opacity: 0.4;
}

.he-token-wrapper {
  display: inline;
}
</style>