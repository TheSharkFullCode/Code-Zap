// Todos los números que deciden cómo se siente el juego. Para ajustar la dificultad, se toca aquí.
import type { IdDificultad } from '../types/juego'

export interface Dificultad { nombre: string; icono: string; ppm: number; bonus: number }

export const DIFICULTADES: Record<IdDificultad, Dificultad> = {
  cadete: { nombre: 'Cadete', icono: '🐣', ppm: 8, bonus: 1 },
  piloto: { nombre: 'Piloto', icono: '🚀', ppm: 15, bonus: 1.5 },
  comandante: { nombre: 'Comandante', icono: '🔥', ppm: 26, bonus: 2 },
  leyenda: { nombre: 'Leyenda', icono: '👑', ppm: 40, bonus: 3 },
}

export const MOTOR = {
  ciudades: 4,
  cuentaAtras: 3,
  /** Cuánto más rápido va el final del nivel respecto al principio. */
  aceleracion: 0.12,
  aceleracionJefe: 0.05,
  /** Segundos de margen y cuánto pesa lo que se tarda en escribir todo el grupo. */
  caidaBase: 9,
  caidaPorEscritura: 2.3,
  /** Dentro de un grupo, cada cometa llega un poco después que el anterior. */
  caidaEntreCometas: 2.2,
  pausaEntreGrupos: 1.1,
  costeSimbolo: 2,
  esperaSinCometas: 0.35,
  /** Si solo queda uno en el cielo y no es el rápido, el grupo siguiente no tarda más que esto. */
  esperaConUno: 6,
  /** Segundos sin castigo tras perder el cometa que estabas escribiendo. */
  gracia: 0.8,
  energiaMax: 100,
  /** Cada letra bien escrita ya carga: así el superdisparo llega aunque se escriba despacio. */
  energiaPorLetra: 2,
  energiaPorCometa: 12,
  /** Segundos que tarda en cargar el superdisparo. Mientras, los cometas se paran. */
  cargaSuper: 0.85,
  /** Probabilidad de que un cometa sea dorado: repara un escudo. */
  dorado: 0.1,
  energiaDorado: 30,
  /** En supervivencia, cuánto acelera cada cometa destruido. */
  aceleracionInfinita: 0.02,
} as const

export const PUNTOS = { porLetra: 10, alturaMax: 100, fallo: 5, porCiudad: 250, porLosPelos: 150 } as const
/** Con cuántas teclas seguidas sin fallar sube el multiplicador. */
export const COMBOS = [{ desde: 36, por: 4 }, { desde: 18, por: 3 }, { desde: 8, por: 2 }] as const
/** Un fallo ya no borra el combo: se queda en esta parte. */
export const COMBO_TRAS_FALLO = 0.5

/** Cómo llegan los cometas: casi siempre de tres a cinco juntos y lentos; a veces uno solo y rápido.
 * tamanos: la probabilidad de que salgan 1, 2, 3, 4 o 5. */
export const GRUPOS = { rapido: 0.12, tamanos: [0.06, 0.1, 0.56, 0.18, 0.1], letrasRapido: 9, caidaRapido: 3.4, escrituraRapido: 1.8 } as const
/** El superataque del villano: un asteroide gigante con una función entera.
 * margen: cuántas veces lo que se tarda en escribirlo. dano: ciudades que alcanza si cae. cada: cometas entre uno y otro en supervivencia. */
export const MEGA = { margen: 2.2, dano: 2, palabras: 5, cada: 18 } as const
/** Cómo se monta un desafío. Primero caen piezas sueltas de cada parte y luego el villano lanza esa parte entera.
 * holgura: líneas que se puede mover el corte. Los costes evitan partir un bloque por la mitad. */
export const DESAFIO = { lineasParaDos: 9, lineasMinimas: 2, cometasPorParte: 8, holgura: 3, costeSangria: 1.5, costeCierre: 6 } as const
/** Reto de memoria. parte: cuántas palabras distintas se esconden. margen: tiempo de más para pensarlas. pistaTras: fallos antes de enseñar la letra. */
export const MEMORIA = { parte: 0.4, margen: 1.4, pistaTras: 2 } as const
/** Con esta parte de la vida, el villano se enfurece y ruge. */
export const FURIAS = [0.66, 0.33] as const
/** Mientras quedan más ciudades que estas, los cometas caen al azar. Después empiezan a ir a por las que siguen en pie. */
export const PUNTERIA = { desde: 2, acierto: 0.8 } as const

/** Palabras cortas que se mezclan con el código: antes de cada palabra del nivel pueden salir hasta tantas, cada una con esta probabilidad.
 * En los niveles largos salen menos, para que no se hagan eternos. */
export const MEZCLA_FACILES = { hasta: 2, suerte: 0.42, topeNivel: 12 } as const
/** En modo palabras, las más largas se escriben solas. */
export const LETRAS_MAXIMAS = 8
/** Segundos en cada planeta cuando los mundos van al azar. */
export const VIAJE = { cada: 35, dura: 2.2 } as const
/** Con combo x2 o más, cada cuántos cometas el rayo salta y destruye otro gratis. */
export const CADENA = { multiplicador: 2, cada: 3 } as const
export const PRECISION_ESTRELLA = 95
export const PELIGRO = { medio: 0.5, alto: 0.76 } as const
export const PIEZAS_ENTRENAMIENTO = 24
export const PIEZAS_SUPERVIVENCIA = 400
