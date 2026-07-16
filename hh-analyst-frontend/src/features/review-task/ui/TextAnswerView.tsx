import { classifyAnswerFiles } from '../lib/answerFiles'
import type { File } from '../types'

import { AnswerFileSlot } from './AnswerFileSlot'

type Props = { files: File[] }

export function TextAnswerView({ files }: Props) {
  const { explanationFile } = classifyAnswerFiles(files)

  return (
    <div className="review-editor__files-grid review-editor__files-grid--single">
      <AnswerFileSlot
        title="Объяснение решения"
        emptyText="Нет PDF с объяснением"
        files={explanationFile ? [explanationFile] : []}
      />
    </div>
  )
}
