export const passwordHint = 'От 8 до 128 символов, строчная и заглавная буквы, цифра и спецсимвол.'

export function passwordProblem(value: string) {
  const problems: string[] = []
  if ([...value.trim()].length < 8) problems.push('Минимум 8 символов.')
  if ([...value].length > 128) problems.push('Максимум 128 символов.')
  const missing: string[] = []
  if (!/\p{Ll}/u.test(value)) missing.push('строчную букву')
  if (!/\p{Lu}/u.test(value)) missing.push('заглавную букву')
  if (!/\p{Nd}/u.test(value)) missing.push('цифру')
  if (!/[\p{P}\p{S}]/u.test(value)) missing.push('спецсимвол (!, #, %)')
  if (missing.length) problems.push('Добавь ' + missing.join(', ') + '.')
  return problems.join(' ')
}
