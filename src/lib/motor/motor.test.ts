import { describe, expect, it } from 'vitest'
import { CADENA, DIFICULTADES, MOTOR, PUNTOS } from '../../data/ajustes'
import { MUNDOS } from '../../data/mundos'
import { crearAzar } from '../azar'
import { mezclarFaciles } from '../faciles'
import { sacarPalabras } from '../palabras'
import { trocear } from '../trocear'
import { avanzar } from './avanzar'
import { crearBatalla } from './crear'
import { cargarSuper, letraSiguiente, soltar, teclear } from './teclear'
import type { Batalla } from './tipos'

const nueva = (codigo = 'const total = 10', azar = () => 0.05): Batalla => {
  const b = crearBatalla(trocear([[codigo, '']]), DIFICULTADES.cadete, 'normal', azar)
  avanzar(b, MOTOR.cuentaAtras)
  avanzar(b, 0.01)
  return b
}

/** Un jugador robot que escribe a un ritmo fijo y sin fallar. */
function jugar(b: Batalla, ppm: number): void {
  const paso = 0.05
  let turno = 0
  for (let t = 0; t < 3600 && (b.fase === 'cuenta' || b.fase === 'jugando'); t += paso) {
    avanzar(b, paso)
    turno += (ppm * 5) / 60 * paso
    while (turno >= 1) {
      turno--
      const letra = letraSiguiente(b)
      if (letra) teclear(b, letra)
    }
  }
}

