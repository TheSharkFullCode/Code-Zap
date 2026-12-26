// Resuelve cada tecla: elige cometa, dispara, destruye o cuenta el fallo.
import { CADENA, COMBO_TRAS_FALLO, MOTOR, PELIGRO, PUNTOS } from '../../data/ajustes'
import { esMega, inicioRenglon } from '../megas'
import { multiplicador, puntosCometa } from '../puntos'
import type { Batalla, Cometa, Suceso } from './tipos'

const masBajo = (cometas: Cometa[]): Cometa | undefined =>
  cometas.reduce<Cometa | undefined>((bajo, c) => (!bajo || c.y > bajo.y ? c : bajo), undefined)

export function cometaObjetivo(b: Batalla): Cometa | undefined {
  return b.cometas.find((cometa) => cometa.pieza.id === b.objetivo)
}

const igualar = (b: Batalla, letra: string): string => (b.sinMayusculas ? letra.toLowerCase() : letra)

/** La letra que toca ahora: la del cometa elegido o, si no hay, la del más bajo. */
export function letraSiguiente(b: Batalla): string | null {
  const cometa = cometaObjetivo(b) ?? masBajo(b.cometas)
  return cometa ? igualar(b, cometa.pieza.texto[cometa.escrito]) : null
}

function fallar(b: Batalla): Suceso[] {
  b.fallos++
  b.combo = Math.floor(b.combo * COMBO_TRAS_FALLO)
  b.puntos = Math.max(0, b.puntos - PUNTOS.fallo)
  return [{ tipo: 'fallo', esperada: letraSiguiente(b) }]
}

/** Un cometa dorado repara un escudo; si no falta ninguno, da energía. */
function premiar(b: Batalla): Suceso[] {
  const ciudad = b.ciudades.findIndex((c) => c.viva && !c.escudo)
  if (ciudad < 0) {
    b.energia = Math.min(MOTOR.energiaMax, b.energia + MOTOR.energiaDorado)
    return []
  }
  b.ciudades[ciudad].escudo = true
  return [{ tipo: 'reparado', ciudad }]
}

/**
 * Con combo alto, de vez en cuando el rayo salta a otro cometa y también lo destruye.
 * Va al más alto, no al más bajo: ese es el que el jugador está a punto de escribir.
 */
function encadenar(b: Batalla, desde: Cometa): Suceso[] {
  if (multiplicador(b.combo) < CADENA.multiplicador) return []
  b.cadena++
  const hasta = b.cometas.filter((c) => !esMega(c.pieza)).reduce<Cometa | undefined>((alto, c) => (!alto || c.y < alto.y ? c : alto), undefined)
  if (b.cadena < CADENA.cada || !hasta) return []
  b.cadena = 0
  b.gracia = MOTOR.gracia
  const puntos = puntosCometa(hasta.pieza.texto.length, 1 - hasta.y, 0, b.dificultad.bonus)
  b.puntos += puntos
  b.estados[hasta.pieza.id] = 'hecha'
  b.cometas = b.cometas.filter((otro) => otro !== hasta)
  return [...(hasta.dorado ? premiar(b) : []), { tipo: 'cadena', desde, hasta, puntos }]
}

function destruir(b: Batalla, cometa: Cometa): Suceso[] {
  const apurado = cometa.y >= PELIGRO.alto
  const base = puntosCometa(cometa.pieza.texto.length, 1 - cometa.y, b.combo, b.dificultad.bonus)
  const puntos = base + (apurado ? PUNTOS.porLosPelos : 0)
  b.puntos += puntos
  b.energia = Math.min(MOTOR.energiaMax, b.energia + MOTOR.energiaPorCometa)
  b.estados[cometa.pieza.id] = 'hecha'
  b.cometas = b.cometas.filter((otro) => otro !== cometa)
  b.objetivo = null
  return [...(cometa.dorado ? premiar(b) : []), { tipo: 'destruido', cometa, puntos, apurado }, ...encadenar(b, cometa)]
}

