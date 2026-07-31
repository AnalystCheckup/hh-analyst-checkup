import { type RefObject, useRef, useState } from 'react'
import { ActionList, Button, Flex } from '@hh.ru/magritte-ui'
import {
  ArrowDownLineOutlinedSize16,
  ChevronDownOutlinedSize16,
  DocumentOutlinedSize24,
} from '@hh.ru/magritte-ui/icon'

import { exportCandidatesToCsv, exportCandidatesToXlsx } from '../../lib/exportCandidates'
import type { Candidate } from '../../types'

type ExportCandidatesButtonProps = {
  candidates: Candidate[]
}

export function ExportCandidatesButton({ candidates }: ExportCandidatesButtonProps) {
  const [isExporting, setIsExporting] = useState(false)
  const [isActionListOpen, setIsActionListOpen] = useState(false)

  const buttonRef = useRef<HTMLButtonElement>(null)
  const activatorRef = buttonRef as RefObject<HTMLElement>

  const handleXlsxExport = async (): Promise<void> => {
    setIsActionListOpen(false)
    setIsExporting(true)

    try {
      await exportCandidatesToXlsx(candidates)
    } catch {
      // Export failures should not leave the control stuck in loading state.
    } finally {
      setIsExporting(false)
    }
  }

  const handleCsvExport = (): void => {
    setIsActionListOpen(false)
    exportCandidatesToCsv(candidates)
  }

  const isDisabled = candidates.length === 0 || isExporting

  return (
    <>
      <Button
        ref={buttonRef}
        mode="secondary"
        disabled={isDisabled}
        iconTrailing={<ChevronDownOutlinedSize16 />}
        icon={<ArrowDownLineOutlinedSize16 />}
        onClick={() => {
          setIsActionListOpen((currentValue) => !currentValue)
        }}
      >
        Выгрузить
      </Button>

      <ActionList
        visible={isActionListOpen}
        onClose={() => {
          setIsActionListOpen(false)
        }}
        dropProps={{
          activatorRef,
          placement: 'bottom-left',
          width: 220,
        }}
      >
        <Flex direction="column">
          <Button
            mode="tertiary"
            stretched
            icon={<DocumentOutlinedSize24 />}
            onClick={() => {
              void handleXlsxExport()
            }}
          >
            Скачать XLSX
          </Button>

          <Button
            mode="tertiary"
            stretched
            icon={<DocumentOutlinedSize24 />}
            onClick={handleCsvExport}
          >
            Скачать CSV
          </Button>
        </Flex>
      </ActionList>
    </>
  )
}
