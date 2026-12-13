import { test, expect, Locator, Page } from '@uq/pw/test';
import { assertAccessibility } from '@uq/pw/lib/axe';
import locale from '../../../../src/modules/Pages/Admin/Membership/membershipAdmin.locale';

// When the applications or the types can't load, each admin screen shows an error alert with a Try again button.
// The message is long, so the button's label must stay on one line beside it rather than wrapping.

const ADMIN = 'uqpkopit';

// Whether the page has grown wider than the window, which would mean a horizontal scrollbar.
const overflowsWindow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

// How many lines a button's label is drawn on.
const lineCount = (button: Locator) =>
    button.evaluate(element => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const tops = new Set(Array.from(range.getClientRects()).map(rect => Math.round(rect.top)));
        return tops.size;
    });

test.describe('Membership admin load errors', () => {
    for (const width of [1280, 768, 375]) {
        test(`the applications list keeps Try again on one line at ${width}px`, async ({ page }) => {
            await page.setViewportSize({ width, height: 900 });
            await page.goto(`/admin/membership?user=${ADMIN}&responseType=membershipLoadError`);

            const alert = page.getByTestId('membership-list-error');
            await expect(alert).toContainText(locale.list.loadFailed);
            const retry = page.getByTestId('membership-retry');
            await expect(retry).toHaveText(locale.list.retry);
            expect(await lineCount(retry)).toBe(1);
            expect(await overflowsWindow(page)).toBe(false);
        });

        test(`the settings screen keeps Try again on one line at ${width}px`, async ({ page }) => {
            await page.setViewportSize({ width, height: 900 });
            await page.goto(`/admin/membership/settings?user=${ADMIN}&responseType=membershipLoadError`);

            const alert = page.getByTestId('membership-settings-error');
            await expect(alert).toContainText(locale.settings.loadFailed);
            const retry = page.getByTestId('membership-settings-retry');
            await expect(retry).toHaveText(locale.settings.retry);
            expect(await lineCount(retry)).toBe(1);
            expect(await overflowsWindow(page)).toBe(false);
        });
    }

    test('the load error is accessible', async ({ page }) => {
        await page.goto(`/admin/membership?user=${ADMIN}&responseType=membershipLoadError`);
        await expect(page.getByTestId('membership-list-error')).toBeVisible();
        await assertAccessibility(page, '[data-testid="membership-list-error"]');
    });
});
