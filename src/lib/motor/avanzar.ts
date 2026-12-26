// Hace pasar el tiempo: lanza cometas, los mueve y resuelve los impactos.
import { MOTOR, PUNTOS } from '../../data/ajustes'
import { tiempoCaida, tiempoEscritura } from './crear'
import { soltarSuper } from './teclear'
import type { Batalla, Cometa, Suceso } from './tipos'

function elegirCiudad(b: Batalla): number {
  const vivas = b.ciudades.flatMap((ciudad, i) => (ciudad.viva ? [i] : []))
  const libres = vivas.filter((i) => !b.cometas.some((cometa) => cometa.ciudad === i))
  const opciones = libres.length > 0 ? libres : vivas
  return opciones[Math.floor(b.azar() * opciones.length)] ?? 0
}

function lanzar(b: Batalla, id: number, sucesos: Suceso[]): void {
  const pieza = b.piezas[id]
  b.cometas.push({ pieza, ciudad: elegirCiudad(b), y: 0, velocidad: 1 / tiempoCaida(pieza.texto, b), escrito: 0, dorado: b.azar() < MOTOR.dorado })
  b.estados[pieza.id] = 'vuelo'
  b.espera = tiempoEscritura(pieza.texto, b)
  sucesos.push({ tipo: 'aparece', id: pieza.id })
}

function impactar(b: Batalla, cometa: Cometa, sucesos: Suceso[]): void {
  const ciudad = b.ciudades[cometa.ciudad]
  b.estados[cometa.pieza.id] = 'perdida'
  b.cola.push(cometa.pieza.id)
  b.perdidas++
  b.combo = 0
  if (b.objetivo === cometa.pieza.id) {
    b.objetivo = null
    b.gracia = MOTOR.gracia
  }
  if (ciudad.escudo) {
    ciudad.escudo = false
    sucesos.push({ tipo: 'escudo', cometa })
  } else if (ciudad.viva) {
    ciudad.viva = false
    sucesos.push({ tipo: 'ciudad', cometa })
  } else sucesos.push({ tipo: 'ruina', cometa })
}

function comprobarFinal(b: Batalla, sucesos: Suceso[]): void {
  if (b.ciudades.every((ciudad) => !ciudad.viva)) {
    b.fase = 'derrota'
    sucesos.push({ tipo: 'derrota' })
  } else if (b.cola.length === 0 && b.cometas.length === 0) {
    b.fase = 'victoria'
    b.puntos += b.ciudades.filter((ciudad) => ciudad.viva).length * PUNTOS.porCiudad
    sucesos.push({ tipo: 'victoria' })
  }
}

export function avanzar(b: Batalla, dt: number): Suceso[] {
  const sucesos: Suceso[] = []
  if (b.fase === 'cuenta') {
    const antes = Math.ceil(b.cuenta)
    b.cuenta -= dt
    if (b.cuenta <= 0) b.fase = 'jugando'
    if (Math.ceil(b.cuenta) !== antes) sucesos.push({ tipo: 'cuenta', valor: Math.max(0, Math.ceil(b.cuenta)) })
    return sucesos
  }
  if (b.fase !== 'jugando') return sucesos
  if (b.carga > 0) {
    b.carga = Math.max(0, b.carga - dt)
    return b.carga === 0 ? [soltarSuper(b)] : sucesos
  }
  b.tiempo += dt
  b.gracia = Math.max(0, b.gracia - dt)
  b.espera -= dt
  if (b.cometas.length === 0) b.espera = Math.min(b.espera, MOTOR.esperaSinCometas)
  if (b.espera <= 0 && b.cometas.length < MOTOR.maxCometas) {
    const id = b.cola.shift()
    if (id !== undefined) lanzar(b, id, sucesos)
  }

  for (const cometa of b.cometas) cometa.y += cometa.velocidad * dt
  const caidos = b.cometas.filter((cometa) => cometa.y >= 1)
  b.cometas = b.cometas.filter((cometa) => cometa.y < 1)
  for (const cometa of caidos) impactar(b, cometa, sucesos)
  comprobarFinal(b, sucesos)
  return sucesos
}
