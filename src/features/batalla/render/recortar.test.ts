import { describe, expect, it } from 'vitest'
import { buscarDibujos, quitarFondo } from './recortar'

/** Convierte un dibujo de letras en píxeles: . fondo blanco, # negro, o blanco de dentro. */
function pintar(filas: string[]): [Uint8ClampedArray, number, number] {
  const datos = new Uint8ClampedArray(filas.join('').length * 4)
  ;[...filas.join('')].forEach((letra, i) => datos.set(letra === '#' ? [0, 0, 0, 255] : [255, 255, 255, 255], i * 4))
  return [datos, filas[0].length, filas.length]
}

describe('recortar', () => {
  it('quita el fondo pero respeta el blanco de dentro del dibujo', () => {
    const [datos, ancho, alto] = pintar(['.....', '.###.', '.#o#.', '.###.', '.....'])
    quitarFondo(datos, ancho, alto)
    expect(datos[3]).toBe(0)
    expect(datos[(2 * ancho + 2) * 4 + 3]).toBe(255)
  })
  it('separa los dibujos de izquierda a derecha y descarta las motas', () => {
    const [datos, ancho, alto] = pintar(['.............#', '..###..####...', '..###..####...', '..###..####...', '..............'])
    quitarFondo(datos, ancho, alto)
    expect(buscarDibujos(datos, ancho, alto)).toEqual([{ x: 2, y: 1, ancho: 3, alto: 3 }, { x: 7, y: 1, ancho: 4, alto: 3 }])
  })
})
