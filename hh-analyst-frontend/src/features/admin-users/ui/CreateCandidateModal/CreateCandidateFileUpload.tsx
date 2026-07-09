import type { ChangeEvent, RefObject } from 'react'
import { Button, Flex, Text } from '@hh.ru/magritte-ui'
import { ArrowDownLineOutlinedSize24, CrossOutlinedSize16 } from '@hh.ru/magritte-ui/icon'

type CreateCandidateFileUploadProps = {
  fileInputRef: RefObject<HTMLInputElement | null>
  isSubmitting: boolean
  selectedFile: File | null
  selectFile: (file: File | null) => void
  openFilePicker: () => void
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void
}

export function CreateCandidateFileUpload({
  fileInputRef,
  isSubmitting,
  selectedFile,
  selectFile,
  openFilePicker,
  onFileChange,
}: CreateCandidateFileUploadProps) {
  return (
    <Flex direction="column" gap={12}>
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,text/csv"
        className="create-candidate-modal__file-input"
        onChange={onFileChange}
      />

      <Button
        mode="secondary"
        icon={<ArrowDownLineOutlinedSize24 initialColor="primary" />}
        iconPosition="left"
        onClick={openFilePicker}
        disabled={isSubmitting}
      >
        Загрузить файл с почтами
      </Button>

      <Text typography="label-2-regular" style="secondary">
        CSV-файл, одна почта в строке
      </Text>

      {selectedFile ? (
        <Flex justify="space-between" align="center" className="create-candidate-modal__file">
          <Text typography="label-1-regular">{selectedFile.name}</Text>

          <button
            type="button"
            className="create-candidate-modal__remove"
            onClick={() => {
              selectFile(null)
            }}
            aria-label={`Убрать файл ${selectedFile.name}`}
          >
            <CrossOutlinedSize16 initialColor="secondary" />
          </button>
        </Flex>
      ) : null}
    </Flex>
  )
}
