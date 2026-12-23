import { test,expect } from "vitest"
import { advance,neural } from "../../src/graphics/neural"
import { wave } from "../../src/graphics/wave"
test("stable identity, finite destinations, reversible velocity and capped time",()=>{
  const field=wave(900), original=field.position
  const target=neural(original)
  expect(target.every(Number.isFinite)).toBe(true)
  expect(target).toEqual(neural(original))
  let [m,v]=[0,0]
  for(let i=0;i<20;i++) [m,v]=advance(m,v,1,1/60)
  expect(m).toBeCloseTo(.49,1)
  const reverse=advance(m,v,0,1/60)
  expect(reverse[0]).toBeGreaterThan(m)
  expect(reverse[1]).toBeLessThan(v)
  expect(advance(m,v,0,10)).toEqual(advance(m,v,0,.05))
  for(let i=0;i<170;i++) [m,v]=advance(m,v,0,1/60)
  expect(m).toBe(0)
  expect(field.position).toBe(original)
})
