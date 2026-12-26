// Tipos del dominio: contenido (mundos y niveles) y progreso guardado.
export type Tema = 'hielo' | 'selva' | 'dorado' | 'tecno' | 'volcan'
export type IdHeroe = 'armadura' | 'pistolero' | 'consola'
export type IdDificultad = 'cadete' | 'piloto' | 'comandante' | 'leyenda'
/** palabras: solo letras y en minúscula. mayusculas: solo letras, con sus mayúsculas. codigo: se escribe todo. */
export type Escritura = 'palabras' | 'mayusculas' | 'codigo'
/** nivel: cada misión la suya. azar: cualquiera. favoritas: solo las que tienen corazón. */
export type ModoMusica = 'nivel' | 'azar' | 'favoritas'
/** azar: los planetas van cambiando. fijos: cada mundo el suyo. */
export type ModoMundos = 'azar' | 'fijos'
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

/** Un pedazo de línea. inicio: posición de su primera letra en lo que se teclea; null si se escribe solo. */
export interface TrozoFila { texto: string; inicio: number | null }

/** Letras escondidas en el reto de memoria: de la primera a la siguiente a la última. */
export type Hueco = readonly [desde: number, hasta: number]

export interface Gigante {
  /** «PARTE 1 DE 3», o vacío. */
  titulo: string
  filas: readonly (readonly TrozoFila[])[]
  /** En qué letra empieza cada palabra (modo palabras) o cada línea. */
  tramos: readonly number[]
  /** En qué letra acaba cada línea: ahí se agrieta. */
  grietas: readonly number[]
  /** Qué hace cada línea, en el mismo orden que las grietas. */
  notas: readonly string[]
  /** Líneas del programa que cubre: la primera y la siguiente a la última. */
  lineas: readonly [desde: number, hasta: number]
  /** Solo en el reto de memoria. */
  huecos?: readonly Hueco[]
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
  /** Palabra corta de regalo: no es parte del código del nivel. */
  facil?: boolean
  /** Solo en los asteroides gigantes: el código que llevan encima. */
  gigante?: Gigante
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
  /** Ids de los niveles superados de memoria. */
  memoria: readonly string[]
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
  /** Destellos de luz y temblor de pantalla. */
  destellos: boolean
  mundos: ModoMundos
  modoMusica: ModoMusica
  /** Ids de las canciones con corazón. */
  favoritas: readonly string[]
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
