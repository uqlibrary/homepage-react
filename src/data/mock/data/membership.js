// Membership mock fixtures, grown as the membership app is migrated across. For now that is just the
// form-data (the chooser's account_types) and the renewal-eligibility check.

export const membershipFormData = {
    "hospital": {
        "classifications": [
            "Allied Health Professional",
            "Medical Doctor (Registrar)",
            "Other"
        ],
        "services": [
            "Royal Brisbane and Womens Hospital"
        ],
        "types": [
            "Continuing",
            "Casual",
            "Contract"
        ]
    },
    "reciprocal": {
        "institutions": [
            "Queensland University of Technology",
            "Griffith University",
            "Other"
        ]
    },
    "account_types": [
        {
            "title": "UQ Alumni",
            "value": "alumni",
            "description": "For UQ graduates who have a UQ username and password.",
            "conditions": "Please allow 5 working days for your application to be processed. Please note that new graduates (those in the first year following graduation or completion of program) should complete the <a href=\"/membership/form/alumninew\">application for new graduates</a>.",
            "agreement": [
                "And I have read the <a target=\"_blank\" href=\"https://web.library.uq.edu.au/find-and-borrow/library-memberships/uq-alumni-membership\">list of services available to UQ Alumni</a> and I am aware of my entitlements"
            ]
        },
        {
            "title": "RBWH and STARS",
            "value": "hospital",
            "description": "For employees of Royal Brisbane and Women's Hospital (RBWH) and Surgical, Treatment and Rehabilitation Service (STARS). Please allow 2 working days for your application to be processed.",
            "agreement": [],
            "upload": "Please upload an image of your hospital ID that clearly shows your name and payroll number. If you are unable to upload your document it will need to be presented in person at the AskUs desk at Herston Health Sciences Library or alternatively, emailed to <a href=\"mailto:hhsl@library.uq.edu.au\">hhsl@library.uq.edu.au</a>.",
            "conditions": "For employees of Royal Brisbane and Women's Hospital (RBWH) and Surgical, Treatment and Rehabilitation Service (STARS). Please allow 2 working days for your application to be processed."
        },
        {
            "title": "Retired UQ Staff",
            "value": "retired",
            "description": "For retired UQ staff with at least 10 years of service at UQ.",
            "conditions": "",
            "agreement": [
                "I have reviewed <a target=\"_blank\" href=\"https://web.library.uq.edu.au/find-and-borrow/borrow-library/borrowing-rules-and-charges\">borrowing privileges for community members</a> and I am aware that membership does not include remote access to electronic resources."
            ]
        },
        {
            "title": "Reciprocal Borrower",
            "value": "reciprocal",
            "description": "Free membership for eligible <a target=\"_blank\" href=\"https://web.library.uq.edu.au/find-and-borrow/borrow-library/borrowing-students-and-staff-other-universities-reciprocal\">staff and students</a> from a University that is a member of the <a href=\"http://www.caul.edu.au/caul-programs/ulanz\" target=\"_blank\">University Libraries Australia and New Zealand</a> agreement.",
            "conditions": "Free membership for eligible <a target=\"_blank\" href=\"https://web.library.uq.edu.au/find-and-borrow/borrow-library/borrowing-students-and-staff-other-universities-reciprocal\">staff and students</a> from a University that is a member of the <a href=\"http://www.caul.edu.au/caul-programs/ulanz\" target=\"_blank\">University Libraries Australia and New Zealand</a> agreement.",
            "agreement": [
                "I have reviewed <a target=\"_blank\" href=\"https://web.library.uq.edu.au/find-and-borrow/borrow-library/borrowing-rules-and-charges\">borrowing privileges for community members</a> and I am aware that membership does not include remote access to electronic resources."
            ],
            "upload": "Please upload proof of eligibility e.g. confirmation of enrolment / employment. Students from overseas will also need to supply a letter of introduction and indemnity from their home institution."
        },
        {
            "title": "Proxy Borrower",
            "value": "proxy",
            "description": "For senior UQ / teaching hospital staff to nominate another staff member to borrow material on their behalf. This form is to be completed by the authorising borrower.",
            "conditions": "For senior UQ / teaching hospital staff to nominate another staff member to borrow material on their behalf. This form is to be completed by the authorising borrower. A Library card with your name and the name of the person authorised to borrow for you will be sent to you. The signature panel on the card must be signed by the nominated borrower.",
            "agreement": [
                "And I understand that I am responsible for the return of Library materials borrowed on my behalf under this authorisation and that I may be charged for the replacement of material not returned."
            ]
        },
        {
            "title": "Alumni Friends",
            "value": "alumnifriends",
            "description": "For members of the Alumni Friends Giving Society.",
            "conditions": "For members of the Alumni Friends Giving Society. Membership costs $15 per year.",
            "agreement": [
                "I have reviewed <a target=\"_blank\" href=\"https://web.library.uq.edu.au/find-and-borrow/borrow-library/borrowing-rules-and-charges\">borrowing privileges for community members</a> and I am aware that membership does not include remote access to electronic resources."
            ],
            "upload": "Please upload proof of Alumni Friends membership.",
            "payment_options": [
                {
                    "code": "AF1",
                    "description": "12 months ($15)"
                }
            ]
        },
        {
            "title": "Community",
            "value": "community",
            "description": "For members of the general public. Membership costs $25 per year.",
            "conditions": "For members of the general public. Membership costs $25 per year.",
            "agreement": [
                "I have reviewed <a target=\"_blank\" href=\"https://web.library.uq.edu.au/find-and-borrow/borrow-library/borrowing-rules-and-charges\">borrowing privileges for community members</a> and I am aware that membership does not include remote access to electronic resources."
            ],
            "payment_options": [
                {
                    "code": "COM",
                    "description": "12 months ($25)"
                }
            ]
        },
        {
            "title": "UQ Associate",
            "value": "associate",
            "description": "For staff employed by UQ controlled entities e.g. JKTech.",
            "conditions": "For staff employed by UQ controlled entities e.g. JKTech.",
            "agreement": []
        },
        {
            "title": "New Graduates",
            "value": "alumninew",
            "description": "New graduates are eligible for one year free membership following graduation or completion of your program.",
            "conditions": "New graduates are eligible for one year free membership following graduation or completion of your program. Please allow 3 working days for your application to be processed.",
            "agreement": [
                "And I have read the <a target=\"_blank\" href=\"https://web.library.uq.edu.au/find-and-borrow/library-memberships/uq-alumni-membership\">list of services available to UQ Alumni</a> and I am aware of my entitlements"
            ]
        },
        {
            "title": "Staff Awaiting Aurion",
            "value": "awaitingaurion",
            "description": "For UQ staff waiting for their appointment to be loaded on the HR system",
            "conditions": "For UQ staff waiting for their appointment to be loaded on the HR system",
            "agreement": []
        },
        {
            "title": "Official Visitors",
            "value": "visitors",
            "description": "Official Visitors, higher degree candidates and deferring postgraduates (not on the UQ HR or Student admin  system)",
            "conditions": "Official Visitors, higher degree candidates and deferring postgraduates (not on the UQ HR or Student admin  system)",
            "agreement": [
                "I have reviewed <a href=\"https://web.library.uq.edu.au/find-and-borrow/borrow-library/borrowing-rules-and-charges\" target=\"_blank\">borrowing privileges for community members</a> and I am aware that membership does not include remote access to electronic resources."
            ]
        },
        {
            "title": "Fryer Visitors",
            "value": "fryer",
            "description": "Fryer Library is open for UQ staff and students and members of the general public. Those who are not affiliated with UQ can apply for free Fryer Library membership which provides access to Fryer Library material only, for access and use in the Fryer Library.",
            "conditions": "Fryer Library is open for UQ staff and students and members of the general public. Those who are not affiliated with UQ can apply for free Fryer Library membership which provides access to Fryer Library material only, for access and use in the Fryer Library.<br>Start requesting Fryer items using the online request form",
            "agreement": []
        }
    ],
    "titles": [
        "Mr",
        "Mrs",
        "Ms",
        "Mx",
        "Miss",
        "Dr",
        "Sr",
        "Prof",
        "Aprof"
    ]
};

