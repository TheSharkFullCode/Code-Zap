// La foto de la batalla que necesita React para pintar el marcador.
import { MOTOR } from '../../../data/ajustes'
import { letraSiguiente } from '../../../lib/motor/teclear'
import type { Batalla, EstadoPieza, Fase } from '../../../lib/motor/tipos'
import { calcularEstrellas, calcularPpm, calcularPrecision, multiplicador } from '../../../lib/puntos'
import type { Resumen } from '../../../types/juego'

export interface Vista {
  fase: Fase
  cuenta: number
  puntos: number
  combo: number
  multiplicador: number
  energia: number
  ppm: number
  precision: number
  letra: string | null
  estados: readonly EstadoPieza[]
  hechas: number
}

export function hacerVista(b: Batalla): Vista {
  return {
    fase: b.fase, cuenta: Math.ceil(b.cuenta), puntos: b.puntos, combo: b.combo, multiplicador: multiplicador(b.combo),
    energia: Math.round((b.energia / MOTOR.energiaMax) * 100),
    ppm: calcularPpm(b.aciertos, b.tiempo), precision: calcularPrecision(b.aciertos, b.fallos),
    letra: letraSiguiente(b), estados: [...b.estados], hechas: b.estados.filter((estado) => estado === 'hecha').length,
  }
}

export function hacerResumen(b: Batalla): Resumen {
  const victoria = b.fase === 'victoria'
  const precision = calcularPrecision(b.aciertos, b.fallos)
  const ciudadesVivas = b.ciudades.filter((ciudad) => ciudad.viva).length
  return {
    victoria, precision, ciudadesVivas, puntos: b.puntos, ppm: calcularPpm(b.aciertos, b.tiempo),
    comboMax: b.comboMax, perdidas: b.perdidas, destruidos: b.estados.filter((estado) => estado === 'hecha').length, estrellas: calcularEstrellas(victoria, precision, ciudadesVivas, b.ciudades.length),
  }
}
