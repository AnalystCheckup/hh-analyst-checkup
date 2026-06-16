import { useRef, useState } from 'react'
import { Box, Flex, Text } from '@hh.ru/magritte-ui'
import { ArrowDownLineOutlinedSize24 } from '@hh.ru/magritte-ui/icon'
import { TrashOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import './ResumeCard.scss'

const MOCK_FILES = [
  { id: '1', name: 'resume_Ivanov_1.pdf', size: '2.1 МБ' },
  { id: '2', name: 'resume_Ivanov_2.pdf', size: '2.1 МБ' },
  { id: '3', name: 'resume_Ivanov_3.pdf', size: '2.1 МБ' },
  { id: '4', name: 'resume_Ivanov_4.pdf', size: '2.1 МБ' },
  { id: '5', name: 'resume_Ivanov_5.pdf', size: '2.1 МБ' },
]

export function ResumeCard() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState(MOCK_FILES)

  const handleUploadClick = () => {
    inputRef.current?.click()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) {
      return
    }
    // загрузить файл
  }

  const handleDelete = (id: string) => {
    // удалить файл
    setFiles((prev) => prev.filter((f) => f.id !== id))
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
        />
        <Flex direction="column" align="center" gap={8}>
          <ArrowDownLineOutlinedSize24 initialColor="secondary" />
          <Text typography="label-1-regular">Прикрепить файл</Text>
          <Text typography="label-2-regular" style="secondary">
            PDF/DOCX &nbsp; до 5 мб
          </Text>
        </Flex>
      </Box>

      <Flex direction="column" className="resume-card__list">
        {files.map((file) => (
          <Flex key={file.id} justify="space-between" align="center" className="resume-card__file">
            <Text typography="label-1-regular">{file.name}</Text>
            <Flex align="center" gap={12}>
              <Text typography="label-2-regular" style="secondary">
                {file.size}
              </Text>
              <button
                className="resume-card__delete"
                onClick={() => {
                  handleDelete(file.id)
                }}
                aria-label={`Удалить файл ${file.name}`}
              >
                <TrashOutlinedSize24 initialColor="secondary" />
              </button>
            </Flex>
          </Flex>
        ))}
      </Flex>
    </Flex>
  )
}
