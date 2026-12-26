// Una línea de código con sus colores.
import { colorear } from '../lib/colorear'

export function Codigo({ texto }: { texto: string }) {
  return <code>{colorear(texto).map((trozo, i) => <span key={i} className={`t-${trozo.tipo}`}>{trozo.texto}</span>)}</code>
}
