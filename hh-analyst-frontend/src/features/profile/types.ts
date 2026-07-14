export type CvFile = {
  id: number
  originalName: string
  contentType: string
  sizeBytes: number
  uploadedAt: string
  url: string
}

export type UpdateProfileRequest = {
  firstName: string
  lastName: string
  password?: string
}
