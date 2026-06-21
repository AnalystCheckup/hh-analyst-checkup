import type { ReactNode } from 'react'

export type ModalMockProps = {
  visible?: boolean
  children?: ReactNode
  footer?: ReactNode
  actions?: ReactNode
}

export type BottomSheetMockProps = {
  visible?: boolean
  children?: ReactNode
  footer?: ReactNode
  header?: ReactNode
}