export const membershipRenewing = {
    renewing: true,
    type: 'community',
    id: '00000000-0000-0000-0000-000000000009',
    renewal_code: 'renew-me-123',
};

// The membership types and their expiry dates, for the admin settings screen. Each type's `expiry` is the date
// its accounts expire on; `computed_expiry` is the date the type's daily rule works out. Where the two match,
// the type is on its computed date; where they differ, an admin has pinned an override. Day-first dates, the
// shape the API emits. Mutable, so a saved change is reflected on a reload the way the real store would hold it.
export const membershipTypes = [
    { id: 1, name: 'community', expiry: '02-08-2027', computed_expiry: '02-08-2027' },
    { id: 2, name: 'alumni', expiry: '02-08-2027', computed_expiry: '02-08-2027' },
    { id: 3, name: 'alumnifriends', expiry: '02-08-2027', computed_expiry: '02-08-2027' },
    { id: 4, name: 'fryer', expiry: '02-08-2027', computed_expiry: '02-08-2027' },
    // An override in place: the pinned date differs from the computed one, so it will not update on its own.
    { id: 5, name: 'hospital', expiry: '31-12-2027', computed_expiry: '24-12-2027' },
    { id: 6, name: 'reciprocal', expiry: '28-02-2027', computed_expiry: '28-02-2027' },
    { id: 7, name: 'associate', expiry: '28-02-2027', computed_expiry: '28-02-2027' },
    { id: 8, name: 'retired', expiry: '05-08-2029', computed_expiry: '05-08-2029' },
    { id: 9, name: 'alumninew', expiry: '30-11-2026', computed_expiry: '30-11-2026' },
    { id: 10, name: 'awaitingaurion', expiry: '02-09-2026', computed_expiry: '02-09-2026' },
    // Another override.
    { id: 11, name: 'visitors', expiry: '15-01-2027', computed_expiry: '02-09-2026' },
    // A type with no computed rule, so its date is always an explicit one.
    { id: 12, name: 'proxy', expiry: '30-06-2027', computed_expiry: null },
];

