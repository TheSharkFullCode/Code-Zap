// Mundo 3: métodos de array.
import type { Mundo } from '../../types/juego'

const MDN = 'https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Array/'

export const arrays: Mundo = {
  id: 'arrays', nombre: 'Desierto Array', resumen: 'forEach, map, filter, find y reduce', icono: '🪐', tema: 'dorado',
  niveles: [
    {
      id: 'foreach', titulo: 'forEach', fuente: `${MDN}forEach`,
      concepto: 'forEach ejecuta una función una vez por cada elemento. No devuelve nada.',
      lineas: [
        ['const tareas = ["leer", "correr"]', 'La lista de partida.'],
        ['tareas.push("dormir")', 'push añade un elemento al final.'],
        ['tareas.forEach((tarea, i) => {', 'Recibe el elemento y su posición.'],
        ['  console.log(i + 1, tarea)', 'i + 1 para empezar a contar en 1.'],
        ['})', 'Cierra la función y el forEach.'],
      ],
      salida: ['1 leer', '2 correr', '3 dormir'],
    },
    {
      id: 'map', titulo: 'map', fuente: `${MDN}map`,
      concepto: 'map crea un array nuevo con el resultado de aplicar una función a cada elemento.',
      lineas: [
        ['const precios = [10, 20, 30]', 'El array original.'],
        ['const dobles = precios.map((p) => p * 2)', 'Transforma cada precio y devuelve un array nuevo.'],
        ['const textos = precios.map((p) => {', 'También con llaves.'],
        ['  return p + " euros"', 'Lo que devuelves ocupa el lugar del elemento.'],
        ['})', 'Cierra la función y el map.'],
        ['console.log(dobles.join(", "))', 'join une el array en un solo texto.'],
        ['console.log(textos[0])', 'El primero del array nuevo.'],
        ['console.log(precios.length)', 'El original no ha cambiado.'],
      ],
      salida: ['20, 40, 60', '10 euros', '3'],
    },
    {
      id: 'filter', titulo: 'filter', fuente: `${MDN}filter`,
      concepto: 'filter crea un array nuevo solo con los elementos que cumplen la condición.',
      lineas: [
        ['const edades = [12, 25, 17, 40]', 'El array original.'],
        ['const adultos = edades.filter((e) => e >= 18)', 'Se quedan los que devuelven true.'],
        ['const menores = edades.filter((e) => e < 18)', 'La condición contraria.'],
        ['console.log(adultos.join(" "))', 'Los mayores de edad.'],
        ['console.log(menores.length)', 'Cuántos menores hay.'],
      ],
      salida: ['25 40', '2'],
    },
    {
      id: 'find', titulo: 'find', fuente: `${MDN}find`,
      concepto: 'find devuelve el primer elemento que cumple la condición, o undefined si no hay ninguno.',
      lineas: [
        ['const users = [', 'Un array de objetos: lo más normal en una app.'],
        ['  { id: 1, name: "Ana" },', 'Cada objeto agrupa datos con nombre.'],
        ['  { id: 2, name: "Luis" }', 'El segundo usuario.'],
        [']', 'Cierra el array.'],
        ['const user = users.find((u) => u.id === 2)', 'Busca el usuario con id 2.'],
        ['console.log(user.name)', 'Con el punto se lee un dato del objeto.'],
        ['const nadie = users.find((u) => u.id === 9)', 'No existe ninguno con id 9.'],
        ['console.log(nadie)', 'Por eso sale undefined.'],
      ],
      salida: ['Luis', 'undefined'],
    },
    {
      id: 'jefe-arrays', titulo: 'JEFE · El carrito', fuente: `${MDN}reduce`, jefe: true,
      concepto: 'reduce recorre el array y lo convierte en un solo valor, arrastrando el resultado anterior.',
      lineas: [
        ['const carrito = [', 'Los productos del carrito.'],
        ['  { name: "Raton", price: 20, units: 2 },', 'Dos ratones de 20.'],
        ['  { name: "Cable", price: 5, units: 3 },', 'Tres cables de 5.'],
        ['  { name: "Monitor", price: 150, units: 0 }', 'Cero monitores: no cuenta.'],
        [']', 'Cierra el array.'],
        ['const total = carrito', 'Los métodos se pueden encadenar, uno por línea.'],
        ['  .filter((item) => item.units > 0)', 'Quita los productos sin unidades.'],
        ['  .map((item) => item.price * item.units)', 'Convierte cada producto en su importe.'],
        ['  .reduce((sum, n) => sum + n, 0)', 'Los suma todos. El 0 es el valor inicial.'],
        ['console.log("Total: " + total)', '40 + 15.'],
      ],
      salida: ['Total: 55'],
    },
  ],
}
