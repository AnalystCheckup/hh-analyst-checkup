import { Flex, Skeleton } from '@hh.ru/magritte-ui'

export function TasksListSkeleton() {
  return (
    <Flex direction="column" gap={12} minHeight={250}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Flex key={i} direction="row" justify="space-between" align="center" p={20} width="100%">
          <Flex direction="column" gap={8}>
            <Skeleton width={200} height={16} />
            <Skeleton width={120} height={12} />
          </Flex>

          <Flex direction="row" gap={40}>
            <Skeleton width={60} height={12} />
            <Skeleton width={80} height={12} />
            <Skeleton width={80} height={12} />
          </Flex>
        </Flex>
      ))}
    </Flex>
  )
}