// The record a renewal link resolves to: a `renewing` application the form opens prefilled, with identity
// fields locked. Its id and code match membershipRenewing above, so the landing renewal prompt links straight
// to it.
export const membershipRenewal = {
    id: '00000000-0000-0000-0000-000000000009',
    type: 'community',
    status: 'renewing',
    title: 'Ms',
    first_name: 'Renewing',
    sn: 'Member',
    date_of_birth: '2-12-1985',
    mail: 'renewing.member@example.org',
    phone: '0733654000',
    home_address_0: '123 Library Way',
    home_address_1: 'St Lucia',
    home_address_city: 'Brisbane',
    home_address_state: 'QLD',
    home_address_postcode: '4067',
};

// What the file-upload endpoint answers with: the stored attachment the form carries into the application.
export const membershipAttachment = {
    id: 'file-1',
    filename: 'uploaded-document.pdf',
};

// The fields only the payment callback writes. The API drops them from every other request, so a posted value
// is never saved or echoed back.
export const PAYMENT_RESULT_FIELDS = ['payment_amount', 'payment_receipt', 'payment_response', 'payment_date'];

// The fields the API or staff manage. The API drops them from a new application or a renewal, because both
// routes are open and an applicant must not be able to set them.
export const MANAGED_FIELDS = [
    'uid',
    'old_uid',
    'barcode',
    'status',
    'submitted_on',
    'confirmed_on',
    'renewed_on',
    'expires_on',
    'code',
    'confirm_step',
    'cron_confirm',
    'cron_upgrade',
    'upgrade_step',
    'renewal_email_sent_on',
    'renewal_email_resent_on',
    'type_id',
];

// The API's refusal to send a renewal email to a member whose payment an admin has not checked yet.
export const RENEWAL_EMAIL_PAYMENT_WAITING =
    'This member has a payment waiting for an admin to check. Confirm them before sending a renewal email.';

const PAYMENT_SUCCESS = 'Success';

const omit = (record, fields) => Object.fromEntries(Object.entries(record).filter(([key]) => !fields.includes(key)));

const paymentOptionsFor = type =>
    membershipFormData.account_types.find(accountType => accountType.value === type)?.payment_options ?? [];

/**
 * Pick the payment code the API saves for a type. A paying type always gets one of its own codes, and its first
 * when the request sent any other. A free type gets null, so it is never sent to UQ Payments.
 */
export const resolvePaymentCode = (type, requestedCode) => {
    const codes = paymentOptionsFor(type).map(option => option.code);
    if (codes.length === 0) {
        return null;
    }
    return codes.includes(requestedCode) ? requestedCode : codes[0];
};

