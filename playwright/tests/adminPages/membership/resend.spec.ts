import { test, expect } from '@uq/pw/test';
import {
    RENEWAL_EMAIL_PAYMENT_WAITING,
    RENEWED_AND_PAID_SINCE_LISTED,
} from '../../../../src/data/mock/data/membership';

// Resending the renewal email for a renewing application, for a member who lost or never received their link.
// The mock answers a send with an empty 204, as the API does, and the admin is told the outcome in a dialog.
// Only a renewing application offers it. Gated on the membership-admin AD group, the same as the list.

const ADMIN = 'uqpkopit';

const RENEWING = '00000000-0000-0000-0000-000000000103';
const UNCONFIRMED = '00000000-0000-0000-0000-000000000101';
const ROW = (id: string) => `membership-row-${id}`;

test.describe('Membership admin resend renewal email', () => {
    test('an admin resends the renewal email, answered with an empty 204, and is told it was sent', async ({
        page,
    }) => {
        await page.goto(`/admin/membership?user=${ADMIN}`);

        const row = page.getByTestId(ROW(RENEWING));
        await expect(row).toBeVisible();

        await row.getByTestId(`membership-resend-${RENEWING}`).click();

        // The outcome is reported in a dialog that names the applicant.
        await expect(page.getByTestId('dialogbox-membership-resend')).toBeVisible();
        await expect(page.getByTestId('message-content')).toContainText('Renewing Member');
        await expect(page.getByTestId('message-content')).toContainText('sent successfully');

        await page.getByTestId('confirm-membership-resend').click();
        await expect(page.getByTestId('dialogbox-membership-resend')).toHaveCount(0);
    });

    // The list shows this member as renewing, but they have renewed and paid since it loaded. The API refuses
    // the email so it doesn't clear the receipt the admin needs to check, and the admin is told why.
    test('a member who has paid since the list loaded is refused, and the admin is told why', async ({ page }) => {
        await page.goto(`/admin/membership?user=${ADMIN}`);

        const row = page.getByTestId(ROW(RENEWED_AND_PAID_SINCE_LISTED));
        await expect(row).toBeVisible();

        await row.getByTestId(`membership-resend-${RENEWED_AND_PAID_SINCE_LISTED}`).click();

        await expect(page.getByTestId('dialogbox-membership-resend')).toBeVisible();
        await expect(page.getByTestId('message-content')).toContainText(RENEWAL_EMAIL_PAYMENT_WAITING);
        await expect(page.getByTestId('message-content')).not.toContainText('sent successfully');
    });

    test('an application that is not renewing offers no resend', async ({ page }) => {
        await page.goto(`/admin/membership?user=${ADMIN}`);

        const row = page.getByTestId(ROW(UNCONFIRMED));
        await expect(row).toBeVisible();
        await expect(row.getByTestId(`membership-resend-${UNCONFIRMED}`)).toHaveCount(0);
    });
});
