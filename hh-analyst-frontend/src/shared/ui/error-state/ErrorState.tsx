import { useId } from 'react'
import { Box, Button, Flex, Text, useBreakpoint } from '@hh.ru/magritte-ui'

import Logo from '../../assets/hh-logo-red.svg'

import './ErrorState.scss'

type ErrorStateProps = {
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void | Promise<void>
}

export function ErrorState({ title, description, actionLabel, onAction }: ErrorStateProps) {
  const titleId = useId()
  const descriptionId = useId()
  const isMobile = useBreakpoint().isMobile

  return (
    <Box className="screen-error-state" aria-labelledby={titleId} aria-describedby={descriptionId}>
      <Box className="screen-error-state__content">
        <Flex direction="column" className="main-error-state">
          <img src={Logo} alt="logo-hh" />
          <h1 id={titleId}>
            <Text
              typography={isMobile ? 'title-3-semibold' : 'title-2-semibold'}
              className="main-error-state__title"
            >
              {title}
            </Text>
          </h1>

          <div id={descriptionId} className="main-error-state__description">
            <Text style="secondary" className="main-error-state__description-text">
              {description}
            </Text>
          </div>

          {actionLabel ? (
            <Flex className="main-error-state__action">
              <Button mode="primary" style="accent" size="medium" onClick={() => void onAction?.()}>
                {actionLabel}
              </Button>
            </Flex>
          ) : null}
        </Flex>
      </Box>
      <Box className="screen-error-state__footer">
        <Text>© {new Date().getFullYear()} ООО «Хэдхантер»</Text>
      </Box>
    </Box>
  )
}
