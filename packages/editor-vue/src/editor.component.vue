<script setup lang="ts">
import { ref } from 'vue'
import type { EditorCore } from '@pluie/editor-core'
import { useEditor } from './use-editor.composition';

const props = defineProps<{
  editor: EditorCore
  placeholder?: string
}>()

const backdropRef = ref<HTMLDivElement | null>(null)
const textareaRef = ref<HTMLTextAreaElement | null>(null)

const state = useEditor(props.editor)

// Scroll sync
const syncScroll = () => {
  if (!backdropRef.value || !textareaRef.value) return

  backdropRef.value.scrollTop = textareaRef.value.scrollTop
  backdropRef.value.scrollLeft = textareaRef.value.scrollLeft
}
</script>

<template>
  <div class="liz-editor">
    <!-- BACKDROP -->
    <div
      ref="backdropRef"
      class="liz-editor-backdrop"
      aria-hidden="true"
    >
      <template v-for="block in editor.getRenderBlocks()" :key="block.id">
        <span v-if="!block.isToken">{{ block.content }}</span>

        <span v-else class="liz-token-wrapper">
          <span
            v-for="(part, i) in block.parts"
            :key="i"
            :class="part.decoration?.className"
            :style="part.decoration?.style"
          >
            {{ part.raw }}
          </span>
        </span>
      </template>
      <br />
    </div>

    <!-- TEXTAREA -->
    <textarea
      ref="textareaRef"
      :value="state.value"
      @input="editor.setValue(($event.target as HTMLTextAreaElement).value)"
      @scroll="syncScroll"
      :placeholder="placeholder"
      spellcheck="false"
      class="liz-editor-textarea"
      style="color: transparent; caret-color: black"
    />
  </div>
</template>
<style lang="css" scoped>
  .liz-editor {
  position: relative;
}

.liz-editor-backdrop,
.liz-editor-textarea {
  position: absolute;
  inset: 0;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-word;
  font: inherit;
  padding: inherit;
}

.liz-editor-backdrop {
  pointer-events: none;
  z-index: 0;
}

.liz-editor-textarea {
  background: transparent;
  resize: none;
  z-index: 1;
}
</style>
