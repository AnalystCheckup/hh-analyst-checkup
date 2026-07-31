import type { AssignmentOpenTaskResponse } from '../types'

import { toId } from '@/shared/types/ids'

export const assignmentIdFixture = toId(201, 'Assignment')
export const secondAssignmentIdFixture = toId(202, 'Assignment')
export const openTaskIdFixture = toId(301, 'Task')
export const secondOpenTaskIdFixture = toId(302, 'Task')

export const assignedWrittenTaskFixture: AssignmentOpenTaskResponse = {
  assignmentId: assignmentIdFixture,
  openTaskResponse: {
    id: openTaskIdFixture,
    title: 'Отчёт по оттоку пользователей',
    withCoding: false,
    maxScore: 50,
  },
}

export const assignedCodeTaskFixture: AssignmentOpenTaskResponse = {
  assignmentId: secondAssignmentIdFixture,
  openTaskResponse: {
    id: secondOpenTaskIdFixture,
    title: 'Функция когортного анализа',
    withCoding: true,
    maxScore: 100,
  },
}

export const assignedTasksFixture: AssignmentOpenTaskResponse[] = [
  assignedWrittenTaskFixture,
  assignedCodeTaskFixture,
]

export const allAssignedTasksFixture = {
  openTasks: assignedTasksFixture,
  tests: [],
}
