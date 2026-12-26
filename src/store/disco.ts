// Qué canción suena ahora. Las pantallas la leen y la cambian desde aquí.
import { useSyncExternalStore } from 'react'
import { CANCIONES, type IdCancion } from '../data/musica'
import { otraCancion } from '../lib/elegirCancion'
import { empezarMusica, silenciarMusica } from '../services/audio/musica'
import { cambiarOpcion, leerProgreso } from './progreso'

let actual: IdCancion | null = null
/** La última de verdad, sin contar la del menú: es la que no debe repetirse en la batalla siguiente. */
let ultima: IdCancion | null = null
const oyentes = new Set<() => void>()

function poner(id: IdCancion): void {
  actual = id
  empezarMusica(CANCIONES[id])
  oyentes.forEach((avisar) => avisar())
}

export function ponerCancion(id: IdCancion): void {
  ultima = id
  poner(id)
}

export const ponerMenu = (): void => poner('menu')
export const leerUltima = (): IdCancion | null => ultima

/** Elegida a mano: si la música estaba apagada, se enciende. */
export function escuchar(id: IdCancion): void {
  if (!leerProgreso().musica) {
    cambiarOpcion({ musica: true })
    silenciarMusica(false)
  }
  ponerCancion(id)
}

export function siguienteCancion(): void {
  const { modoMusica, favoritas } = leerProgreso()
  escuchar(otraCancion(modoMusica, favoritas, actual))
}

const leerCancion = (): IdCancion | null => actual
const suscribir = (avisar: () => void) => {
  oyentes.add(avisar)
  return () => oyentes.delete(avisar)
}
export const useCancion = (): IdCancion | null => useSyncExternalStore(suscribir, leerCancion)