/** Acaba de terminar un renglón de un gigante: ahí es natural pulsar Enter o espacio, y no debe pasar nada. */
function entreRenglones(b: Batalla): boolean {
  const cometa = cometaObjetivo(b)
  return cometa !== undefined && esMega(cometa.pieza) && cometa.escrito > 0 && inicioRenglon(cometa.pieza, cometa.escrito) === cometa.escrito
}

export function teclear(b: Batalla, pulsada: string): Suceso[] {
  if (b.fase !== 'jugando' || b.carga > 0 || b.cometas.length === 0) return []
  if (pulsada === ' ' && entreRenglones(b)) return []
  const letra = igualar(b, pulsada)
  const cometa = cometaObjetivo(b) ?? masBajo(b.cometas.filter((c) => igualar(b, c.pieza.texto[c.escrito]) === letra))
  if (!cometa || igualar(b, cometa.pieza.texto[cometa.escrito]) !== letra) return b.gracia > 0 ? [] : fallar(b)

  const antes = multiplicador(b.combo)
  b.objetivo = cometa.pieza.id
  cometa.escrito++
  b.aciertos++
  b.combo++
  b.comboMax = Math.max(b.comboMax, b.combo)
  b.energia = Math.min(MOTOR.energiaMax, b.energia + MOTOR.energiaPorLetra)
  const sucesos: Suceso[] = [{ tipo: 'acierto', cometa, letra }]
  if (multiplicador(b.combo) > antes) sucesos.push({ tipo: 'combo', por: multiplicador(b.combo) })
  if (esMega(cometa.pieza) && cometa.escrito < cometa.pieza.texto.length && inicioRenglon(cometa.pieza, cometa.escrito) === cometa.escrito) sucesos.push({ tipo: 'grieta', cometa })
  if (cometa.escrito === cometa.pieza.texto.length) sucesos.push(...destruir(b, cometa))
  return sucesos
}

/** Suelta el cometa elegido. Lo escrito a medias deja de contar: si no, se podría inflar el combo sin avanzar. */
export function soltar(b: Batalla): void {
  const cometa = cometaObjetivo(b)
  if (cometa) {
    // En un gigante solo se pierde el renglón a medias.
    const queda = esMega(cometa.pieza) ? inicioRenglon(cometa.pieza, cometa.escrito) : 0
    const perdidas = cometa.escrito - queda
    b.aciertos -= perdidas
    b.combo = Math.max(0, b.combo - perdidas)
    // El superdisparo que ya está listo no se pierde.
    if (b.energia < MOTOR.energiaMax) b.energia = Math.max(0, b.energia - perdidas * MOTOR.energiaPorLetra)
    cometa.escrito = queda
  }
  b.objetivo = null
}

/** Empieza a cargar el superdisparo si la energía está llena. */
export function cargarSuper(b: Batalla): Suceso[] {
  if (b.fase !== 'jugando' || b.carga > 0 || b.energia < MOTOR.energiaMax || b.cometas.length === 0 || entreRenglones(b)) return []
  b.energia = 0
  b.carga = MOTOR.cargaSuper
  b.objetivo = null
  return [{ tipo: 'carga' }]
}

/** Destruye todos los cometas a la vez. No suma combo; energía, solo si había alguno dorado. */
export function soltarSuper(b: Batalla): Suceso[] {
  const { cometas } = b
  const puntos = cometas.reduce((suma, c) => suma + puntosCometa(c.pieza.texto.length, 1 - c.y, 0, b.dificultad.bonus), 0)
  for (const cometa of cometas) b.estados[cometa.pieza.id] = 'hecha'
  b.cometas = []
  b.puntos += puntos
  return [...cometas.filter((cometa) => cometa.dorado).flatMap(() => premiar(b)), { tipo: 'super', cometas, puntos }]
}
