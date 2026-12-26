// Canciones de misterio.
// Los números son semitonos sobre la nota base. El 1 y el 6 son los que dan mal rollo.
import { acordes, pasos, type Cancion } from './tipos'

export const MISTERIO = {
  menu: {
    nombre: 'Antes de la batalla', genero: 'misterio', bpm: 84, base: 73, voz: 'theremin', bateria: 'ritual', aire: 'viento', minimo: 0,
    acordes: acordes('0 3 7 | -4 0 3 | 1 5 8 | -1 2 6'), bajo: pasos('0 . . . . . . . 0 . . . . . . .'),
    campana: pasos('12 . . 15 . . 19 . . . 18 . . . 15 .'),
    melodia: pasos('19 . . . . . 18 . . . . . 15 . . .'),
  },
  selva: {
    nombre: 'Algo se mueve en la selva', genero: 'misterio', bpm: 124, base: 69, voz: 'sierra', bateria: 'tambores', aire: 'susurros', minimo: 0,
    acordes: acordes('0 3 7 | 0 3 6 | -2 1 5 | 1 4 8'), bajo: pasos('0 . 0 . . 0 . 0 0 . 0 . 2 . 1 .'),
    campana: pasos('. 19 . 15 . 18 . 12 . 19 . 15 . 13 . 12'),
    melodia: pasos('7 . 6 . 7 . . . 12 . 10 . 6 . . .'),
  },
  ventisca: {
    nombre: 'Pasos en la nieve', genero: 'misterio', bpm: 96, base: 69, voz: 'cristal', bateria: 'ritual', aire: 'viento', minimo: 0,
    acordes: acordes('0 3 7 | -2 2 5 | -4 0 3 | -1 2 7'), bajo: pasos('0 . . . 0 . . . 0 . . . 0 . 1 .'),
    campana: pasos('24 . . . 19 . . . 27 . . . 26 . . .'),
    melodia: pasos('12 . . . 15 . . . 14 . . . 11 . . . 12 . . . 19 . . . 18 . . . . . . .'),
  },
  espejo: {
    nombre: 'El lago espejo', genero: 'misterio', bpm: 104, base: 78, voz: 'theremin', bateria: 'rota', aire: 'viento', minimo: 0,
    acordes: acordes('0 3 7 | 3 7 10 | -2 2 5 | -4 0 3'), bajo: pasos('0 . . 1 . . 2 . 0 . . 1 . . 2 .'),
    campana: pasos('12 . 15 . 19 . 24 . 22 . 19 . 15 . 14 .'),
    melodia: pasos('19 . . . . . 17 . 15 . . . . . 14 . 12 . . . . . 14 . 15 . . . . . . .'),
  },
  laberinto: {
    nombre: 'El laberinto', genero: 'misterio', bpm: 112, base: 65, voz: 'cristal', bateria: 'rota', aire: 'susurros', minimo: 0,
    acordes: acordes('0 3 6 | 1 4 7 | 2 5 8 | 1 4 7'), bajo: pasos('0 . 2 . 0 . 1 . 0 . 2 . 0 . 1 .'),
    campana: pasos('12 15 18 . 13 16 19 . 14 17 20 . 13 16 19 .'),
    melodia: pasos('12 . . 13 . . 15 . . 13 . . 12 . . . 18 . . 17 . . 15 . . 13 . . 12 . . .'),
  },
  caravana: {
    nombre: 'Caravana perdida', genero: 'misterio', bpm: 100, base: 73, voz: 'theremin', bateria: 'tambores', aire: 'viento', minimo: 0,
    acordes: acordes('0 4 7 | 1 5 8 | -2 1 5 | 0 4 7'), bajo: pasos('0 . . 0 . . 1 . 0 . . 0 . 2 . .'),
    campana: pasos('. . 16 . 17 . 16 . . . 13 . 12 . . .'),
    melodia: pasos('12 . 13 . 16 . . . 17 . 16 . 13 . . . 12 . 13 . 12 . 10 . 12 . . . . . . .'),
  },
  radar: {
    nombre: 'Señal en el radar', genero: 'misterio', bpm: 110, base: 69, voz: 'theremin', bateria: 'industrial', aire: 'nada', minimo: 0,
    acordes: acordes('0 3 7 | 0 3 8 | 0 3 9 | 0 3 8'), bajo: pasos('0 . 0 . 0 . 0 . 0 . 0 . 0 . 0 .'),
    campana: pasos('31 . . . . . . . 31 . . . . . . .'),
    melodia: pasos('12 . . . . . . . 20 . . . 19 . . . 12 . . . . . . . 21 . . . 20 . . .'),
  },
  ceniza: {
    nombre: 'Lluvia de ceniza', genero: 'misterio', bpm: 98, base: 65, voz: 'organo', bateria: 'ritual', aire: 'viento', minimo: 0,
    acordes: acordes('0 3 7 | -4 0 3 | -5 -1 2 | 0 3 7'), bajo: pasos('0 . . . 0 . . . 0 . . . 0 . 1 .'),
    campana: pasos('. . 19 . . . 15 . . . 14 . . . 12 .'),
    melodia: pasos('7 . . . 12 . . . 14 . 15 . 14 . . . 12 . . . 8 . . . 7 . . . . . . .'),
  },
  dedos: {
    nombre: 'Reloj de medianoche', genero: 'misterio', bpm: 120, base: 73, voz: 'cristal', bateria: 'rota', aire: 'campanada', minimo: 0,
    acordes: acordes('0 3 7 | -2 2 5 | -4 0 3 | -5 -1 2'), bajo: pasos('0 . . . 1 . . . 0 . . . 2 . . .'),
    campana: pasos('24 . 19 . 24 . 19 . 26 . 19 . 27 . 26 .'),
    melodia: pasos('12 . 14 . 15 . 14 . 12 . . . 7 . . . 8 . 10 . 12 . 10 . 11 . . . . . . .'),
  },
} satisfies Record<string, Cancion>
