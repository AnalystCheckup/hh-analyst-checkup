import { renderWithProviders, screen } from '@tests/render'
import { describe, expect, it } from 'vitest'

import { taskMaterialFileFixture } from '../../testing/fixtures'

import { TaskMaterialsList } from './TaskMaterialsList'

describe('TaskMaterialsList', () => {
  it('показывает файл условия со ссылкой на скачивание', () => {
    renderWithProviders(<TaskMaterialsList files={[taskMaterialFileFixture]} />)

    expect(screen.getByText('Файлы задания')).toBeInTheDocument()
    expect(screen.getByText(taskMaterialFileFixture.originalName)).toBeInTheDocument()
    expect(
      screen.getByLabelText(`Скачать файл ${taskMaterialFileFixture.originalName}`),
    ).toHaveAttribute('href', taskMaterialFileFixture.url)
  })

  it('не показывает кнопку удаления — файлы условия только для скачивания', () => {
    renderWithProviders(<TaskMaterialsList files={[taskMaterialFileFixture]} />)

    expect(
      screen.queryByRole('button', {
        name: `Удалить файл ${taskMaterialFileFixture.originalName}`,
      }),
    ).not.toBeInTheDocument()
  })
})
