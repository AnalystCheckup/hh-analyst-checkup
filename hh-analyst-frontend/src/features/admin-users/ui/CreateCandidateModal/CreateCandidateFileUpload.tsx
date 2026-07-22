import type { ChangeEvent, RefObject } from 'react'
import { Flex } from '@hh.ru/magritte-ui'

import { EMAILS_FILE_POLICY, getFileAccept } from '@/shared/lib/files'
import { FileItem } from '@/shared/ui/FileItem'
import { FileUpload } from '@/shared/ui/FileUpload'

type CreateCandidateFileUploadProps = {
  fileInputRef: RefObject<HTMLInputElement | null>
  isSubmitting: boolean
  selectedFile: File | null
  selectFile: (file: File | null) => void
  openFilePicker: () => void
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void
}

export function CreateCandidateFileUpload({
  isSubmitting,
  selectedFile,
  selectFile,
}: CreateCandidateFileUploadProps) {
  return (
    <Flex direction="column" gap={12}>
      <FileUpload
        accept={getFileAccept(EMAILS_FILE_POLICY)}
        hint={EMAILS_FILE_POLICY.hint}
        label="Загрузить файл с почтами"
        disabled={isSubmitting}
        onFilesSelected={([file]) => {
          selectFile(file ?? null)
        }}
      />

      {selectedFile ? (
        <FileItem
          file={{ name: selectedFile.name, sizeBytes: selectedFile.size }}
          deleteVerb="Убрать"
          onDelete={() => {
            selectFile(null)
          }}
        />
      ) : null}
    </Flex>
  )
}
