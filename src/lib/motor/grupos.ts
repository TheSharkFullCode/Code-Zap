// Decide cómo llegan los cometas: en grupos de hasta cinco, lentos, y de vez en cuando uno solo y rápido.
import { GRUPOS, MOTOR } from '../../data/ajustes'
import { ritmo, tiempoEscritura } from './crear'
import type { Batalla, Suceso } from './tipos'

function elegirCiudad(b: Batalla): number {
  const vivas = b.ciudades.flatMap((ciudad, i) => (ciudad.viva ? [i] : []))
  const libres = vivas.filter((i) => !b.cometas.some((cometa) => cometa.ciudad === i))
  const opciones = libres.length > 0 ? libres : vivas
  return opciones[Math.floor(b.azar() * opciones.length)] ?? 0
}

function tamanoGrupo(suerte: number): number {
  let suma = 0
  const i = GRUPOS.tamanos.findIndex((parte) => { suma += parte; return suerte < suma })
  return i < 0 ? GRUPOS.tamanos.length : i + 1
}

function soltar(b: Batalla, id: number, caida: number, rapido: boolean): Suceso {
  const pieza = b.piezas[id]
  b.cometas.push({ pieza, ciudad: elegirCiudad(b), y: 0, velocidad: 1 / caida, escrito: 0, rapido, dorado: b.azar() < MOTOR.dorado })
  b.estados[id] = 'vuelo'
  return { tipo: 'aparece', id }
}

export function lanzarGrupo(b: Batalla): Suceso[] {
  const primero = b.piezas[b.cola[0]]
  // El rápido solo sale con el cielo vacío y si es corto: da emoción sin ser injusto.
  if (b.cometas.length === 0 && primero.texto.length <= GRUPOS.letrasRapido && b.azar() > 1 - GRUPOS.rapido) {
    b.cola.shift()
    const escribir = tiempoEscritura(primero.texto, b)
    b.espera = escribir * GRUPOS.escrituraRapido
    return [soltar(b, primero.id, GRUPOS.caidaRapido + escribir * GRUPOS.escrituraRapido, true)]
  }
  const ids = b.cola.splice(0, tamanoGrupo(b.azar()))
  const total = ids.reduce((suma, id) => suma + tiempoEscritura(b.piezas[id].texto, b), 0)
  b.espera = total * MOTOR.pausaEntreGrupos
  const caida = MOTOR.caidaBase / ritmo(b) + total * MOTOR.caidaPorEscritura
  return ids.map((id, i) => soltar(b, id, caida + i * MOTOR.caidaEntreCometas, false))
}
