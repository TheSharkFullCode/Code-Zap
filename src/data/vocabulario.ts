// Palabras de programación sueltas. En modo palabras llenan la supervivencia y el entrenamiento, y las cortas se mezclan en los niveles.
import type { TipoPieza } from '../types/juego'

type Palabra = { texto: string; tipo: TipoPieza }
const con = (tipo: TipoPieza, palabras: string): Palabra[] => palabras.split(' ').map((texto) => ({ texto, tipo }))

/** Cortas, sin mayúsculas: las que cargan los poderes deprisa. */
export const FACILES: readonly Palabra[] = [
  ...con('palabra', 'let var const if else for while do of in new this true false null return break case switch async await try catch import export from class typeof'),
  ...con('funcion', 'map filter find push pop shift some every sort join split slice log fetch then json trim keys values round random'),
  ...con('nombre', 'id key item list data index array props state hook app api node url event error value type code react vite npm git bug loop'),
  ...con('etiqueta', 'div span form input button label main nav img html css'),
]

/** Más largas o con mayúscula en medio. */
export const LARGAS: readonly Palabra[] = [
  ...con('palabra', 'function default continue'),
  ...con('funcion', 'forEach includes indexOf reduce concat reverse parseInt toString setItem getItem useState useRef useMemo isArray toFixed'),
  ...con('nombre', 'console length Math Number String Boolean Object Promise document window onClick onChange onSubmit children'),
  ...con('etiqueta', 'section header footer className'),
]
