import { expect, test } from '@playwright/test'

test('los planetas reaccionan al ratón y se eligen con clic o con flechas', async ({ page }) => {
  const errores: string[] = []
  page.on('pageerror', (e) => errores.push(e.message))
  await page.goto('/')
  await page.getByRole('button', { name: /Jugar/ }).click()
  const selva = page.getByRole('button', { name: /Selva/ })
  const ficha = selva.locator('.planeta-ficha')
  await expect(ficha).toHaveCSS('opacity', '0')
  await selva.hover()
  await expect(ficha).toHaveCSS('opacity', '1')
  await expect(selva.locator('.planeta-cuerpo')).toHaveCSS('scale', '1.16')
  await selva.click()
  await expect(selva).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('button', { name: /Desierto/ })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.planeta img')).toHaveCount(5)
  expect(await page.locator('.planeta img').evaluateAll((imagenes) => imagenes.every((imagen) => imagen instanceof HTMLImageElement && imagen.naturalWidth > 0))).toBe(true)
  expect(errores).toEqual([])
})