// The real link goes to UQ Payments. This one goes straight to the gateway's return page with a successful
// result, so the mocked app can carry on without a gateway. The amount comes from the option's description,
// such as "12 months ($25)".
const paymentUrlFor = (id, type, code) => {
    const description = paymentOptionsFor(type).find(option => option.code === code)?.description ?? '';
    const amount = Number(/\$(\d+(?:\.\d+)?)/.exec(description)?.[1] ?? 0).toFixed(2);
    return (
        '/membership/paymentconfirmation?UQ_LIB_ID=' +
        id +
        '&ReceiptNo=R7654321&MembershipCode=' +
        code +
        '&Success=1&AmountPaid=' +
        amount
    );
};

const withPaymentLink = (record, code) =>
    code === null
        ? record
        : { ...record, payment_code: code, uq_payments_url: paymentUrlFor(record.id, record.type, code) };

/**
 * The saved record the API answers a new application with. Only an application that sent a payment code gets
 * a payment link, and then only for a paying type, with that type's own code.
 */
export const membershipSubmitted = (id, type, requestedCode) =>
    withPaymentLink(
        { id, type, status: 'unconfirmed' },
        requestedCode ? resolvePaymentCode(type, requestedCode) : null,
    );

/**
 * The saved record the API answers a renewal with. The applicant's edits are kept, but not a change of type,
 * the managed fields or the payment results. A renewal starts a new payment cycle, so the payment results are
 * cleared, and it goes back to unconfirmed for an admin to confirm. A paying type always gets a payment link,
 * even when the request sent no code.
 */
export const membershipRenewed = (stored, posted = {}) => {
    const record = {
        ...stored,
        ...omit(posted, ['id', 'type', ...MANAGED_FIELDS, ...PAYMENT_RESULT_FIELDS]),
        ...Object.fromEntries(PAYMENT_RESULT_FIELDS.map(field => [field, null])),
        id: stored.id,
        type: stored.type,
        code: null,
        renewal_email_resent_on: null,
        status: 'unconfirmed',
    };
    delete record.payment_code;
    return withPaymentLink(record, resolvePaymentCode(stored.type, posted.payment_code));
};

/**
 * What the open received route answers for a stored record, as [status, body]. Only an unconfirmed application
 * can be read back, and only its id, type and status, plus a payment link for a paying type. A member who has
 * paid gets no link, so they can't pay twice. A failed payment keeps the link so they can try again.
 */
export const membershipReceived = (id, stored) => {
    if (!stored) {
        return [404, [`Membership: user ${id} Not Found`]];
    }
    if (stored.status !== 'unconfirmed') {
        return [403, ['Membership: application is not available']];
    }
    const hasPaid = stored.payment_response === PAYMENT_SUCCESS;
    const code = hasPaid || !stored.payment_code ? null : resolvePaymentCode(stored.type, stored.payment_code);
    const projection = { id: stored.id, type: stored.type, status: stored.status };
    return [200, code === null ? projection : { ...projection, uq_payments_url: paymentUrlFor(id, stored.type, code) }];
};

/**
 * The record the API answers an admin edit with. The edit is saved over the stored record, so fields the page
 * doesn't send back, such as submitted_on, are kept. The payment results stay as stored, because only the
 * payment callback writes them.
 */
export const membershipAdminEdited = (stored, posted) => ({
    ...stored,
    ...omit(posted, PAYMENT_RESULT_FIELDS),
    ...Object.fromEntries(PAYMENT_RESULT_FIELDS.map(field => [field, stored[field] ?? null])),
});

/**
 * Whether the API refuses a renewal email for this member: they have paid, and an admin hasn't confirmed them.
 * Sending it would clear the receipt the admin needs to check and give the member a new link to pay again.
 */
export const hasPaymentAwaitingCheck = stored =>
    stored?.status === 'unconfirmed' && stored?.payment_response === PAYMENT_SUCCESS;

