import { createUploadProgressTracker } from './uploadProgress'

describe('uploadProgress', () => {
  it('считает общий прогресс загрузки по нескольким файлам', () => {
    const firstFile = new File(['12345'], 'first.csv')
    const secondFile = new File(['1234567890'], 'second.csv')
    const onProgress = vi.fn()
    const trackFileProgress = createUploadProgressTracker([firstFile, secondFile], onProgress)

    trackFileProgress(firstFile)({ loaded: 5, total: 5, bytes: 5, lengthComputable: true })
    trackFileProgress(secondFile)({ loaded: 5, total: 10, bytes: 5, lengthComputable: true })

    expect(onProgress).toHaveBeenLastCalledWith(67)
  })
})
