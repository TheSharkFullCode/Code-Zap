import { describe, expect, it } from 'vitest'
import { LETRAS_MAXIMAS } from '../data/ajustes'
import { FACILES, LARGAS } from '../data/vocabulario'
import { CANCION_DE_NIVEL, CANCIONES, IDS_CANCIONES } from '../data/musica'
import { MUNDOS } from '../data/mundos'
import { otroPaisaje, PAISAJES } from '../data/paisajes'
import { crearAzar } from './azar'
import { elegirCancion, otraCancion } from './elegirCancion'
import { mezclarFaciles } from './faciles'
import { sacarPalabras } from './palabras'

const niveles = MUNDOS.flatMap((mundo) => mundo.niveles)

describe('palabras fáciles', () => {
  it('son cortas, sin repetir y solo con letras del teclado', () => {
    for (const { texto } of FACILES) expect(texto).toMatch(/^[a-z]{2,6}$/)
    const todas = [...FACILES, ...LARGAS].map(({ texto }) => texto)
    expect(new Set(todas).size).toBe(todas.length)
  })
  it('se mezclan sin tocar el código, y el id sigue siendo la posición', () => {
    for (const nivel of niveles) {
      const codigo = sacarPalabras(nivel.lineas)
      const mezcla = mezclarFaciles(codigo, crearAzar(5))
      expect(mezcla.map(({ id }) => id)).toEqual(mezcla.map((_, i) => i))
      expect(mezcla.filter((p) => !p.facil).map((p) => p.texto)).toEqual(codigo.map((p) => p.texto))
      expect(mezcla.length, nivel.id).toBeGreaterThan(codigo.length)
    }
  })
  it('en los niveles largos respeta el tope', () => {
    const largo = Array.from({ length: 200 }, (_, id) => ({ id, texto: 'const', linea: id, antes: '', tipo: 'palabra' as const }))
    const faciles = mezclarFaciles(largo, crearAzar(2), 20).filter((p) => p.facil).length
    expect(faciles).toBeGreaterThan(8)
    expect(faciles).toBeLessThan(36)
  })
  it('en modo palabras las muy largas se escriben solas', () => {
    const piezas = sacarPalabras([['localStorage.setItem(clave)', '']])
    expect(piezas.map((p) => p.texto)).toEqual(['setItem', 'clave'])
    expect(piezas[0].antes).toBe('localStorage.')
    expect(sacarPalabras([['log("Hola Oscar")', '']]).map((p) => p.texto)).toEqual(['log'])
    for (const nivel of niveles) expect(sacarPalabras(nivel.lineas).length, nivel.id).toBeGreaterThan(5)
    for (const nivel of niveles) for (const { texto } of sacarPalabras(nivel.lineas)) expect(texto.length).toBeLessThanOrEqual(LETRAS_MAXIMAS)
  })
})

describe('música', () => {
  it('cada nivel tiene una canción distinta', () => {
    const suyas = niveles.map((nivel) => CANCION_DE_NIVEL[nivel.id])
    expect(suyas.every((id) => id in CANCIONES)).toBe(true)
    expect(new Set(suyas).size).toBe(niveles.length)
  })
  it('todas tienen los compases completos y el bajo toca notas del acorde', () => {
    for (const id of IDS_CANCIONES) {
      const { acordes, bajo, campana, melodia } = CANCIONES[id]
      expect([bajo.length, campana.length, melodia.length % 16], id).toEqual([16, 16, 0])
      expect(acordes.every((acorde) => acorde.length === 3 && acorde.every(Number.isFinite)), id).toBe(true)
      for (const nota of [...bajo, ...campana, ...melodia]) expect(Number.isNaN(nota), id).toBe(false)
      expect(bajo.every((grado) => grado === null || (grado >= 0 && grado <= 2)), id).toBe(true)
    }
  })
  it('respeta el modo elegido', () => {
    expect(elegirCancion('nivel', ['volcan'], 'hielo', null)).toBe('hielo')
    expect(elegirCancion('favoritas', ['volcan', 'borrada'], 'hielo', null)).toBe('volcan')
    expect(elegirCancion('favoritas', [], 'hielo', null)).toBe('hielo')
    for (let i = 0; i < 100; i++) expect(elegirCancion('azar', [], 'hielo', 'jefe', crearAzar(i))).not.toBe('jefe')
  })
  it('cambiar de canción siempre da otra', () => {
    expect(otraCancion('favoritas', ['volcan', 'jefe'], 'jefe')).toBe('volcan')
    expect(otraCancion('favoritas', ['jefe'], 'jefe')).not.toBe('jefe')
  })
})

describe('planetas', () => {
  it('no hay ids repetidos y nunca toca el mismo dos veces seguidas', () => {
    expect(new Set(PAISAJES.map(({ id }) => id)).size).toBe(PAISAJES.length)
    for (const { id } of PAISAJES) for (let i = 0; i < 20; i++) expect(otroPaisaje(id, crearAzar(i)).id).not.toBe(id)
  })
})