// The admin queue. The six named applications are the recognisable cases the listing, filters, payment and
// attachment views are built against (newest, so they lead page one) - a fresh application paid for, one whose
// payment was refused, one already confirmed, one renewing, one part-way through a confirmation, and one with a
// document attached; a spread of generated applications sits behind them so paging and the per-status counts
// are exercised the way the real ~9,500-row queue would drive them. Dates are day-first, the shape the API emits.
const namedApplications = [
    {
        id: '00000000-0000-0000-0000-000000000101',
        type: 'community',
        status: 'unconfirmed',
        title: 'Mr',
        first_name: 'Newly',
        sn: 'Applied',
        mail: 'newly.applied@example.org',
        date_of_birth: '04-05-1990', // 4 May, which a month-first parser would read as 5 April
        submitted_on: '15-07-2026 13:15:00',
        // The API sets the type's expiry on a new application, and the admin edit requires one.
        expires_on: '02-08-2027',
        phone: '0733650001',
        home_address_0: '10 Sir Fred Schonell Drive',
        home_address_1: 'St Lucia',
        home_address_city: 'Brisbane',
        home_address_state: 'QLD',
        home_address_postcode: '4067',
        home_address_country: 'Australia',
        // A paying type that paid: its receipt and amount are the evidence an admin confirms it on. It stays
        // unconfirmed until an admin checks the payment, so it gets no second payment link.
        payment_code: 'COM',
        payment_receipt: 'R7654321',
        payment_response: 'Success',
        payment_amount: '25.00',
    },
    {
        // A payment the gateway refused. The API writes its "-" blank sentinel to the receipt and 'Failed' to
        // the response, and leaves the application unconfirmed - so the card reads it as the case for Delete
        // rather than Confirm. The applicant can still try again from the received page.
        id: '00000000-0000-0000-0000-000000000106',
        type: 'community',
        status: 'unconfirmed',
        title: 'Mx',
        first_name: 'Payment',
        sn: 'Declined',
        mail: 'payment.declined@example.org',
        date_of_birth: '12-11-1985',
        submitted_on: '14-07-2026 09:20:00',
        payment_code: 'COM',
        payment_receipt: '-',
        payment_response: 'Failed',
    },
    {
        id: '00000000-0000-0000-0000-000000000102',
        type: 'alumni',
        status: 'confirmed',
        title: 'Dr',
        first_name: 'Already',
        sn: 'Confirmed',
        mail: 'already.confirmed@example.org',
        alumni_num: 's1234567',
        submitted_on: '14-07-2026 11:00:00',
        confirmed_on: '03-06-2026',
        phone: '0733650002',
        home_address_0: '4 Cordelia Street',
        home_address_1: 'South Brisbane',
        home_address_city: 'Brisbane',
        home_address_state: 'QLD',
        home_address_postcode: '4101',
        home_address_country: 'Australia',
        // An issued account, so it carries the expiry, barcode and account username (uid) an admin sees.
        expires_on: '31-12-2026',
        barcode: '2406700012345',
        uid: 'uqjsmith',
    },
    {
        id: '00000000-0000-0000-0000-000000000103',
        type: 'community',
        status: 'renewing',
        title: 'Ms',
        first_name: 'Renewing',
        sn: 'Member',
        mail: 'renewing.member@example.org',
        submitted_on: '13-07-2026 14:30:00',
        confirmed_on: '21-05-2025',
        // A renewing account already has an expiry and barcode; they show on the card but are corrected only
        // once the renewal is confirmed.
        expires_on: '30-06-2026',
        barcode: '2406700067890',
    },
    {
        id: '00000000-0000-0000-0000-000000000104',
        type: 'hospital',
        status: 'unconfirmed',
        title: 'Mrs',
        first_name: 'Halfway',
        sn: 'Through',
        mail: 'halfway.through@example.org',
        hospital_service: 'Royal Brisbane and Women\'s Hospital',
        submitted_on: '12-07-2026 15:00:00',
        // A confirmation the backend has begun but not finished, so the card guards it: no confirm, no delete.
        confirm_step: 1,
    },
    {
        id: '00000000-0000-0000-0000-000000000105',
        type: 'hospital',
        status: 'unconfirmed',
        title: 'Mr',
        first_name: 'With',
        sn: 'Documents',
        mail: 'with.documents@example.org',
        hospital_service: 'Princess Alexandra Hospital',
        submitted_on: '11-07-2026 08:45:00',
        attachment_0: JSON.stringify({ key: 'file-1', name: 'proof-of-employment.pdf' }),
    },
];

