import ts from 'typescript'
import { describe, expect, it } from 'vitest'
import { DIFICULTADES, MEGA, MOTOR } from '../../data/ajustes'
import { MEGAS } from '../../data/megas'
import { MUNDOS } from '../../data/mundos'
import { crearAzar } from '../azar'
import { crearDesafio, partir } from '../desafio'
import { crearMega, crearMegaSuelto, esMega, notaDe, repartirMegas } from '../megas'
import { buscarTecla } from '../teclas'
import { trocear } from '../trocear'
import { avanzar } from './avanzar'
import { crearBatalla } from './crear'
import { cargarSuper, letraSiguiente, letraVisible, soltar, teclear } from './teclear'
import type { Batalla, Suceso } from './tipos'

const SUMAR = ['function sumar(a, b) {', '  return a + b', '}']
const niveles = MUNDOS.flatMap((mundo) => mundo.niveles)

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
  it('los de supervivencia son código válido y se escriben sin teclas muertas', () => {
    for (const programa of MEGAS) {
      const { diagnostics } = ts.transpileModule(programa.join('\n'), { reportDiagnostics: true, fileName: 'mega.jsx', compilerOptions: { jsx: ts.JsxEmit.ReactJSX, allowJs: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } })
      expect(diagnostics, programa[0]).toEqual([])
      for (const letra of programa.join('')) {
        expect('`´^¨~').not.toContain(letra)
        expect(buscarTecla(letra), letra).not.toBeNull()
      }
      const { texto, gigante } = crearMegaSuelto(programa, true)
      expect(texto).toMatch(/^[A-Za-z]+$/)
      expect(gigante?.tramos.length).toBeGreaterThanOrEqual(MEGA.palabras)
    }
  })
  it('avisa al acabar cada renglón y al final se destruye', () => {
    const b = conGigante()
    const sucesos = [...SUMAR.map((linea) => linea.trim()).join('')].flatMap((letra) => teclear(b, letra)).map(({ tipo }) => tipo)
    expect(sucesos.filter((tipo) => tipo === 'grieta')).toHaveLength(2)
    expect(sucesos).toContain('destruido')
    expect(b.fallos).toBe(0)
  })
  it('soltarlo solo pierde la línea a medias', () => {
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
  it('el espacio tampoco cuenta como fallo después de soltarlo, y entre palabras Enter sí dispara', () => {
    const b = conGigante()
    for (const letra of SUMAR[0]) teclear(b, letra)
    soltar(b)
    expect([teclear(b, ' '), b.fallos]).toEqual([[], 0])
    const palabras = crearBatalla(repartirMegas([], [crearMega(SUMAR, true)]), DIFICULTADES.cadete, 'normal', () => 0.5, true)
    avanzar(palabras, MOTOR.cuentaAtras)
    avanzar(palabras, 0.01)
    for (const letra of 'function') teclear(palabras, letra)
    palabras.energia = MOTOR.energiaMax
    expect([teclear(palabras, ' '), palabras.fallos, cargarSuper(palabras)]).toEqual([[], 0, [{ tipo: 'carga' }]])
  })
  it('si cae alcanza a varias ciudades y vuelve por donde ibas; en supervivencia no vuelve', () => {
    const b = conGigante()
    for (const letra of `${SUMAR[0]}ret`) teclear(b, letra)
    b.cometas[0].y = 0.9999
    const sucesos = avanzar(b, 1)
    expect(sucesos.filter(({ tipo }) => tipo === 'escudo')).toHaveLength(MEGA.dano)
    for (let i = 0; i < 2; i++) avanzar(b, 0.5)
    expect(b.cometas[0].escrito).toBe(SUMAR[0].length)
    const otro = conGigante()
    otro.modo = 'supervivencia'
    otro.cometas[0].y = 0.9999
    avanzar(otro, 1)
    expect(otro.cola).toEqual([])
  })
  it('el superdisparo le completa la línea; en la última, lo destruye', () => {
    const b = conGigante()
    const disparar = () => {
      b.energia = MOTOR.energiaMax
      cargarSuper(b)
      return avanzar(b, MOTOR.cargaSuper + 0.01).map(({ tipo }) => tipo)
    }
    expect(disparar()).toEqual(['super', 'grieta'])
    expect(b.cometas[0].escrito).toBe(SUMAR[0].length)
    teclear(b, 'r')
    disparar()
    teclear(b, '}')
    expect(b.estados).toEqual(['hecha'])
  })
  it('en modo palabras enseña el código entero y solo se teclean las palabras', () => {
    const { texto, gigante } = crearMega(SUMAR, true)
    expect(texto).toBe('functionsumarreturn')
    expect(gigante?.filas.map((fila) => fila.map((trozo) => trozo.texto).join(''))).toEqual(SUMAR)
  })
})

