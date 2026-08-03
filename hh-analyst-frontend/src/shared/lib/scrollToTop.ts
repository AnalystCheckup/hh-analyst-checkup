export const scrollToTop = (): void => {
  requestAnimationFrame(() => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  })
}
