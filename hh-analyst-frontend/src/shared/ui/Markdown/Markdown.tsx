/* eslint-disable jsx-a11y/no-noninteractive-tabindex -- Wide tables need a focusable scroll container. */
import type { ComponentPropsWithoutRef } from 'react'
import type { Components } from 'react-markdown'
import ReactMarkdown from 'react-markdown'
import rehypeKatex from 'rehype-katex'
import remarkBreaks from 'remark-breaks'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'

import 'katex/dist/katex.min.css'
import './Markdown.scss'

const components: Components = {
  br: () => <br data-testid="markdown-break" />,
  table: ({ children }) => (
    <div className="markdown__table-wrapper" role="region" aria-label="Таблица" tabIndex={0}>
      <table>{children}</table>
    </div>
  ),
}

type MarkdownProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'> & {
  children: string
}

export function Markdown({ children, className, ...props }: MarkdownProps) {
  const rootClassName = className ? `markdown ${className}` : 'markdown'

  return (
    <div className={rootClassName} {...props}>
      <ReactMarkdown
        components={components}
        remarkPlugins={[remarkGfm, remarkMath, remarkBreaks]}
        rehypePlugins={[rehypeKatex]}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
