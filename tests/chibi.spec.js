import { expect, test } from '@playwright/test';

const characterFrame = 'iframe[title="Interactive 3D chibi character"]';

test.describe('Portfolio 3D character', () => {
  test('homepage has a valid primary heading and accessible character frame', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('main h1')).toHaveText('Ya-wen Wu');
    await expect(page.locator(characterFrame)).toHaveAttribute('title', 'Interactive 3D chibi character');
  });

  test('homepage displays the 3D character and WebGL canvas', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));

    await page.goto('/');
    const iframe = page.locator(characterFrame);
    await expect(iframe).toBeVisible();

    const character = page.frameLocator(characterFrame);
    // The status badge is intentionally empty on initial load; it updates after a user selects an action.
    await expect(character.locator('canvas')).toBeVisible();

    const canvasSize = await character.locator('canvas').evaluate(canvas => {
      const rect = canvas.getBoundingClientRect();
      return { width: rect.width, height: rect.height, backingWidth: canvas.width, backingHeight: canvas.height };
    });
    expect(canvasSize.width).toBeGreaterThan(0);
    expect(canvasSize.height).toBeGreaterThan(0);
    expect(canvasSize.backingWidth).toBeGreaterThan(0);
    expect(canvasSize.backingHeight).toBeGreaterThan(0);
    expect(pageErrors).toEqual([]);
  });

  test('all character action controls respond', async ({ page }) => {
    await page.goto('/');
    const character = page.frameLocator(characterFrame);
    await expect(character.locator('canvas')).toBeVisible();

    for (const action of ['walk', 'wave', 'jump', 'turn', 'idle']) {
      const button = character.locator(`button[data-action="${action}"]`);
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(character.locator('#status')).toContainText(action.toUpperCase());
    }
  });

  test('character remains inside the mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const iframe = page.locator(characterFrame);
    await expect(iframe).toBeVisible();
    const bounds = await iframe.evaluate(element => {
      const rect = element.getBoundingClientRect();
      return { left: rect.left, right: rect.right, width: rect.width, height: rect.height };
    });
    expect(bounds.width).toBeGreaterThan(0);
    expect(bounds.height).toBeGreaterThan(0);
    expect(bounds.left).toBeGreaterThanOrEqual(0);
    expect(bounds.right).toBeLessThanOrEqual(375);
    const character = page.frameLocator(characterFrame);
    await expect(character.locator('canvas')).toBeVisible();
  });

  test('character remains visible at a desktop viewport', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const iframe = page.locator(characterFrame);
    await expect(iframe).toBeVisible();
    await expect(page.frameLocator(characterFrame).locator('canvas')).toBeVisible();
  });
});
