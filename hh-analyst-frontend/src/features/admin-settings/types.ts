export type Configuration = {
  status: 'SETUP' | 'ACTIVE'
  deadline: string | null
  countTasksWithCoding: number | null
  countTasksWithoutCoding: number | null
}

export type ConfigurationUpdate = {
  deadline: string
  countTasksWithCoding: number
  countTasksWithoutCoding: number
}
