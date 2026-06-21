import { Flex } from '@hh.ru/magritte-ui'

import { AdminPanel } from '@/features/admin-panel'
import { Footer } from '@/shared/ui/Footer'
import { Header } from '@/shared/ui/Header'

export function AdminPage() {
  return (
    <Flex direction="column" minHeight="100vh">
      <Header />

      <AdminPanel />

      <Footer />
    </Flex>
  )
}