// Nineteen more, cycling through the three states and a few types on descending June dates, so the queue is two
// pages deep at the default page size and each triage tile has a real, checkable count.
const generatedApplications = Array.from({ length: 19 }, (_, index) => {
    const status = ['unconfirmed', 'renewing', 'confirmed'][index % 3];
    const day = String(19 - (index % 19)).padStart(2, '0');
    return {
        id: `00000000-0000-0000-0000-0000000002${String(index).padStart(2, '0')}`,
        // ...201 is the member who renewed and paid after the list loaded (see RENEWED_AND_PAID_SINCE_LISTED),
        // so it has to be a paying type.
        type: index === 1 ? 'community' : ['community', 'hospital', 'reciprocal'][index % 3],
        status,
        title: 'Mx',
        first_name: `Queued${index}`,
        sn: `Applicant${index}`,
        mail: `queued${index}@example.org`,
        submitted_on: `${day}-06-2026 09:00:00`,
        ...(status !== 'unconfirmed' ? { confirmed_on: '01-06-2026' } : {}),
    };
});

export const membershipList = [...namedApplications, ...generatedApplications];

// The admin list shows this generated application as renewing. On the server it has since renewed and paid,
// and is waiting for an admin to check the payment. The list loaded before that happened, so its card still
// offers Resend, and the renewal email mock refuses it with a 422.
export const RENEWED_AND_PAID_SINCE_LISTED = '00000000-0000-0000-0000-000000000201';

const serverSideRecords = () => {
    const listed = membershipList.find(item => item.id === RENEWED_AND_PAID_SINCE_LISTED);
    return {
        [RENEWED_AND_PAID_SINCE_LISTED]: {
            ...listed,
            status: 'unconfirmed',
            code: null,
            payment_code: 'COM',
            payment_receipt: 'R1234567',
            payment_response: PAYMENT_SUCCESS,
            payment_amount: '25.00',
        },
    };
};

// Records the mocks have saved this session: new applications, renewals and payments. They are kept in
// sessionStorage because reloading a page reloads the mock as well, and the in-memory state would be gone.
const SAVED_STORAGE_KEY = 'mock-membership-submitted';

const readSaved = () => {
    try {
        return JSON.parse(window.sessionStorage.getItem(SAVED_STORAGE_KEY)) ?? {};
    } catch {
        return {};
    }
};

const saveRecord = record =>
    window.sessionStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify({ ...readSaved(), [record.id]: record }));

/**
 * Keep a new application or a renewal the way the API stores it: unconfirmed, with its type and the payment
 * code it was saved with, so the received route can find it after a reload.
 */
export const rememberSubmitted = saved =>
    saveRecord({
        id: saved.id,
        type: saved.type,
        status: 'unconfirmed',
        payment_code: saved.payment_code ?? null,
    });

// Every stored record the single-record mocks can find, by id: records saved this session, the server-side
// copy of a record that changed after the list loaded, the admin queue, and the renewing member the renewal
// link resolves to.
export const findMembership = id =>
    readSaved()[id] ?? serverSideRecords()[id] ?? [...membershipList, membershipRenewal].find(item => item.id === id);

/**
 * What the admin-only GET membership/admin/{id} answers, as [status, body]: the stored record for an admin, 403 for
 * anyone else, and 404 for an unknown id.
 */
export const membershipAdminRead = (id, isAdmin) => {
    if (!isAdmin) {
        return [403, {}];
    }
    const stored = findMembership(id);
    return stored ? [200, stored] : [404, [`Membership: user ${id} Not Found`]];
};

/**
 * Record the gateway's return against a stored application, and answer as the API does, with [status, body].
 * The API counts a payment as successful only when payment_response is 1. A free type, or a member whose
 * payment already went through, is left as it is, so a repeat callback can't overwrite the receipt an admin
 * checks. Either way the member stays unconfirmed until an admin confirms them.
 */
export const membershipPaymentRecorded = (id, gateway = {}) => {
    const stored = findMembership(id);
    if (!stored) {
        return [404, [`Membership: user ${id} Not Found`]];
    }
    const isPaying = resolvePaymentCode(stored.type, null) !== null;
    if (isPaying && stored.payment_response !== PAYMENT_SUCCESS) {
        // A loose comparison, as the API makes, so '1' from the query string counts.
        // eslint-disable-next-line eqeqeq
        const succeeded = gateway.payment_response == 1;
        saveRecord({
            ...stored,
            payment_code: gateway.payment_code ?? stored.payment_code ?? null,
            payment_response: succeeded ? PAYMENT_SUCCESS : 'Failed',
            payment_receipt: gateway.payment_receipt || '-',
            payment_amount: gateway.payment_amount || '-',
        });
    }
    return [200, { id }];
};
