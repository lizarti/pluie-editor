import React, {
  useCallback,
  useMemo,
  useRef
} from 'react'

import type { EditorCore } from '@pluie/editor-core'
import { useEditor } from './use-editor.hook'
import './styles.css'

interface EditorProps {
  editor: EditorCore
  className?: string
  textareaClassName?: string
  placeholder?: string
  onChange?: (value: string) => void
}

export const Editor: React.FC<EditorProps> = ({
  editor,
  className = '',
  textareaClassName = '',
  placeholder,
  onChange
}) => {
  const backdropRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // 🔌 Estado vindo do core
  const state = useEditor(editor)

  // 🔄 Scroll sync
  const handleScroll = useCallback(() => {
    if (!backdropRef.current || !textareaRef.current) return

    backdropRef.current.scrollTop = textareaRef.current.scrollTop
    backdropRef.current.scrollLeft = textareaRef.current.scrollLeft
  }, [])

  // ⌨️ Input
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const value = e.target.value
      editor.setValue(value)
      onChange?.(value)
    },
    [editor, onChange]
  )

  // 🎨 Render model (vem pronto do core)
  const renderBlocks = useMemo(() => {
    return editor.getRenderBlocks()
  }, [editor, state])

  return (
    <div className={`liz-editor ${className}`}>
      {/* BACKDROP */}
      <div
        ref={backdropRef}
        className={`liz-editor-backdrop ${textareaClassName}`}
        aria-hidden="true"
      >
        {renderBlocks.map((block) => {
          if (!block.isToken) {
            return <span key={block.id}>{block.content}</span>
          }

          console.log('rendering token block', block)

          return (
            <span key={block.id} className="liz-token-wrapper">
              {block.parts.map((part, i) => {
                console.log('decoration', part.decoration)
                return (
                  <span
                    key={i}
                    style={part.decoration?.styleMap}
                  >
                    {part.raw}
                  </span>
                )
            })}
            </span>
          )
        })}
        {/* evita glitch no fim */}
        <br />
      </div>

      {/* TEXTAREA */}
      <textarea
        ref={textareaRef}
        value={state.value}
        onChange={handleChange}
        onScroll={handleScroll}
        placeholder={placeholder}
        spellCheck={false}
        className={`liz-editor-textarea ${textareaClassName}`}
        style={{
          color: 'transparent',
          caretColor: 'black'
        }}
      />
    </div>
  )
}
