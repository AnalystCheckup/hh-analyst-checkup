import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'
import { expect, it, vi } from 'vitest'

import { FileUpload } from './FileUpload'

it('передаёт выбранные файлы наружу через общий контрол', async () => {
  const user = userEvent.setup()
  const onFilesSelected = vi.fn()
  const selectedFile = new File(['answer'], 'answer.pdf', { type: 'application/pdf' })

  renderWithProviders(
    <FileUpload accept=".pdf" hint="PDF, до 10 МБ" onFilesSelected={onFilesSelected} />,
  )

  await user.upload(screen.getByLabelText('Выбрать файлы: Прикрепить файл'), selectedFile)

  expect(screen.getByText('PDF, до 10 МБ')).toBeInTheDocument()
  expect(onFilesSelected).toHaveBeenCalledWith([selectedFile])
})
