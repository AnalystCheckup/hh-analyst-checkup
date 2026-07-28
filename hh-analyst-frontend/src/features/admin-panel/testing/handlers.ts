import type { RequestHandler } from 'msw'
import { http, HttpResponse } from 'msw'

import {
  archivedDetailedTestTaskFixture,
  detailedTaskFixture,
  detailedTestTaskFixture,
  publishedDetailedTestTaskFixture,
  tasksFixture,
  testTaskFixture,
  updatedDetailedTestTaskFixture,
  uploadedTaskFileFixture,
} from './fixtures'

export const getTasksHandler = http.get('*/admin/openTasks', () => HttpResponse.json(tasksFixture))

export const getTestTasksHandler = http.get('*/admin/testTasks', ({ request }) => {
  const searchParams = new URL(request.url).searchParams
  const title = searchParams.get('title')?.toLocaleLowerCase()
  const status = searchParams.get('status')
  const scoreFrom = Number(searchParams.get('scoreFrom'))
  const isMultiple = searchParams.get('isMultiple')

  const tasks = [testTaskFixture].filter(
    (task) =>
      (!title || task.title.toLocaleLowerCase().includes(title)) &&
      (!status || task.status === status) &&
      (!Number.isFinite(scoreFrom) || task.score >= scoreFrom) &&
      (isMultiple === null || task.isMultiple === (isMultiple === 'true')),
  )

  return HttpResponse.json({ tasks })
})

export const getDetailedTestTaskHandler = http.get('*/admin/testTasks/:taskId', () =>
  HttpResponse.json(detailedTestTaskFixture),
)

export const createTestTaskHandler = http.post('*/admin/testTasks', () =>
  HttpResponse.json(detailedTestTaskFixture, { status: 201 }),
)

export const updateTestTaskHandler = http.put('*/admin/testTasks/:taskId', () =>
  HttpResponse.json(updatedDetailedTestTaskFixture),
)

export const publishTestTaskHandler = http.post('*/admin/testTasks/:taskId/publish', () =>
  HttpResponse.json(publishedDetailedTestTaskFixture),
)

export const archiveTestTaskHandler = http.post('*/admin/testTasks/:taskId/archive', () =>
  HttpResponse.json(archivedDetailedTestTaskFixture),
)

export const getDetailedTaskHandler = http.get('*/admin/openTasks/:id', () =>
  HttpResponse.json(detailedTaskFixture),
)

export const createOpenTaskHandler = http.post('*/admin/openTasks', () =>
  HttpResponse.json(detailedTaskFixture),
)

export const editOpenTaskHandler = http.put('*/admin/openTasks/:taskId', () =>
  HttpResponse.json(detailedTaskFixture),
)

export const uploadTaskFileHandler = http.post('*/admin/tasks/:taskId/files', () =>
  HttpResponse.json(uploadedTaskFileFixture, { status: 201 }),
)

export const getTaskFilesHandler = http.get('*/tasks/:taskId/files', () =>
  HttpResponse.json([uploadedTaskFileFixture]),
)

export const deleteTaskFileHandler = http.delete('*/admin/tasks/:taskId/files/:fileId', () =>
  HttpResponse.json(null),
)

export const publishOpenTaskHandler = http.post('*/admin/openTasks/:taskId/publish', () =>
  HttpResponse.json({
    ...detailedTaskFixture,
    status: 'PUBLISHED',
    publishedAt: '2026-06-15T15:35:00Z',
  }),
)

export const archiveOpenTaskHandler = http.post('*/admin/openTasks/:taskId/archive', () =>
  HttpResponse.json({
    ...detailedTaskFixture,
    status: 'ARCHIVED',
    archivedAt: '2026-06-15T15:40:00Z',
  }),
)

type TaskFlowHandlerParams = {
  requests: string[]
}

export const createSaveOpenTaskFlowHandlers = ({
  requests,
}: TaskFlowHandlerParams): RequestHandler[] => [
  http.post('*/admin/openTasks', () => {
    requests.push('create')
    return HttpResponse.json(detailedTaskFixture)
  }),
]

export const createSaveOpenTaskWithFilesFlowHandlers = ({
  requests,
}: TaskFlowHandlerParams): RequestHandler[] => [
  http.post('*/admin/openTasks', () => {
    requests.push('create')
    return HttpResponse.json(detailedTaskFixture)
  }),
  http.post('*/admin/tasks/:taskId/files', () => {
    requests.push('upload')
    return HttpResponse.json(uploadedTaskFileFixture, { status: 201 })
  }),
]

export const createUpdateOpenTaskWithFilesFlowHandlers = ({
  requests,
}: TaskFlowHandlerParams): RequestHandler[] => [
  http.put('*/admin/openTasks/:taskId', () => {
    requests.push('update')
    return HttpResponse.json(detailedTaskFixture)
  }),
  http.post('*/admin/tasks/:taskId/files', () => {
    requests.push('upload')
    return HttpResponse.json(uploadedTaskFileFixture, { status: 201 })
  }),
]

export const createPublishOpenTaskFlowHandlers = ({
  requests,
}: TaskFlowHandlerParams): RequestHandler[] => [
  http.post('*/admin/openTasks', () => {
    requests.push('create')
    return HttpResponse.json(detailedTaskFixture)
  }),
  http.post('*/admin/tasks/:taskId/files', () => {
    requests.push('upload')
    return HttpResponse.json(uploadedTaskFileFixture, { status: 201 })
  }),
  http.post('*/admin/openTasks/:taskId/publish', () => {
    requests.push('publish')
    return HttpResponse.json({
      ...detailedTaskFixture,
      status: 'PUBLISHED',
      publishedAt: '2026-06-15T15:35:00Z',
    })
  }),
]

export const createPublishOpenTaskWithoutFilesFlowHandlers = ({
  requests,
}: TaskFlowHandlerParams): RequestHandler[] => [
  http.post('*/admin/openTasks', () => {
    requests.push('create')
    return HttpResponse.json(detailedTaskFixture)
  }),
  http.post('*/admin/openTasks/:taskId/publish', () => {
    requests.push('publish')
    return HttpResponse.json(detailedTaskFixture)
  }),
]
