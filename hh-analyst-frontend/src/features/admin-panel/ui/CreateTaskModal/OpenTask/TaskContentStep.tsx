import type { OpenTaskStepProps } from '../../../model/openTaskTypes'

import { TaskMarkdownEditor } from './TaskMarkdownEditor'

import './TaskTextStep.scss'

export function TaskContentStep({ values, errors, onChange }: OpenTaskStepProps) {
  return (
    <div className="task-text-step">
      <TaskMarkdownEditor
        value={values.conditionText}
        placeholder="Условие задачи"
        rows={8}
        invalid={Boolean(errors.conditionText)}
        errorMessage={errors.conditionText}
        emptyPreviewMessage="Здесь появится отформатированное условие задачи"
        onChange={(conditionText) => {
          onChange({ conditionText })
        }}
      />
    </div>
  )
}
