import { expect, it } from 'vitest'
import { crearAzar } from '../../lib/azar'
import { cantidadNieve, duracion, FASES, fuerzaVentisca, nuevoCiclo, VENTISCAS } from './ventisca'

const ciclos = Array.from({ length: 20 }, (_, i) => nuevoCiclo(crearAzar(i + 1)))
const instantes = (hasta: number) => Array.from({ length: Math.floor(hasta * 10) }, (_, i) => i / 10)

it('cada vuelta dura distinto', () => {
  expect(new Set(ciclos.map(duracion)).size).toBe(ciclos.length)
})
it('empieza en calma, hay dos ventiscas y se queda un buen rato sin nevar', () => {
  for (const ciclo of ciclos) {
    const todos = instantes(duracion(ciclo))
    expect(todos.filter((t) => fuerzaVentisca(t, ciclo) > 0).length / 10).toBeCloseTo(ciclo.ventisca * VENTISCAS, -1)
    expect(fuerzaVentisca(ciclo.calma - 1, ciclo)).toBe(0)
    expect(fuerzaVentisca(ciclo.calma + ciclo.ventisca / 2, ciclo)).toBe(1)
    expect(todos.filter((t) => t > 1 && cantidadNieve(t, ciclo) === 0).length / 10).toBeGreaterThan(FASES.despejado[0] - 1)
  }
})
it('cambia sin saltos', () => {
  for (const ciclo of ciclos) for (const t of instantes(duracion(ciclo))) {
    expect(Math.abs(fuerzaVentisca(t + 0.05, ciclo) - fuerzaVentisca(t, ciclo))).toBeLessThan(0.03)
    expect(Math.abs(cantidadNieve(t + 0.05, ciclo) - cantidadNieve(t, ciclo))).toBeLessThan(0.03)
  }
})
