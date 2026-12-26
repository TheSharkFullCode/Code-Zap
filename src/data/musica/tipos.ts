// La forma de una canción y las funciones para escribirla como texto.
export type Genero = 'misterio' | 'terror' | 'accion' | 'epica'
export type Voz = 'sierra' | 'theremin' | 'organo' | 'cristal' | 'cuerdas' | 'coro'
export type Bateria = 'marcha' | 'tambores' | 'ritual' | 'galope' | 'industrial' | 'rota'
export type Aire = 'nada' | 'viento' | 'susurros' | 'campanada'
type Pasos = readonly (number | null)[]

export interface Cancion {
  nombre: string
  genero: Genero
  bpm: number
  /** Nota más grave, en hercios. Todo lo demás son semitonos sobre ella. */
  base: number
  /** Un acorde por compás. */
  acordes: readonly (readonly number[])[]
  /** 16 pasos: qué nota del acorde repite el bajo (null = silencio). */
  bajo: Pasos
  /** 16 pasos de la caja de música que se oye de fondo. */
  campana: Pasos
  /** 16 o 32 pasos: uno o dos compases. */
  melodia: Pasos
  voz: Voz
  bateria: Bateria
  aire: Aire
  /** Tensión mínima: 0 solo ambiente, 1 con batería. */
  minimo: 0 | 1
}

/** "0 . 3" son tres pasos: nota 0, silencio y nota 3. */
export const pasos = (texto: string): Pasos => texto.trim().split(/\s+/).map((paso) => (paso === '.' ? null : Number(paso)))
/** "0 3 7 | 1 5 8" son dos acordes. */
export const acordes = (texto: string): number[][] => texto.split('|').map((acorde) => acorde.trim().split(/\s+/).map(Number))

export const GENEROS: Record<Genero, { nombre: string; icono: string }> = {
  misterio: { nombre: 'Misterio', icono: '🌫️' },
  terror: { nombre: 'Terror', icono: '👻' },
  accion: { nombre: 'Acción', icono: '🔥' },
  epica: { nombre: 'Épica', icono: '⚔️' },
}
