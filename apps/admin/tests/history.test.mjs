import test from 'node:test'
import assert from 'node:assert/strict'
import { actions, displayValue, fieldLabel, moscowTime } from '../src/history.ts'

test('Show changed fields, keep unknown session counts distinct from zero', () => {
  const values = change => [displayValue(change, 'before'), displayValue(change, 'after')]
  assert.deepEqual(values({field:'sessions', before:null, after:0}), ['Нет данных','0'])
  assert.deepEqual(values({field:'role', before:'user', after:'admin'}), ['Пользователь','Администратор'])
  assert.deepEqual(values({field:'blocked', before:false, after:true}), ['Открыт','Заблокирован'])
  assert.deepEqual(values({field:'achievement', before:true, after:false}), ['Открыто','Закрыто'])
  assert.equal(fieldLabel({field:'achievement',title:'Молния'}), '«Молния»')
  assert.equal(fieldLabel({field:'balance'}), 'Гемы')
})

test('History uses Moscow time including seconds and handles midnight', () => {
  const stamp = moscowTime('2026-12-19T21:05:04.123Z')
  assert.match(stamp, /^20 /)
  assert.match(stamp, /00:05:04$/)
})

test('Inventory log identifies the specific design and serial or the whole inventory', () => {
  const item = { slot: 'frame', theme: 'forest', rarity: 'legendary', serial: 17 }
  assert.equal(fieldLabel({ field: 'inventory', action: 'grant', item }), 'Выдача · Рамка «Древо жизни» №17')
  assert.equal(fieldLabel({ field: 'inventory', action: 'remove', item }), 'Удаление · Рамка «Древо жизни» №17')
  assert.equal(fieldLabel({ field: 'inventory', action: 'clear' }), 'Очистка инвентаря')
  assert.equal(displayValue({ field: 'inventory', before: 12, after: 0 }, 'after'), '0')
})

test('Full reset has a separate filter and counts both owned copies and discoveries', () => {
  assert.equal(actions.reset, 'Полный сброс')
  assert.deepEqual(['items', 'designs', 'badges'].map(field => fieldLabel({ field })), ['Вещи', 'Дизайны', 'Достижения'])
  assert.equal(displayValue({ field: 'level', before: 12, after: 1 }, 'after'), '1')
})
