// Los tres pilotos: qué dibujo de su hoja usa cada postura y de dónde sale el disparo.
import type { IdHeroe } from '../types/juego'

export interface FichaHeroe {
  nombre: string
  hoja: string
  alto: number
  posturas: { quieto: number; disparo: number; celebra: number; orgullo: number; susto: number }
  /** Punta del arma dentro del dibujo de disparo, de 0 a 1. */
  punta: { x: number; y: number }
  /** Hacia dónde queda el arma en ese dibujo: 1 derecha, -1 izquierda. */
  lado: 1 | -1
}

export const HEROES: Record<IdHeroe, FichaHeroe> = {
  armadura: {
    nombre: 'Titán', hoja: '/imagenes/heroe-armadura.webp', alto: 205,
    posturas: { quieto: 0, disparo: 3, celebra: 1, orgullo: 3, susto: 2 }, punta: { x: 0.095, y: 0.01 }, lado: -1,
  },
  pistolero: {
    nombre: 'Forajido', hoja: '/imagenes/heroe-pistolero.webp', alto: 195,
    posturas: { quieto: 0, disparo: 2, celebra: 1, orgullo: 3, susto: 0 }, punta: { x: 0.94, y: 0.08 }, lado: 1,
  },
  consola: {
    nombre: 'Hacker', hoja: '/imagenes/heroe-consola.webp', alto: 190,
    posturas: { quieto: 0, disparo: 1, celebra: 2, orgullo: 2, susto: 3 }, punta: { x: 0.9, y: 0.4 }, lado: 1,
  },
}
