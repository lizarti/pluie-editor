// useEditor.ts
import { ref, onMounted, onUnmounted } from 'vue'
import type { EditorCore, EditorState } from '@pluie/editor-core'

export function useEditor(editor: EditorCore) {
  const state = ref<EditorState>(editor.getState())

  let unsubscribe: (() => void) | null = null

  onMounted(() => {
    unsubscribe = editor.subscribe(() => {
      state.value = editor.getState()
    })
  })

  onUnmounted(() => {
    unsubscribe?.()
  })

  return state
}
