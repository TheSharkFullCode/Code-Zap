// Cuándo nieva en calma y cuándo sopla la ventisca. Sin canvas: se puede probar.
export const CICLO = { calma: 40, ventisca: 20, cambio: 4 } as const

/** Fuerza de la ventisca, de 0 (calma) a 1, según los segundos que lleva abierta la portada. Entra y sale poco a poco. */
export function fuerzaVentisca(segundos: number): number {
  const enVentisca = (segundos % (CICLO.calma + CICLO.ventisca)) - CICLO.calma
  if (enVentisca < 0) return 0
  const suave = Math.min(1, enVentisca / CICLO.cambio, (CICLO.ventisca - enVentisca) / CICLO.cambio)
  return suave * suave * (3 - 2 * suave)
}
