import type { FileId } from './ids'

export type StoredFile = {
  id: FileId
  originalName: string
  contentType: string
  sizeBytes: number
  uploadedAt: string
  url: string
}

export type DisplayFile = {
  name: string
  sizeBytes?: number
  url?: string
}
