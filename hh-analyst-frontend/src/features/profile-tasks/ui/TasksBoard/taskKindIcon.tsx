import type { ReactElement } from 'react'
import { BracketsOutlinedSize24, PenOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import type { TaskKind } from '../../types'

export const TASK_KIND_ICON: Record<TaskKind, ReactElement> = {
  WRITTEN: <PenOutlinedSize24 initialColor="primary" />,
  CODE: <BracketsOutlinedSize24 initialColor="contrast" />,
}
