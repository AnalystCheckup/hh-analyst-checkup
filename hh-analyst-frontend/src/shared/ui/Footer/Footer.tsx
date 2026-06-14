import { Divider, Flex, Link, Text, useBreakpoint } from '@hh.ru/magritte-ui'
import { HhSolidSize24 } from '@hh.ru/magritte-ui/service'

export function Footer() {
  const isMobile = useBreakpoint().isMobile

  return (
    <Flex direction={'column'} gap={35} px={!isMobile ? 60 : 15} mb={20}>
      <Text style="secondary" typography="paragraph-3-regular">
        На&nbsp;информационном ресурсе hh.ru{' '}
        <Link
          href="https://hh.ru/article/recommendation_technologies?hhtmFrom=main"
          target="_blank"
          style="neutral"
          inline
          typography="paragraph-3-regular"
          aria-label="url for recommendation"
          mode="secondary"
          underlined
          rel="noreferrer"
        >
          применяются рекомендательные технологии
        </Link>{' '}
        (информационные технологии предоставления информации на&nbsp;основе сбора, систематизации
        и&nbsp;анализа сведений, относящихся к&nbsp;предпочтениям пользователей сети
        &laquo;Интернет&raquo;, находящихся на&nbsp;территории Российской Федерации)
      </Text>

      <Divider />

      <Flex align={'center'} justify={'space-between'}>
        <Text style="secondary" typography="paragraph-3-regular">
          © {new Date().getFullYear()} ООО «Хэдхантер»
        </Text>
        <HhSolidSize24 data-qa="icon" initialColor="primary" />
      </Flex>
    </Flex>
  )
}
