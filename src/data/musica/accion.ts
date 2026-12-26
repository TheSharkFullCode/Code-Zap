// Canciones de acción y épicas.
// Los números son semitonos sobre la nota base. El 1 y el 6 son los que dan mal rollo.
import { acordes, pasos, type Cancion } from './tipos'

export const ACCION = {
  hielo: {
    nombre: 'Tormenta de hielo', genero: 'accion', bpm: 118, base: 73, voz: 'sierra', bateria: 'marcha', aire: 'nada', minimo: 0,
    acordes: acordes('0 3 7 | 0 3 8 | 1 5 8 | 0 3 6'), bajo: pasos('0 . . 0 . . 0 . 0 . . 0 . 1 . .'),
    campana: pasos('24 . 19 . 15 . 19 . 24 . 20 . 15 . 13 .'),
    melodia: pasos('12 . . . 15 . 13 . 12 . . . 7 . 8 .'),
  },
  tecno: {
    nombre: 'Estación en alerta', genero: 'accion', bpm: 134, base: 73, voz: 'sierra', bateria: 'marcha', aire: 'nada', minimo: 0,
    acordes: acordes('0 3 7 | 0 3 6 | -4 0 3 | -5 -1 2'), bajo: pasos('0 . 0 0 0 . 0 0 0 . 0 0 0 . 2 1'),
    campana: pasos('24 . . 23 . . 24 . . 18 . . 19 . . .'),
    melodia: pasos('. . 12 . . 13 . 12 . . 18 . 15 . 13 .'),
  },
  volcan: {
    nombre: 'Lava y acero', genero: 'accion', bpm: 140, base: 65, voz: 'sierra', bateria: 'marcha', aire: 'nada', minimo: 1,
    acordes: acordes('0 3 7 | 1 5 8 | 0 3 6 | -1 2 5'), bajo: pasos('0 . 0 0 0 . 0 0 0 . 0 0 0 . 2 1'),
    campana: pasos('12 . 13 . 12 . 18 . 12 . 13 . 11 . . .'),
    melodia: pasos('12 . 12 13 . 12 . 8 . 7 . 8 6 . 3 .'),
  },
  supervivencia: {
    nombre: 'Hasta el último aliento', genero: 'accion', bpm: 146, base: 69, voz: 'sierra', bateria: 'marcha', aire: 'nada', minimo: 1,
    acordes: acordes('0 3 7 | 0 3 6 | 1 4 8 | -1 2 6'), bajo: pasos('0 . 0 0 0 . 0 0 0 . 0 0 0 . 2 1'),
    campana: pasos('24 23 . 18 . 24 23 . 19 . 18 . 13 . 12 .'),
    melodia: pasos('12 . 15 . 18 . 17 . 13 . 12 . 11 . 12 .'),
  },
  caceria: {
    nombre: 'La cacería', genero: 'accion', bpm: 142, base: 73, voz: 'cuerdas', bateria: 'galope', aire: 'nada', minimo: 1,
    acordes: acordes('0 3 7 | 0 3 7 | -2 2 5 | -4 0 3'), bajo: pasos('0 0 . 0 0 . 0 . 0 0 . 0 2 . 1 .'),
    campana: pasos('24 . 24 . 22 . 24 . 27 . 24 . 22 . 19 .'),
    melodia: pasos('12 . 14 . 15 . 12 . 14 . 15 . 17 . 14 . 15 . 17 . 19 . 15 . 14 . 12 . 10 . . .'),
  },
  arena: {
    nombre: 'Tormenta de arena', genero: 'accion', bpm: 138, base: 77, voz: 'cuerdas', bateria: 'galope', aire: 'nada', minimo: 1,
    acordes: acordes('0 4 7 | 1 5 8 | 3 6 10 | 1 5 8'), bajo: pasos('0 . 0 0 0 . 0 0 0 . 0 0 0 . 2 1'),
    campana: pasos('12 13 . 16 . 13 12 . 12 13 . 17 . 16 13 .'),
    melodia: pasos('16 . 17 . 16 . 13 . 12 . . . 13 . 16 . 17 . 19 . 17 . 16 . 13 . . . 12 . . .'),
  },
  persecucion: {
    nombre: 'Persecución neón', genero: 'accion', bpm: 148, base: 73, voz: 'sierra', bateria: 'rota', aire: 'nada', minimo: 1,
    acordes: acordes('0 3 7 | -4 0 3 | -2 2 5 | 3 7 10'), bajo: pasos('0 . 2 . 0 . 1 . 0 . 2 . 0 . 1 .'),
    campana: pasos('24 27 31 27 24 27 31 27 22 26 29 26 22 26 29 26'),
    melodia: pasos('19 . . 17 . . 15 . 14 . . 15 . . 12 . 19 . . 22 . . 20 . 19 . . 17 . . 14 .'),
  },
  dorado: {
    nombre: 'El templo dorado', genero: 'epica', bpm: 128, base: 77, voz: 'sierra', bateria: 'tambores', aire: 'nada', minimo: 0,
    acordes: acordes('0 4 7 | 1 5 8 | 0 4 7 | -2 1 4'), bajo: pasos('0 . 0 0 . 0 0 . 0 . 0 0 . 1 2 .'),
    campana: pasos('12 13 16 . 13 12 . . 19 20 19 . 16 13 . .'),
    melodia: pasos('12 . 13 . 16 . 13 12 . . 11 . 12 . . .'),
  },
  lobos: {
    nombre: 'Lobos de hielo', genero: 'epica', bpm: 126, base: 73, voz: 'cuerdas', bateria: 'galope', aire: 'viento', minimo: 1,
    acordes: acordes('0 3 7 | -4 0 3 | 3 7 10 | -2 2 5'), bajo: pasos('0 . 0 0 0 . 0 0 0 . 0 0 0 . 2 1'),
    campana: pasos('. . 24 . . . 22 . . . 24 . . . 26 .'),
    melodia: pasos('12 . . 12 . . 14 . 15 . . . 14 . . . 10 . . 10 . . 12 . 14 . . . 7 . . .'),
  },
  faraon: {
    nombre: 'El trono del faraón', genero: 'epica', bpm: 132, base: 65, voz: 'coro', bateria: 'tambores', aire: 'campanada', minimo: 1,
    acordes: acordes('0 4 7 | 1 5 8 | -4 0 3 | 1 5 8'), bajo: pasos('0 0 . 0 0 . 0 . 0 0 . 0 2 . 1 .'),
    campana: pasos('24 . 25 . 28 . 25 . 24 . . . 23 . 24 .'),
    melodia: pasos('12 . . . 13 . 16 . 17 . . . 16 . 13 . 12 . . . 20 . 19 . 17 . 16 . 13 . . .'),
  },
  asalto: {
    nombre: 'Asalto final', genero: 'epica', bpm: 144, base: 69, voz: 'coro', bateria: 'galope', aire: 'nada', minimo: 1,
    acordes: acordes('0 3 7 | 3 7 10 | -2 2 5 | -4 0 3'), bajo: pasos('0 . 0 0 0 . 0 0 0 . 0 0 0 . 2 1'),
    campana: pasos('24 . 22 . 19 . 22 . 24 . 27 . 26 . 22 .'),
    melodia: pasos('12 . . 15 . . 19 . . . 17 . 15 . 14 . 12 . . 14 . . 15 . . . 14 . 10 . 7 .'),
  },
  heroe: {
    nombre: 'Titán no se rinde', genero: 'epica', bpm: 136, base: 73, voz: 'coro', bateria: 'tambores', aire: 'nada', minimo: 1,
    acordes: acordes('0 3 7 | -4 0 3 | 3 7 10 | -2 2 5'), bajo: pasos('0 0 . 0 0 . 0 . 0 0 . 0 2 . 1 .'),
    campana: pasos('24 . . 27 . . 31 . . 29 . . 27 . 26 .'),
    melodia: pasos('12 . . . 19 . . . 17 . 15 . 17 . . . 15 . . . 22 . . . 20 . 19 . 14 . . .'),
  },
} satisfies Record<string, Cancion>
