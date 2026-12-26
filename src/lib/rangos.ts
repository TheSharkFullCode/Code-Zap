// Rangos del jugador según su experiencia.
export interface Rango { nombre: string; icono: string; desde: number }

export const RANGOS: readonly Rango[] = [
  { nombre: 'Recluta', icono: '🥚', desde: 0 },
  { nombre: 'Cadete', icono: '🐣', desde: 3_000 },
  { nombre: 'Artillero', icono: '🔫', desde: 10_000 },
  { nombre: 'Piloto', icono: '🚀', desde: 25_000 },
  { nombre: 'Cazacometas', icono: '☄️', desde: 50_000 },
  { nombre: 'Capitán', icono: '🎖️', desde: 90_000 },
  { nombre: 'Comandante', icono: '⚔️', desde: 150_000 },
  { nombre: 'Titán', icono: '🛡️', desde: 240_000 },
  { nombre: 'Leyenda', icono: '👑', desde: 400_000 },
]

export interface EstadoRango { actual: Rango; siguiente: Rango | null; avance: number }

/** avance va de 0 a 100 hasta el rango siguiente. */
export function calcularRango(xp: number): EstadoRango {
  const indice = RANGOS.findLastIndex((rango) => xp >= rango.desde)
  const actual = RANGOS[Math.max(0, indice)]
  const siguiente = RANGOS[Math.max(0, indice) + 1] ?? null
  const avance = siguiente ? Math.floor(((xp - actual.desde) / (siguiente.desde - actual.desde)) * 100) : 100
  return { actual, siguiente, avance }
}
