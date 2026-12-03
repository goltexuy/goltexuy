import { expect, test } from '@playwright/test';

test.describe('Flujo catálogo -> carrito -> checkout WhatsApp-first', () => {
  test('permite añadir un producto desde /catalogo, abrir el drawer y continuar hacia WhatsApp', async ({
    page,
  }) => {
    await page.goto('/catalogo');

    const firstBuyButton = page.getByRole('button', { name: 'Comprar' }).first();
    await expect(firstBuyButton).toBeVisible();
    await firstBuyButton.click();

    const cartDrawer = page.getByRole('dialog', { name: 'Tu carrito' });
    await expect(cartDrawer).toBeVisible();

    const checkoutButton = cartDrawer.getByRole('button', {
      name: 'Finalizar compra ahora',
    });
    await expect(checkoutButton).toBeVisible();
    await checkoutButton.click();

    await expect(page).toHaveURL(/\/checkout/, { timeout: 15_000 });
    await expect(
      page.getByText(/stock y talle por WhatsApp/i).first()
    ).toBeVisible();
  });
});
