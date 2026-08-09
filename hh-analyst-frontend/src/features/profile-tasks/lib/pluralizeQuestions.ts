export function getQuestionsCountLabel(count: number): string {
  const mod100 = count % 100
  const mod10 = count % 10

  if (mod100 >= 11 && mod100 <= 14) {
    return `${count.toString()} вопросов`
  }

  if (mod10 === 1) {
    return `${count.toString()} вопрос`
  }

  if (mod10 >= 2 && mod10 <= 4) {
    return `${count.toString()} вопроса`
  }

  return `${count.toString()} вопросов`
}
