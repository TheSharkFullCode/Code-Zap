// Canciones de terror.
// Los números son semitonos sobre la nota base. El 1 y el 6 son los que dan mal rollo.
import { acordes, pasos, type Cancion } from './tipos'

export const TERROR = {
  jefe: {
    nombre: 'La bestia despierta', genero: 'terror', bpm: 154, base: 61, voz: 'sierra', bateria: 'marcha', aire: 'nada', minimo: 1,
    acordes: acordes('0 3 7 | 1 4 8 | -2 1 5 | -1 2 6'), bajo: pasos('0 0 0 . 0 0 1 . 0 0 0 . 2 1 0 1'),
    campana: pasos('. . 25 . 24 . . . . . 25 . 24 . 18 .'),
    melodia: pasos('12 12 . 13 . 12 18 . 17 . 13 . 12 11 . 12'),
  },
  raices: {
    nombre: 'Raíces vivas', genero: 'terror', bpm: 108, base: 58, voz: 'coro', bateria: 'tambores', aire: 'susurros', minimo: 0,
    acordes: acordes('0 1 7 | 0 3 6 | -1 3 6 | 0 1 7'), bajo: pasos('0 . . 0 0 . . . 0 . . 0 2 . . .'),
    campana: pasos('. . . 25 . . . . . . 24 . . . . .'),
    melodia: pasos('13 . . . . . 12 . . . . . . . . . 18 . . . . . 17 . . . 13 . 12 . . .'),
  },
  devorador: {
    nombre: 'El devorador', genero: 'terror', bpm: 150, base: 55, voz: 'organo', bateria: 'tambores', aire: 'nada', minimo: 1,
    acordes: acordes('0 3 6 | 1 4 7 | 0 3 6 | -1 2 5'), bajo: pasos('0 0 . 0 1 . 0 0 . 0 0 . 1 2 1 .'),
    campana: pasos('25 . 24 . . . 25 . 24 . . . 19 18 . .'),
    melodia: pasos('12 . . 18 . . 12 . . 19 . . 18 . . . 13 . . 19 . . 13 . . 12 . . 11 . . .'),
  },
  tumba: {
    nombre: 'La tumba abierta', genero: 'terror', bpm: 92, base: 61, voz: 'organo', bateria: 'ritual', aire: 'campanada', minimo: 0,
    acordes: acordes('0 3 7 | 0 3 6 | 1 4 8 | -1 3 6'), bajo: pasos('0 . . . . . . . 0 . . . . . . .'),
    campana: pasos('12 . . . . . 13 . . . . . 12 . . .'),
    melodia: pasos('12 . . . 13 . . . 12 . . . 11 . . . 12 . . . 18 . . . 17 . . . 13 . . .'),
  },
  vacio: {
    nombre: 'Vacío sin fondo', genero: 'terror', bpm: 88, base: 52, voz: 'coro', bateria: 'ritual', aire: 'susurros', minimo: 0,
    acordes: acordes('0 1 6 | 0 2 7 | 0 1 6 | -1 0 5'), bajo: pasos('0 . . . . . . . 0 . . . . . . .'),
    campana: pasos('. . . . 30 . . . . . . 31 . . . .'),
    melodia: pasos('18 . . . . . . . 17 . . . . . . . 13 . . . . . . . 12 . . . . . . .'),
  },
  enjambre: {
    nombre: 'El enjambre', genero: 'terror', bpm: 156, base: 58, voz: 'cuerdas', bateria: 'industrial', aire: 'susurros', minimo: 1,
    acordes: acordes('0 3 6 | 0 3 6 | 1 4 7 | 2 5 8'), bajo: pasos('0 1 0 . 0 1 0 . 0 1 0 . 2 1 0 .'),
    campana: pasos('24 25 24 25 . . . . 24 25 24 25 . . . .'),
    melodia: pasos('12 13 12 . 15 14 15 . 18 17 18 . 15 . . . 13 14 13 . 16 15 16 . 19 18 19 . 24 . . .'),
  },
  grieta: {
    nombre: 'Dentro de la grieta', genero: 'terror', bpm: 116, base: 55, voz: 'theremin', bateria: 'tambores', aire: 'campanada', minimo: 0,
    acordes: acordes('0 3 6 | -1 2 6 | 0 3 6 | 1 4 8'), bajo: pasos('0 . . 0 0 . . . 0 . . 0 2 . . .'),
    campana: pasos('. 18 . . . 19 . . . 18 . . . 13 . .'),
    melodia: pasos('18 . . 19 . . 18 . . . . . 12 . . . 13 . . 12 . . 11 . . . . . 12 . . .'),
  },
  apocalipsis: {
    nombre: 'Apocalipsis', genero: 'terror', bpm: 160, base: 49, voz: 'organo', bateria: 'industrial', aire: 'campanada', minimo: 1,
    acordes: acordes('0 3 7 | 1 4 8 | -1 2 6 | 0 3 6'), bajo: pasos('0 0 0 0 1 . 0 0 0 0 0 0 2 . 1 .'),
    campana: pasos('25 . 24 . 25 . 24 . 30 . . . 24 . . .'),
    melodia: pasos('12 . 13 . 12 . 19 . 18 . . . 13 . 12 . 24 . 23 . 24 . 19 . 18 . 15 . 13 . 12 .'),
  },
  carrusel: {
    nombre: 'El carrusel maldito', genero: 'terror', bpm: 132, base: 82, voz: 'cristal', bateria: 'marcha', aire: 'susurros', minimo: 0,
    acordes: acordes('0 3 7 | 0 3 7 | -1 2 6 | -1 2 6'), bajo: pasos('0 . . . 2 . . . 1 . . . 2 . . .'),
    campana: pasos('12 . 19 15 . 19 . . 11 . 18 14 . 18 . .'),
    melodia: pasos('24 . 23 . 24 . 19 . 15 . 19 . 12 . . . 23 . 22 . 23 . 18 . 14 . 18 . 11 . . .'),
  },
} satisfies Record<string, Cancion>
