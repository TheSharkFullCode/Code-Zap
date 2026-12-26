// Vigila si el ordenador va justo. Si los fotogramas tardan, avisa para dibujar menos y que no se quede pegado.
const LENTO_MS = 24
const MUESTRA = 45
/** Un parón suelto (otra ventana, una carga) no cuenta. */
const PARON_MS = 250

export class Calidad {
  private suma = 0
  private cuenta = 0
  /** Se queda en baja: subir y bajar todo el rato se notaría más. */
  baja = false

  medir(ms: number): void {
    if (this.baja || ms > PARON_MS) return
    this.suma += ms
    if (++this.cuenta < MUESTRA) return
    this.baja = this.suma / this.cuenta > LENTO_MS
    this.suma = 0
    this.cuenta = 0
  }
}
