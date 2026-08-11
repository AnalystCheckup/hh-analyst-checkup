const STATUS = ['SETUP', 'ACTIVE'] as const
type Status = (typeof STATUS)[number]

export type Configuration = {
  status: Status
  deadline: string | null
  countTasksWithCoding: number | null
  countTasksWithoutCoding: number | null
  inviteMessage: string
  countTasksForTest: number | null
  durationMinutesOfTest: number | null
}

export type ConfigurationUpdate = {
  deadline: string
  countTasksWithCoding: number
  countTasksWithoutCoding: number
  inviteMessage: string
  countTasksForTest: number
  durationMinutesOfTest: number
}
