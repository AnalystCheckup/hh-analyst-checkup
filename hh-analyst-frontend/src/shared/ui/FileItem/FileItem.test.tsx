import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'
import { expect, it, vi } from 'vitest'

import { FileItem } from './FileItem'

it('одинаково показывает имя, размер, скачивание и удаление файла', async () => {
  const user = userEvent.setup()
  const onDelete = vi.fn()

  renderWithProviders(
    <FileItem
      file={{ name: 'solution.pdf', sizeBytes: 2048, url: 'https://example.test/solution.pdf' }}
      onDelete={onDelete}
    />,
  )

  expect(screen.getByText('solution.pdf')).toBeInTheDocument()
  expect(screen.getByText('2.0 КБ')).toBeInTheDocument()
  expect(screen.getByLabelText('Скачать файл solution.pdf')).toHaveAttribute(
    'href',
    'https://example.test/solution.pdf',
  )

  await user.click(screen.getByRole('button', { name: 'Удалить файл solution.pdf' }))
  expect(onDelete).toHaveBeenCalledOnce()
})
