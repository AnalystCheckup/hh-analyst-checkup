export const MB_IN_BYTES = 1024 * 1024
export const MULTIPART_MAX_FILE_SIZE_BYTES = 10 * MB_IN_BYTES

export type FileValidationPolicy = {
  extensions: readonly string[]
  maxFileSizeBytes: number
  maxFiles?: number
  formatError: string
  hint: string
}

const withDots = (extensions: readonly string[]) =>
  extensions.map((extension) => (extension.startsWith('.') ? extension : `.${extension}`))

const getFileWordAfterNoMoreThan = (count: number) => {
  if (count % 10 === 1 && count % 100 !== 11) {
    return 'файла'
  }
  return 'файлов'
}

const getMaxFilesError = (maxFiles: number) =>
  `Можно загрузить не более ${maxFiles.toString()} ${getFileWordAfterNoMoreThan(maxFiles)}.`

export const CV_FILE_POLICY: FileValidationPolicy = {
  extensions: ['.pdf', '.docx'],
  maxFileSizeBytes: 5 * MB_IN_BYTES,
  maxFiles: 5,
  formatError: 'Разрешены только файлы формата PDF или DOCX.',
  hint: 'PDF или DOCX, до 5 МБ, не более 5 файлов',
}

export const TASK_MATERIAL_FILE_POLICY: FileValidationPolicy = {
  extensions: ['.pdf', '.csv'],
  maxFileSizeBytes: MULTIPART_MAX_FILE_SIZE_BYTES,
  formatError: 'Разрешены только файлы формата PDF или CSV.',
  hint: 'PDF или CSV, до 10 МБ',
}

export const EMAILS_FILE_POLICY: FileValidationPolicy = {
  extensions: ['.csv'],
  maxFileSizeBytes: MULTIPART_MAX_FILE_SIZE_BYTES,
  maxFiles: 1,
  formatError: 'Разрешены только файлы формата CSV.',
  hint: 'CSV, до 10 МБ, одна почта в строке',
}

const SUBMISSION_EXTENSIONS = ['.csv', '.ipynb', '.xlsx', '.py', '.sql', '.md', '.txt', '.pdf']

export function getSubmissionFilePolicy(withCoding: boolean): FileValidationPolicy {
  const maxFiles = withCoding ? 2 : 1

  return {
    extensions: SUBMISSION_EXTENSIONS,
    maxFileSizeBytes: MULTIPART_MAX_FILE_SIZE_BYTES,
    maxFiles,
    formatError: `Разрешены только файлы формата ${SUBMISSION_EXTENSIONS.map((extension) =>
      extension.slice(1).toUpperCase(),
    ).join(', ')}.`,
    hint: `${SUBMISSION_EXTENSIONS.map((extension) => extension.slice(1).toUpperCase()).join(', ')}, до 10 МБ, не более ${maxFiles.toString()} ${withCoding ? 'файлов' : 'файла'}`,
  }
}

export function getFileAccept(policy: FileValidationPolicy): string {
  return withDots(policy.extensions).join(',')
}

export function validateFile(
  file: File,
  policy: FileValidationPolicy,
  currentFilesCount = 0,
): string | null {
  if (file.size === 0) {
    return 'Файл не должен быть пустым.'
  }

  const lowerName = file.name.toLowerCase()
  const hasAllowedExtension = withDots(policy.extensions).some((extension) =>
    lowerName.endsWith(extension.toLowerCase()),
  )

  if (!hasAllowedExtension) {
    return policy.formatError
  }

  if (file.size > policy.maxFileSizeBytes) {
    const maxSizeMb = policy.maxFileSizeBytes / MB_IN_BYTES
    return `Размер файла не должен превышать ${maxSizeMb.toString()} МБ.`
  }

  if (policy.maxFiles !== undefined && currentFilesCount >= policy.maxFiles) {
    return getMaxFilesError(policy.maxFiles)
  }

  return null
}

export function validateFiles(
  files: readonly File[],
  policy: FileValidationPolicy,
  currentFilesCount = 0,
): string | null {
  if (policy.maxFiles !== undefined && currentFilesCount + files.length > policy.maxFiles) {
    return getMaxFilesError(policy.maxFiles)
  }

  for (const [index, file] of files.entries()) {
    const error = validateFile(file, policy, currentFilesCount + index)
    if (error) {
      return error
    }
  }

  return null
}
