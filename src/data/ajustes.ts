// Todos los números que deciden cómo se siente el juego. Para ajustar la dificultad, se toca aquí.
import type { IdDificultad } from '../types/juego'

export interface Dificultad { nombre: string; icono: string; ppm: number; bonus: number }

export const DIFICULTADES: Record<IdDificultad, Dificultad> = {
  cadete: { nombre: 'Cadete', icono: '🐣', ppm: 14, bonus: 1 },
  piloto: { nombre: 'Piloto', icono: '🚀', ppm: 24, bonus: 1.5 },
  comandante: { nombre: 'Comandante', icono: '🔥', ppm: 38, bonus: 2 },
}

export const MOTOR = {
  ciudades: 4,
  maxCometas: 5,
  cuentaAtras: 3,
  /** Cuánto más rápido va el final del nivel respecto al principio. */
  aceleracion: 0.25,
  aceleracionJefe: 0.08,
  caidaBase: 5,
  caidaPorEscritura: 2.4,
  caidaMin: 8,
  caidaMax: 38,
  costeSimbolo: 1.6,
  esperaSinCometas: 0.35,
  /** Segundos sin castigo tras perder el cometa que estabas escribiendo. */
  gracia: 0.8,
  energiaMax: 100,
  energiaPorCometa: 9,
  /** Segundos que tarda en cargar el superdisparo. Mientras, los cometas se paran. */
  cargaSuper: 0.85,
  /** Probabilidad de que un cometa sea dorado: repara un escudo. */
  dorado: 0.1,
  energiaDorado: 30,
  /** En supervivencia, cuánto acelera cada cometa destruido. */
  aceleracionInfinita: 0.012,
} as const

export const PUNTOS = { porLetra: 10, alturaMax: 100, fallo: 5, porCiudad: 250, porLosPelos: 150 } as const
/** Con cuántas teclas seguidas sin fallar sube el multiplicador. */
export const COMBOS = [{ desde: 80, por: 4 }, { desde: 40, por: 3 }, { desde: 20, por: 2 }] as const
export const PRECISION_ESTRELLA = 95
export const PELIGRO = { medio: 0.5, alto: 0.76 } as const
export const PIEZAS_ENTRENAMIENTO = 24
export const PIEZAS_SUPERVIVENCIA = 400
