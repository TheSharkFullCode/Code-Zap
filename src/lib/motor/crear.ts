// Prepara una batalla nueva y calcula el ritmo de los cometas.
import { MOTOR, type Dificultad } from '../../data/ajustes'
import type { Pieza } from '../../types/juego'
import { buscarTecla } from '../teclas'
import type { Batalla, ModoBatalla } from './tipos'

export function crearBatalla(piezas: readonly Pieza[], dificultad: Dificultad, modo: ModoBatalla = 'normal', azar = Math.random): Batalla {
  return {
    piezas, dificultad, modo, azar,
    estados: piezas.map(() => 'espera'),
    fase: 'cuenta', cuenta: MOTOR.cuentaAtras, tiempo: 0, cola: piezas.map((_, i) => i), perdidas: 0, espera: 0, gracia: 0,
    cometas: [], objetivo: null,
    ciudades: Array.from({ length: MOTOR.ciudades }, () => ({ viva: true, escudo: true })),
    puntos: 0, combo: 0, comboMax: 0, aciertos: 0, fallos: 0, energia: 0, carga: 0,
  }
}

/** Segundos que se tarda en escribir una pieza al ritmo de la dificultad. */
export function tiempoEscritura(texto: string, batalla: Batalla): number {
  const coste = [...texto].reduce((suma, letra) => suma + (buscarTecla(letra)?.ayuda ? MOTOR.costeSimbolo : 1), 0)
  const hechas = batalla.estados.filter((estado) => estado === 'hecha').length
  const avance = hechas / Math.max(1, batalla.piezas.length)
  const extra = batalla.modo === 'supervivencia' ? hechas * MOTOR.aceleracionInfinita
    : avance * MOTOR.aceleracion + (batalla.modo === 'jefe' ? MOTOR.aceleracionJefe : 0)
  const letrasPorSegundo = (batalla.dificultad.ppm * 5) / 60 * (1 + extra)
  return coste / letrasPorSegundo
}

export function tiempoCaida(texto: string, batalla: Batalla): number {
  const caida = MOTOR.caidaBase + tiempoEscritura(texto, batalla) * MOTOR.caidaPorEscritura
  return Math.min(MOTOR.caidaMax, Math.max(MOTOR.caidaMin, caida))
}
