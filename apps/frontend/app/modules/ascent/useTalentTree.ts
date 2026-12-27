import {
  isTechnique,
  parents,
  prerequisite,
  price,
  prices,
  type Perk,
  type Save,
} from '@gora/shared/expedition.mjs'
import { branches, talents, upgrades, type Branch } from '~/components/ascent/talents'

export function useTalentTree(save: Ref<Save>, selected: Ref<Perk>) {
  const keys = Object.keys(talents) as Perk[]
  const roots = Object.keys(branches) as Branch[]
  const descendants = (id: Perk) => keys.filter(k => parents[k] === id)
  const children = computed(() => descendants(selected.value).map(k => talents[k].name))
  const columns = roots.map(root => {
    const first = descendants(root).find(isTechnique)!
    return { root, moves: [first, ...descendants(first).filter(isTechnique)] }
  })
  function describe(id: Perk) {
    const rank = save.value.perks[id]
    const cost = price(save.value, id)
    const missing = prerequisite(save.value, id)
    const technique = isTechnique(id)
    const equipped = technique && save.value.loadout.includes(id)
    const max = prices[id].length
    const label = [
      talents[id].name,
      equipped ? 'в наборе' : '',
      technique ? talents[id].value(rank) : 'ранг ' + rank + ' из ' + max,
      missing ? 'нужен талант ' + talents[missing].name : cost === null ? '' : 'цена ' + cost,
    ]
      .filter(Boolean)
      .join(', ')
    return {
      ...talents[id],
      id,
      rank,
      cost,
      missing,
      technique,
      equipped,
      label,
      max,
      canBuy: !missing && cost !== null && save.value.bank >= cost,
    }
  }
  const stats = computed(() => upgrades.map(describe))
  const tree = computed(() =>
    columns.map(group => ({
      root: group.root,
      nodes: group.moves.map(describe),
    })),
  )
  const current = computed(() => describe(selected.value))
  return { columns, children, stats, tree, current }
}
