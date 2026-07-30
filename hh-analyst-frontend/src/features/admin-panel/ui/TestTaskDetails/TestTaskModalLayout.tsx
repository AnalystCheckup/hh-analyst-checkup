import type { ReactNode } from 'react'
import { BottomSheet, Flex, Modal, Tag, Text, useBreakpoint } from '@hh.ru/magritte-ui'
import { CrossOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { statusView } from '../../model/constants'
import type { TestTask } from '../../types'

type TestTaskModalLayoutProps = {
  isOpen: boolean
  task: TestTask
  footer?: ReactNode
  children: ReactNode
  onClose: () => void
}

export function TestTaskModalLayout({
  isOpen,
  task,
  footer,
  children,
  onClose,
}: TestTaskModalLayoutProps) {
  const isMobile = useBreakpoint().isMobile
  const status = statusView[task.status]
  const header = (
    <Flex
      direction={isMobile ? 'column' : 'row'}
      align={isMobile ? 'flex-start' : 'center'}
      gap={isMobile ? 8 : 16}
      wrap="wrap"
    >
      <Text typography={isMobile ? 'title-3-semibold' : 'title-4-semibold'}>
        Тестовое задание №{task.id.toString()}
      </Text>
      <Tag size="large" style={status.style}>
        {status.label}
      </Tag>
    </Flex>
  )

  if (isMobile) {
    return (
      <BottomSheet
        visible={isOpen}
        showOverlay
        showDivider={false}
        onClose={onClose}
        footer={footer}
        header={
          <Flex
            width="100%"
            justify="space-between"
            align="flex-start"
            gap={12}
            p={12}
            style={{
              background: 'var(--magritte-color-component-bottom-sheet-background-content-v24-7-0)',
            }}
          >
            {header}
            <CrossOutlinedSize24
              aria-label="close-test-task-details"
              initialColor="secondary"
              onClick={onClose}
            />
          </Flex>
        }
      >
        <Flex direction="column" pt={16} pb={footer ? 120 : 24}>
          {children}
        </Flex>
      </BottomSheet>
    )
  }

  return (
    <Modal
      visible={isOpen}
      size="large"
      onClose={onClose}
      title={header}
      footer={footer}
      actions={[
        <CrossOutlinedSize24
          key="close"
          aria-label="close-test-task-details"
          initialColor="secondary"
          onClick={onClose}
        />,
      ]}
    >
      {children}
    </Modal>
  )
}
