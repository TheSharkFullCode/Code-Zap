import { expect, it } from 'vitest'
import { cantidadNieve, CICLO, fuerzaVentisca, VUELTA } from './ventisca'

const instantes = Array.from({ length: VUELTA * 10 }, (_, i) => i / 10)

it('en cada vuelta hay dos ventiscas de 20 segundos y empieza en calma', () => {
  expect(instantes.filter((t) => fuerzaVentisca(t) > 0).length / 10).toBeCloseTo(CICLO.ventisca * 2, 0)
  expect(instantes.slice(0, CICLO.calma * 10).every((t) => fuerzaVentisca(t) === 0)).toBe(true)
  expect(fuerzaVentisca(CICLO.calma + CICLO.ventisca / 2)).toBe(1)
})
it('después de la segunda deja de nevar poco a poco, para del todo y vuelve a empezar', () => {
  const fin = (CICLO.calma + CICLO.ventisca) * 2
  expect(cantidadNieve(fin - 1)).toBe(1)
  expect(cantidadNieve(fin + CICLO.amaina / 2)).toBeCloseTo(0.5)
  expect(cantidadNieve(VUELTA - 1)).toBe(0)
  expect(cantidadNieve(VUELTA + CICLO.arranca)).toBe(1)
})
it('cambia sin saltos', () => {
  for (const t of instantes) {
    expect(Math.abs(fuerzaVentisca(t + 0.05) - fuerzaVentisca(t))).toBeLessThan(0.03)
    expect(Math.abs(cantidadNieve(t + 0.05) - cantidadNieve(t))).toBeLessThan(0.03)
  }
})