describe('motor', () => {
  it('no acepta teclas durante la cuenta atrás', () => {
    const b = crearBatalla(trocear([['const a = 1', '']]), DIFICULTADES.cadete)
    expect(teclear(b, 'c')).toEqual([])
  })
  it('destruye un cometa al escribirlo entero', () => {
    const b = nueva()
    const sucesos = [...'const'].flatMap((letra) => teclear(b, letra))
    expect(sucesos.at(-1)?.tipo).toBe('destruido')
    expect(b.estados[0]).toBe('hecha')
    expect(b.puntos).toBeGreaterThan(0)
  })
  it('un fallo rompe el combo, cuenta la tecla esperada y no baja de 0 puntos', () => {
    const b = nueva()
    teclear(b, 'c')
    expect(teclear(b, 'x')).toEqual([{ tipo: 'fallo', esperada: 'o' }])
    expect([b.combo, b.fallos, b.puntos]).toEqual([0, 1, 0])
  })
  it('un fallo solo quita la mitad del combo', () => {
    const b = nueva()
    b.combo = 21
    teclear(b, 'x')
    expect(b.combo).toBe(10)
  })
  it('los cometas llegan en grupo y caen más lentos que el rápido, que va solo', () => {
    const grupo = nueva('const total = nombre + otro', () => 0.7)
    expect(grupo.cometas.length).toBe(3)
    const rapido = nueva('const total = nombre + otro', () => 0.99)
    expect([rapido.cometas.length, rapido.cometas[0].rapido]).toEqual([1, true])
    expect(rapido.cometas[0].velocidad).toBeGreaterThan(grupo.cometas[0].velocidad)
  })
  it('con combo alto el rayo salta a otro cometa', () => {
    const b = nueva('const total = nombre + otro', () => 0.7)
    b.combo = 30
    b.cadena = CADENA.cada - 1
    expect([...'const'].flatMap((letra) => teclear(b, letra)).at(-1)?.tipo).toBe('cadena')
    expect(b.cometas.length).toBe(1)
  })
  it('la cadena respeta el cometa más bajo, no castiga las teclas que sobran y cobra el dorado', () => {
    const b = nueva('const total = nombre + otro', () => 0.7)
    b.combo = 30
    b.cadena = CADENA.cada - 1
    b.ciudades[1].escudo = false
    ;[0.5, 0.6, 0.2].forEach((y, i) => { b.cometas[i].y = y })
    b.cometas[2].dorado = true
    const bajo = b.cometas[1]
    const sucesos = [...'const'].flatMap((letra) => teclear(b, letra))
    expect(b.cometas).toEqual([bajo])
    expect(sucesos).toContainEqual({ tipo: 'reparado', ciudad: 1 })
    teclear(b, '#')
    expect([b.fallos, b.combo]).toEqual([0, 35])
  })
  it('en modo palabras da igual la mayúscula', () => {
    const b = crearBatalla(sacarPalabras([['setTodos([])', '']]), DIFICULTADES.cadete, 'normal', () => 0.05, true)
    avanzar(b, MOTOR.cuentaAtras)
    avanzar(b, 0.01)
    for (const letra of 'settodos') teclear(b, letra)
    expect([b.fallos, b.estados[0]]).toEqual([0, 'hecha'])
  })
  it('el primer impacto quita el escudo y el segundo destruye la ciudad', () => {
    const b = nueva('const')
    b.cometas[0].y = 0.9999
    expect(avanzar(b, 0.1).some((s) => s.tipo === 'escudo')).toBe(true)
    avanzar(b, 0.4)
    avanzar(b, 0.4)
    b.cometas[0].ciudad = 0
    b.cometas[0].y = 0.9999
    expect(avanzar(b, 0.1).some((s) => s.tipo === 'ciudad')).toBe(true)
    expect(b.ciudades[0].viva).toBe(false)
  })
  it('el código perdido vuelve a caer hasta que se escribe', () => {
    const b = nueva('const')
    b.cometas[0].y = 0.9999
    avanzar(b, 0.1)
    expect([b.fase, b.estados[0], b.perdidas]).toEqual(['jugando', 'perdida', 1])
    avanzar(b, 0.4)
    avanzar(b, 0.4)
    for (const letra of 'const') teclear(b, letra)
    expect(avanzar(b, 0.01).at(-1)?.tipo).toBe('victoria')
  })
  it('caer sobre una ciudad en ruinas también avisa', () => {
    const b = nueva()
    b.ciudades[b.cometas[0].ciudad] = { viva: false, escudo: false }
    b.cometas[0].y = 0.9999
    expect(avanzar(b, 0.1)[0].tipo).toBe('ruina')
  })
  it('el cometa dorado repara un escudo y, si no falta ninguno, da energía', () => {
    const roto = nueva('const')
    roto.ciudades[2].escudo = false
    const sucesos = [...'const'].flatMap((letra) => teclear(roto, letra))
    expect(sucesos).toContainEqual({ tipo: 'reparado', ciudad: 2 })
    expect(roto.ciudades[2].escudo).toBe(true)
    const entero = nueva('const')
    for (const letra of 'const') teclear(entero, letra)
    expect(entero.energia).toBe(5 * MOTOR.energiaPorLetra + MOTOR.energiaPorCometa + MOTOR.energiaDorado)
  })
  it('destruirlo en el último momento da puntos de más', () => {
    const b = nueva('const', () => 0.5)
    b.cometas[0].y = 0.9
    expect([...'const'].flatMap((letra) => teclear(b, letra)).at(-1)).toMatchObject({ tipo: 'destruido', apurado: true })
    expect(b.puntos).toBeGreaterThanOrEqual(PUNTOS.porLosPelos)
  })
  it('en supervivencia acelera hasta que se pierde', () => {
    const lineas = MUNDOS.flatMap((m) => m.niveles).flatMap((n) => n.lineas)
    const b = crearBatalla(trocear(lineas).slice(0, 400).map((p, id) => ({ ...p, id })), DIFICULTADES.cadete, 'supervivencia', crearAzar(3))
    jugar(b, 30)
    expect(b.fase).toBe('derrota')
    expect(b.estados.filter((e) => e === 'hecha').length).toBeGreaterThan(40)
  })
  it('sin ciudades hay derrota', () => {
    const b = nueva()
    b.ciudades.forEach((c) => { c.viva = false })
    expect(avanzar(b, 0.01).at(-1)?.tipo).toBe('derrota')
  })
  it('no castiga las teclas que sobran al perder el cometa que escribías', () => {
    const b = nueva()
    teclear(b, 'c')
    b.cometas[0].y = 0.9999
    avanzar(b, 0.05)
    avanzar(b, 0.4)
    teclear(b, 'z')
    expect(b.fallos).toBe(0)
  })
  it('soltar deja elegir otro cometa', () => {
    const b = nueva()
    teclear(b, 'c')
    soltar(b)
    expect([b.objetivo, b.cometas[0].escrito]).toEqual([null, 0])
    expect([b.aciertos, b.combo, b.energia]).toEqual([0, 0, 0])
  })
  it('el superdisparo pide energía llena, para el tiempo mientras carga y lo destruye todo', () => {
    const b = nueva()
    expect(cargarSuper(b)).toEqual([])
    b.energia = MOTOR.energiaMax
    b.espera = 0
    avanzar(b, 0.01)
    expect(cargarSuper(b)).toEqual([{ tipo: 'carga' }])
    b.cometas.forEach((c) => { c.dorado = false })
    const alturas = b.cometas.map((c) => c.y)
    expect(alturas.length).toBe(2)
    expect(avanzar(b, MOTOR.cargaSuper / 2)).toEqual([])
    expect(b.cometas.map((c) => c.y)).toEqual(alturas)
    expect([teclear(b, 'z'), cargarSuper(b), b.fallos]).toEqual([[], [], 0])
    expect(avanzar(b, MOTOR.cargaSuper).at(-1)).toMatchObject({ tipo: 'super' })
    expect([b.cometas.length, b.energia, b.carga]).toEqual([0, 0, 0])
    expect(b.estados.filter((e) => e === 'hecha').length).toBe(2)
    expect(b.puntos).toBeGreaterThan(0)
  })
  it('se puede ganar con el superdisparo', () => {
    const b = nueva('const')
    b.energia = MOTOR.energiaMax
    cargarSuper(b)
    avanzar(b, MOTOR.cargaSuper)
    expect(avanzar(b, 0.01).at(-1)?.tipo).toBe('victoria')
  })
  it.each(Object.entries(DIFICULTADES))('todos los niveles se ganan escribiendo al ritmo de %s', (_, dificultad) => {
    for (const nivel of MUNDOS.flatMap((m) => m.niveles)) {
      for (let semilla = 1; semilla <= 20; semilla++) {
        for (const piezas of [trocear(nivel.lineas), sacarPalabras(nivel.lineas), mezclarFaciles(sacarPalabras(nivel.lineas), crearAzar(semilla))]) {
          const b = crearBatalla(piezas, dificultad, nivel.jefe ? 'jefe' : 'normal', crearAzar(semilla))
          jugar(b, dificultad.ppm)
          expect(b.fase, `${nivel.id} ${semilla}`).toBe('victoria')
          expect(b.perdidas, `${nivel.id} ${semilla}`).toBeLessThanOrEqual(1)
        }
      }
    }
  })
  it('quien no escribe pierde en todos los niveles', () => {
    for (const nivel of MUNDOS.flatMap((m) => m.niveles)) {
      const b = crearBatalla(trocear(nivel.lineas), DIFICULTADES.cadete, nivel.jefe ? 'jefe' : 'normal')
      jugar(b, 0)
      expect(b.fase, nivel.id).toBe('derrota')
    }
  })
})
