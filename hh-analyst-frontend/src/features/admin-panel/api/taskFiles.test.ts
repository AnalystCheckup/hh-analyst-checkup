import { deleteTaskFileHandler, getTaskFilesHandler } from '@tests/msw/handlers'
import { server } from '@tests/msw/server'

import { taskFileIdFixture, taskIdFixture, uploadedTaskFileFixture } from '../testing/fixtures'

import { deleteTaskFiles, fetchTaskFiles } from './taskFiles'

describe('taskFiles api', () => {
  it('получает файлы задачи', async () => {
    server.use(getTaskFilesHandler)

    const result = await fetchTaskFiles(taskIdFixture)

    expect(result).toEqual([uploadedTaskFileFixture])
  })

  it('удаляет файл задачи', async () => {
    server.use(deleteTaskFileHandler)

    await expect(deleteTaskFiles(taskIdFixture, taskFileIdFixture)).resolves.toBeUndefined()
  })
})
