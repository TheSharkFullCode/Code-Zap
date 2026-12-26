import { expect, test } from '@playwright/test'

test('el reto de memoria se abre al superar la misión y no enseña el código', async ({ page }) => {
  const errores: string[] = []
  page.on('pageerror', (e) => errores.push(e.message))
  const marca = { estrellas: 1, puntos: 1, ppm: 1, precision: 90 }
  await page.goto('/')
  await page.evaluate((datos) => localStorage.setItem('code-zap:progreso', datos), JSON.stringify({ version: 1, dificultad: 'leyenda', marcas: { variables: marca } }))
  await page.reload()
  const abrir = async (nombre: RegExp) => {
    await page.getByRole('button', { name: /Jugar/ }).click()
    await page.getByRole('button', { name: nombre }).click()
  }
  await abrir(/^Funciones \d/)
  await expect(page.getByRole('button', { name: /Reto de memoria/ })).toBeDisabled()
  await page.reload()
  await abrir(/^Variables/)
  await page.getByRole('button', { name: /Reto de memoria/ }).click()
  await expect(page.locator('.batalla')).toHaveAttribute('data-fase', 'jugando', { timeout: 20_000 })
  await expect(page.locator('.codigo-panel li').first()).toHaveText(/🧠/)
  expect(errores).toEqual([])
})
