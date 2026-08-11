import { useRef } from 'react'
import { Flex, Loader, Text } from '@hh.ru/magritte-ui'

type AdminSettingsInviteEmailPreviewProps = {
  html: string
  isLoading: boolean
  error: string | null
}

export function AdminSettingsInviteEmailPreview({
  html,
  isLoading,
  error,
}: AdminSettingsInviteEmailPreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null)

  const resizeIframe = () => {
    const iframe = iframeRef.current
    const document = iframe?.contentDocument

    if (!iframe || !document) {
      return
    }

    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'

    const contentHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
    )

    iframe.style.height = '0px'
    iframe.style.height = `${contentHeight.toString()}px`
  }

  return (
    <Flex direction="column" gap={12}>
      <Flex direction="column" gap={4}>
        <Text typography="subtitle-2-semibold">Предпросмотр пригласительного письма</Text>
      </Flex>

      {isLoading ? (
        <Flex minHeight={240} align="center" justify="center">
          <Loader />
        </Flex>
      ) : error ? (
        <Flex minHeight={80} align="center">
          <Text style="negative">{error}</Text>
        </Flex>
      ) : html ? (
        <iframe
          ref={iframeRef}
          title="Предпросмотр пригласительного письма"
          srcDoc={html}
          sandbox="allow-same-origin"
          onLoad={resizeIframe}
          referrerPolicy="no-referrer"
          style={{
            width: '100%',
            height: '0',
            border: '1px solid #d4d7dc',
            borderRadius: '12px',
            backgroundColor: '#ffffff',
            overflow: 'hidden',
          }}
        />
      ) : (
        <Flex minHeight={80} align="center">
          <Text style="secondary">Предпросмотр письма пока пуст</Text>
        </Flex>
      )}
    </Flex>
  )
}
