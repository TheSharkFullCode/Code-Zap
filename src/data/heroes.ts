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
  /** Solo si el piloto va por piezas y puede apuntar. */
  esqueleto?: Esqueleto
}

interface Sitio { x: number; y: number }

/** Dónde se une cada pieza, en píxeles de su propio dibujo. */
export interface Esqueleto {
  piezas: string
  combate: string
  emociones: string
  pies: Sitio
  hombro: Sitio
  cuello: Sitio
  /** Eje de giro de la cabeza y del brazo, y punta del fusil dentro de la pieza del brazo. */
  cabeza: Sitio
  brazo: Sitio
  punta: Sitio
  /** Salidas de fuego de la mochila. */
  toberas: readonly Sitio[]
}

export const HEROES: Record<IdHeroe, FichaHeroe> = {
  armadura: {
    nombre: 'Titán', hoja: '/imagenes/heroe-armadura.webp', alto: 205,
    posturas: { quieto: 0, disparo: 3, celebra: 1, orgullo: 3, susto: 2 }, punta: { x: 0.095, y: 0.01 }, lado: -1,
    esqueleto: {
      piezas: '/imagenes/titan-piezas.webp', combate: '/imagenes/titan-combate.webp', emociones: '/imagenes/titan-emociones.webp',
      pies: { x: 175, y: 470 }, hombro: { x: 106, y: 121 }, cuello: { x: 179, y: 69 },
      cabeza: { x: 97, y: 120 }, brazo: { x: 52, y: 47 }, punta: { x: 382, y: 102 },
      toberas: [{ x: 18, y: 196 }, { x: 67, y: 204 }],
    },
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
