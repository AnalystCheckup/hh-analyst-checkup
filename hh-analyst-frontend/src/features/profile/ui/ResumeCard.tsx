import { Box, Flex, Loader, Text } from '@hh.ru/magritte-ui'

import { useResumeCard } from '../model/useResumeCard'

import './ResumeCard.scss'

import { CV_FILE_POLICY, getFileAccept } from '@/shared/lib/files'
import { FileItem } from '@/shared/ui/FileItem'
import { FileUpload } from '@/shared/ui/FileUpload'

export function ResumeCard() {
  const { files, isListLoading, isUploading, deletingId, error, handleUpload, handleDelete } =
    useResumeCard()

  return (
    <Flex direction="column" className="resume-card" gap={20}>
      <Text typography="title-3-semibold" style="secondary">
        Резюме
      </Text>

      <FileUpload
        accept={getFileAccept(CV_FILE_POLICY)}
        hint={CV_FILE_POLICY.hint}
        isLoading={isUploading}
        disabled={isUploading}
        onFilesSelected={([file]) => {
          if (file) {
            handleUpload(file)
          }
        }}
      />

      {error ? (
        <Box aria-live="polite">
          <Text style="negative">{error}</Text>
        </Box>
      ) : null}

      {isListLoading ? (
        <Flex justify="center" py={12}>
          <Loader size={24} aria-label="Загрузка списка файлов" />
        </Flex>
      ) : (
        <Flex direction="column" className="resume-card__list" align="center" height={'100%'}>
          {files.length > 0 ? (
            files.map((file) => (
              <FileItem
                key={file.id}
                file={{ name: file.originalName, sizeBytes: file.sizeBytes, url: file.url }}
                isDeleting={deletingId === file.id}
                onDelete={() => {
                  handleDelete(file.id)
                }}
              />
            ))
          ) : (
            <Flex justify="center" align="center" height={'100%'}>
              <Text style="secondary">Файлов нет</Text>
            </Flex>
          )}
        </Flex>
      )}
    </Flex>
  )
}
