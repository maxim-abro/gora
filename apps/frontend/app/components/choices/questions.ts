export type Dilemma = {
  id: string
  version: number
  options: [{id: string; text: string}, {id: string; text: string}]
}

export type { Suggestion } from '@gora/shared'
export { percentages } from '@gora/web/choices'
