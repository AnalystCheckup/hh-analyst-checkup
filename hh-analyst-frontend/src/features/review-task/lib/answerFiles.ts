import type { File } from '../types'

export function classifyAnswerFiles(files: File[]): {
  explanationFile: File | undefined
  codeFiles: File[]
} {
  return {
    explanationFile: files.find(isPdfFile),
    codeFiles: files.filter((file) => !isPdfFile(file)),
  }
}

function isPdfFile(file: File): boolean {
  return /\.pdf$/i.test(file.originalName.trim())
}
