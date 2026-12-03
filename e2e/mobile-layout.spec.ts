import { expect, test } from '@playwright/test';

const MOBILE_VIEWPORT = { width: 360, height: 800 };

test.describe('Auditoría Mobile Hallmark (360x800)', () => {
  test.use({ viewport: MOBILE_VIEWPORT });

  for (const route of ['/', '/catalogo', '/checkout', '/contacto']) {
    test(`sin desborde horizontal en ${route}`, async ({ page }) => {
      await page.goto(route);
      await page.waitForLoadState('domcontentloaded');

      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));

      expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
    });
  }
});
