// Mundo 1: JavaScript básico.
import type { Mundo } from '../../types/juego'

const MDN = 'https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/'

export const basico: Mundo = {
  id: 'basico', nombre: 'Glaciar JS', resumen: 'Variables, funciones e if', icono: '❄️', tema: 'hielo',
  niveles: [
    {
      id: 'variables', titulo: 'Variables', fuente: `${MDN}Statements/const`,
      concepto: 'const guarda un valor que no se puede reasignar. let guarda uno que sí puede cambiar.',
      lineas: [
        ['const nombre = "Oscar"', 'const crea una variable que no se puede reasignar. El texto va entre comillas.'],
        ['let puntos = 10', 'let crea una variable que sí podrá cambiar.'],
        ['puntos = puntos + 5', 'Coge el valor que había (10), suma 5 y lo guarda otra vez.'],
        ['const activo = true', 'true y false son booleanos: solo hay verdadero o falso.'],
        ['console.log(nombre)', 'console.log muestra el valor en la consola.'],
        ['console.log(puntos, activo)', 'Se pueden mostrar varios valores separados por comas.'],
      ],
      salida: ['Oscar', '15 true'],
    },
    {
      id: 'funciones', titulo: 'Funciones', fuente: `${MDN}Statements/function`,
      concepto: 'function crea una función con nombre. return termina la función y devuelve un valor.',
      lineas: [
        ['function sumar(a, b) {', 'Crea la función sumar. a y b son los parámetros: los datos que recibe.'],
        ['  return a + b', 'return devuelve el resultado y termina la función.'],
        ['}', 'Cierra la función.'],
        ['function saludar(nombre) {', 'Otra función, esta vez con un solo parámetro.'],
        ['  return "Hola " + nombre', 'El signo + también une textos.'],
        ['}', 'Cierra la función.'],
        ['console.log(sumar(4, 6))', 'Llama a sumar con 4 y 6, y muestra lo que devuelve.'],
        ['console.log(saludar("Oscar"))', 'Llama a saludar y muestra el texto que devuelve.'],
      ],
      salida: ['10', 'Hola Oscar'],
    },
    {
      id: 'flecha', titulo: 'Funciones flecha', fuente: `${MDN}Functions/Arrow_functions`,
      concepto: 'La función flecha => es una forma más corta de escribir una función.',
      lineas: [
        ['const doble = (n) => n * 2', 'Sin llaves, devuelve el resultado directamente: no hace falta return.'],
        ['const esMayor = (edad) => edad >= 18', 'La comparación devuelve true o false.'],
        ['const precio = (base) => {', 'Con llaves puedes escribir varias líneas.'],
        ['  const iva = base * 0.21', 'Una variable que solo existe dentro de la función.'],
        ['  return base + iva', 'Con llaves, el return es obligatorio.'],
        ['}', 'Cierra la función.'],
        ['console.log(doble(8))', 'Llama a doble con 8.'],
        ['console.log(esMayor(35))', '35 es mayor o igual que 18: true.'],
        ['console.log(precio(100))', '100 más el 21 %.'],
      ],
      salida: ['16', 'true', '121'],
    },
    {
      id: 'if', titulo: 'if y else', fuente: `${MDN}Statements/if...else`,
      concepto: 'if ejecuta su bloque cuando la condición es verdadera. Si es falsa, se ejecuta el else.',
      lineas: [
        ['const vidas = 2', 'El dato que vamos a comprobar.'],
        ['if (vidas === 0) {', '=== compara si los dos valores son iguales, también en tipo.'],
        ['  console.log("Fin del juego")', 'Solo se ejecuta si vidas es 0.'],
        ['} else if (vidas < 3) {', 'Si lo anterior era falso, prueba esta otra condición.'],
        ['  console.log("Cuidado")', '2 es menor que 3, así que se ejecuta esta línea.'],
        ['} else {', 'Si ninguna condición se cumple, entra aquí.'],
        ['  console.log("Todo bien")', 'Se ejecutaría con 3 vidas o más.'],
        ['}', 'Cierra el else.'],
      ],
      salida: ['Cuidado'],
    },
    {
      id: 'jefe-basico', titulo: 'JEFE · El calificador', fuente: `${MDN}Statements/return`, jefe: true,
      concepto: 'Mezcla de todo el mundo 1: una función que decide con if y devuelve con return.',
      lineas: [
        ['function calificar(nota) {', 'Recibe la nota como parámetro.'],
        ['  if (nota >= 9) {', 'Primero comprueba la condición más exigente.'],
        ['    return "Sobresaliente"', 'return sale de la función: lo de abajo ya no se ejecuta.'],
        ['  }', 'Cierra el if.'],
        ['  if (nota >= 5) {', 'Solo llega aquí si la nota es menor que 9.'],
        ['    return "Aprobado"', 'Entre 5 y 8,99.'],
        ['  }', 'Cierra el if.'],
        ['  return "Suspenso"', 'Si no ha salido antes, está suspenso. No hace falta else.'],
        ['}', 'Cierra la función.'],
        ['const notas = calificar(8)', 'Guarda en una variable lo que devuelve la función.'],
        ['console.log(notas)', '8 no llega a 9, pero sí a 5.'],
        ['console.log(calificar(3))', '3 no cumple ninguna condición.'],
      ],
      salida: ['Aprobado', 'Suspenso'],
    },
  ],
}
