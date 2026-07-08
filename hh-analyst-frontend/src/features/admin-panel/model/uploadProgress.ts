import type { AxiosProgressEvent } from 'axios'

export type UploadProgressHandler = (progress: number) => void

export type UploadTaskFilesOptions = {
  onProgress?: UploadProgressHandler | undefined
  onUploadProgress?: ((event: AxiosProgressEvent) => void) | undefined
}

const toFinitePositive = (value: number | undefined) =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null

export function createUploadProgressTracker(files: File[], onProgress?: UploadProgressHandler) {
  const progressByFile = new Map<File, { loaded: number; total: number }>()

  files.forEach((file) => {
    progressByFile.set(file, {
      loaded: 0,
      total: toFinitePositive(file.size) ?? 1,
    })
  })

  const report = () => {
    if (!onProgress || files.length === 0) {
      return
    }

    const progress = Array.from(progressByFile.values()).reduce(
      (summary, fileProgress) => ({
        loaded: summary.loaded + fileProgress.loaded,
        total: summary.total + fileProgress.total,
      }),
      { loaded: 0, total: 0 },
    )

    onProgress(Math.min(100, Math.round((progress.loaded / progress.total) * 100)))
  }

  return (file: File) => (event: AxiosProgressEvent) => {
    const total = toFinitePositive(event.total) ?? toFinitePositive(file.size) ?? 1

    progressByFile.set(file, {
      loaded: Math.min(event.loaded, total),
      total,
    })
    report()
  }
}
