import ts from 'typescript'
import { describe, expect, it } from 'vitest'
import { colorear } from '../../lib/colorear'
import { buscarTecla } from '../../lib/teclas'
import { sacarPalabras } from '../../lib/palabras'
import { trocearLinea } from '../../lib/trocear'
import { MUNDOS, siguienteNivel } from './index'

const niveles = MUNDOS.flatMap((mundo) => mundo.niveles)
const codigoDe = (lineas: readonly (readonly [string, string])[]) => lineas.map(([codigo]) => codigo).join('\n')

describe('contenido', () => {
  it('los ids no se repiten y cada mundo acaba en jefe', () => {
    expect(new Set(niveles.map((n) => n.id)).size).toBe(niveles.length)
    for (const mundo of MUNDOS) expect(mundo.niveles.map((n) => Boolean(n.jefe)).indexOf(true)).toBe(mundo.niveles.length - 1)
  })
  it('siguienteNivel pasa de mundo y termina en null', () => {
    expect(siguienteNivel('jefe-basico')).toBe('for')
    expect(siguienteNivel('jefe-proyectos')).toBeNull()
  })
  it.each(niveles.filter((n) => n.salida))('$id: el código da la salida que dice', ({ lineas, salida }) => {
    const consola: string[] = []
    const falsa = { log: (...datos: unknown[]) => consola.push(datos.map(String).join(' ')) }
    new Function('console', codigoDe(lineas))(falsa)
    expect(consola).toEqual(salida)
  })
  it.each(niveles)('$id: compila sin errores de sintaxis', ({ lineas }) => {
    const { diagnostics } = ts.transpileModule(codigoDe(lineas), {
      reportDiagnostics: true, fileName: 'nivel.jsx',
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, allowJs: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
    })
    expect(diagnostics).toEqual([])
  })
  it.each(niveles)('$id: se escribe con el teclado español y sin teclas muertas', ({ lineas }) => {
    for (const letra of codigoDe(lineas).replaceAll('\n', '')) {
      expect('`´^¨~', letra).not.toContain(letra)
      expect(buscarTecla(letra), letra).not.toBeNull()
    }
  })
  it.each(niveles)('$id: en modo palabras solo hay letras y se reconstruye el código', ({ lineas }) => {
    const piezas = sacarPalabras(lineas)
    expect(piezas.map((p) => p.id)).toEqual(piezas.map((_, i) => i))
    for (const { texto } of piezas) expect(texto).toMatch(/^[A-Za-z]{2,15}$/)
    lineas.forEach(([codigo], linea) => {
      const suyas = piezas.filter((p) => p.linea === linea)
      if (suyas.length > 0) expect(suyas.map((p) => p.antes + p.texto + (p.despues ?? '')).join('')).toBe(codigo)
    })
  })
  it.each(niveles)('$id: las piezas y los colores reconstruyen la línea exacta', ({ lineas }) => {
    for (const [codigo] of lineas) {
      const piezas = trocearLinea(codigo)
      expect(piezas.map((p) => p.antes + p.texto).join('')).toBe(codigo)
      expect(colorear(codigo).map((t) => t.texto).join('')).toBe(codigo)
      for (const { texto } of piezas) expect(texto.length, texto).toBeLessThanOrEqual(26)
    }
  })
})
