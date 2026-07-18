import {
  createOpenTaskHandler,
  getDetailedTaskHandler,
  getTaskFilesHandler,
  getTasksHandler,
  uploadTaskFileHandler,
} from '@tests/msw/handlers'
import { server } from '@tests/msw/server'

import {
  createOpenTaskRequestFixture,
  detailedTaskFixture,
  taskIdFixture,
  tasksFixture,
  uploadedTaskFileFixture,
} from '../testing/fixtures'
import {
  createPublishOpenTaskFlowHandlers,
  createPublishOpenTaskWithoutFilesFlowHandlers,
  createSaveOpenTaskFlowHandlers,
  createSaveOpenTaskWithFilesFlowHandlers,
  createUpdateOpenTaskWithFilesFlowHandlers,
} from '../testing/handlers'

import { uploadTaskFile } from './taskFiles'
import {
  createAndPublishOpenTask,
  createOpenTask,
  editOpenTaskWithFiles,
  getDetailedTask,
  getTaskFiles,
  getTasks,
  saveOpenTask,
  saveOpenTaskWithFiles,
} from './tasks'

describe('tasks api', () => {
  it('получает список задач', async () => {
    server.use(getTasksHandler)

    const result = await getTasks()

    expect(result).toEqual(tasksFixture)
  })

  it('получает детальную задачу', async () => {
    server.use(getDetailedTaskHandler)

    const result = await getDetailedTask(taskIdFixture)

    expect(result).toEqual(detailedTaskFixture)
  })

  it('создает открытую задачу', async () => {
    server.use(createOpenTaskHandler)

    const result = await createOpenTask(createOpenTaskRequestFixture)

    expect(result).toEqual(detailedTaskFixture)
  })

  it('загружает файл к задаче', async () => {
    server.use(uploadTaskFileHandler)

    const file = new File(['id,value'], 'dataset.csv', { type: 'text/csv' })
    const result = await uploadTaskFile(taskIdFixture, file)

    expect(result).toEqual(uploadedTaskFileFixture)
  })

  it('получает файлы задачи', async () => {
    server.use(getTaskFilesHandler)

    const result = await getTaskFiles(taskIdFixture)

    expect(result).toEqual([uploadedTaskFileFixture])
  })

  it('сохраняет открытую задачу без загрузки файлов', async () => {
    const requests: string[] = []

    server.use(...createSaveOpenTaskFlowHandlers({ requests }))

    const result = await saveOpenTask(createOpenTaskRequestFixture)

    expect(result).toEqual(detailedTaskFixture)
    expect(requests).toEqual(['create'])
  })

  it('сохраняет открытую задачу и загружает файлы в созданный черновик', async () => {
    const requests: string[] = []

    server.use(...createSaveOpenTaskWithFilesFlowHandlers({ requests }))

    const file = new File(['id,value'], 'dataset.csv', { type: 'text/csv' })
    const result = await saveOpenTaskWithFiles({
      task: createOpenTaskRequestFixture,
      files: [file],
    })

    expect(result).toEqual({
      draft: detailedTaskFixture,
      files: [uploadedTaskFileFixture],
    })
    expect(requests).toEqual(['create', 'upload'])
  })

  it('обновляет черновик и загружает новые файлы в него', async () => {
    const requests: string[] = []

    server.use(...createUpdateOpenTaskWithFilesFlowHandlers({ requests }))

    const file = new File(['id,value'], 'dataset.csv', { type: 'text/csv' })
    const result = await editOpenTaskWithFiles(taskIdFixture, {
      task: createOpenTaskRequestFixture,
      files: [file],
    })

    expect(result).toEqual({
      task: detailedTaskFixture,
      files: [uploadedTaskFileFixture],
    })
    expect(requests).toEqual(['update', 'upload'])
  })

  it('создает открытую задачу, загружает файлы и публикует ее', async () => {
    const requests: string[] = []

    server.use(...createPublishOpenTaskFlowHandlers({ requests }))

    const file = new File(['id,value'], 'dataset.csv', { type: 'text/csv' })
    const result = await createAndPublishOpenTask({
      task: createOpenTaskRequestFixture,
      files: [file],
    })

    expect(result).toEqual({
      draft: detailedTaskFixture,
      files: [uploadedTaskFileFixture],
      publishedTask: {
        ...detailedTaskFixture,
        status: 'PUBLISHED',
        publishedAt: '2026-06-15T15:35:00Z',
      },
    })
    expect(requests).toEqual(['create', 'upload', 'publish'])
  })

  it('публикует открытую задачу без загрузки файлов, если их нет', async () => {
    const requests: string[] = []

    server.use(...createPublishOpenTaskWithoutFilesFlowHandlers({ requests }))

    await createAndPublishOpenTask({
      task: createOpenTaskRequestFixture,
    })

    expect(requests).toEqual(['create', 'publish'])
  })
})
