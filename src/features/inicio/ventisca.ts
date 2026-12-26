// El tiempo que hace en la portada: calma, ventisca, calma, ventisca, deja de nevar y vuelta a empezar. Sin canvas: se puede probar.

/** Segundos de cada fase: el mínimo y el máximo. Cada vuelta sale distinta, para que parezca tiempo de verdad.
 * arranca y amaina: lo que tarda en empezar y en dejar de nevar. despejado: sin copos nuevos; los últimos aún tardan unos 15 en deshacerse. */
export const FASES = { arranca: [25, 40], calma: [40, 65], ventisca: [18, 22], amaina: [20, 30], despejado: [70, 130] } as const
export const VENTISCAS = 2
/** Segundos que tarda el viento en levantarse y en calmarse. */
const CAMBIO = 4

export type Ciclo = Record<keyof typeof FASES, number>

export function nuevoCiclo(azar = Math.random): Ciclo {
  const elegir = ([minimo, maximo]: readonly [number, number]) => minimo + azar() * (maximo - minimo)
  return { arranca: elegir(FASES.arranca), calma: elegir(FASES.calma), ventisca: elegir(FASES.ventisca), amaina: elegir(FASES.amaina), despejado: elegir(FASES.despejado) }
}

const nevando = ({ calma, ventisca }: Ciclo): number => (calma + ventisca) * VENTISCAS
export const duracion = (ciclo: Ciclo): number => nevando(ciclo) + ciclo.amaina + ciclo.despejado

/** Fuerza del viento, de 0 (calma) a 1 (plena ventisca). Entra y sale poco a poco. */
export function fuerzaVentisca(t: number, ciclo: Ciclo): number {
  if (t >= nevando(ciclo)) return 0
  const enVentisca = (t % (ciclo.calma + ciclo.ventisca)) - ciclo.calma
  if (enVentisca < 0) return 0
  const suave = Math.min(1, enVentisca / CAMBIO, (ciclo.ventisca - enVentisca) / CAMBIO)
  return suave * suave * (3 - 2 * suave)
}

/** Cuánto nieva, de 0 (nada) a 1 (todos los copos). */
export function cantidadNieve(t: number, ciclo: Ciclo): number {
  if (t < nevando(ciclo)) return Math.min(1, t / ciclo.arranca)
  return Math.max(0, 1 - (t - nevando(ciclo)) / ciclo.amaina)
}
