import { expect, test, type Page } from '@playwright/test'

/** Escribe la letra que pide el juego hasta que acaba la batalla. */
async function defender(page: Page): Promise<void> {
  const batalla = page.locator('.batalla')
  await expect(batalla).toHaveAttribute('data-fase', 'jugando', { timeout: 20_000 })
  while (await page.locator('.batalla[data-fase="jugando"]').count() > 0) {
    const letra = await batalla.getAttribute('data-letra', { timeout: 2000 }).catch(() => null)
    if (letra) await page.keyboard.press(letra === ' ' ? 'Space' : letra)
    else await page.waitForTimeout(40)
  }
}

async function abrirMision(page: Page, nombre: string): Promise<void> {
  await page.goto('/')
  await page.getByRole('button', { name: /Comandante/ }).click()
  await page.getByRole('button', { name: /Jugar/ }).click()
  await page.getByRole('button', { name: nombre }).click()
}

test('ganar un nivel guarda las estrellas y abre el siguiente', async ({ page }) => {
  const errores: string[] = []
  page.on('pageerror', (e) => errores.push(e.message))
  await abrirMision(page, 'Variables')
  await page.getByRole('button', { name: /Defender/ }).click()
  await defender(page)
  await expect(page.getByRole('heading', { name: /Misión cumplida/ })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText('15 true')).toBeVisible()
  await page.getByRole('button', { name: 'Salir' }).click()
  await page.reload()
  await page.getByRole('button', { name: /Jugar/ }).click()
  await expect(page.getByRole('button', { name: /Funciones \d/ })).toBeEnabled()
  await expect(page.getByRole('button', { name: /if y else/ })).toBeDisabled()
  expect(errores).toEqual([])
})

test('Escape pausa y el juego no avanza', async ({ page }) => {
  await abrirMision(page, 'Tu primer componente')
  await page.getByRole('button', { name: /Defender/ }).click()
  await expect(page.locator('.batalla')).toHaveAttribute('data-fase', 'jugando', { timeout: 20_000 })
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Pausa' })).toBeVisible()
  await page.keyboard.press('x')
  await expect(page.getByText('0%')).toBeVisible()
  await page.getByRole('button', { name: 'Salir' }).click()
  await expect(page.getByRole('heading', { name: 'Elige tu misión' })).toBeVisible()
})

test('entrenamiento de dedos arranca sin datos', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Entrenar dedos/ }).click()
  await expect(page.getByText('Todavía no hay teclas flojas')).toBeVisible()
  await page.getByRole('button', { name: /Entrenar ahora/ }).click()
  await expect(page.locator('.batalla')).toHaveAttribute('data-fase', 'jugando', { timeout: 20_000 })
})
