// Mundo 2: bucles.
import type { Mundo } from '../../types/juego'

const MDN = 'https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/'

export const bucles: Mundo = {
  id: 'bucles', nombre: 'Selva Bucle', resumen: 'for, while y for...of', icono: '🌿', tema: 'selva',
  niveles: [
    {
      id: 'for', titulo: 'Bucle for', fuente: `${MDN}Statements/for`,
      concepto: 'for repite un bloque con tres partes: inicio, condición y lo que pasa tras cada vuelta.',
      lineas: [
        ['for (let i = 1; i <= 3; i++) {', 'Empieza en 1, sigue mientras i sea 3 o menos y suma 1 en cada vuelta.'],
        ['  console.log("Vuelta " + i)', 'Se ejecuta una vez por vuelta.'],
        ['}', 'Vuelve arriba hasta que la condición sea falsa.'],
        ['let total = 0', 'Un acumulador: aquí se va guardando la suma.'],
        ['for (let i = 1; i <= 5; i++) {', 'Cinco vueltas: 1, 2, 3, 4 y 5.'],
        ['  total += i', 'Es lo mismo que total = total + i.'],
        ['}', 'Cierra el bucle.'],
        ['console.log(total)', '1 + 2 + 3 + 4 + 5.'],
      ],
      salida: ['Vuelta 1', 'Vuelta 2', 'Vuelta 3', '15'],
    },
    {
      id: 'while', titulo: 'Bucle while', fuente: `${MDN}Statements/while`,
      concepto: 'while repite el bloque mientras la condición sea verdadera. La comprueba antes de cada vuelta.',
      lineas: [
        ['let energia = 3', 'El dato que controla el bucle.'],
        ['while (energia > 0) {', 'Repite mientras quede energía.'],
        ['  console.log("Quedan " + energia)', 'Muestra lo que queda.'],
        ['  energia--', 'Resta 1. Sin esta línea, el bucle no terminaría nunca.'],
        ['}', 'Vuelve a comprobar la condición.'],
        ['console.log("Sin energia")', 'Se ejecuta al salir del bucle.'],
      ],
      salida: ['Quedan 3', 'Quedan 2', 'Quedan 1', 'Sin energia'],
    },
    {
      id: 'for-of', titulo: 'Recorrer con for...of', fuente: `${MDN}Statements/for...of`,
      concepto: 'for...of recorre los valores de un array uno a uno, sin contar posiciones.',
      lineas: [
        ['const frutas = ["pera", "kiwi", "mango"]', 'Un array: una lista de valores entre corchetes.'],
        ['for (const fruta of frutas) {', 'En cada vuelta, fruta es el siguiente valor.'],
        ['  console.log(fruta)', 'Muestra la fruta de esta vuelta.'],
        ['}', 'Cierra el bucle.'],
        ['console.log(frutas[0])', 'Las posiciones empiezan en 0: la primera es la pera.'],
        ['console.log(frutas.length)', 'length dice cuántos elementos hay.'],
      ],
      salida: ['pera', 'kiwi', 'mango', 'pera', '3'],
    },
    {
      id: 'pares', titulo: 'if dentro de un bucle', fuente: `${MDN}Operators/Remainder`,
      concepto: 'El operador % da el resto de una división. Si el resto entre 2 es 0, el número es par.',
      lineas: [
        ['const numeros = [3, 8, 5, 12]', 'La lista que vamos a revisar.'],
        ['let pares = 0', 'Contador de números pares.'],
        ['for (const n of numeros) {', 'Recorre la lista.'],
        ['  if (n % 2 === 0) {', 'Si al dividir entre 2 no sobra nada, es par.'],
        ['    pares++', 'Suma 1 al contador.'],
        ['  }', 'Cierra el if.'],
        ['}', 'Cierra el bucle.'],
        ['console.log("Pares: " + pares)', '8 y 12 son pares.'],
      ],
      salida: ['Pares: 2'],
    },
    {
      id: 'jefe-bucles', titulo: 'JEFE · FizzBuzz', fuente: `${MDN}Statements/for`, jefe: true,
      concepto: 'FizzBuzz es un ejercicio clásico de entrevistas: un bucle con varias condiciones en orden.',
      lineas: [
        ['for (let i = 1; i <= 15; i++) {', 'Quince vueltas.'],
        ['  if (i % 15 === 0) {', 'Múltiplo de 3 y de 5. Va primero porque es el caso más concreto.'],
        ['    console.log("FizzBuzz")', 'Solo con el 15.'],
        ['  } else if (i % 5 === 0) {', 'Múltiplo de 5.'],
        ['    console.log("Buzz")', 'Con el 5 y el 10.'],
        ['  } else if (i % 3 === 0) {', 'Múltiplo de 3.'],
        ['    console.log("Fizz")', 'Con el 3, 6, 9 y 12.'],
        ['  } else {', 'Todos los demás.'],
        ['    console.log(i)', 'Muestra el número tal cual.'],
        ['  }', 'Cierra las condiciones.'],
        ['}', 'Cierra el bucle.'],
      ],
      salida: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'],
    },
  ],
}
