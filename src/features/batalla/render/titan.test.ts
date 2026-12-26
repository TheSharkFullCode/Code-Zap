import { describe, expect, it } from 'vitest'
import { HEROES, type Esqueleto } from '../../../data/heroes'
import { Titan } from './titan'

const huesos = HEROES.armadura.esqueleto as Esqueleto
// Para la puntería solo cuenta el tamaño de los dibujos, no lo que llevan pintado.
const dibujo = { width: 318, height: 474 } as HTMLCanvasElement
const cuatro = [dibujo, dibujo, dibujo, dibujo]
const pie = { x: 540, y: 694 }

describe('Titán', () => {
  it.each([[540, 60], [200, 100], [900, 100], [110, 560], [980, 560], [560, 330], [500, 300]])('el cañón mira al cometa en %i, %i', (x, y) => {
    const titan = new Titan({ piezas: [dibujo, dibujo, dibujo], combate: cuatro, emociones: cuatro, armadura: cuatro }, huesos, dibujo)
    const boca = titan.disparar(pie, { x, y })
    const lado = x < pie.x ? -1 : 1
    const escala = 196 / 474
    const hombro = { x: pie.x + (huesos.hombro.x - huesos.pies.x) * escala * lado, y: pie.y + (huesos.hombro.y - huesos.pies.y) * escala }
    // Dirección del cañón: la de hombro a boca, quitando lo que el cañón cuelga por debajo.
    const cuelga = Math.atan2(huesos.punta.y - huesos.brazo.y, huesos.punta.x - huesos.brazo.x)
    const canon = Math.atan2(hombro.y - boca.y, (boca.x - hombro.x) * lado) + cuelga
    const rayo = Math.atan2(boca.y - y, (x - boca.x) * lado)
    expect(Math.abs(canon - rayo)).toBeLessThan(0.06)
  })
})
