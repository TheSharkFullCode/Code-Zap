// Lee y guarda el progreso en el navegador. Es el único archivo que toca localStorage.
import { DIFICULTADES } from '../data/ajustes'
import { HEROES } from '../data/heroes'
import type { DatoTecla, IdDificultad, IdHeroe, Marca, Progreso, Racha } from '../types/juego'

const CLAVE = 'code-zap:progreso'

export const progresoVacio = (): Progreso => ({
  version: 1, marcas: {}, memoria: [], teclas: {}, dificultad: 'cadete', escritura: 'palabras', heroe: 'armadura', xp: 0, racha: { dias: 0, ultimo: '' }, musica: true, efectos: true, teclado: true,
  destellos: true, mundos: 'azar', modoMusica: 'nivel', favoritas: [],
})

const esObjeto = (dato: unknown): dato is Record<string, unknown> => typeof dato === 'object' && dato !== null && !Array.isArray(dato)

/** Se queda solo con las entradas que tienen todos los números, entre 0 y su máximo. */
function limpiar<T>(dato: unknown, campos: Record<keyof T & string, number>): Record<string, T> {
  if (!esObjeto(dato)) return {}
  const buenas = Object.entries(dato).filter(([, valor]) =>
    esObjeto(valor) && Object.entries<number>(campos).every(([campo, maximo]) => Number.isFinite(valor[campo]) && Number(valor[campo]) >= 0 && Number(valor[campo]) <= maximo))
  return Object.fromEntries(buenas) as Record<string, T>
}

const leerIds = (dato: unknown): string[] => (Array.isArray(dato) ? [...new Set(dato.filter((id) => typeof id === 'string'))] : [])

function leerRacha(dato: unknown): Racha {
  if (!esObjeto(dato) || !Number.isInteger(dato.dias) || !/^\d{4}-\d{2}-\d{2}$/.test(String(dato.ultimo))) return { dias: 0, ultimo: '' }
  return { dias: Math.max(0, Number(dato.dias)), ultimo: String(dato.ultimo) }
}

export function interpretar(texto: string | null): Progreso {
  const vacio = progresoVacio()
  try {
    const dato: unknown = JSON.parse(texto ?? 'null')
    if (!esObjeto(dato) || dato.version !== 1) return vacio
    const si = (campo: 'musica' | 'efectos' | 'teclado' | 'destellos') => (typeof dato[campo] === 'boolean' ? dato[campo] : vacio[campo])
    const dificultad = String(dato.dificultad)
    const heroe = String(dato.heroe)
    return {
      version: 1,
      marcas: limpiar<Marca>(dato.marcas, { estrellas: 3, puntos: Infinity, ppm: Infinity, precision: 100 }),
      teclas: limpiar<DatoTecla>(dato.teclas, { bien: Infinity, mal: Infinity }),
      dificultad: Object.hasOwn(DIFICULTADES, dificultad) ? (dificultad as IdDificultad) : vacio.dificultad,
      escritura: dato.escritura === 'codigo' || dato.escritura === 'mayusculas' ? dato.escritura : 'palabras',
      heroe: Object.hasOwn(HEROES, heroe) ? (heroe as IdHeroe) : vacio.heroe,
      xp: typeof dato.xp === 'number' && Number.isFinite(dato.xp) && dato.xp > 0 ? Math.round(dato.xp) : 0,
      racha: leerRacha(dato.racha),
      musica: si('musica'), efectos: si('efectos'), teclado: si('teclado'), destellos: si('destellos'),
      mundos: dato.mundos === 'fijos' ? 'fijos' : 'azar',
      modoMusica: dato.modoMusica === 'azar' || dato.modoMusica === 'favoritas' ? dato.modoMusica : 'nivel',
      favoritas: leerIds(dato.favoritas),
      memoria: leerIds(dato.memoria),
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
