// Lee y guarda el progreso en el navegador. Es el único archivo que toca localStorage.
import { DIFICULTADES } from '../data/ajustes'
import type { DatoTecla, IdDificultad, Marca, Progreso } from '../types/juego'

const CLAVE = 'code-zap:progreso'

export const progresoVacio = (): Progreso => ({
  version: 1, marcas: {}, teclas: {}, dificultad: 'cadete', musica: true, efectos: true, teclado: true,
})

const esObjeto = (dato: unknown): dato is Record<string, unknown> => typeof dato === 'object' && dato !== null && !Array.isArray(dato)

/** Se queda solo con las entradas que tienen todos los números, entre 0 y su máximo. */
function limpiar<T>(dato: unknown, campos: Record<keyof T & string, number>): Record<string, T> {
  if (!esObjeto(dato)) return {}
  const buenas = Object.entries(dato).filter(([, valor]) =>
    esObjeto(valor) && Object.entries<number>(campos).every(([campo, maximo]) => Number.isFinite(valor[campo]) && Number(valor[campo]) >= 0 && Number(valor[campo]) <= maximo))
  return Object.fromEntries(buenas) as Record<string, T>
}

export function interpretar(texto: string | null): Progreso {
  const vacio = progresoVacio()
  try {
    const dato: unknown = JSON.parse(texto ?? 'null')
    if (!esObjeto(dato) || dato.version !== 1) return vacio
    const si = (campo: 'musica' | 'efectos' | 'teclado') => (typeof dato[campo] === 'boolean' ? dato[campo] : vacio[campo])
    const dificultad = String(dato.dificultad)
    return {
      version: 1,
      marcas: limpiar<Marca>(dato.marcas, { estrellas: 3, puntos: Infinity, ppm: Infinity, precision: 100 }),
      teclas: limpiar<DatoTecla>(dato.teclas, { bien: Infinity, mal: Infinity }),
      dificultad: Object.hasOwn(DIFICULTADES, dificultad) ? (dificultad as IdDificultad) : vacio.dificultad,
      musica: si('musica'), efectos: si('efectos'), teclado: si('teclado'),
    }
  } catch {
    return vacio
  }
}

export function cargar(): Progreso {
  try {
    return interpretar(localStorage.getItem(CLAVE))
  } catch {
    return progresoVacio()
  }
}

export function guardar(progreso: Progreso): void {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(progreso))
  } catch {
    // Sin espacio o con el almacenamiento bloqueado se sigue jugando, solo que sin guardar.
  }
}
