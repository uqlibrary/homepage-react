import { test, expect } from '@uq/pw/test';

test('shows the outdated-browser alert above page content', async ({ page }) => {
    await page.route('**/update.show.min.js', route =>
        route.fulfill({ path: 'node_modules/browser-update/scripts/update.show.min.js' }),
    );

    await page.goto('/#test-bu');

    const alert = page.locator('#old-browser-error');
    await expect(alert).toBeVisible();
    await expect(alert).toContainText('This version of your browser');

    const alertIsTopmost = await alert.evaluate(element => {
        const hitTarget = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2);
        return hitTarget === element || element.contains(hitTarget);
    });
    expect(alertIsTopmost).toBe(true);
});
