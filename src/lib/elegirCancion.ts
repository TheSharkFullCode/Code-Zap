// Decide qué canción suena según lo que haya elegido el jugador.
import { esCancion, IDS_CANCIONES, type IdCancion } from '../data/musica'
import type { ModoMusica } from '../types/juego'

/** Una al azar distinta de la que ya suena, si hay otra. */
function alAzar(lista: readonly IdCancion[], actual: IdCancion | null, azar: () => number): IdCancion {
  const otras = lista.filter((id) => id !== actual)
  const opciones = otras.length > 0 ? otras : lista
  return opciones[Math.floor(azar() * opciones.length)]
}

const favoritasDe = (favoritas: readonly string[]) => favoritas.filter(esCancion)

/** propia es la de la misión. Sin favoritas todavía, suena la propia. */
export function elegirCancion(modo: ModoMusica, favoritas: readonly string[], propia: IdCancion, actual: IdCancion | null, azar = Math.random): IdCancion {
  const buenas = favoritasDe(favoritas)
  if (modo === 'azar') return alAzar(IDS_CANCIONES, actual, azar)
  return modo === 'favoritas' && buenas.length > 0 ? alAzar(buenas, actual, azar) : propia
}

/** La del botón de cambiar: entre tus favoritas si las usas y hay más de una; si no, entre todas. */
export function otraCancion(modo: ModoMusica, favoritas: readonly string[], actual: IdCancion | null, azar = Math.random): IdCancion {
  const buenas = favoritasDe(favoritas)
  return alAzar(modo === 'favoritas' && buenas.length > 1 ? buenas : IDS_CANCIONES, actual, azar)
}
