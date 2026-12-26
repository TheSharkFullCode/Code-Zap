import { describe, expect, it } from 'vitest'
import { MUNDOS } from '../data/mundos'
import { crearAzar } from './azar'
import { crearDesafio } from './desafio'
import { crearMega, esMega } from './megas'
import { contiene, esconder } from './memoria'

const niveles = MUNDOS.flatMap((mundo) => mundo.niveles)

describe('reto de memoria', () => {
  it('esconde la palabra en todos los sitios donde sale', () => {
    const { pieza, escondidas } = esconder(crearMega(['const a = 1', 'const b = 2'], false), crearAzar(1))
    expect(escondidas).toEqual(['const'])
    expect(pieza.gigante?.huecos).toEqual([[0, 5], [11, 16]])
  })
  it('lo que va entre comillas nunca se esconde', () => {
    const { escondidas } = esconder(crearMega(['log("map filter")'], false), crearAzar(1))
    expect(escondidas).toEqual(['log'])
  })
  it.each(niveles)('$id: cada parte tiene huecos, coinciden con palabras y los cometas no las chivan', ({ lineas }) => {
    for (const palabras of [false, true]) for (let semilla = 1; semilla <= 5; semilla++) {
      let sueltas: string[] = []
      for (const pieza of crearDesafio(lineas, palabras, crearAzar(semilla), true)) {
        if (!esMega(pieza)) { sueltas.push(pieza.texto); continue }
        const escondidas = (pieza.gigante?.huecos ?? []).map(([desde, hasta]) => pieza.texto.slice(desde, hasta))
        expect(escondidas.length).toBeGreaterThan(0)
        for (const palabra of escondidas) expect(palabra).toMatch(/^[A-Za-z]{2,}$/)
        expect(sueltas.filter((texto) => contiene(texto, escondidas))).toEqual([])
        sueltas = []
      }
    }
  })
  it('un desafío normal no esconde nada', () => {
    expect(crearDesafio(niveles[0].lineas, false).every(({ gigante }) => gigante?.huecos === undefined)).toBe(true)
  })
})
