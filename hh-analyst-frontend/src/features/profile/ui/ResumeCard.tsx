import { useRef } from 'react'
import { Box, Flex, Loader, Text } from '@hh.ru/magritte-ui'
import { ArrowDownLineOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { useResumeCard } from '../model/useResumeCard'

import { ResumeFileItem } from './ResumeFileItem'

import './ResumeCard.scss'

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
            <ResumeFileItem
              key={file.id}
              file={file}
              isDeleting={deletingId === file.id}
              onDelete={handleDelete}
            />
          ))}
        </Flex>
      )}
    </Flex>
  )
}
