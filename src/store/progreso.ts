// Estado global del jugador: marcas, teclas y opciones. Único sitio donde cambian.
import { useSyncExternalStore } from 'react'
import { MUNDOS } from '../data/mundos'
import { fechaLocal, sumarDia } from '../lib/racha'
import { cargar, guardar } from '../services/guardado'
import type { DatoTecla, Marca, Progreso } from '../types/juego'

let progreso = cargar()
const oyentes = new Set<() => void>()

function cambiar(nuevo: Partial<Progreso>): void {
  progreso = { ...progreso, ...nuevo }
  guardar(progreso)
  oyentes.forEach((avisar) => avisar())
}

// Con el juego abierto en dos pestañas, cada una se entera de lo que guarda la otra.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', () => {
    progreso = cargar()
    oyentes.forEach((avisar) => avisar())
  })
}

function suscribir(avisar: () => void): () => void {
  oyentes.add(avisar)
  return () => oyentes.delete(avisar)
}

export const leerProgreso = (): Progreso => progreso
export const useProgreso = (): Progreso => useSyncExternalStore(suscribir, leerProgreso)
export const cambiarOpcion = (opcion: Partial<Pick<Progreso, 'dificultad' | 'escritura' | 'heroe' | 'musica' | 'efectos' | 'teclado' | 'destellos' | 'mundos' | 'modoMusica'>>): void => cambiar(opcion)

export function alternarFavorita(id: string): void {
  const { favoritas } = progreso
  cambiar({ favoritas: favoritas.includes(id) ? favoritas.filter((otra) => otra !== id) : [...favoritas, id] })
}

/** Se queda con lo mejor de cada cifra. */
export function mejorMarca(antes: Marca | undefined, ahora: Marca): Marca {
  if (!antes) return ahora
  return {
    estrellas: Math.max(antes.estrellas, ahora.estrellas),
    puntos: Math.max(antes.puntos, ahora.puntos),
    ppm: Math.max(antes.ppm, ahora.ppm),
    precision: Math.max(antes.precision, ahora.precision),
  }
}

/** Suma la experiencia de una partida y apunta el día de hoy. */
export function sumarExperiencia(puntos: number): void {
  cambiar({ xp: progreso.xp + Math.max(0, Math.round(puntos)), racha: sumarDia(progreso.racha, fechaLocal(new Date())) })
}

export function guardarMarca(id: string, marca: Marca): void {
  cambiar({ marcas: { ...progreso.marcas, [id]: mejorMarca(progreso.marcas[id], marca) } })
}

export function apuntarMemoria(id: string): void {
  if (!progreso.memoria.includes(id)) cambiar({ memoria: [...progreso.memoria, id] })
}

export function sumarTeclas(nuevas: Record<string, DatoTecla>): void {
  const teclas = { ...progreso.teclas }
  for (const [tecla, { bien, mal }] of Object.entries(nuevas)) {
    teclas[tecla] = { bien: (teclas[tecla]?.bien ?? 0) + bien, mal: (teclas[tecla]?.mal ?? 0) + mal }
  }
  cambiar({ teclas })
}

/** El primer nivel de cada mundo está siempre abierto; los demás, al superar el anterior. */
export function estaAbierto(id: string, marcas: Record<string, Marca>): boolean {
  const niveles = MUNDOS.find((mundo) => mundo.niveles.some((nivel) => nivel.id === id))?.niveles ?? []
  const indice = niveles.findIndex((nivel) => nivel.id === id)
  return indice === 0 || (indice > 0 && Boolean(marcas[niveles[indice - 1].id]))
}

export const totalEstrellas = (marcas: Record<string, Marca>): number =>
  MUNDOS.flatMap((mundo) => mundo.niveles).reduce((suma, nivel) => suma + (marcas[nivel.id]?.estrellas ?? 0), 0)
export const ESTRELLAS_POSIBLES = MUNDOS.reduce((suma, mundo) => suma + mundo.niveles.length * 3, 0)
