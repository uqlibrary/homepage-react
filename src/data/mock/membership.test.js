import {
    findMembership,
    hasPaymentAwaitingCheck,
    membershipAdminEdited,
    membershipAdminRead,
    membershipList,
    membershipPaymentRecorded,
    membershipReceived,
    membershipRenewal,
    membershipRenewed,
    membershipSubmitted,
    rememberSubmitted,
    RENEWED_AND_PAID_SINCE_LISTED,
    resolvePaymentCode,
} from './data/membership';

// The mock server answers from these helpers, so they are checked against the API's behaviour here. The
// browser can't reach every case: the forms only ever send a type's own code, for example.

const PAID = '00000000-0000-0000-0000-000000000101';
const CONFIRMED = '00000000-0000-0000-0000-000000000102';
const HOSPITAL = '00000000-0000-0000-0000-000000000105';
const FAILED_PAYMENT = '00000000-0000-0000-0000-000000000106';

describe('membership mock data', () => {
    // Saved records live in sessionStorage, so each test starts without any.
    afterEach(() => window.sessionStorage.clear());

    describe('resolvePaymentCode', () => {
        it('keeps a code that belongs to the type', () => {
            expect(resolvePaymentCode('community', 'COM')).toBe('COM');
            expect(resolvePaymentCode('alumnifriends', 'AF1')).toBe('AF1');
        });

        it("replaces another type's code, or no code, with the type's own", () => {
            expect(resolvePaymentCode('community', 'AF1')).toBe('COM');
            expect(resolvePaymentCode('alumnifriends', undefined)).toBe('AF1');
        });

        it('gives a free type no code', () => {
            expect(resolvePaymentCode('alumni', 'COM')).toBeNull();
            expect(resolvePaymentCode('hospital', undefined)).toBeNull();
        });
    });

    describe('a new application', () => {
        it.each(['alumni', 'hospital'])('gives the free type %s no payment link or code', type => {
            const saved = membershipSubmitted('abc', type, 'COM');

            expect(saved).not.toHaveProperty('uq_payments_url');
            expect(saved).not.toHaveProperty('payment_code');
        });

        it.each([
            ['community', 'AF1', 'COM', '25.00'],
            ['alumnifriends', 'XYZ', 'AF1', '15.00'],
        ])('gives %s its own code whatever was sent', (type, sent, expected, amount) => {
            const saved = membershipSubmitted('abc', type, sent);

            expect(saved.payment_code).toBe(expected);
            expect(saved.uq_payments_url).toContain(`MembershipCode=${expected}`);
            expect(saved.uq_payments_url).toContain('UQ_LIB_ID=abc');
            expect(saved.uq_payments_url).toContain(`AmountPaid=${amount}`);
            // The API counts a payment as successful only when the gateway's Success value is 1.
            expect(saved.uq_payments_url).toContain('Success=1');
        });

        it('gives a paying type no link when it sent no code', () => {
            expect(membershipSubmitted('abc', 'community', '')).not.toHaveProperty('uq_payments_url');
        });
    });

    describe('a renewal', () => {
        const posted = {
            ...membershipRenewal,
            type: 'alumni',
            phone: '0733650099',
            payment_code: 'AF1',
            payment_amount: '0.01',
            payment_receipt: 'FAKE',
            payment_response: 'Success',
            payment_date: '01-01-2026',
            barcode: '2406700099999',
            status: 'confirmed',
        };

        it('keeps the stored type and clears the payment results', () => {
            const saved = membershipRenewed(membershipRenewal, posted);

            expect(saved.type).toBe('community');
            expect(saved.payment_amount).toBeNull();
            expect(saved.payment_receipt).toBeNull();
            expect(saved.payment_response).toBeNull();
            expect(saved.payment_date).toBeNull();
        });

        it('keeps the edits but not the managed fields, and goes back to unconfirmed', () => {
            const saved = membershipRenewed(membershipRenewal, posted);

            expect(saved.phone).toBe('0733650099');
            expect(saved).not.toHaveProperty('barcode');
            expect(saved.status).toBe('unconfirmed');
            expect(saved.code).toBeNull();
        });

        it('gives a paying type its own code and a link with it, whatever code was sent', () => {
            const saved = membershipRenewed(membershipRenewal, posted);

            expect(saved.payment_code).toBe('COM');
            expect(saved.uq_payments_url).toContain('MembershipCode=COM');
        });

        it('gives a paying type a link even when no code was sent', () => {
            const withoutCode = { ...posted };
            delete withoutCode.payment_code;

            expect(membershipRenewed(membershipRenewal, withoutCode).uq_payments_url).toContain('MembershipCode=COM');
        });

        it('gives a free type no payment link or code', () => {
            const saved = membershipRenewed({ ...membershipRenewal, type: 'hospital', payment_code: 'COM' }, posted);

            expect(saved).not.toHaveProperty('uq_payments_url');
            expect(saved).not.toHaveProperty('payment_code');
        });
    });

    describe('a renewal of Alumni Friends', () => {
        const alumniFriend = { ...membershipRenewal, type: 'alumnifriends' };

        it('keeps a code that belongs to the type, with its own amount', () => {
            const saved = membershipRenewed(alumniFriend, { ...alumniFriend, type: 'community', payment_code: 'AF1' });

            expect(saved.type).toBe('alumnifriends');
            expect(saved.payment_code).toBe('AF1');
            expect(saved.uq_payments_url).toContain('MembershipCode=AF1');
            expect(saved.uq_payments_url).toContain('AmountPaid=15.00');
        });

        it("replaces another type's code with AF1", () => {
            expect(membershipRenewed(alumniFriend, { payment_code: 'COM' }).payment_code).toBe('AF1');
        });
    });

    // The renewal mock saves its answer, so a reload of the received page, or Back from the gateway, reads the
    // renewal back as unconfirmed with its payment link rather than as the renewing record it was.
    describe('a saved renewal', () => {
        it('reads back from the received route with a payment link', () => {
            expect(membershipReceived(membershipRenewal.id, findMembership(membershipRenewal.id))[0]).toBe(403);

            rememberSubmitted(membershipRenewed(membershipRenewal, { payment_code: 'COM' }));

            const [status, body] = membershipReceived(membershipRenewal.id, findMembership(membershipRenewal.id));
            expect(status).toBe(200);
            expect(body).toEqual({
                id: membershipRenewal.id,
                type: 'community',
                status: 'unconfirmed',
                uq_payments_url: expect.stringContaining('MembershipCode=COM'),
            });
        });
    });

    describe('the payment callback', () => {
        const gateway = { payment_code: 'COM', payment_receipt: 'R555', payment_amount: '25.00' };

        it('answers with the id and records a successful payment, so the received route offers no link', () => {
            expect(membershipPaymentRecorded(FAILED_PAYMENT, { ...gateway, payment_response: '1' })).toEqual([
                200,
                { id: FAILED_PAYMENT },
            ]);

            const stored = findMembership(FAILED_PAYMENT);
            expect(stored.status).toBe('unconfirmed');
            expect(stored.payment_response).toBe('Success');
            expect(stored.payment_receipt).toBe('R555');
            expect(stored.payment_amount).toBe('25.00');
            expect(membershipReceived(FAILED_PAYMENT, stored)[1]).not.toHaveProperty('uq_payments_url');
        });

        it('records anything other than 1 as a failed payment, keeping the link', () => {
            membershipPaymentRecorded(FAILED_PAYMENT, { payment_response: 'Y' });

            const stored = findMembership(FAILED_PAYMENT);
            expect(stored.payment_response).toBe('Failed');
            expect(stored.payment_receipt).toBe('-');
            expect(stored.payment_amount).toBe('-');
            expect(membershipReceived(FAILED_PAYMENT, stored)[1]).toHaveProperty('uq_payments_url');
        });

        it('falls back to the stored code when the gateway sends none', () => {
            membershipPaymentRecorded(FAILED_PAYMENT, { payment_response: 1 });

            expect(findMembership(FAILED_PAYMENT).payment_code).toBe('COM');
        });

        it('leaves a member who has already paid alone', () => {
            const before = findMembership(PAID);

            expect(membershipPaymentRecorded(PAID, { ...gateway, payment_response: '0' })).toEqual([200, { id: PAID }]);
            expect(findMembership(PAID)).toEqual(before);
        });

        it('leaves a free type alone', () => {
            const before = findMembership(HOSPITAL);

            membershipPaymentRecorded(HOSPITAL, { ...gateway, payment_response: '1' });

            expect(findMembership(HOSPITAL)).toEqual(before);
        });

        it('answers 404 for an unknown id', () => {
            expect(membershipPaymentRecorded('nope', gateway)[0]).toBe(404);
            expect(membershipPaymentRecorded('nope')[0]).toBe(404);
        });
    });

    describe('the admin read', () => {
        it('gives an admin the stored record, with no payment link', () => {
            const [status, body] = membershipAdminRead(PAID, true);

            expect(status).toBe(200);
            expect(body).toEqual(findMembership(PAID));
            expect(body).not.toHaveProperty('uq_payments_url');
        });

        it('refuses anyone who is not an admin', () => {
            expect(membershipAdminRead(PAID, false)[0]).toBe(403);
        });

        it('answers 404 for an unknown id', () => {
            expect(membershipAdminRead('nope', true)[0]).toBe(404);
        });
    });

    describe('the received route', () => {
        it('gives an unpaid applicant of a paying type a payment link', () => {
            const [status, body] = membershipReceived(FAILED_PAYMENT, findMembership(FAILED_PAYMENT));

            expect(status).toBe(200);
            expect(body).toEqual({
                id: FAILED_PAYMENT,
                type: 'community',
                status: 'unconfirmed',
                uq_payments_url: expect.stringContaining('MembershipCode=COM'),
            });
        });

        it('gives an applicant who has paid no second link', () => {
            expect(membershipReceived(PAID, findMembership(PAID))).toEqual([
                200,
                { id: PAID, type: 'community', status: 'unconfirmed' },
            ]);
        });

        it('gives a free type no link', () => {
            expect(membershipReceived(HOSPITAL, findMembership(HOSPITAL))[1]).not.toHaveProperty('uq_payments_url');
        });

        it('refuses a member who is no longer unconfirmed', () => {
            expect(membershipReceived(CONFIRMED, findMembership(CONFIRMED))[0]).toBe(403);
            expect(membershipReceived(membershipRenewal.id, findMembership(membershipRenewal.id))[0]).toBe(403);
        });

        it('answers 404 for an unknown id', () => {
            expect(membershipReceived('nope', findMembership('nope'))[0]).toBe(404);
        });
    });

    describe('the admin edit', () => {
        it('returns the stored payment results, not the posted ones', () => {
            const stored = findMembership(PAID);
            // The page strips submitted_on before saving, and the API keeps the stored one.
            const sent = { ...stored };
            delete sent.submitted_on;
            const saved = membershipAdminEdited(stored, {
                ...sent,
                sn: 'Corrected',
                payment_amount: '0.01',
                payment_receipt: 'FAKE',
                payment_response: 'Failed',
                payment_date: '01-01-2026',
            });

            expect(saved.sn).toBe('Corrected');
            expect(saved.submitted_on).toBe(stored.submitted_on);
            expect(saved.payment_amount).toBe('25.00');
            expect(saved.payment_receipt).toBe('R7654321');
            expect(saved.payment_response).toBe('Success');
            expect(saved.payment_date).toBeNull();
        });
    });

    describe('the renewal email', () => {
        // The list loaded before this member renewed and paid, so the card still offers Resend.
        it('is refused for a member the list shows as renewing who has since paid', () => {
            expect(membershipList.find(item => item.id === RENEWED_AND_PAID_SINCE_LISTED).status).toBe('renewing');
            expect(findMembership(RENEWED_AND_PAID_SINCE_LISTED).type).toBe('community');
            expect(hasPaymentAwaitingCheck(findMembership(RENEWED_AND_PAID_SINCE_LISTED))).toBe(true);
        });

        it('is refused only for an unconfirmed member who has paid', () => {
            expect(hasPaymentAwaitingCheck(findMembership(PAID))).toBe(true);
            expect(hasPaymentAwaitingCheck(findMembership(FAILED_PAYMENT))).toBe(false);
            expect(hasPaymentAwaitingCheck(findMembership(CONFIRMED))).toBe(false);
            expect(hasPaymentAwaitingCheck(undefined)).toBe(false);
        });
    });

    describe('a submitted application', () => {
        it('is found again after a reload, the way the API stores it', () => {
            rememberSubmitted(membershipSubmitted('submitted-1', 'community', 'AF1'));
            rememberSubmitted(membershipSubmitted('submitted-2', 'fryer', ''));

            expect(findMembership('submitted-1')).toEqual({
                id: 'submitted-1',
                type: 'community',
                status: 'unconfirmed',
                payment_code: 'COM',
            });
            expect(membershipReceived('submitted-2', findMembership('submitted-2'))).toEqual([
                200,
                { id: 'submitted-2', type: 'fryer', status: 'unconfirmed' },
            ]);
        });

        it('falls back to the fixtures when the stored copy is unreadable', () => {
            window.sessionStorage.setItem('mock-membership-submitted', 'not json');

            expect(findMembership(PAID).id).toBe(PAID);
        });
    });
});
