// Palabras cortas y fáciles que se mezclan con el código en todos los modos. Sin tildes, eñes ni símbolos.
import type { TipoPieza } from '../types/juego'

/** Del código: cortas y muy usadas. */
const CODIGO = ['let', 'if', 'for', 'map', 'var', 'new', 'app', 'api', 'key', 'div', 'log', 'pop', 'push', 'find', 'true', 'else', 'null', 'item', 'list', 'data', 'hook', 'node', 'vite', 'json'] as const
/** Del espacio y de la batalla. */
const BATALLA = ['sol', 'luna', 'mar', 'luz', 'rayo', 'fuego', 'hielo', 'nave', 'cielo', 'polo', 'pum', 'zas', 'boom', 'bum', 'roca', 'piloto', 'gol', 'rey', 'oro', 'lava', 'dedo', 'casa', 'mesa', 'todo', 'nada', 'paso', 'fila', 'salta', 'vamos', 'dale'] as const

export const FACILES: readonly { texto: string; tipo: TipoPieza }[] = [
  ...CODIGO.map((texto) => ({ texto, tipo: 'funcion' as const })),
  ...BATALLA.map((texto) => ({ texto, tipo: 'texto' as const })),
]
