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

async function abrirMision(page: Page, planeta: RegExp, nombre: string): Promise<void> {
  await page.goto('/')
  await page.getByRole('button', { name: /Comandante/ }).click()
  await page.getByRole('button', { name: /Jugar/ }).click()
  await page.getByRole('button', { name: planeta }).click()
  await page.getByRole('button', { name: nombre }).click()
}

test('ganar un nivel guarda las estrellas y abre el siguiente', async ({ page }) => {
  const errores: string[] = []
  page.on('pageerror', (e) => errores.push(e.message))
  await abrirMision(page, /Glaciar/, 'Variables')
  await page.getByRole('button', { name: /Defender/ }).click()
  await defender(page)
  await expect(page.getByRole('heading', { name: /Misión cumplida/ })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText('15 true')).toBeVisible()
  await expect(page.getByText('¡Nuevo récord!')).toBeVisible()
  await page.getByRole('button', { name: 'Salir' }).click()
  await page.reload()
  await page.getByRole('button', { name: /Jugar/ }).click()
  await expect(page.getByRole('button', { name: /Funciones \d/ })).toBeEnabled()
  await expect(page.getByRole('button', { name: /if y else/ })).toBeDisabled()
  expect(errores).toEqual([])
})

test('Escape pausa y el juego no avanza', async ({ page }) => {
  await abrirMision(page, /Estación/, 'Tu primer componente')
  await page.getByRole('button', { name: /Defender/ }).click()
  await expect(page.locator('.batalla')).toHaveAttribute('data-fase', 'jugando', { timeout: 20_000 })
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Pausa' })).toBeVisible()
  await page.keyboard.press('x')
  await expect(page.getByText('0%')).toBeVisible()
  await page.getByRole('button', { name: 'Salir' }).click()
  await expect(page.getByRole('heading', { name: 'Elige planeta' })).toBeVisible()
})

test('entrenamiento de dedos arranca sin datos', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Entrenar dedos/ }).click()
  await expect(page.getByText('Todavía no hay teclas flojas')).toBeVisible()
  await page.getByRole('button', { name: /Entrenar ahora/ }).click()
  await expect(page.locator('.batalla')).toHaveAttribute('data-fase', 'jugando', { timeout: 20_000 })
})

test('la supervivencia se pierde al no escribir y guarda el récord', async ({ page }) => {
  test.setTimeout(180_000)
  await page.goto('/')
  await page.getByRole('button', { name: /Comandante/ }).click()
  await page.getByRole('button', { name: /Forajido/ }).click()
  await page.getByRole('button', { name: /Supervivencia/ }).click()
  const batalla = page.locator('.batalla')
  await expect(batalla).toHaveAttribute('data-fase', 'jugando', { timeout: 20_000 })
  for (let i = 0; i < 60; i++) {
    const letra = await batalla.getAttribute('data-letra')
    if (letra) await page.keyboard.press(letra === ' ' ? 'Space' : letra)
    else await page.waitForTimeout(50)
  }
  await expect(page.getByRole('heading', { name: /Hasta aquí/ })).toBeVisible({ timeout: 150_000 })
  await page.getByRole('button', { name: 'Salir' }).click()
  await expect(page.getByText(/Récord:/)).toBeVisible()
  await expect(page.getByRole('button', { name: /Forajido/ })).toHaveAttribute('aria-pressed', 'true')
})

test('la canción favorita suena en la batalla y se puede cambiar', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: '🎵 Música' }).click()
  await page.getByRole('button', { name: 'Me gusta El carrusel maldito' }).click()
  await page.getByRole('button', { name: /Mis favoritas/ }).click()
  await page.getByRole('button', { name: /Inicio/ }).click()
  await page.getByRole('button', { name: /Supervivencia/ }).click()
  await expect(page.locator('.batalla')).toHaveAttribute('data-fase', 'jugando', { timeout: 20_000 })
  const suena = page.locator('.tocadiscos > span').first()
  await expect(suena).toHaveText(/El carrusel maldito/)
  await page.getByRole('button', { name: 'Cambiar de canción' }).click()
  await expect(suena).not.toHaveText(/El carrusel maldito/)
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').getByRole('button', { name: 'Cambiar de canción' }).click()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('con mayúsculas, la minúscula cuenta como fallo', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Con mayúsculas/ }).click()
  await page.getByRole('button', { name: /Supervivencia/ }).click()
  const batalla = page.locator('.batalla')
  await expect(batalla).toHaveAttribute('data-fase', 'jugando', { timeout: 20_000 })
  for (let i = 0; i < 400; i++) {
    const letra = await batalla.getAttribute('data-letra')
    if (letra && letra !== letra.toLowerCase()) {
      // Tras un rayo en cadena hay casi un segundo sin castigo: se espera a que pase.
      await page.waitForTimeout(900)
      if (await batalla.getAttribute('data-letra') !== letra) continue
      await page.keyboard.press(letra.toLowerCase())
      await page.waitForTimeout(250)
      // Si otro cometa empezaba por esa minúscula, la letra pedida cambia y se sigue buscando.
      if (await batalla.getAttribute('data-letra') !== letra) continue
      await expect(page.locator('.dato', { hasText: 'Precisión' })).not.toHaveText(/100%/)
      await page.keyboard.press(letra)
      return
    }
    if (letra) await page.keyboard.press(letra)
    else await page.waitForTimeout(40)
  }
  throw new Error('no ha salido ninguna mayúscula')
})
