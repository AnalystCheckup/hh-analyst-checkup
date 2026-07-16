import type { Components } from 'react-markdown'
import ReactMarkdown from 'react-markdown'
import { Text } from '@hh.ru/magritte-ui'

const components: Components = {
  p: ({ children }) => (
    <Text Element="p" typography="paragraph-2-regular">
      {children}
    </Text>
  ),
  h1: ({ children }) => (
    <Text Element="h1" typography="title-4-semibold">
      {children}
    </Text>
  ),
  h2: ({ children }) => (
    <Text Element="h2" typography="title-5-semibold">
      {children}
    </Text>
  ),
  h3: ({ children }) => (
    <Text Element="h3" typography="subtitle-1-semibold">
      {children}
    </Text>
  ),
  h4: ({ children }) => (
    <Text Element="h4" typography="subtitle-2-semibold">
      {children}
    </Text>
  ),
  li: ({ children }) => (
    <li>
      <Text Element="span" typography="paragraph-2-regular">
        {children}
      </Text>
    </li>
  ),
  strong: ({ children }) => (
    <Text Element="strong" typography="subtitle-2-semibold">
      {children}
    </Text>
  ),
  blockquote: ({ children }) => (
    <blockquote>
      <Text Element="div" typography="paragraph-2-regular">
        {children}
      </Text>
    </blockquote>
  ),
}

type Props = { children: string }

export function ReviewMarkdown({ children }: Props) {
  return (
    <div className="review-editor__content">
      <ReactMarkdown components={components}>{children}</ReactMarkdown>
    </div>
  )
}
