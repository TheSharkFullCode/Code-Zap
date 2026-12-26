import { expect, it } from 'vitest'
import type { Cometa } from '../../../lib/motor/tipos'
import { sitioCometa } from './terreno'

const salida = (id: number, jefe: boolean) =>
  sitioCometa({ pieza: { id, texto: 'let', linea: 0, antes: '', tipo: 'palabra' }, ciudad: 0, y: 0, velocidad: 0, escrito: 0, dorado: false, rapido: false } satisfies Cometa, 1280, jefe)

it('los cometas que salen seguidos no salen del mismo punto, tampoco con jefe', () => {
  for (const jefe of [false, true]) {
    for (let id = 0; id < 300; id++) {
      const [a, b] = [salida(id, jefe), salida(id + 1, jefe)]
      expect(Math.hypot(a.x - b.x, a.y - b.y), `${id}`).toBeGreaterThan(75)
      expect(a.y).toBeGreaterThan(20)
      expect(Math.abs(a.x - 640)).toBeLessThan(1280 * 0.31)
    }
  }
})
