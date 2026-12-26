import ts from 'typescript'
import { describe, expect, it } from 'vitest'
import { DIFICULTADES, MEGA, MOTOR } from '../../data/ajustes'
import { MEGAS_DE_JEFE, TODOS_LOS_MEGAS } from '../../data/megas'
import { MUNDOS } from '../../data/mundos'
import { crearAzar } from '../azar'
import { mezclarFaciles } from '../faciles'
import { crearMega, esMega, repartirMegas } from '../megas'
import { sacarPalabras } from '../palabras'
import { buscarTecla } from '../teclas'
import { trocear } from '../trocear'
import { avanzar } from './avanzar'
import { crearBatalla } from './crear'
import { cargarSuper, letraSiguiente, soltar, teclear } from './teclear'
import type { Batalla, Suceso } from './tipos'

const SUMAR = ['function sumar(a, b) {', 'return a + b', '}']
const jefes = MUNDOS.flatMap((mundo) => mundo.niveles).filter((nivel) => nivel.jefe)

/** Una batalla con un solo gigante ya en el aire. */
function conGigante(): Batalla {
  const b = crearBatalla(repartirMegas([], [crearMega(SUMAR, false)]), DIFICULTADES.cadete, 'jefe', () => 0.5)
  avanzar(b, MOTOR.cuentaAtras)
  avanzar(b, 0.01)
  return b
}

function jugar(b: Batalla, ppm: number): Suceso[] {
  const sucesos: Suceso[] = []
  let turno = 0
  for (let t = 0; t < 3600 && (b.fase === 'cuenta' || b.fase === 'jugando'); t += 0.05) {
    sucesos.push(...avanzar(b, 0.05))
    turno += (ppm * 5) / 60 * 0.05
    for (; turno >= 1; turno--) {
      const letra = letraSiguiente(b)
      if (letra) sucesos.push(...teclear(b, letra))
    }
  }
  return sucesos
}

describe('asteroides gigantes', () => {
  it('cada jefe tiene los suyos, son código válido y se escriben sin teclas muertas', () => {
    expect(Object.keys(MEGAS_DE_JEFE).sort()).toEqual(jefes.map(({ id }) => id).sort())
    for (const programa of TODOS_LOS_MEGAS) {
      const { diagnostics } = ts.transpileModule(programa.join('\n'), { reportDiagnostics: true, fileName: 'mega.jsx', compilerOptions: { jsx: ts.JsxEmit.ReactJSX, allowJs: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } })
      expect(diagnostics, programa[0]).toEqual([])
      for (const letra of programa.join('')) {
        expect('`´^¨~').not.toContain(letra)
        expect(buscarTecla(letra), letra).not.toBeNull()
      }
      const { texto, renglones } = crearMega(programa, true)
      expect(texto).toMatch(/^[A-Za-z]+$/)
      expect(renglones?.length).toBeGreaterThanOrEqual(MEGA.palabras.minimo)
    }
  })
  it('avisa al acabar cada renglón y al final se destruye', () => {
    const b = conGigante()
    const sucesos = [...SUMAR.join('')].flatMap((letra) => teclear(b, letra)).map(({ tipo }) => tipo)
    expect(sucesos.filter((tipo) => tipo === 'grieta')).toHaveLength(2)
    expect(sucesos).toContain('destruido')
    expect(b.fallos).toBe(0)
  })
  it('soltarlo solo pierde el renglón a medias', () => {
    const b = conGigante()
    for (const letra of `${SUMAR[0]}ret`) teclear(b, letra)
    soltar(b)
    expect(b.cometas[0].escrito).toBe(SUMAR[0].length)
    teclear(b, 'r')
    expect(b.fallos).toBe(0)
  })
  it('Enter y espacio al acabar un renglón no gastan el superdisparo ni cuentan como fallo', () => {
    const b = conGigante()
    for (const letra of SUMAR[0]) teclear(b, letra)
    b.energia = MOTOR.energiaMax
    expect([cargarSuper(b), teclear(b, ' '), b.fallos]).toEqual([[], [], 0])
    teclear(b, 'r')
    expect(cargarSuper(b)).toEqual([{ tipo: 'carga' }])
  })
  it('si cae alcanza a varias ciudades; solo vuelve el último del jefe', () => {
    const b = conGigante()
    b.cometas[0].y = 0.9999
    const sucesos = avanzar(b, 1)
    expect(sucesos.filter(({ tipo }) => tipo === 'escudo')).toHaveLength(MEGA.dano)
    expect(b.cola).toEqual([0])
    const otro = conGigante()
    otro.piezas = [...otro.piezas, otro.piezas[0]]
    otro.cometas[0].y = 0.9999
    avanzar(otro, 1)
    expect(otro.cola).toEqual([])
  })
  it.each(Object.entries(DIFICULTADES))('los jefes se ganan con sus gigantes al ritmo de %s', (_, dificultad) => {
    for (const nivel of jefes) for (const palabras of [false, true]) for (let semilla = 1; semilla <= 10; semilla++) {
      const azar = crearAzar(semilla)
      const base = palabras ? mezclarFaciles(sacarPalabras(nivel.lineas), azar, 20) : trocear(nivel.lineas)
      const b = crearBatalla(repartirMegas(base, MEGAS_DE_JEFE[nivel.id].map((p) => crearMega(p, palabras, azar))), dificultad, 'jefe', azar, palabras)
      const sucesos = jugar(b, dificultad.ppm)
      const nombre = `${nivel.id} ${palabras} ${semilla}`
      expect(b.fase, nombre).toBe('victoria')
      expect(sucesos.filter(({ tipo }) => tipo === 'mega').length, nombre).toBe(MEGAS_DE_JEFE[nivel.id].length)
      expect(b.piezas.every((pieza, i) => !esMega(pieza) || b.estados[i] === 'hecha'), nombre).toBe(true)
      expect(b.perdidas, nombre).toBeLessThanOrEqual(1)
    }
  })
  it('con una o dos ciudades en pie, los cometas van a por ellas', () => {
    const quedan = (vivas: number[]) => {
      let aciertos = 0
      for (let semilla = 1; semilla <= 300; semilla++) {
        const b = crearBatalla(trocear([['const total = nombre', '']]), DIFICULTADES.cadete, 'normal', crearAzar(semilla))
        b.ciudades.forEach((ciudad, i) => { ciudad.viva = vivas.includes(i) })
        avanzar(b, MOTOR.cuentaAtras)
        avanzar(b, 0.01)
        if (vivas.includes(b.cometas[0].ciudad)) aciertos++
      }
      return aciertos / 300
    }
    expect(quedan([2])).toBeGreaterThan(0.75)
    expect(quedan([0, 1, 2])).toBeLessThan(0.85)
  })
})
