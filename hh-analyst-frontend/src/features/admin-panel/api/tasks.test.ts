import { server } from '@tests/msw/server'

import { detailedTaskFixture, tasksFixture } from '../testing/fixtures'
import { getDetailedTaskHandler, getTasksHandler } from '../testing/handlers'

import { getDetailedTask, getTasks } from './tasks'

describe('tasks api', () => {
  it('получает список задач', async () => {
    server.use(getTasksHandler)

    const result = await getTasks()

    expect(result).toEqual(tasksFixture)
  })

  it('получает детальную задачу', async () => {
    server.use(getDetailedTaskHandler)

    const result = await getDetailedTask(1)

    expect(result).toEqual(detailedTaskFixture)
  })
})
