import { expect, it } from 'vitest'
import { CICLO, fuerzaVentisca } from './ventisca'

it('empieza en calma, sopla 20 segundos y vuelve a la calma', () => {
  const ciclo = Array.from({ length: 600 }, (_, i) => fuerzaVentisca(i / 10))
  expect(ciclo.slice(0, CICLO.calma * 10).every((fuerza) => fuerza === 0)).toBe(true)
  expect(ciclo.filter((fuerza) => fuerza > 0).length / 10).toBeCloseTo(20, 0)
  expect(fuerzaVentisca(CICLO.calma + CICLO.ventisca / 2)).toBe(1)
  expect(fuerzaVentisca(CICLO.calma + CICLO.ventisca)).toBe(0)
})
it('cambia sin saltos', () => {
  for (let t = 0; t < 130; t += 0.05) expect(Math.abs(fuerzaVentisca(t + 0.05) - fuerzaVentisca(t))).toBeLessThan(0.03)
})
