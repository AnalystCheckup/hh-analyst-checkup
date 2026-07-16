import type { AvatarIconStyle } from '@hh.ru/magritte-ui'

import type { TaskKind } from '../types'

type TaskKindMeta = {
  label: string
  avatarStyle: AvatarIconStyle
}

export const TASK_KIND_META: Record<TaskKind, TaskKindMeta> = {
  WRITTEN: { label: 'Письменное', avatarStyle: 'tertiary' },
  CODE: { label: 'Код', avatarStyle: 'constant' },
}

export const MOCK_TASK_META: Record<TaskKind, string> = {
  WRITTEN: '1 задание',
  CODE: 'Python/SQL',
}

export const MOCK_TASK_DESCRIPTION: Record<TaskKind, string> = {
  WRITTEN:
    'Изучите датасет с событиями пользователей и подготовьте отчет с гипотезами об оттоке и ключевыми метриками.',
  CODE: 'Реализуйте функцию, которая по таблице событий строит когортный отчет retention по моделям.',
}
