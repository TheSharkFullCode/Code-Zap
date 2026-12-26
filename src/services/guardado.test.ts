import { describe, expect, it } from 'vitest'
import { interpretar, progresoVacio } from './guardado'

describe('guardado', () => {
  it('datos vacíos, rotos o de otra versión dan un progreso nuevo', () => {
    for (const texto of [null, '', '{', '[]', '{"version":9}']) expect(interpretar(texto)).toEqual(progresoVacio())
  })
  it('conserva lo bueno y descarta lo estropeado', () => {
    const marca = { estrellas: 2, puntos: 10, ppm: 20, precision: 90 }
    const leido = interpretar(JSON.stringify({
      version: 1, marcas: { for: marca, map: { estrellas: 'x' }, if: { ...marca, estrellas: 99 } }, teclas: { a: { bien: 1, mal: 0 }, b: null }, dificultad: 'toString', musica: false, mundos: 'x', memoria: ['if', 7], favoritas: ['volcan', 3, 'volcan'],
    }))
    expect(leido).toEqual({ ...progresoVacio(), marcas: { for: marca }, teclas: { a: { bien: 1, mal: 0 } }, musica: false, favoritas: ['volcan'], memoria: ['if'] })
  })
})
