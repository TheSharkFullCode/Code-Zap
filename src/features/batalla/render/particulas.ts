// Chispas, humo, fragmentos, ondas, rayos y textos que flotan.
export interface Punto { x: number; y: number }
interface Particula extends Punto { vx: number; vy: number; vida: number; dura: number; r: number; color: string; clase: 'chispa' | 'humo' | 'trozo' }
interface Onda extends Punto { r: number; hasta: number; vida: number; dura: number; color: string }
interface Rayo { desde: Punto; hasta: Punto; vida: number; fuerte: boolean; color: string }
interface Cartel extends Punto { texto: string; vida: number; color: string; tamano: number }

const MAX_PARTICULAS = 700
const DURA_RAYO = 0.13
const DURA_CARTEL = 1.1

export class Particulas {
  private lista: Particula[] = []
  private ondas: Onda[] = []
  private rayos: Rayo[] = []
  private carteles: Cartel[] = []

  private echar(p: Punto, cuantas: number, fuerza: number, resto: Pick<Particula, 'clase' | 'r' | 'color' | 'dura'>): void {
    for (let i = 0; i < cuantas && this.lista.length < MAX_PARTICULAS; i++) {
      const angulo = Math.random() * Math.PI * 2
      const v = fuerza * (0.25 + Math.random() * 0.85)
      const dura = resto.dura * (0.6 + Math.random() * 0.7)
      this.lista.push({ ...resto, x: p.x, y: p.y, vx: Math.cos(angulo) * v, vy: Math.sin(angulo) * v, vida: dura, dura, r: resto.r * (0.5 + Math.random()) })
    }
  }

  impacto(p: Punto, color: string): void {
    this.echar(p, 7, 210, { clase: 'chispa', r: 1.6, color, dura: 0.28 })
  }

  explosion(p: Punto, color: string, fuerza = 1): void {
    this.echar(p, 34 * fuerza, 430 * fuerza, { clase: 'chispa', r: 2.2, color: '#ffe9b0', dura: 0.6 })
    this.echar(p, 20 * fuerza, 270 * fuerza, { clase: 'chispa', r: 2.8, color, dura: 0.75 })
    this.echar(p, 14 * fuerza, 210 * fuerza, { clase: 'trozo', r: 6 * fuerza, color: '#6b5a55', dura: 1 })
    this.echar(p, 12 * fuerza, 75 * fuerza, { clase: 'humo', r: 26 * fuerza, color: '#ff8a3c', dura: 0.7 })
    this.onda(p, 105 * fuerza, 0.42, color)
  }

  onda(p: Punto, hasta: number, dura: number, color: string): void {
    this.ondas.push({ ...p, r: 6, hasta, vida: dura, dura, color })
  }

  rayo(desde: Punto, hasta: Punto, color: string, fuerte: boolean): void {
    this.rayos.push({ desde, hasta, color, fuerte, vida: DURA_RAYO * (fuerte ? 1.8 : 1) })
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
      p.vy = p.vy * (1 - 1.9 * dt) + (p.clase === 'humo' ? -30 : 260) * dt
    }
    this.lista = this.lista.filter((p) => p.vida > 0)
    for (const grupo of [this.ondas, this.rayos, this.carteles]) for (const x of grupo) x.vida -= dt
    this.ondas = this.ondas.filter((x) => x.vida > 0)
    this.rayos = this.rayos.filter((x) => x.vida > 0)
    this.carteles = this.carteles.filter((x) => x.vida > 0)
  }

  pintar(ctx: CanvasRenderingContext2D, brillo: HTMLCanvasElement): void {
    for (const p of this.lista) if (p.clase === 'trozo') this.pintarTrozo(ctx, p)
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.lineCap = 'round'
    for (const p of this.lista) this.pintarLuz(ctx, p, brillo)
    for (const o of this.ondas) {
      const t = 1 - o.vida / o.dura
      ctx.globalAlpha = (1 - t) * 0.85
      ctx.strokeStyle = o.color
      ctx.lineWidth = 9 * (1 - t) + 1
      ctx.beginPath()
      ctx.arc(o.x, o.y, o.r + (o.hasta - o.r) * (1 - (1 - t) ** 3), 0, Math.PI * 2)
      ctx.stroke()
    }
    for (const r of this.rayos) this.pintarRayo(ctx, r, brillo)
    ctx.restore()
    this.pintarCarteles(ctx)
  }

  private pintarTrozo(ctx: CanvasRenderingContext2D, p: Particula): void {
    ctx.save()
    ctx.globalAlpha = Math.min(1, (p.vida / p.dura) * 2)
    ctx.translate(p.x, p.y)
    ctx.rotate(p.vida * (p.vx > 0 ? 8 : -8))
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.moveTo(-p.r, -p.r * 0.4)
    ctx.lineTo(p.r * 0.3, -p.r)
    ctx.lineTo(p.r, p.r * 0.5)
    ctx.lineTo(-p.r * 0.5, p.r * 0.8)
    ctx.fill()
    ctx.restore()
  }

  private pintarLuz(ctx: CanvasRenderingContext2D, p: Particula, brillo: HTMLCanvasElement): void {
    const t = p.vida / p.dura
    if (p.clase === 'chispa') {
      ctx.globalAlpha = t
      ctx.strokeStyle = p.color
      ctx.lineWidth = p.r
      ctx.beginPath()
      ctx.moveTo(p.x, p.y)
      ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035)
      ctx.stroke()
    } else if (p.clase === 'humo') {
      const r = p.r * (1.9 - t)
      ctx.globalAlpha = t * 0.5
      ctx.drawImage(brillo, p.x - r, p.y - r, r * 2, r * 2)
      ctx.globalAlpha = t * 0.35
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.arc(p.x, p.y, r * 0.55, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  private pintarRayo(ctx: CanvasRenderingContext2D, r: Rayo, brillo: HTMLCanvasElement): void {
    const t = Math.min(1, r.vida / DURA_RAYO)
    const grosor = r.fuerte ? 2.1 : 1
    for (const [ancho, alfa, color] of [[20, 0.16, r.color], [9, 0.4, r.color], [3, 1, '#ffffff']] as const) {
      ctx.globalAlpha = alfa * t
      ctx.strokeStyle = color
      ctx.lineWidth = ancho * grosor * (0.5 + t * 0.5)
      ctx.beginPath()
      ctx.moveTo(r.desde.x, r.desde.y)
      ctx.lineTo(r.hasta.x, r.hasta.y)
      ctx.stroke()
    }
    ctx.globalAlpha = t
    for (const [punto, tamano] of [[r.desde, 42], [r.hasta, 74]] as const) {
      const lado = tamano * grosor
      ctx.drawImage(brillo, punto.x - lado / 2, punto.y - lado / 2, lado, lado)
    }
  }

  private pintarCarteles(ctx: CanvasRenderingContext2D): void {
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
