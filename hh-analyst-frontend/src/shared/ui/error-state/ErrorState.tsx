import { useId } from 'react'
import { Box, Button, Flex, Text } from '@hh.ru/magritte-ui'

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

  return (
    <Flex
      direction="column"
      align="center"
      justify="center"
      height="100vh"
      className="screen-error-state"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      <Flex p={50} direction="column" minWidth={650} className="main-error-state">
        <img src={Logo} alt="logo-hh" />
        <h1 id={titleId}>
          <Text typography="title-2-semibold">{title}</Text>
        </h1>

        <div id={descriptionId} className="main-error-state__description">
          <Text style="secondary">{description}</Text>
        </div>

        {actionLabel ? (
          <Flex className="main-error-state__action">
            <Button mode="primary" style="accent" size="medium" onClick={() => void onAction?.()}>
              {actionLabel}
            </Button>
          </Flex>
        ) : null}
      </Flex>
      <Box className="screen-error-state__footer">
        <Text>© {new Date().getFullYear()} ООО «Хэдхантер»</Text>
      </Box>
    </Flex>
  )
}
