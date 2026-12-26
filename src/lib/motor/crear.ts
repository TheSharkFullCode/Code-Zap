// Prepara una batalla nueva y calcula el ritmo de los cometas.
import { MOTOR, type Dificultad } from '../../data/ajustes'
import type { Pieza } from '../../types/juego'
import { buscarTecla } from '../teclas'
import type { Batalla, ModoBatalla } from './tipos'

export function crearBatalla(piezas: readonly Pieza[], dificultad: Dificultad, modo: ModoBatalla = 'normal', azar = Math.random, sinMayusculas = false): Batalla {
  return {
    piezas, dificultad, modo, azar, sinMayusculas,
    estados: piezas.map(() => 'espera'),
    fase: 'cuenta', cuenta: MOTOR.cuentaAtras, tiempo: 0, cola: piezas.map((_, i) => i), perdidas: 0, avances: {}, espera: 0, gracia: 0, cadena: 0,
    cometas: [], objetivo: null,
    ciudades: Array.from({ length: MOTOR.ciudades }, () => ({ viva: true, escudo: true })),
    puntos: 0, combo: 0, comboMax: 0, aciertos: 0, fallos: 0, olvidos: 0, energia: 0, carga: 0,
  }
}

/** Cuánto más rápido va todo según lo que llevas destruido: 1 al empezar. */
export function ritmo(batalla: Batalla): number {
  const hechas = batalla.estados.filter((estado) => estado === 'hecha').length
  if (batalla.modo === 'supervivencia') return 1 + hechas * MOTOR.aceleracionInfinita
  const avance = hechas / Math.max(1, batalla.piezas.length)
  return 1 + avance * MOTOR.aceleracion + (batalla.modo === 'jefe' ? MOTOR.aceleracionJefe : 0)
}

/** Segundos que se tarda en escribir una pieza al ritmo de la dificultad. */
export function tiempoEscritura(texto: string, batalla: Batalla): number {
  const conAyuda = (letra: string) => buscarTecla(batalla.sinMayusculas ? letra.toLowerCase() : letra)?.ayuda
  const coste = [...texto].reduce((suma, letra) => suma + (conAyuda(letra) ? MOTOR.costeSimbolo : 1), 0)
  return coste / ((batalla.dificultad.ppm * 5) / 60 * ritmo(batalla))
}
