export function getMinutesLabel(count: number): string {
  const mod100 = count % 100
  const mod10 = count % 10

  if (mod100 >= 11 && mod100 <= 14) {
    return `${count.toString()} минут`
  }

  if (mod10 === 1) {
    return `${count.toString()} минута`
  }

  if (mod10 >= 2 && mod10 <= 4) {
    return `${count.toString()} минуты`
  }

  return `${count.toString()} минут`
}
