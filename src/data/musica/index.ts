// Todas las canciones y cuál le toca a cada misión.
import { ACCION } from './accion'
import { MISTERIO } from './misterio'
import { TERROR } from './terror'
import type { Cancion } from './tipos'

const TODAS = { ...MISTERIO, ...TERROR, ...ACCION }
export type IdCancion = keyof typeof TODAS
export const CANCIONES: Record<IdCancion, Cancion> = TODAS
export const IDS_CANCIONES = Object.keys(TODAS) as IdCancion[]
export const esCancion = (id: string): id is IdCancion => Object.hasOwn(TODAS, id)

/** Una distinta para cada nivel, de menos a más tensión dentro de cada mundo. */
export const CANCION_DE_NIVEL: Record<string, IdCancion> = {
  variables: 'ventisca', funciones: 'hielo', flecha: 'espejo', if: 'lobos', 'jefe-basico': 'jefe',
  for: 'laberinto', while: 'selva', 'for-of': 'raices', pares: 'caceria', 'jefe-bucles': 'devorador',
  foreach: 'caravana', map: 'dorado', filter: 'tumba', find: 'arena', 'jefe-arrays': 'faraon',
  componente: 'radar', props: 'tecno', estado: 'vacio', eventos: 'persecucion', 'jefe-react': 'enjambre',
  contador: 'ceniza', lista: 'volcan', formulario: 'grieta', api: 'asalto', 'jefe-proyectos': 'apocalipsis',
}
