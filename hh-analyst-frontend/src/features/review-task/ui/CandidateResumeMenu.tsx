import { type RefObject, useRef, useState } from 'react'
import { ActionList, Button, Flex, Text } from '@hh.ru/magritte-ui'
import {
  ArrowDownLineOutlinedSize24,
  ChevronDownOutlinedSize16,
  DocumentOutlinedSize24,
} from '@hh.ru/magritte-ui/icon'

import { formatFileSize } from '@/shared/lib/files'
import type { StoredFile } from '@/shared/types/file'

type Props = {
  files: StoredFile[]
}

export function CandidateResumeMenu({ files }: Props) {
  const [visible, setVisible] = useState(false)
  const activatorElementRef = useRef<HTMLDivElement>(null)
  const activatorRef = activatorElementRef as RefObject<HTMLElement>

  const close = () => {
    setVisible(false)
  }

  return (
    <div ref={activatorElementRef}>
      <Button
        mode="secondary"
        style="neutral"
        size="small"
        icon={<ChevronDownOutlinedSize16 initialColor="secondary" />}
        aria-expanded={visible}
        onClick={() => {
          setVisible((currentVisible) => !currentVisible)
        }}
      >
        Показать резюме
      </Button>

      <ActionList
        visible={visible}
        onClose={close}
        dropProps={{
          activatorRef,
          placement: 'bottom-left',
          forcePlacement: true,
          padding: 12,
          role: 'menu',
        }}
      >
        <ul className="review-resume-menu" aria-label="Резюме кандидата">
          {files.map((file) => (
            <li key={file.id}>
              <a
                href={file.url}
                download={file.originalName}
                target="_blank"
                rel="noreferrer"
                className="review-resume-menu__link"
                aria-label={`Скачать резюме ${file.originalName}`}
                onClick={close}
              >
                <span className="review-resume-menu__document" aria-hidden="true">
                  <DocumentOutlinedSize24 initialColor="secondary" />
                </span>
                <Flex direction="column" gap={2} className="review-resume-menu__file">
                  <Text typography="label-1-regular" className="review-resume-menu__name">
                    {file.originalName}
                  </Text>
                  <Text typography="label-2-regular" style="secondary">
                    {formatFileSize(file.sizeBytes)}
                  </Text>
                </Flex>
                <span className="review-resume-menu__download" aria-hidden="true">
                  <ArrowDownLineOutlinedSize24 initialColor="secondary" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </ActionList>
    </div>
  )
}
