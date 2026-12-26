// Estado de una batalla y los sucesos que produce. Sin React ni canvas: se puede probar con tests.
import type { Dificultad } from '../../data/ajustes'
import type { Pieza } from '../../types/juego'

export interface Cometa {
  pieza: Pieza
  ciudad: number
  /** 0 = arriba del todo, 1 = impacto. */
  y: number
  velocidad: number
  escrito: number
  dorado: boolean
  /** Cae solo y deprisa. */
  rapido: boolean
}

export interface Ciudad { viva: boolean; escudo: boolean }
export type EstadoPieza = 'espera' | 'vuelo' | 'hecha' | 'perdida'
export type ModoBatalla = 'normal' | 'jefe' | 'supervivencia'
export type Fase = 'cuenta' | 'jugando' | 'victoria' | 'derrota'

export interface Batalla {
  piezas: readonly Pieza[]
  estados: EstadoPieza[]
  dificultad: Dificultad
  modo: ModoBatalla
  azar: () => number
  /** Da igual escribir en mayúscula o en minúscula. */
  sinMayusculas: boolean
  fase: Fase
  cuenta: number
  tiempo: number
  /** Piezas por lanzar, en orden. Las que se pierden vuelven antes del siguiente gigante. */
  cola: number[]
  perdidas: number
  /** Letras ya escritas de los gigantes que cayeron: al volver se sigue por ahí. */
  avances: Record<number, number>
  espera: number
  gracia: number
  /** Cometas destruidos con combo alto desde el último rayo en cadena. */
  cadena: number
  cometas: Cometa[]
  ciudades: Ciudad[]
  objetivo: number | null
  puntos: number
  combo: number
  comboMax: number
  aciertos: number
  fallos: number
  /** Fallos seguidos en una letra escondida: tras unos cuantos se enseña. */
  olvidos: number
  energia: number
  /** Lo que falta para que salga el superdisparo. 0 = no se está cargando. */
  carga: number
}

export type Suceso =
  | { tipo: 'cuenta'; valor: number }
  | { tipo: 'aparece'; id: number }
  | { tipo: 'mega'; cometa: Cometa }
  | { tipo: 'grieta'; cometa: Cometa }
  | { tipo: 'acierto'; cometa: Cometa; letra: string }
  | { tipo: 'fallo'; esperada: string | null }
  | { tipo: 'destruido'; cometa: Cometa; puntos: number; apurado: boolean }
  | { tipo: 'cadena'; desde: Cometa; hasta: Cometa; puntos: number }
  | { tipo: 'reparado'; ciudad: number }
  | { tipo: 'escudo' | 'ciudad' | 'ruina'; cometa: Cometa }
  | { tipo: 'combo'; por: number }
  | { tipo: 'carga' }
  | { tipo: 'super'; cometas: Cometa[]; puntos: number; gigante?: Cometa }
  | { tipo: 'victoria' | 'derrota' }
