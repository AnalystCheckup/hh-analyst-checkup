import { useRef } from 'react'
import { Box, Flex, Loader, Text } from '@hh.ru/magritte-ui'
import { ArrowDownLineOutlinedSize24 } from '@hh.ru/magritte-ui/icon'
import { TrashOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { useResumeCard } from '../model/useResumeCard'

import './ResumeCard.scss'

function formatFileSize(bytes: number): string {
  const mb = bytes / (1024 * 1024)
  return `${mb.toFixed(1)} МБ`
}

export function ResumeCard() {
  const inputRef = useRef<HTMLInputElement>(null)

  const { files, isListLoading, isUploading, deletingId, error, handleUpload, handleDelete } =
    useResumeCard()

  const handleUploadClick = () => {
    inputRef.current?.click()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''

    if (!file) {
      return
    }

    handleUpload(file)
  }

  return (
    <Flex direction="column" className="resume-card" gap={20}>
      <Text typography="title-3-semibold" style="secondary">
        Резюме
      </Text>

      <Box className="resume-card__upload" onClick={handleUploadClick}>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx"
          className="resume-card__input"
          onChange={handleFileChange}
          disabled={isUploading}
        />
        <Flex direction="column" align="center" gap={8}>
          {isUploading ? (
            <Loader size={24} aria-label="Загрузка файла" />
          ) : (
            <ArrowDownLineOutlinedSize24 initialColor="secondary" />
          )}
          <Text typography="label-1-regular">Прикрепить файл</Text>
          <Text typography="label-2-regular" style="secondary">
            PDF/DOCX &nbsp; до 5 мб
          </Text>
        </Flex>
      </Box>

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
        <Flex direction="column" className="resume-card__list">
          {files.map((file) => (
            <Flex
              key={file.id}
              justify="space-between"
              align="center"
              className="resume-card__file"
            >
              <a
                href={file.url}
                download={file.originalName}
                target="_blank"
                rel="noreferrer"
                className="resume-card__download"
                aria-label={`Скачать файл ${file.originalName}`}
              >
                <Text typography="label-1-regular">{file.originalName}</Text>
              </a>
              <Flex align="center" gap={12}>
                <Text typography="label-2-regular" style="secondary">
                  {formatFileSize(file.sizeBytes)}
                </Text>
                <button
                  className="resume-card__delete"
                  onClick={() => {
                    handleDelete(file.id)
                  }}
                  disabled={deletingId === file.id}
                  aria-label={`Удалить файл ${file.originalName}`}
                >
                  <TrashOutlinedSize24 initialColor="secondary" />
                </button>
              </Flex>
            </Flex>
          ))}
        </Flex>
      )}
    </Flex>
  )
}
