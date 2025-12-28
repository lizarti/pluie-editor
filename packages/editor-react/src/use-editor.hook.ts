import { useSyncExternalStore } from 'react'
import type { EditorCore } from '@pluie/editor-core'

export function useEditor(editor: EditorCore) {
  return useSyncExternalStore(
    (cb) => editor.subscribe(cb),
    () => editor.getState()
  )
}