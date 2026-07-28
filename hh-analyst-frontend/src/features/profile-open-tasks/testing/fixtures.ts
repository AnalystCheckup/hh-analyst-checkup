import type { AssignedOpenTaskDetailDto, OpenTaskAnswerDto } from '../api/tasks.api'
import type { AnswerFile, TaskMaterialFile } from '../types'

import { toId } from '@/shared/types/ids'

export const assignmentIdFixture = toId(201, 'Assignment')
export const openTaskIdFixture = toId(301, 'OpenTask')
export const codeOpenTaskIdFixture = toId(302, 'OpenTask')
export const answerIdFixture = toId(401, 'Answer')
export const materialFileIdFixture = toId(501, 'File')
export const answerFileIdFixture = toId(601, 'File')

export const taskMaterialFileFixture: TaskMaterialFile = {
  id: materialFileIdFixture,
  originalName: 'dataset.csv',
  contentType: 'text/csv',
  sizeBytes: 10240,
  uploadedAt: '2026-06-08T15:20:00Z',
  url: 'http://localhost:9000/school-analyst/dataset.csv',
}

export const answerFileFixture: AnswerFile = {
  id: answerFileIdFixture,
  originalName: 'solution.sql',
  uploadedAt: '2026-07-10T12:00:00Z',
  url: 'http://localhost:9000/school-analyst/solution.sql',
}

export const assignedWrittenOpenTaskFixture: AssignedOpenTaskDetailDto = {
  assignmentId: assignmentIdFixture,
  openTaskResponse: {
    id: openTaskIdFixture,
    title: 'Отчёт по оттоку пользователей',
    conditionText: 'Изучите датасет и подготовьте отчёт с гипотезами и метриками.',
    withCoding: false,
    maxScore: 50,
    files: [taskMaterialFileFixture],
  },
}

export const assignedCodeOpenTaskFixture: AssignedOpenTaskDetailDto = {
  assignmentId: assignmentIdFixture,
  openTaskResponse: {
    id: codeOpenTaskIdFixture,
    title: 'Функция когортного анализа',
    conditionText: 'Реализуйте функцию, которая строит когортный отчёт retention.',
    withCoding: true,
    maxScore: 100,
    files: [],
  },
}

export const draftAnswerFixture: OpenTaskAnswerDto = {
  id: answerIdFixture,
  assignmentId: assignmentIdFixture,
  files: [answerFileFixture],
  status: 'DRAFT',
  createdAt: '2026-07-10T12:00:00Z',
  updatedAt: '2026-07-10T12:00:00Z',
}

export const submittedAnswerFixture: OpenTaskAnswerDto = {
  ...draftAnswerFixture,
  status: 'SUBMITTED',
}
