// Hace pasar el tiempo: lanza cometas, los mueve y resuelve los impactos.
import { COMBO_TRAS_FALLO, MEGA, MOTOR, PUNTOS } from '../../data/ajustes'
import { esMega, inicioTramo } from '../megas'
import { lanzarGrupo } from './grupos'
import { soltarSuper } from './teclear'
import type { Batalla, Cometa, Suceso } from './tipos'

function golpearCiudad(b: Batalla, cometa: Cometa): Suceso {
  const ciudad = b.ciudades[cometa.ciudad]
  if (ciudad.escudo) {
    ciudad.escudo = false
    return { tipo: 'escudo', cometa }
  }
  if (!ciudad.viva) return { tipo: 'ruina', cometa }
  ciudad.viva = false
  return { tipo: 'ciudad', cometa }
}

/** El gigante alcanza también a las ciudades de al lado, empezando por las que siguen en pie. */
function alcanzadas(b: Batalla, cometa: Cometa): number[] {
  if (!esMega(cometa.pieza)) return [cometa.ciudad]
  const otras = b.ciudades.map((_, i) => i).filter((i) => i !== cometa.ciudad).sort((a, c) => Number(b.ciudades[c].viva) - Number(b.ciudades[a].viva))
  return [cometa.ciudad, ...otras].slice(0, MEGA.dano)
}

/**
 * Lo que cae vuelve. Los cometas, antes del siguiente gigante. Los gigantes de un desafío, enseguida y por donde ibas:
 * son el ejercicio y no se gana sin construirlo. En supervivencia no vuelven.
 */
function devolver(b: Batalla, { pieza, escrito }: Cometa): void {
  if (!esMega(pieza)) {
    const siguiente = b.cola.findIndex((id) => esMega(b.piezas[id]))
    b.cola.splice(siguiente < 0 ? b.cola.length : siguiente, 0, pieza.id)
  } else if (b.modo !== 'supervivencia') {
    b.avances[pieza.id] = inicioTramo(pieza, escrito)
    b.cola.unshift(pieza.id)
  }
}

function impactar(b: Batalla, cometa: Cometa, sucesos: Suceso[]): void {
  b.estados[cometa.pieza.id] = 'perdida'
  devolver(b, cometa)
  b.perdidas++
  b.combo = Math.floor(b.combo * COMBO_TRAS_FALLO)
  if (b.objetivo === cometa.pieza.id) {
    b.objetivo = null
    b.gracia = MOTOR.gracia
  }
  for (const ciudad of alcanzadas(b, cometa)) sucesos.push(golpearCiudad(b, { ...cometa, ciudad }))
}

function comprobarFinal(b: Batalla, sucesos: Suceso[]): void {
  if (b.ciudades.every((ciudad) => !ciudad.viva)) {
    b.fase = 'derrota'
    sucesos.push({ tipo: 'derrota' })
  } else if (b.cola.length === 0 && b.cometas.length === 0) {
    b.fase = 'victoria'
    b.puntos += b.ciudades.filter((ciudad) => ciudad.viva).length * PUNTOS.porCiudad
    sucesos.push({ tipo: 'victoria' })
  }
}

export function avanzar(b: Batalla, dt: number): Suceso[] {
  const sucesos: Suceso[] = []
  if (b.fase === 'cuenta') {
    const antes = Math.ceil(b.cuenta)
    b.cuenta -= dt
    if (b.cuenta <= 0) b.fase = 'jugando'
    if (Math.ceil(b.cuenta) !== antes) sucesos.push({ tipo: 'cuenta', valor: Math.max(0, Math.ceil(b.cuenta)) })
    return sucesos
  }
  if (b.fase !== 'jugando') return sucesos
  if (b.carga > 0) {
    b.carga = Math.max(0, b.carga - dt)
    return b.carga === 0 ? soltarSuper(b) : sucesos
  }
  b.tiempo += dt
  b.gracia = Math.max(0, b.gracia - dt)
  b.espera -= dt
  if (b.cometas.length === 0) b.espera = Math.min(b.espera, MOTOR.esperaSinCometas)
  if (b.cometas.length === 1 && !b.cometas[0].rapido && !esMega(b.cometas[0].pieza)) b.espera = Math.min(b.espera, MOTOR.esperaConUno)
  if (b.espera <= 0 && b.cola.length > 0) sucesos.push(...lanzarGrupo(b))

  for (const cometa of b.cometas) cometa.y += cometa.velocidad * dt
  const caidos = b.cometas.filter((cometa) => cometa.y >= 1)
  b.cometas = b.cometas.filter((cometa) => cometa.y < 1)
  for (const cometa of caidos) impactar(b, cometa, sucesos)
  comprobarFinal(b, sucesos)
  return sucesos
}
