// Carga las imágenes que haya y crea con código las que falten.
import { HEROES } from '../../../data/heroes'
import { CIUDADES, IMAGENES } from '../../../data/imagenes'
import type { Paisaje } from '../../../data/paisajes'
import type { IdHeroe } from '../../../types/juego'
import { crearLienzo } from './azar'
import { dibujarCiudades } from './ciudades'
import { cortarRejilla, tenir } from './laminas'
import { recortarHoja } from './recortar'
import { dibujarRoca, ROCA_JEFE, ROCAS } from './rocas'

export interface Vista { paisaje: Paisaje; imagen: HTMLImageElement | null; ciudades: HTMLCanvasElement[] }

/** Si faltan las piezas, el cuerpo es el dibujo entero y no hay brazos sueltos. */
export interface DibujosJefe { cuerpo: HTMLCanvasElement | HTMLImageElement; brazos: HTMLImageElement | null }

export interface Recursos {
  vista: Vista
  cometas: HTMLCanvasElement[]
  piloto: HTMLCanvasElement[]
  jefe: DibujosJefe | null
  brillo: HTMLCanvasElement
  /** Pedazos por tipo de meteorito, en el mismo orden que cometas. */
  pedazos: HTMLCanvasElement[][]
  explosion: HTMLCanvasElement[]
  rayos: HTMLCanvasElement[]
  superrayo: HTMLCanvasElement[]
  /** Solo si el piloto va por piezas. */
  titan: { piezas: HTMLCanvasElement[]; combate: HTMLCanvasElement[]; emociones: HTMLCanvasElement[]; armadura: HTMLCanvasElement[] } | null
}

const POSTURAS = 4
const VISTAS_CIUDAD = 3
const PEDAZOS_POR_ROCA = 6
const TAMANO_ROCA = 150
const TAMANO_JEFE = 420

export function cargarImagen(ruta: string): Promise<HTMLImageElement | null> {
  return new Promise((resolver) => {
    const imagen = new Image()
    imagen.onload = () => resolver(imagen)
    imagen.onerror = () => resolver(null)
    imagen.src = ruta
  })
}

/** Solo vale la hoja si trae los dibujos que se esperan. */
async function cargarHoja(ruta: string, minimo: number): Promise<HTMLCanvasElement[]> {
  const imagen = await cargarImagen(ruta)
  const dibujos = imagen ? recortarHoja(imagen) : []
  return dibujos.length >= minimo ? dibujos : []
}

function crearBrillo(): HTMLCanvasElement {
  const [lienzo, ctx] = crearLienzo(64, 64)
  const luz = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  luz.addColorStop(0, 'rgb(255 255 255)')
  luz.addColorStop(0.25, 'rgb(255 255 255 / 55%)')
  luz.addColorStop(1, 'rgb(255 255 255 / 0%)')
  ctx.fillStyle = luz
  ctx.fillRect(0, 0, 64, 64)
  return lienzo
}

async function cargarLamina(ruta: string, columnas: number, filas: number, color?: string): Promise<HTMLCanvasElement[]> {
  const imagen = await cargarImagen(ruta)
  return imagen ? cortarRejilla(color ? tenir(imagen, color) : imagen, columnas, filas) : []
}

async function cargarTitan(heroe: IdHeroe): Promise<Recursos['titan']> {
  const esqueleto = HEROES[heroe].esqueleto
  if (!esqueleto) return null
  const [piezas, combate, emociones, armadura] = await Promise.all([
    cargarHoja(esqueleto.piezas, 3), cargarHoja(esqueleto.combate, POSTURAS), cargarHoja(esqueleto.emociones, POSTURAS), cargarHoja(HEROES[heroe].hoja, POSTURAS),
  ])
  const completo = [piezas, combate, emociones, armadura].every((hoja) => hoja.length > 0)
  return completo ? { piezas, combate, emociones, armadura } : null
}

/** Las ciudades se recortan una sola vez: hacerlo en plena batalla daría un tirón. */
const ciudadesListas = new Map<string, Promise<HTMLCanvasElement[]>>()

function cargarCiudades(ruta: string): Promise<HTMLCanvasElement[]> {
  const lista = ciudadesListas.get(ruta) ?? cargarHoja(ruta, VISTAS_CIUDAD)
  ciudadesListas.set(ruta, lista)
  return lista
}

export async function cargarVista(paisaje: Paisaje): Promise<Vista> {
  const [imagen, ciudades] = await Promise.all([cargarImagen(paisaje.imagen), cargarCiudades(CIUDADES[paisaje.tema])])
  return { paisaje, imagen, ciudades: ciudades.length > 0 ? ciudades : dibujarCiudades() }
}

async function cargarJefe(): Promise<DibujosJefe> {
  const [cuerpo, brazos] = await Promise.all([cargarImagen(IMAGENES.jefeCuerpo), cargarImagen(IMAGENES.jefeBrazos)])
  if (cuerpo && brazos) return { cuerpo, brazos }
  const [entero] = await cargarHoja(IMAGENES.jefe, 1)
  return { cuerpo: entero ?? dibujarRoca(ROCA_JEFE, TAMANO_JEFE, 666), brazos: null }
}

export async function cargarRecursos(paisaje: Paisaje, conJefe: boolean, heroe: IdHeroe, color: string): Promise<Recursos> {
  for (const ruta of new Set(Object.values(CIUDADES))) void cargarCiudades(ruta)
  const [vista, cometas, piloto, jefe, pedazos, explosion, rayos, superrayo, titan] = await Promise.all([
    cargarVista(paisaje),
    cargarHoja(IMAGENES.cometas, 1),
    cargarHoja(HEROES[heroe].hoja, POSTURAS),
    conJefe ? cargarJefe() : null,
    cargarLamina(IMAGENES.pedazos, PEDAZOS_POR_ROCA, POSTURAS),
    cargarLamina(IMAGENES.explosion, 3, 2),
    cargarLamina(IMAGENES.rayos, 6, 1, color),
    cargarLamina(IMAGENES.superrayo, 1, 4, color),
    cargarTitan(heroe),
  ])
  return {
    vista, piloto, explosion, rayos, superrayo, titan, brillo: crearBrillo(),
    pedazos: Array.from({ length: pedazos.length / PEDAZOS_POR_ROCA }, (_, i) => pedazos.slice(i * PEDAZOS_POR_ROCA, (i + 1) * PEDAZOS_POR_ROCA)),
    cometas: cometas.length > 0 ? cometas : ROCAS.map((roca, i) => dibujarRoca(roca, TAMANO_ROCA, 100 + i * 17)),
    jefe,
  }
}
