import { products } from './products.js'

export const FREE_FROM = 800
const FEE = 70
export const MAX_QTY = 99

export const money = (n) => `${n.toLocaleString('en-US')} ج.م`
export const find = (id) => products.find((p) => p.id === id)
export const defaults = (p) => Object.fromEntries(Object.entries(p.options).map(([k, v]) => [k, v[0]]))

export function priceOf(p, chosen = defaults(p)) {
  return p.prices ? p.prices[chosen.size] : p.price
}

export const subtotal = (cart) => cart.reduce((sum, l) => sum + priceOf(find(l.id), l.chosen) * l.qty, 0)

// null = fee not known yet (no governorate, or outside Cairo and Giza)
export function shipping(total, gov) {
  if (gov !== 'cairo' && gov !== 'giza') return null
  return total >= FREE_FROM ? 0 : FEE
}

const sameLine = (a, b) => a.id === b.id && Object.keys(a.chosen).every((k) => a.chosen[k] === b.chosen[k])

export function add(cart, line) {
  const i = cart.findIndex((l) => sameLine(l, line))
  return i < 0 ? [...cart, line] : setQty(cart, i, cart[i].qty + line.qty)
}

export const setQty = (cart, i, qty) =>
  qty < 1 ? cart.filter((_, j) => j !== i) : cart.map((l, j) => (j === i ? { ...l, qty: Math.min(qty, MAX_QTY) } : l))

// Saved carts can be stale or hand-edited: keep only lines that still match the catalogue.
export function parseCart(json) {
  try {
    return (JSON.parse(json) ?? []).filter((l) => {
      const p = find(l?.id)
      return p && Number.isInteger(l.qty) && l.qty > 0 && l.qty <= MAX_QTY &&
        Object.entries(p.options).every(([k, v]) => v.includes(l.chosen?.[k]))
    })
  } catch {
    return []
  }
}
