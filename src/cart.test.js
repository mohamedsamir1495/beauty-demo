import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { image, products } from './products.js'
import { add, defaults, find, parseCart, priceOf, setQty, shipping, subtotal } from './cart.js'

const combos = (options) => Object.entries(options).reduce(
  (all, [k, values]) => all.flatMap((c) => values.map((v) => ({ ...c, [k]: v }))), [{}])

test('every option combination has a price', () => {
  for (const p of products) for (const c of combos(p.options)) assert.ok(priceOf(p, c) > 0, p.id)
})

test('price follows size', () => {
  assert.equal(priceOf(find('gucci-bloom')), 5600)
  assert.equal(priceOf(find('gucci-bloom'), { size: '100 مل' }), 7800)
})

test('every product has a photo', () => {
  for (const p of products) assert.ok(existsSync(new URL(`../public/${image(p)}`, import.meta.url)), p.id)
})

test('shipping is free from 800 in Cairo and Giza only', () => {
  assert.equal(shipping(799, 'cairo'), 70)
  assert.equal(shipping(800, 'giza'), 0)
  assert.equal(shipping(800, 'other'), null)
  assert.equal(shipping(800, ''), null)
})

test('same choice merges, different choice does not', () => {
  const p = find('gucci-bloom')
  const line = { id: p.id, chosen: defaults(p), qty: 1 }
  let cart = add(add([], line), line)
  assert.equal(cart.length, 1)
  cart = add(cart, { ...line, chosen: { ...line.chosen, size: '100 مل' } })
  assert.equal(cart.length, 2)
  assert.equal(subtotal(cart), 19000)
  assert.equal(setQty(cart, 0, 0).length, 1)
})

test('bad saved carts are dropped', () => {
  for (const bad of [null, 'x', '{}', '[null]', '[{"id":"nope","chosen":{},"qty":1}]', '[{"id":"gucci-bloom","chosen":{},"qty":1}]'])
    assert.deepEqual(parseCart(bad), [])
})
