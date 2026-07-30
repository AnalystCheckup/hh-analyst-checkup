import { renderWithProviders, screen } from '@tests/render'

import type { OpenTaskFormValues } from '../../../model/openTaskTypes'

import { TaskFilesStep } from './TaskFilesStep'

const file = new File(['id,value'], 'dataset.csv', {
  type: 'text/csv',
  lastModified: 1,
})

const values: OpenTaskFormValues = {
  taskType: 'OPEN',
  title: '',
  conditionText: '',
  withCoding: false,
  maxScore: '',
  markingScheme: '',
  files: [file],
}

describe('TaskFilesStep', () => {
  it('показывает прогресс загрузки выбранных файлов', () => {
    renderWithProviders(
      <TaskFilesStep values={values} errors={{}} fileUploadProgress={42} onChange={vi.fn()} />,
    )

    expect(screen.getByText('Загружаем файлы: 42%')).toBeInTheDocument()
    expect(screen.getByLabelText('Прогресс загрузки файлов')).toBeInTheDocument()
  })
})
