// Chispas, humo, pedazos, ondas y textos que flotan.
export interface Punto { x: number; y: number }
interface Particula extends Punto { vx: number; vy: number; vida: number; dura: number; r: number; color: string; clase: 'chispa' | 'niebla' | 'trozo'; dibujo?: HTMLCanvasElement }
interface Onda extends Punto { r: number; hasta: number; vida: number; dura: number; color: string }
interface Cartel extends Punto { texto: string; vida: number; color: string; tamano: number }

const MAX_PARTICULAS = { alta: 1100, baja: 320 } as const
const DURA_CARTEL = 1.1

export class Particulas {
  private lista: Particula[] = []
  private ondas: Onda[] = []
  private carteles: Cartel[] = []
  private maximo: number = MAX_PARTICULAS.alta

  aligerar(): void {
    this.maximo = MAX_PARTICULAS.baja
  }

  private echar(p: Punto, cuantas: number, fuerza: number, resto: Pick<Particula, 'clase' | 'r' | 'color' | 'dura' | 'dibujo'>): void {
    for (let i = 0; i < cuantas && this.lista.length < this.maximo; i++) {
      const angulo = Math.random() * Math.PI * 2
      const v = fuerza * (0.25 + Math.random() * 0.85)
      const dura = resto.dura * (0.6 + Math.random() * 0.7)
      this.lista.push({ ...resto, x: p.x, y: p.y, vx: Math.cos(angulo) * v, vy: Math.sin(angulo) * v, vida: dura, dura, r: resto.r * (0.5 + Math.random()) })
    }
  }

  impacto(p: Punto, color: string): void {
    this.echar(p, 7, 210, { clase: 'chispa', r: 1.6, color, dura: 0.28 })
  }

  /** pedazos: los dibujos de la roca que se rompe. Sin ellos, saltan trozos grises. */
  explosion(p: Punto, color: string, pedazos: readonly HTMLCanvasElement[] = [], fuerza = 1): void {
    this.echar(p, 34 * fuerza, 480 * fuerza, { clase: 'chispa', r: 2.2, color: '#ffe9b0', dura: 0.6 })
    this.echar(p, 20 * fuerza, 300 * fuerza, { clase: 'chispa', r: 2.8, color, dura: 0.8 })
    this.echar(p, 5 * fuerza, 60 * fuerza, { clase: 'niebla', r: 24 * fuerza, color: '#3a3440', dura: 1.3 })
    if (pedazos.length === 0) this.echar(p, 12 * fuerza, 230 * fuerza, { clase: 'trozo', r: 6 * fuerza, color: '#6b5a55', dura: 1.1 })
    for (const dibujo of pedazos) this.echar(p, 1, 390 * fuerza, { clase: 'trozo', r: 17 * fuerza, color, dura: 1.7, dibujo })
    for (const dibujo of pedazos) this.echar(p, 3, 560 * fuerza, { clase: 'trozo', r: 8 * fuerza, color, dura: 1.4, dibujo })
    for (const dibujo of pedazos) this.echar(p, 5, 760 * fuerza, { clase: 'trozo', r: 3.4 * fuerza, color, dura: 1.1, dibujo })
    this.onda(p, 125 * fuerza, 0.42, color)
  }

  humo(p: Punto): void {
    this.echar(p, 1, 16, { clase: 'niebla', r: 8, color: '#c9d4e6', dura: 0.95 })
  }

  onda(p: Punto, hasta: number, dura: number, color: string): void {
    this.ondas.push({ ...p, r: 6, hasta, vida: dura, dura, color })
  }

  cartel(p: Punto, texto: string, color: string, tamano = 22): void {
    this.carteles.push({ ...p, texto, color, tamano, vida: DURA_CARTEL })
  }

  avanzar(dt: number): void {
    for (const p of this.lista) {
      p.vida -= dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vx *= 1 - 1.9 * dt
      p.vy = p.vy * (1 - 1.9 * dt) + (p.clase === 'niebla' ? -46 : 330) * dt
    }
    this.lista = this.lista.filter((p) => p.vida > 0)
    for (const grupo of [this.ondas, this.carteles]) for (const x of grupo) x.vida -= dt
    this.ondas = this.ondas.filter((x) => x.vida > 0)
    this.carteles = this.carteles.filter((x) => x.vida > 0)
  }

  pintar(ctx: CanvasRenderingContext2D): void {
    for (const p of this.lista) {
      if (p.clase === 'trozo') this.pintarTrozo(ctx, p)
      else if (p.clase === 'niebla') this.pintarNiebla(ctx, p)
    }
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.lineCap = 'round'
    for (const p of this.lista) if (p.clase === 'chispa') this.pintarChispa(ctx, p)
    for (const o of this.ondas) {
      const t = 1 - o.vida / o.dura
      ctx.globalAlpha = (1 - t) * 0.85
      ctx.strokeStyle = o.color
      ctx.lineWidth = 9 * (1 - t) + 1
      ctx.beginPath()
      ctx.arc(o.x, o.y, o.r + (o.hasta - o.r) * (1 - (1 - t) ** 3), 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.restore()
  }

  private pintarTrozo(ctx: CanvasRenderingContext2D, p: Particula): void {
    ctx.save()
    ctx.globalAlpha = Math.min(1, (p.vida / p.dura) * 2)
    ctx.translate(p.x, p.y)
    ctx.rotate(p.vida * (p.vx > 0 ? 6 : -6))
    if (p.dibujo) {
      ctx.drawImage(p.dibujo, -p.r * 1.6, -p.r * 1.6, p.r * 3.2, p.r * 3.2)
      ctx.restore()
      return
    }
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.moveTo(-p.r, -p.r * 0.4)
    ctx.lineTo(p.r * 0.3, -p.r)
    ctx.lineTo(p.r, p.r * 0.5)
    ctx.lineTo(-p.r * 0.5, p.r * 0.8)
    ctx.fill()
    ctx.restore()
  }

  private pintarChispa(ctx: CanvasRenderingContext2D, p: Particula): void {
    ctx.globalAlpha = p.vida / p.dura
    ctx.strokeStyle = p.color
    ctx.lineWidth = p.r
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
    ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035)
    ctx.stroke()
  }

  private pintarNiebla(ctx: CanvasRenderingContext2D, p: Particula): void {
    const t = p.vida / p.dura
    const r = p.r * (2.1 - t)
    const nube = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r)
    nube.addColorStop(0, p.color)
    nube.addColorStop(1, 'rgb(0 0 0 / 0%)')
    ctx.globalAlpha = t * 0.34
    ctx.fillStyle = nube
    ctx.beginPath()
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
  }

  /** Los textos van aparte para que ninguna luz los tape. */
  pintarCarteles(ctx: CanvasRenderingContext2D): void {
    ctx.save()
    ctx.textAlign = 'center'
    for (const c of this.carteles) {
      const t = c.vida / DURA_CARTEL
      ctx.globalAlpha = Math.min(1, t * 2)
      ctx.font = `700 ${c.tamano}px 'Space Grotesk', sans-serif`
      ctx.lineWidth = 5
      ctx.strokeStyle = 'rgb(4 7 15 / 80%)'
      ctx.strokeText(c.texto, c.x, c.y - (1 - t) * 46)
      ctx.fillStyle = c.color
      ctx.fillText(c.texto, c.x, c.y - (1 - t) * 46)
    }
    ctx.restore()
  }
}
