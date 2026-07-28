import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'
import { describe, expect, it, vi } from 'vitest'

import { answerFileFixture } from '../../testing/fixtures'

import { TaskAnswerUpload } from './TaskAnswerUpload'

type Props = Parameters<typeof TaskAnswerUpload>[0]

function renderUpload(overrides: Partial<Props> = {}) {
  const onAddFiles = vi.fn()
  const onRemoveExistingFile = vi.fn()
  const onRemoveStagedFile = vi.fn()

  const utils = renderWithProviders(
    <TaskAnswerUpload
      kind="CODE"
      existingFiles={[]}
      stagedFiles={[]}
      isSaving={false}
      isReadOnly={false}
      onAddFiles={onAddFiles}
      onRemoveExistingFile={onRemoveExistingFile}
      onRemoveStagedFile={onRemoveStagedFile}
      {...overrides}
    />,
  )

  return { onAddFiles, onRemoveExistingFile, onRemoveStagedFile, ...utils }
}

describe('TaskAnswerUpload', () => {
  it('показывает уже сохранённый файл со ссылкой на скачивание', () => {
    renderUpload({ existingFiles: [answerFileFixture] })

    expect(screen.getByText(answerFileFixture.originalName)).toBeInTheDocument()
    expect(screen.getByLabelText(`Скачать файл ${answerFileFixture.originalName}`)).toHaveAttribute(
      'href',
      answerFileFixture.url,
    )
  })

  it('показывает локально добавленный файл', () => {
    const stagedFile = new File(['print(1)'], 'solution.py')

    renderUpload({ stagedFiles: [stagedFile] })

    expect(screen.getByText('solution.py')).toBeInTheDocument()
  })

  it('удаляет уже сохранённый файл по клику', async () => {
    const user = userEvent.setup()
    const { onRemoveExistingFile } = renderUpload({ existingFiles: [answerFileFixture] })

    await user.click(
      screen.getByRole('button', { name: `Удалить файл ${answerFileFixture.originalName}` }),
    )

    expect(onRemoveExistingFile).toHaveBeenCalledWith(answerFileFixture.id)
  })

  it('удаляет локально добавленный файл по клику', async () => {
    const user = userEvent.setup()
    const stagedFile = new File(['print(1)'], 'solution.py')
    const { onRemoveStagedFile } = renderUpload({ stagedFiles: [stagedFile] })

    await user.click(screen.getByRole('button', { name: 'Удалить файл solution.py' }))

    expect(onRemoveStagedFile).toHaveBeenCalledWith(stagedFile)
  })

  it('передаёт выбранный файл наружу через общий контрол загрузки', async () => {
    const user = userEvent.setup()
    const { onAddFiles } = renderUpload()
    const newFile = new File(['print(1)'], 'solution.py')

    await user.upload(screen.getByLabelText('Выбрать файлы: Прикрепить файл'), newFile)

    expect(onAddFiles).toHaveBeenCalledWith([newFile])
  })

  it('в режиме только чтения скрывает контрол загрузки и кнопки удаления', () => {
    renderUpload({ isReadOnly: true, existingFiles: [answerFileFixture] })

    expect(
      screen.getByText('Задание отправлено на проверку, изменить ответ уже нельзя.'),
    ).toBeInTheDocument()
    expect(screen.queryByLabelText('Выбрать файлы: Прикрепить файл')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: `Удалить файл ${answerFileFixture.originalName}` }),
    ).not.toBeInTheDocument()
  })

  it('во время сохранения блокирует и загрузку, и удаление файлов', () => {
    renderUpload({ isSaving: true, existingFiles: [answerFileFixture] })

    expect(screen.getByLabelText('Выбрать файлы: Прикрепить файл')).toBeDisabled()
    expect(
      screen.queryByRole('button', { name: `Удалить файл ${answerFileFixture.originalName}` }),
    ).not.toBeInTheDocument()
  })
})
