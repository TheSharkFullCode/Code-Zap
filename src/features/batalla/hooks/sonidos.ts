// Une los sucesos de la batalla con sus sonidos y con la tensión de la música.
import { FURIAS, PELIGRO } from '../../../data/ajustes'
import { esMega } from '../../../lib/megas'
import { vidaJefe } from '../../../lib/puntos'
import type { Batalla, Suceso } from '../../../lib/motor/tipos'
import { sonar, type NombreEfecto } from '../../../services/audio/efectos'
import { cambiarTension } from '../../../services/audio/musica'

const SONIDOS: Partial<Record<Suceso['tipo'], NombreEfecto>> = {
  mega: 'rugido', grieta: 'explosion', acierto: 'disparo', destruido: 'explosion', fallo: 'fallo', escudo: 'escudo', ciudad: 'ciudad', ruina: 'explosion', combo: 'combo', cadena: 'cadena', carga: 'carga', super: 'superdisparo', reparado: 'reparar',
  victoria: 'victoria', derrota: 'derrota',
}

export function sonarSucesos(sucesos: readonly Suceso[]): void {
  for (const suceso of sucesos) {
    if (suceso.tipo === 'cuenta') sonar(suceso.valor > 0 ? 'cuenta' : 'salida')
    const nombre = SONIDOS[suceso.tipo]
    if (nombre) sonar(nombre)
  }
}

/** Ajusta la música al peligro y avisa una vez con cada cometa que está a punto de caer. */
export function crearVigia(): (b: Batalla) => void {
  const avisados = new Set<object>()
  let antes = 1
  return (b) => {
    const cerca = Math.max(0, ...b.cometas.map((cometa) => cometa.y))
    const vivas = b.ciudades.filter((ciudad) => ciudad.viva).length
    const gigante = b.cometas.some((cometa) => esMega(cometa.pieza))
    cambiarTension(gigante || cerca > PELIGRO.alto || vivas <= 2 ? 2 : cerca > PELIGRO.medio || b.modo !== 'normal' ? 1 : 0)
    const vida = vidaJefe(b)
    if (b.modo === 'jefe' && FURIAS.some((limite) => vida <= limite && antes > limite)) sonar('rugido')
    antes = vida
    for (const cometa of b.cometas) {
      if (cometa.y < PELIGRO.alto || avisados.has(cometa)) continue
      avisados.add(cometa)
      sonar('alarma')
    }
  }
}
