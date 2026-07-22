export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes.toString()} Б`
  }

  const kilobytes = bytes / 1024
  if (kilobytes < 1024) {
    return `${kilobytes.toFixed(kilobytes >= 10 ? 0 : 1)} КБ`
  }

  const megabytes = kilobytes / 1024
  return `${megabytes.toFixed(megabytes >= 10 ? 0 : 1)} МБ`
}
