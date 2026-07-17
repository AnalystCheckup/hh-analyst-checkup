export const URL_MODAL_SEARCH_PARAM = 'modal'

export function buildUrlModalPath(pathname: string, search: string, modal: string): string {
  const searchParams = new URLSearchParams(search)
  searchParams.set(URL_MODAL_SEARCH_PARAM, modal)

  return `${pathname}?${searchParams.toString()}`
}

export function clearUrlModalSearch(search: string): URLSearchParams {
  const searchParams = new URLSearchParams(search)
  searchParams.delete(URL_MODAL_SEARCH_PARAM)

  return searchParams
}
