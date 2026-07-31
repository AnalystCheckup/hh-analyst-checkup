import { type ChangeEvent, useId, useLayoutEffect, useRef, useState } from 'react'
import { Tab, Tabs, Text } from '@hh.ru/magritte-ui'

import { Markdown } from '@/shared/ui/Markdown'

type TaskMarkdownEditorMode = 'edit' | 'preview'

type TaskMarkdownEditorProps = {
  value: string
  placeholder: string
  rows: number
  invalid: boolean
  errorMessage?: string | undefined
  emptyPreviewMessage: string
  onChange: (value: string) => void
}

const isTaskMarkdownEditorMode = (value: string): value is TaskMarkdownEditorMode =>
  value === 'edit' || value === 'preview'

function findScrollableAncestor(element: HTMLElement): HTMLElement | null {
  let currentElement = element.parentElement

  while (currentElement) {
    const { overflowY } = window.getComputedStyle(currentElement)

    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      currentElement.scrollHeight > currentElement.clientHeight
    ) {
      return currentElement
    }

    currentElement = currentElement.parentElement
  }

  return document.scrollingElement instanceof HTMLElement ? document.scrollingElement : null
}

function getScrollAnchorY(scrollContainer: HTMLElement, switcher: HTMLElement): number {
  const containerRect = scrollContainer.getBoundingClientRect()
  const switcherRect = switcher.getBoundingClientRect()

  return Math.min(Math.max(switcherRect.bottom, containerRect.top), containerRect.bottom)
}

function getContentScrollProgress(
  scrollContainer: HTMLElement,
  switcher: HTMLElement,
  content: HTMLElement,
): number | null {
  const contentRect = content.getBoundingClientRect()

  if (contentRect.height <= 0) {
    return null
  }

  const anchorY = getScrollAnchorY(scrollContainer, switcher)

  if (anchorY <= contentRect.top || anchorY >= contentRect.bottom) {
    return null
  }

  return (anchorY - contentRect.top) / contentRect.height
}

type AutoGrowTextAreaProps = Pick<
  TaskMarkdownEditorProps,
  'value' | 'placeholder' | 'rows' | 'invalid' | 'errorMessage' | 'onChange'
>

function AutoGrowTextArea({
  value,
  placeholder,
  rows,
  invalid,
  errorMessage,
  onChange,
}: AutoGrowTextAreaProps) {
  const textAreaRef = useRef<HTMLTextAreaElement>(null)
  const inputId = useId()
  const errorId = useId()

  useLayoutEffect(() => {
    const textArea = textAreaRef.current

    if (!textArea) {
      return undefined
    }

    const resize = () => {
      textArea.style.height = '0'
      textArea.style.height = `${String(Math.max(textArea.scrollHeight, rows * 20))}px`
    }

    resize()
    let previousWidth = textArea.clientWidth

    const resizeObserver = new ResizeObserver((entries) => {
      const [entry] = entries

      if (entry && entry.contentRect.width !== previousWidth) {
        previousWidth = entry.contentRect.width
        resize()
      }
    })

    resizeObserver.observe(textArea)

    return () => {
      resizeObserver.disconnect()
    }
  }, [rows, value])

  return (
    <div className="task-text-step__auto-textarea-field">
      <div
        className={`task-text-step__auto-textarea${invalid ? ' task-text-step__auto-textarea--invalid' : ''}`}
      >
        <label className="task-text-step__auto-textarea-label" htmlFor={inputId}>
          {placeholder}
        </label>
        <textarea
          ref={textAreaRef}
          id={inputId}
          className="task-text-step__auto-textarea-control"
          value={value}
          rows={rows}
          aria-invalid={invalid}
          aria-describedby={errorMessage ? errorId : undefined}
          onChange={(event: ChangeEvent<HTMLTextAreaElement>) => {
            onChange(event.target.value)
          }}
        />
      </div>

      {errorMessage && (
        <Text id={errorId} typography="label-2-regular" color="negative" role="alert">
          {errorMessage}
        </Text>
      )}
    </div>
  )
}

export function TaskMarkdownEditor({
  value,
  placeholder,
  rows,
  invalid,
  errorMessage,
  emptyPreviewMessage,
  onChange,
}: TaskMarkdownEditorProps) {
  const [mode, setMode] = useState<TaskMarkdownEditorMode>('edit')
  const editorRef = useRef<HTMLDivElement>(null)
  const switcherRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const scrollContainerRef = useRef<HTMLElement | null>(null)
  const pendingScrollProgressRef = useRef<number | null>(null)
  const markdown = value.trim()

  useLayoutEffect(() => {
    const scrollProgress = pendingScrollProgressRef.current
    const scrollContainer = scrollContainerRef.current
    const switcher = switcherRef.current

    if (scrollProgress === null || !scrollContainer || !switcher) {
      return undefined
    }

    const animationFrame = window.requestAnimationFrame(() => {
      const content = contentRef.current

      if (!content) {
        pendingScrollProgressRef.current = null
        scrollContainerRef.current = null
        return
      }

      const contentRect = content.getBoundingClientRect()
      const anchorY = getScrollAnchorY(scrollContainer, switcher)
      const targetY = contentRect.top + contentRect.height * scrollProgress
      const maxScrollTop = Math.max(scrollContainer.scrollHeight - scrollContainer.clientHeight, 0)
      const nextScrollTop = Math.min(
        Math.max(scrollContainer.scrollTop + targetY - anchorY, 0),
        maxScrollTop,
      )

      scrollContainer.scrollTop = nextScrollTop
      pendingScrollProgressRef.current = null
      scrollContainerRef.current = null
    })

    return () => {
      window.cancelAnimationFrame(animationFrame)
    }
  }, [mode])

  const handleModeChange = (tabId: string) => {
    if (!isTaskMarkdownEditorMode(tabId) || tabId === mode) {
      return
    }

    pendingScrollProgressRef.current = null
    scrollContainerRef.current = null

    const editor = editorRef.current
    const content = contentRef.current
    const switcher = switcherRef.current

    if (markdown && editor && content && switcher) {
      const scrollContainer = findScrollableAncestor(editor)

      if (scrollContainer) {
        const scrollProgress = getContentScrollProgress(scrollContainer, switcher, content)

        if (scrollProgress !== null) {
          pendingScrollProgressRef.current = scrollProgress
          scrollContainerRef.current = scrollContainer
        }
      }
    }

    setMode(tabId)
  }

  return (
    <div ref={editorRef} className="task-text-step__markdown-editor">
      <div ref={switcherRef} className="task-text-step__mode-switcher">
        <Tabs activeItemId={mode} mode="secondary" onChange={handleModeChange}>
          <Tab id="edit">Редактирование</Tab>
          <Tab id="preview">Предпросмотр</Tab>
        </Tabs>
      </div>

      <div ref={contentRef} data-testid="task-markdown-editor-content">
        {mode === 'edit' ? (
          <AutoGrowTextArea
            placeholder={placeholder}
            value={value}
            rows={rows}
            invalid={invalid}
            errorMessage={errorMessage}
            onChange={onChange}
          />
        ) : (
          <div className="task-text-step__preview-content" aria-live="polite">
            {markdown ? (
              <Markdown>{value}</Markdown>
            ) : (
              <Text typography="label-2-regular" color="secondary">
                {emptyPreviewMessage}
              </Text>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
