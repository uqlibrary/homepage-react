import { test, expect } from '@uq/pw/test';
import { assertAccessibility } from '@uq/pw/lib/axe';

// Renewing from an emailed link. The link carries the member's id and a one-time code; the form opens
// prefilled from the record they resolve to, with the identity fields locked so a renewal cannot change who
// the member is. The record the mock returns is a paying (community) member, so a successful renewal is
// carried on to the payment gateway's return leg, the same as a fresh paying application.

const RENEWAL_LINK = '/membership/form/community/00000000-0000-0000-0000-000000000009/renew-me-123?user=public';

test.describe('Membership renewal', () => {
    test('opens a renewal prefilled, with identity locked, and submits', async ({ page }) => {
        await page.goto(RENEWAL_LINK);
        await expect(page.getByTestId('membership-form')).toBeVisible();

        // Prefilled from the record the link points at.
        await expect(page.getByTestId('first_name-input')).toHaveValue('Renewing');
        await expect(page.getByTestId('mail-input')).toHaveValue('renewing.member@example.org');

        // Identity is locked so a renewal cannot rewrite who the member is; contact details stay editable.
        await expect(page.getByTestId('first_name-input')).toBeDisabled();
        await expect(page.getByTestId('sn-input')).toBeDisabled();
        await expect(page.getByTestId('mail-input')).toBeEnabled();

        // A renewal keeps the address it already has, so the postcode helper drops away.
        await expect(page.getByTestId('membership-form-postcode-help')).toHaveCount(0);
        await expect(page.getByTestId('membership-form-submit')).toHaveText(/renew membership/i);

        await assertAccessibility(page, '[data-testid="membership-form"]');

        await page.getByTestId('membership-form-submit').click();
        // A community renewal pays, so it is carried on to the gateway return leg with the member's reference and
        // the community payment code.
        await expect(page).toHaveURL(
            /\/membership\/paymentconfirmation\?UQ_LIB_ID=00000000-0000-0000-0000-000000000009&.*MembershipCode=COM/,
        );
    });

    // The renewal is saved as unconfirmed with its payment code, so coming Back from the gateway without paying
    // reads it back with its payment link. The page offers Pay now rather than sending the member straight back
    // to the gateway.
    test('a renewing member who comes Back from the gateway before paying is offered Pay now', async ({ page }) => {
        await page.goto(RENEWAL_LINK);
        await expect(page.getByTestId('membership-form')).toBeVisible();

        // Stand in for UQ Payments, so the member reaches the gateway without the mock recording a payment.
        const gateway = '**/membership/paymentconfirmation**';
        await page.route(gateway, route =>
            route.fulfill({ contentType: 'text/html', body: '<title>UQ Payments</title><h1>UQ Payments</h1>' }),
        );
        await page.getByTestId('membership-form-submit').click();
        await expect(page.getByRole('heading', { name: 'UQ Payments' })).toBeVisible();
        await page.unroute(gateway);

        await page.goBack();

        await expect(page).toHaveURL(/\/membership\/received\/00000000-0000-0000-0000-000000000009/);
        await expect(page.getByTestId('membership-received-pay')).toBeEnabled();
        await expect(page.getByTestId('membership-received-load-error')).toHaveCount(0);

        await page.getByTestId('membership-received-pay').click();
        await expect(page).toHaveURL(
            /\/membership\/paymentconfirmation\?UQ_LIB_ID=00000000-0000-0000-0000-000000000009&.*MembershipCode=COM/,
        );
        await expect(page.getByTestId('membership-payment-thankyou')).toBeVisible();
    });

    test('the renewal acknowledgement page confirms and offers a way back', async ({ page }) => {
        await page.goto('/membership/renewed?user=public');

        await expect(page.getByTestId('membership-renewed')).toBeVisible();
        await expect(page.getByRole('link', { name: /back to uq library home page/i })).toBeVisible();

        await assertAccessibility(page, '[data-testid="membership-renewed"]');
    });
});
