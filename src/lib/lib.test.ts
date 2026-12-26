import { describe, expect, it } from 'vitest'
import type { Pieza } from '../types/juego'
import { tipoPrincipal } from './colorear'
import { crearEntrenamiento, teclasFlojas } from './entrenamiento'
import { calcularEstrellas, calcularPpm, calcularPrecision, multiplicador, puntosCometa } from './puntos'
import { explicarTecla } from './teclas'

describe('puntos', () => {
  it('multiplicador en los límites', () => {
    expect([0, 19, 20, 40, 80].map(multiplicador)).toEqual([1, 1, 2, 3, 4])
  })
  it('más arriba vale más', () => {
    expect(puntosCometa(5, 1, 0, 1)).toBe(150)
    expect(puntosCometa(5, 0, 0, 1)).toBe(50)
  })
  it('ppm y precisión aguantan el cero', () => {
    expect([calcularPpm(0, 0), calcularPpm(100, 60), calcularPrecision(0, 0), calcularPrecision(999, 1)]).toEqual([0, 20, 0, 99])
  })
  it('estrellas', () => {
    expect(calcularEstrellas(false, 100, 5, 5)).toBe(0)
    expect(calcularEstrellas(true, 94, 4, 5)).toBe(1)
    expect(calcularEstrellas(true, 95, 5, 5)).toBe(3)
  })
})

describe('teclas y colores', () => {
  it('dice la combinación y el dedo', () => {
    expect(explicarTecla('{')).toBe('AltGr + ´ · Meñique derecho')
    expect(explicarTecla('A')).toBe('Mayús + a · Meñique izquierdo')
    expect(explicarTecla(' ')).toBe('Espacio · Pulgar')
    expect(explicarTecla('1')).toBe('1 · Meñique izquierdo')
  })
  it('tipo principal de una pieza', () => {
    expect(['const', '<h1>Oscar</h1>', 'sumar(a,', '"Hola"', '= 10', 'total', '=>'].map(tipoPrincipal))
      .toEqual(['palabra', 'etiqueta', 'funcion', 'texto', 'numero', 'nombre', 'simbolo'])
  })
})

describe('entrenamiento', () => {
  const pieza = (texto: string, id: number): Pieza => ({ id, texto, linea: 0, antes: '', tipo: 'nombre' })
  it('ordena las teclas por porcentaje de fallo e ignora las que casi no se han usado', () => {
    expect(teclasFlojas({ a: { bien: 9, mal: 1 }, b: { bien: 5, mal: 5 }, c: { bien: 0, mal: 1 }, d: { bien: 20, mal: 0 } })).toEqual(['b', 'a'])
  })
  it('pone primero las piezas con teclas flojas y renumera', () => {
    const lista = crearEntrenamiento([pieza('casa', 7), pieza('zzz', 8), pieza('zzz', 9)], { z: { bien: 2, mal: 8 } }, () => 0)
    expect(lista.map((p) => [p.id, p.texto])).toEqual([[0, 'zzz'], [1, 'casa']])
  })
})
