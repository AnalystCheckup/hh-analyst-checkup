import { classifyAnswerFiles } from '../lib/answerFiles'
import type { File } from '../types'

import { AnswerFileSlot } from './AnswerFileSlot'

type CodingAnswerViewProps = {
  files: File[]
}

export function CodingAnswerView({ files }: CodingAnswerViewProps) {
  const { explanationFile, codeFiles } = classifyAnswerFiles(files)

  return (
    <div className="review-editor__files-grid">
      <AnswerFileSlot
        title="Объяснение решения"
        emptyText="Нет файла с объяснением"
        files={explanationFile ? [explanationFile] : []}
      />
      <AnswerFileSlot title="Код решения" emptyText="Нет файла с кодом" files={codeFiles} />
    </div>
  )
}
