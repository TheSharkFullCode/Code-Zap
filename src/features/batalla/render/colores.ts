// Lee del CSS los colores que usa el canvas, para no repetirlos aquí.
import type { TipoPieza } from '../../../types/juego'

export interface Colores { tipos: Record<TipoPieza, string>; acento: string; bien: string; mal: string; aviso: string; texto: string; oscuro: string }

export function leerColores(elemento: HTMLElement): Colores {
  const estilo = getComputedStyle(elemento)
  const leer = (nombre: string) => estilo.getPropertyValue(`--${nombre}`).trim()
  return {
    tipos: {
      palabra: leer('tipo-palabra'), etiqueta: leer('tipo-etiqueta'), funcion: leer('tipo-funcion'), texto: leer('tipo-texto'),
      numero: leer('tipo-numero'), nombre: leer('tipo-nombre'), simbolo: leer('tipo-simbolo'),
    },
    acento: leer('acento'), bien: leer('bien'), mal: leer('mal'), aviso: leer('aviso'), texto: leer('texto'), oscuro: leer('oscuro'),
  }
}
