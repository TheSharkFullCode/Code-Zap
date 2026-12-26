// El tiempo que hace en la portada: calma, ventisca, calma, ventisca, deja de nevar y vuelta a empezar. Sin canvas: se puede probar.

/** Segundos de cada fase. veces: cuántas ventiscas hay antes de que pare. arranca y amaina: lo que tarda en empezar y en dejar de nevar.
 * despejado: sin copos nuevos; los últimos aún tardan unos segundos en deshacerse. */
export const CICLO = { calma: 40, ventisca: 20, cambio: 4, veces: 2, arranca: 12, amaina: 20, despejado: 28 } as const

const NEVANDO = (CICLO.calma + CICLO.ventisca) * CICLO.veces
export const VUELTA = NEVANDO + CICLO.amaina + CICLO.despejado

/** Fuerza del viento, de 0 (calma) a 1 (plena ventisca). Entra y sale poco a poco. */
export function fuerzaVentisca(segundos: number): number {
  const t = segundos % VUELTA
  if (t >= NEVANDO) return 0
  const enVentisca = (t % (CICLO.calma + CICLO.ventisca)) - CICLO.calma
  if (enVentisca < 0) return 0
  const suave = Math.min(1, enVentisca / CICLO.cambio, (CICLO.ventisca - enVentisca) / CICLO.cambio)
  return suave * suave * (3 - 2 * suave)
}

/** Cuánto nieva, de 0 (nada) a 1 (todos los copos). */
export function cantidadNieve(segundos: number): number {
  const t = segundos % VUELTA
  if (t < NEVANDO) return Math.min(1, t / CICLO.arranca)
  return Math.max(0, 1 - (t - NEVANDO) / CICLO.amaina)
}
