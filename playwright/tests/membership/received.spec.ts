import { test, expect } from '@uq/pw/test';
import { assertAccessibility } from '@uq/pw/lib/axe';
import { default as locale } from '../../../src/modules/Pages/Membership/membership.locale';

const { received } = locale;

// The received page after an application is submitted. The record normally arrives from the submit that reached
// this page. On a reload or a bookmarked link the page reads it back through the API's open received route,
// which answers only while the application is unconfirmed. A paying applicant who hasn't paid gets their
// payment link back, and one who has paid doesn't. Once staff have processed the application the route
// refuses it, and the page reassures the applicant and gives them the reference to quote.

const HOSPITAL = '00000000-0000-0000-0000-000000000105';
const PAID = '00000000-0000-0000-0000-000000000101';
const FAILED_PAYMENT = '00000000-0000-0000-0000-000000000106';
const CONFIRMED = '00000000-0000-0000-0000-000000000102';

test.describe('Membership received', () => {
    test('an applicant of a free type who reloads is told what happens next, with nothing to pay', async ({ page }) => {
        await page.goto(`/membership/received/${HOSPITAL}?user=public`);

        await expect(page.getByTestId('membership-received-notified')).toBeVisible();
        await expect(page.getByTestId('membership-received-load-error')).toHaveCount(0);
        await expect(page.getByTestId('membership-received-payment')).toHaveCount(0);
    });

    // A reload is also what Back from UQ Payments does when the browser doesn't restore the page from its
    // cache, so the page offers the button rather than sending the applicant straight back to the gateway.
    test('an applicant whose payment failed who reloads is offered Pay now, which takes them to pay', async ({
        page,
    }) => {
        await page.goto(`/membership/received/${FAILED_PAYMENT}?user=public`);

        const payNow = page.getByTestId('membership-received-pay');
        await expect(payNow).toBeEnabled();
        await expect(page).toHaveURL(new RegExp(`/membership/received/${FAILED_PAYMENT}`));

        await payNow.click();

        await expect(page).toHaveURL(
            new RegExp(`/membership/paymentconfirmation\\?UQ_LIB_ID=${FAILED_PAYMENT}&.*MembershipCode=COM`),
        );
    });

    test('an applicant who has paid who reloads is not offered a second payment', async ({ page }) => {
        await page.goto(`/membership/received/${PAID}?user=public`);

        await expect(page.getByTestId('membership-received-payment')).toBeVisible();
        await expect(page.getByTestId('membership-received-load-error')).toHaveCount(0);
        await expect(page.getByTestId('membership-received-pay')).toHaveCount(0);
        await expect(page).toHaveURL(new RegExp(`/membership/received/${PAID}`));

        // The page can't tell a paid applicant from a missing link, so the wording holds either way and offers
        // AskUs with the reference.
        const notice = page.getByTestId('membership-received-no-payment-url');
        await expect(notice).toContainText(received.noPaymentLink.paid);
        await expect(notice).toContainText(received.noPaymentLink.unpaid);
        await expect(notice.getByTestId('membership-received-reference')).toContainText(PAID);
        await expect(notice.getByTestId('membership-received-askus')).toHaveAttribute('href', new RegExp(PAID));
    });

    test('the paid applicant notice meets accessibility requirements', async ({ page }) => {
        await page.goto(`/membership/received/${PAID}?user=public`);
        await expect(page.getByTestId('membership-received-no-payment-url')).toBeVisible();

        await assertAccessibility(page, '[data-testid="membership-received"]');
    });

    test('reassures an applicant whose application has been processed, and gives them the reference to quote', async ({
        page,
    }) => {
        await page.goto(`/membership/received/${CONFIRMED}?user=public`);
        await expect(page.getByTestId('membership-received')).toBeVisible();

        // The received route refuses an application that isn't unconfirmed any more. The page says the
        // application is safe rather than looking broken.
        const fallback = page.getByTestId('membership-received-load-error');
        await expect(fallback).toBeVisible();
        await expect(fallback.getByTestId('membership-received-reference')).toContainText(CONFIRMED);
        await expect(fallback).toContainText(received.loadFailed.explain);

        // It never tells them the application or the payment failed - neither did.
        await expect(fallback).not.toContainText(/fail|unsuccessful/i);

        // The way to reach AskUs carries the reference with it.
        const askUs = page.getByTestId('membership-received-askus');
        await expect(askUs).toHaveAttribute('href', /mailto:askus@library\.uq\.edu\.au/);
        await expect(askUs).toHaveAttribute('href', new RegExp(CONFIRMED));
    });

    test('the refused receipt meets accessibility requirements', async ({ page }) => {
        await page.goto(`/membership/received/${CONFIRMED}?user=public`);
        await expect(page.getByTestId('membership-received-load-error')).toBeVisible();

        await assertAccessibility(page, '[data-testid="membership-received"]');
    });
});
