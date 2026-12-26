import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, choose, cleared, expedition, grip, height, intact, ledge, enemy, pickInput, reach, spacing } from '@gora/shared/expedition.mjs'

const hold = (s, n, action = 0) => {
  for (let i = 0; i < n; i++) advance(s, action)
}

test('the pick grips a rock, lifts the player and lets go with inertia, across 40 daily routes', () => {
  for (let day = 20100; day < 20140; day++) {
    const s = expedition('hook',day)
    for (let i=1;i<=120;i++) {
      const p = ledge(s,i)
      advance(s,pickInput(p.x-s.x,p.y-s.y-16))
      assert.equal(s.anchor?.i,i)
      hold(s,27,pickInput(0,-50))
      assert.ok(s.y > p.y)
      hold(s,30)
      assert.equal(s.floor,i)
      assert.equal(s.anchor,null)
    }
    assert.equal(height(s),2400)
    assert.equal(grip(s,0,s.y+300),null)
    advance(s,pickInput(0,-16))
    hold(s,6,pickInput(-150,-190))
    const vx=s.vx
    assert.ok(vx>100)
    advance(s,0)
    assert.ok(s.vx>0)
    assert.ok(Math.hypot(s.x-ledge(s,120).x,s.y+16-120*spacing)<reach+15)
  }
})

test('no checkpoints in hook mode, even after 100 m', () => {
  const s = expedition('hook',20455)
  Object.assign(s,{floor:-1,high:5,x:12,y:410})
  hold(s,95)
  assert.equal(s.floor,0)
  assert.equal(height(s),100)
  assert.equal(s.dead,false)
})

test('the first bonus waits for a decision, then applies just the selected effect', () => {
  const options = new Set()
  for (let seed=0;seed<50;seed++) {
    const s = expedition('lava',20700,seed)
    for (let i=1;i<=5;i++) {
      const dx=ledge(s,i).x-s.x, steps=Math.round(Math.abs(dx)/5)
      const dir=dx>0?2:1
      advance(s,dir | 4)
      hold(s,steps-1,dir)
      hold(s,42-steps)
    }
    assert.equal(s.high,5)
    assert.equal(new Set(s.offer).size,3)
    const snapshot=structuredClone(s)
    hold(s,90,4)
    assert.deepEqual(s,snapshot)
    const id=s.offer[0]
    options.add(id)
    choose(s,0)
    choose(s,1)
    assert.equal(s.offer.length,0)
    if (id==='freeze') assert.equal(s.ice,480)
    else if (id==='boost') assert.equal(s.vy,925)
    else if (id==='guard') assert.equal(s.shields,3)
    else assert.deepEqual(s.perks,[id])
  }
  assert.equal(options.size,9)
})

test('a fall is terminal unless the player picked a second life', () => {
  const s = expedition('lava',100)
  s.revives=1
  hold(s,300)
  assert.equal(s.revives,0)
  assert.equal(s.dead,false)
  hold(s,1200)
  assert.equal(s.dead,true)
  const frozen=structuredClone(s)
  advance(s,4)
  assert.deepEqual(s,frozen)
})

test('enemies, crumbling ledges, chests and the guardian change the climb', () => {
  const s = expedition('lava',22000)
  s.draft=1
  const p=ledge(s,6)
  Object.assign(s,{x:p.x,y:p.y,floor:6,high:6})
  advance(s,0)
  assert.equal(s.shields,1)
  assert.equal(p.chest,false)
  const r=ledge(s,8)
  Object.assign(s,{x:r.x,y:r.y,floor:8,high:8})
  hold(s,42)
  assert.equal(intact(s,r),false)
  assert.ok(s.y<r.y)
  const boss=ledge(s,15)
  Object.assign(s,{ x:boss.x, y:boss.y+60, vy:450, floor:-1, high:14, draft:2 })
  hold(s,6)
  assert.ok(s.y < boss.y + spacing)
  assert.equal(boss.hp,2)
  for(let i=0;i<2;i++){
    Object.assign(s,{x:enemy(s,boss),y:boss.y+37,vy:-180,invincible:0})
    advance(s,0)
  }
  assert.equal(boss.hp,0)
  assert.equal(s.defeated,1)
})

test('malformed, incomplete and oversized input sequences cannot earn XP', () => {
  for (const mode of ['lava','hook']) {
    for(const frames of [[0,0],[1],[1,-1],[21601,0],[20,0,50,0],[1,511**2+1],new Array(2402).fill(1)])
      assert.equal(cleared(mode,23000,frames),false)
  }
})

test('rockfall warns before a hit and consumes a shield if one is available', () => {
  const s = expedition('lava', 23011)
  const p = ledge(s, 5)
  Object.assign(s, { tick:279, x:p.x, y:p.y, high:5, floor:5, draft:1, shields:1 })
  advance(s,0)
  assert.equal(s.event,'quake')
  assert.ok(s.meteor.warning > 0)
  hold(s,110)
  assert.equal(s.meteor,null)
  assert.equal(s.shields,0)
  assert.equal(s.dead,false)
})
