import { Tab, Tabs } from '@hh.ru/magritte-ui'

import type { Type } from '../../types'

type TaskTypeTabsProps = {
  value: Type
  onChange: (value: Type) => void
}

const isTaskType = (value: string): value is Type => value === 'OPEN' || value === 'MCQ'

export function TaskTypeTabs({ value, onChange }: TaskTypeTabsProps) {
  return (
    <Tabs
      activeItemId={value}
      mode="secondary"
      onChange={(tabId) => {
        if (isTaskType(tabId)) {
          onChange(tabId)
        }
      }}
    >
      <Tab id="OPEN">Открытые задания</Tab>
      <Tab id="MCQ">Тестовые задания</Tab>
    </Tabs>
  )
}
