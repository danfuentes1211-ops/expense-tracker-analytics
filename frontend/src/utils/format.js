const currency = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
})

export function money(value) {
  return currency.format(Number(value) || 0)
}

export function moneyShort(value) {
  const number = Number(value) || 0
  if (Math.abs(number) >= 1000) {
    return `$${(number / 1000).toFixed(1)}k`
  }
  return `$${number.toFixed(0)}`
}

export function currentMonthPrefix(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}
