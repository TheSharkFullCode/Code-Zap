// Tipos del dominio: contenido (mundos y niveles) y progreso guardado.
export type Tema = 'hielo' | 'selva' | 'dorado' | 'tecno' | 'volcan'
export type IdHeroe = 'armadura' | 'pistolero' | 'consola'
export type IdDificultad = 'cadete' | 'piloto' | 'comandante' | 'leyenda'
/** palabras: solo letras, los símbolos se ponen solos. codigo: se escribe todo. */
export type Escritura = 'palabras' | 'codigo'
export type TipoPieza = 'palabra' | 'etiqueta' | 'funcion' | 'texto' | 'numero' | 'nombre' | 'simbolo'

/** Una línea de código y su explicación. */
export type Linea = readonly [codigo: string, explicacion: string]

export interface Nivel {
  id: string
  titulo: string
  /** Qué es el concepto, en corto. */
  concepto: string
  /** Página oficial de donde sale el concepto. */
  fuente: string
  lineas: readonly Linea[]
  /** Lo que sale por consola al ejecutarlo (un test lo comprueba). */
  salida?: readonly string[]
  /** Lo que se ve en pantalla, en los niveles de React. */
  resultado?: string
  jefe?: boolean
}

export interface Mundo {
  id: string
  nombre: string
  resumen: string
  icono: string
  tema: Tema
  niveles: readonly Nivel[]
}

export interface Pieza {
  id: number
  texto: string
  linea: number
  /** Lo que va delante al reconstruir la línea: sangría, espacio o nada. */
  antes: string
  /** Lo que va detrás hasta el final de la línea y se escribe solo (modo palabras). */
  despues?: string
  tipo: TipoPieza
}

export interface Marca {
  estrellas: number
  puntos: number
  ppm: number
  precision: number
}

export interface DatoTecla { bien: number; mal: number }

/** Días seguidos jugando. ultimo es la fecha AAAA-MM-DD. */
export interface Racha { dias: number; ultimo: string }

export interface Progreso {
  version: 1
  marcas: Record<string, Marca>
  teclas: Record<string, DatoTecla>
  dificultad: IdDificultad
  escritura: Escritura
  heroe: IdHeroe
  /** Experiencia total: decide el rango. */
  xp: number
  racha: Racha
  musica: boolean
  efectos: boolean
  teclado: boolean
}

export interface Resumen {
  victoria: boolean
  puntos: number
  ppm: number
  precision: number
  comboMax: number
  ciudadesVivas: number
  estrellas: number
  perdidas: number
  destruidos: number
}
