import { useSearchParams } from 'react-router'

const CREATE_ADMIN_MODAL = 'create-admin'
const CREATE_CANDIDATE_MODAL = 'create-candidate'

export function useAdminUsersModals() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeModal = searchParams.get('modal')

  const updateModal = (modal: string | undefined) => {
    const nextSearchParams = new URLSearchParams(searchParams)

    if (modal) {
      nextSearchParams.set('modal', modal)
    } else {
      nextSearchParams.delete('modal')
    }

    setSearchParams(nextSearchParams)
  }

  const closeModal = () => {
    updateModal(undefined)
  }

  const openCreateCandidate = () => {
    updateModal(CREATE_CANDIDATE_MODAL)
  }

  return {
    closeModal,
    isCreateAdminOpen: activeModal === CREATE_ADMIN_MODAL,
    isCreateCandidateOpen: activeModal === CREATE_CANDIDATE_MODAL,
    openCreateCandidate,
  }
}
