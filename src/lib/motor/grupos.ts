// Decide cómo llegan los cometas: en grupos de hasta cinco, lentos, y de vez en cuando uno solo y rápido.
import { GRUPOS, MEGA, MEMORIA, MOTOR, PUNTERIA } from '../../data/ajustes'
import { esMega } from '../megas'
import { ritmo, tiempoEscritura } from './crear'
import type { Batalla, Suceso } from './tipos'

function elegirCiudad(b: Batalla): number {
  const vivas = b.ciudades.flatMap((ciudad, i) => (ciudad.viva ? [i] : []))
  const apunta = vivas.length <= PUNTERIA.desde && b.azar() < PUNTERIA.acierto
  const posibles = apunta ? vivas : b.ciudades.map((_, i) => i)
  const libres = posibles.filter((i) => !b.cometas.some((cometa) => cometa.ciudad === i))
  const opciones = libres.length > 0 ? libres : posibles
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

/** El gigante baja solo: espera a que el cielo esté limpio y no sale nada más hasta que se resuelve. */
function lanzarMega(b: Batalla, id: number): Suceso[] {
  if (b.cometas.length > 0) return []
  b.cola.shift()
  b.espera = Infinity
  const pieza = b.piezas[id]
  const escrito = b.avances[id] ?? 0
  const caida = MOTOR.caidaBase + tiempoEscritura(pieza.texto.slice(escrito), b) * MEGA.margen * (pieza.gigante?.huecos ? MEMORIA.margen : 1)
  const cometa = { pieza, ciudad: elegirCiudad(b), y: 0, velocidad: 1 / caida, escrito, rapido: false, dorado: false }
  b.cometas.push(cometa)
  b.estados[id] = 'vuelo'
  return [{ tipo: 'mega', cometa }]
}

export function lanzarGrupo(b: Batalla): Suceso[] {
  const primero = b.piezas[b.cola[0]]
  if (esMega(primero)) return lanzarMega(b, primero.id)
  // El rápido solo sale con el cielo vacío y si es corto: da emoción sin ser injusto.
  if (b.cometas.length === 0 && primero.texto.length <= GRUPOS.letrasRapido && b.azar() > 1 - GRUPOS.rapido) {
    b.cola.shift()
    const escribir = tiempoEscritura(primero.texto, b)
    b.espera = escribir * GRUPOS.escrituraRapido
    return [soltar(b, primero.id, GRUPOS.caidaRapido + escribir * GRUPOS.escrituraRapido, true)]
  }
  const mega = b.cola.findIndex((id) => esMega(b.piezas[id]))
  const tamano = tamanoGrupo(b.azar())
  const ids = b.cola.splice(0, mega < 0 ? tamano : Math.min(tamano, mega))
  const total = ids.reduce((suma, id) => suma + tiempoEscritura(b.piezas[id].texto, b), 0)
  b.espera = total * MOTOR.pausaEntreGrupos
  const caida = MOTOR.caidaBase / ritmo(b) + total * MOTOR.caidaPorEscritura
  return ids.map((id, i) => soltar(b, id, caida + i * MOTOR.caidaEntreCometas, false))
}
