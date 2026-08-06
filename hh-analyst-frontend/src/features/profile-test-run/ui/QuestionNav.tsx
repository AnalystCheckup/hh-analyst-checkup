import type { AssignedTestTaskDto, SelectedAnswers } from '../types'

import './QuestionNav.scss'

type QuestionNavProps = {
  tasks: AssignedTestTaskDto[]
  currentIndex: number
  answers: SelectedAnswers
  onSelect: (index: number) => void
}

export function QuestionNav({ tasks, currentIndex, answers, onSelect }: QuestionNavProps) {
  return (
    <div className="question-nav" role="tablist" aria-label="Навигация по вопросам">
      {tasks.map((task, index) => {
        const isCurrent = index === currentIndex
        const isAnswered = (answers[task.id]?.length ?? 0) > 0

        const modifier = isCurrent
          ? 'question-nav__item--current'
          : isAnswered
            ? 'question-nav__item--answered'
            : ''

        return (
          <button
            key={task.id}
            type="button"
            className={`question-nav__item ${modifier}`}
            role="tab"
            aria-selected={isCurrent}
            aria-label={`Вопрос ${(index + 1).toString()}`}
            onClick={() => {
              onSelect(index)
            }}
          >
            {index + 1}
          </button>
        )
      })}
    </div>
  )
}