describe('desafíos', () => {
  it.each(niveles)('$id: los gigantes juntos son el programa del nivel, en dos o tres partes', ({ lineas }) => {
    const codigo = lineas.map(([texto]) => texto)
    for (const palabras of [false, true]) {
      const piezas = crearDesafio(lineas, palabras, crearAzar(3))
      const gigantes = piezas.filter(esMega)
      expect([2, 3]).toContain(gigantes.length)
      const escrito = gigantes.flatMap(({ gigante }) => gigante?.filas.map((fila) => fila.map((trozo) => trozo.texto).join('')) ?? [])
      expect(escrito.map((linea) => linea.trim())).toEqual(codigo.map((linea) => linea.trim()))
      expect(piezas.at(-1)?.gigante).toBeDefined()
      expect(piezas.map(({ id }) => id)).toEqual(piezas.map((_, i) => i))
      for (const { texto, gigante } of gigantes) {
        expect(texto.length).toBeGreaterThan(3)
        expect(gigante?.filas.length).toBeLessThanOrEqual(12)
        expect(gigante?.grietas.at(-1)).toBe(texto.length)
      }
    }
    const cortes = [...partir(codigo), codigo.length]
    expect(cortes[0]).toBe(0)
    for (let i = 1; i < cortes.length; i++) expect(cortes[i] - cortes[i - 1]).toBeGreaterThanOrEqual(2)
  })
  it('cada línea completada trae su explicación', () => {
    const lineas = niveles[0].lineas
    const gigantes = crearDesafio(lineas, false, crearAzar(1)).filter(esMega)
    const notas = gigantes.flatMap((pieza) => pieza.gigante?.grietas.map((fin) => notaDe(pieza, fin)) ?? [])
    expect(notas).toEqual(lineas.map(([, nota]) => nota))
    expect(notaDe(gigantes[0], 1)).toBe('')
  })
  it.each(Object.entries(DIFICULTADES))('todos se ganan al ritmo de %s', (_, dificultad) => {
    for (const nivel of niveles) for (const palabras of [false, true]) for (let semilla = 1; semilla <= 10; semilla++) {
      const azar = crearAzar(semilla)
      const b = crearBatalla(crearDesafio(nivel.lineas, palabras, azar), dificultad, nivel.jefe ? 'jefe' : 'normal', azar, palabras)
      jugar(b, dificultad.ppm)
      const nombre = `${nivel.id} ${palabras} ${semilla}`
      expect(b.fase, nombre).toBe('victoria')
      expect(b.perdidas, nombre).toBeLessThanOrEqual(1)
    }
  })
  it('de memoria también se ganan, y tras dos fallos se enseña la letra', () => {
    for (const nivel of niveles) for (const palabras of [false, true]) {
      const azar = crearAzar(7)
      const b = crearBatalla(crearDesafio(nivel.lineas, palabras, azar, true), DIFICULTADES.cadete, 'normal', azar, palabras)
      jugar(b, DIFICULTADES.cadete.ppm)
      expect(b.fase, nivel.id).toBe('victoria')
    }
    const b = crearBatalla([{ ...crearMega(['let a'], false), gigante: { ...crearMega(['let a'], false).gigante!, huecos: [[0, 3]] } }], DIFICULTADES.cadete, 'normal', () => 0.5)
    avanzar(b, MOTOR.cuentaAtras)
    avanzar(b, 0.01)
    expect(letraVisible(b)).toBeNull()
    expect(teclear(b, 'x')).toEqual([{ tipo: 'fallo', esperada: null }])
    teclear(b, 'x')
    expect(letraVisible(b)).toBe('l')
    teclear(b, 'l')
    expect(letraVisible(b)).toBeNull()
  })
  it('sin escribir se pierde', () => {
    for (const nivel of niveles) {
      const b = crearBatalla(crearDesafio(nivel.lineas, true, crearAzar(1)), DIFICULTADES.cadete, nivel.jefe ? 'jefe' : 'normal', crearAzar(1), true)
      jugar(b, 0)
      expect(b.fase, nivel.id).toBe('derrota')
    }
  })
})

describe('puntería', () => {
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
