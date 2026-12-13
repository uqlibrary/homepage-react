/* eslint-disable */
import { api, SESSION_COOKIE_NAME, SESSION_USER_GROUP_COOKIE_NAME, sessionApi } from 'config';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import Cookies from 'js-cookie';
import * as routes from 'repositories/routes';
import * as mockData from './data';

import exams_FREN1010 from './data/records/learningResources/examListFREN1010';
import exams_FREN1011 from './data/records/learningResources/examListFREN1011';
import exams_HIST1201 from './data/records/learningResources/examListHIST1201';
import exams_PHIL1002 from './data/records/learningResources/examListPHIL1002';
import exams_ACCT1101 from './data/records/learningResources/examListACCT1101';
import libraryGuides_FREN1010 from './data/records/learningResources/libraryGuides_FREN1010';
import libraryGuides_HIST1201 from './data/records/learningResources/libraryGuides_HIST1201';
import libraryGuides_PHIL1002 from './data/records/learningResources/libraryGuides_PHIL1002';
import libraryGuides_ACCT1101 from './data/records/learningResources/libraryGuides_ACCT1101';
import courseReadingList_FREN1010 from './data/records/learningResources/courseReadingList_FREN1010';
import courseReadingList_FREN1011 from './data/records/learningResources/courseReadinglist_FREN1011';
import courseReadingList_HIST1201 from './data/records/learningResources/courseReadingList_HIST1201';
import courseReadingList_PHIL1002 from './data/records/learningResources/courseReadingList_PHIL1002';
import courseReadingList_ACCT1101 from './data/records/learningResources/courseReadingList_ACCT1101';
import subjectSearchSuggestions from './data/records/learningResources/subjectSearchSuggestions';
import examSuggestion_FREN from './data/records/learningResources/examSuggestion_FREN';
import { libHours } from './data/libHours';
import { training_object, training_object_hospital } from './data/training';
import { espaceSearchResponse, loans, printBalance } from './data/general';
import { alertList } from './data/alertsLong';
import {
    findMembership,
    hasPaymentAwaitingCheck,
    membershipAdminEdited,
    membershipAdminRead,
    membershipAttachment,
    membershipFormData,
    membershipList,
    membershipPaymentRecorded,
    membershipReceived,
    membershipRenewal,
    membershipRenewed,
    membershipRenewing,
    membershipSubmitted,
    membershipTypes,
    rememberSubmitted,
    RENEWAL_EMAIL_PAYMENT_WAITING,
} from './data/membership';
import examSearch_FREN from './data/records/learningResources/examSearch_FREN';
import examSearch_PHYS1001 from './data/records/learningResources/examSearch_PHYS1001';
import examSearch_ENGG from './data/records/learningResources/examSearch_ENGG';
import examSearch_DENT80 from './data/records/learningResources/examSearch_DENT80';
import testTag_user from './data/records/testAndTag/test_tag_user';
import testTag_user_UQPF from './data/records/testAndTag/test_tag_userUQPF';
import test_tag_user_permissions from './data/records/testAndTag/test_tag_user_permissions';
import testTag_dashboardOnLoad from './data/records/testAndTag/test_tag_dashboardOnLoad';
import testTag_inspectionOnLoad from './data/records/testAndTag/test_tag_inspectionOnLoad';
import testTag_onLoadUQPF from './data/records/testAndTag/test_tag_onLoadUQPF';
import testTag_siteList from './data/records/testAndTag/test_tag_sites';
import testTag_floorList from './data/records/testAndTag/test_tag_floors';
import testTag_roomList from './data/records/testAndTag/test_tag_rooms';
import testTag_inspectionDevices from './data/records/testAndTag/test_tag_inspection_devices';
import testTag_assets from './data/records/testAndTag/test_tag_assets';
import testTag_assets_all from './data/records/testAndTag/test_tag_assets_all';
import test_tag_asset_types from './data/records/testAndTag/test_tag_asset_types';
import test_tag_pending_inspections from './data/records/testAndTag/test_tag_pending_inspections';
import test_tag_pending_inspections_site from './data/records/testAndTag/test_tag_pending_inspections_site';
import test_tag_pending_inspections_building from './data/records/testAndTag/test_tag_pending_inspections_building';
import test_tag_pending_inspections_floor from './data/records/testAndTag/test_tag_pending_inspections_floor';
import test_tag_pending_inspections_room from './data/records/testAndTag/test_tag_pending_inspections_room';
import test_tag_inspections_by_licenced_user from './data/records/testAndTag/test_tag_inspections_by_licenced_user';
import test_tag_licenced_inspectors from './data/records/testAndTag/test_tag_licenced_inspectors';
import test_tag_tagged_building_list from './data/records/testAndTag/test_tag_tagged_building_list';
import test_tag_assets_report_assets from './data/records/testAndTag/test_tag_assets_report_assets';
import test_tag_assets_mine from './data/records/testAndTag/test_tag_assets_mine';
import test_tag_user_list from './data/records/testAndTag/test_tag_user_list';
import test_tag_team_list_uql from './data/records/testAndTag/test_tag_team_list_uql';
import test_tag_team_list_pf from './data/records/testAndTag/test_tag_team_list_pf';
import test_tag_printer_templates_uql from './data/records/testAndTag/test_tag_printer_templates_uql';

import dlor_all from './data/records/dlor/dlor_all';
import dlor_filter_list from './data/records/dlor/dlor_filter_list';
import dlor_team_list from './data/records/dlor/dlor_team_list';
import dlor_file_type_list from './data/records/dlor/dlor_file_type_list';
import dlor_series_all from './data/records/dlor/dlor_series_all';
import dlor_series_view from './data/records/dlor/dlor_series_view';
import dlor_series_view_nodescription from './data/records/dlor/dlor_series_view_nodescription';
import { dlorSchedules } from './data/dlorSchedules';
import { dlor_demographics_report } from './data/dlorDemographics';
import { dlor_favourites_report } from './data/dlorFavourites';
import dlor_statistics from './data/records/dlor/dlor_statistics';
import { drupalArticles } from './data/drupalArticles';
import {
    journalSearchFavourites,
    journalSearchFavouritesLarge,
    journalSearchNoFavourites,
} from './data/journalSearchFavourites';
import { vemcountData } from './data/vemcount';
import dlor_admin_notes from './data/records/dlor/dlor_admin_notes';
import dlor_keywords from './data/records/dlor/dlor_keywords';
import bookableSpaces_all from './data/records/bookableSpaces/bookableSpaces_all';
import hours_weekly from './data/records/bookableSpaces/hours_weekly_2';
import facilityTypes_all from './data/records/bookableSpaces/facilityTypes_all';
import location_sites_all from './data/records/bookableSpaces/location_sites_all';
import newSpace from './data/records/bookableSpaces/newSpace';
import spaces_favourites from './data/records/bookableSpaces/spaces_favourites';
import archibusTreeSites from './data/records/bookableSpaces/archibusTreeSites';
import space_notes from './data/records/bookableSpaces/space_notes';
import { dlorDashboardSiteUsage } from './data/dlor/dlorDashboardSiteUsage';
import qs from 'qs';

const mock = new MockAdapter(api, { delayResponse: 1000 });
const mockSessionApi = new MockAdapter(sessionApi, { delayResponse: 1000 });
export const escapeRegExp = input => input.replaceAll('.\\*', '.*').replace(/[\-\[\]\{\}\(\)\+\?\\\^\$\|]/g, '\\$&');
const panelRegExp = input => input.replace('.\\*', '.*').replace(/[\-\{\}\+\\\$\|]/g, '\\$&');

const buildMockSpaceFavourites = () => {
    if (user === 'vanilla') {
        return [];
    }
    return spaces_favourites.data;
};

const parsedQueryString = qs.parse(window.location.search.slice(1) || window.location.hash.split('?')[1] || '');
const queryString = new URLSearchParams(window.location.search);
let user = !!queryString
    ? queryString.get('user')
    : window.location.hash.substring(window.location.hash.indexOf('?')).user;
user = user || 'vanilla';
let responseType = !!queryString
    ? queryString.get('responseType')
    : window.location.hash.substring(window.location.hash.indexOf('?')).responseType;
responseType = responseType || 'ok';

// set session cookie in mock mode
if (!!user && user.length > 0 && user !== 'public') {
    const userCookie = () => {
        switch (user) {
            case 'uqpf':
            case 'uqttadmin':
            case 'uqttreport':
            case 'uqttinspect':
            case 'uqttalter':
                return user;
            default:
                return 'abc123';
        }
    };
    Cookies.set(SESSION_COOKIE_NAME, userCookie());
    Cookies.set(SESSION_USER_GROUP_COOKIE_NAME, 'LIBRARYSTAFFB');
}
mockData.accounts.uqrdav10 = mockData.uqrdav10.account;
mockData.accounts.uqagrinb = mockData.uqagrinb.account;
if (user && !mockData.accounts[user]) {
    console.warn(
        `API MOCK DATA: User name ${user} is not found, please use one of the usernames from mock data only...`,
    );
}

const withDelay = response => config => {
    const randomTime = Math.floor(Math.random() * 100) + 100; // Change these values to delay mock API
    // const randomTime = 5000;
    return new Promise(function (resolve, reject) {
        setTimeout(function () {
            resolve(response);
        }, randomTime);
    });
};

const cloneMockValue = value => JSON.parse(JSON.stringify(value));
const collectMockSpaceOutages = spaces =>
    (spaces || []).flatMap(space =>
        (space?.space_outages || []).map(outage => ({
            ...cloneMockValue(outage),
            space_id: outage?.space_id || space?.space_id,
        })),
    );
let mockSpaceOutageRecords = collectMockSpaceOutages(bookableSpaces_all?.data?.locations);
let mockSpaceNoteRecords = cloneMockValue(space_notes?.data || []);
const getMockSpaceOutagesForSpace = spaceId =>
    mockSpaceOutageRecords
        .filter(outage => String(outage?.space_id) === String(spaceId))
        .sort((leftOutage, rightOutage) =>
            String(leftOutage?.space_outage_start).localeCompare(rightOutage?.space_outage_start),
        );
const getNextMockSpaceOutageId = () => {
    const highestKnownId = mockSpaceOutageRecords.reduce((currentHighest, outage) => {
        return Math.max(currentHighest, Number(outage?.space_outage_id) || 0);
    }, 9000);
    return highestKnownId + 1;
};
const getMockSpaceNotesForSpace = spaceId =>
    mockSpaceNoteRecords
        .filter(note => String(note?.space_note_space_id) === String(spaceId))
        .sort((leftNote, rightNote) =>
            String(rightNote?.space_note_created_at).localeCompare(String(leftNote?.space_note_created_at)),
        );
const getNextMockSpaceNoteId = () => {
    const highestKnownId = mockSpaceNoteRecords.reduce((currentHighest, note) => {
        return Math.max(currentHighest, Number(note?.space_note_id) || 0);
    }, 1000);
    return highestKnownId + 1;
};

mockSessionApi.onGet(routes.CURRENT_ACCOUNT_API().apiUrl).reply(() => {
    // mock account response
    if (['s2222222', 's3333333'].indexOf(user) > -1) {
        withDelay([200, mockData.accounts[user]]);
    } else if (mockData.accounts[user]) {
        withDelay([403, {}]);
    }
    withDelay([404, {}]);
});

mock.onGet(routes.CURRENT_ACCOUNT_API().apiUrl).reply(() => {
    // mock account response
    if (user === 'public') {
        return [403, {}];
    } else if (mockData.accounts[user]) {
        return [200, mockData.accounts[user]];
    }
    return [404, {}];
});

mock.onGet(routes.DLOR_DASHBOARD_API().apiUrl).reply(() => {
    return [200, dlorDashboardSiteUsage];
});

mock.onGet(routes.CURRENT_AUTHOR_API().apiUrl).reply(() => {
    // mock current author details from fez
    if (user === 'anon') {
        return [403, {}];
    } else if (mockData.currentAuthor[user]) {
        return [200, mockData.currentAuthor[user]];
    }
    return [404, {}];
});

// mock.onGet(routes.VEMCOUNT_API().apiUrl).reply(withDelay([200, vemcountData]));
mock.onGet(routes.VEMCOUNT_API().apiUrl).reply(() => {
    if (responseType === 'error') {
        return [500, {}];
    }
    return [200, vemcountData];
});

mock.onGet(routes.TRAINING_API().apiUrl).reply(() => {
    if (responseType === 'error') {
        return [500, {}];
    } else if (responseType === 'empty') {
        return [200, {}];
    } else if (responseType === '404') {
        return [404, {}];
    } else if (user === 'emhospital') {
        return [200, training_object_hospital];
    } else {
        return [200, training_object];
    }
});
// .reply(withDelay([200, training_object]));
// .reply(withDelay([200, training_array]));
// .reply(withDelay([500, {}]));

mock.onGet(routes.PRINTING_API().apiUrl)
    // .reply(withDelay([200, printBalance]));
    .reply(() => {
        if (responseType === 'almaError') {
            return [500, {}];
        }
        return [200, printBalance];
    });

// mock.onGet(routes.LIB_HOURS_API().apiUrl).reply(withDelay([200, libHours]));
mock.onGet(routes.LIB_HOURS_API().apiUrl).reply(() => {
    if (responseType === 'libHoursError') {
        return [500, {}];
    } else if (responseType === 'libHoursMissing') {
        return [404, {}];
    } else {
        return [200, libHours];
    }
});

// mock cant tell the difference between POSSIBLE_RECORDS_API and INCOMPLETE_NTRO_RECORDS_API calls :(
mock.onGet(routes.POSSIBLE_RECORDS_API().apiUrl).reply(() => {
    if (responseType === 'nodatamissing') {
        return [200, { total: 0, took: 179, per_page: 20, current_page: 1, from: null, to: null, data: [] }];
    } else {
        return [200, espaceSearchResponse];
    }
});

mock.onGet(routes.ALERTS_ALL_API().apiUrl).reply(withDelay([200, alertList]));
mock.onAny(routes.ALERTS_CREATE_API().apiUrl).reply(
    withDelay([
        200,
        [
            {
                id: '99999-d897-11eb-a27e-df4e46db7245',
                start: '2020-06-07 02:00:03',
                end: '2020-06-07 03:00:03',
                title: 'Updated alert 1',
                body: 'There may be short periods of disruption during this scheduled maintenance. We apologise for any inconvenience.',
                priority_type: 'info',
            },
        ],
    ]),
);
// mock.onAny(routes.ALERT_CREATE_API().apiUrl).reply(withDelay([500, {}]));
mock.onPut(`/${routes.ALERT_UPDATE_API({ id: '1db618c0-d897-11eb-a27e-df4e46db7245' }).apiUrl}`).reply(
    withDelay([
        200,
        {
            id: '1db618c0-d897-11eb-a27e-df4e46db7245',
            start: '2020-06-07 02:00:03',
            end: '2020-06-07 03:00:03',
            title: 'Updated alert 2',
            body: 'There may be short periods of disruption during this scheduled maintenance. We apologise for any inconvenience.',
            priority_type: 'info',
        },
    ]),
);
mock.onDelete(routes.ALERT_DELETE_API({ id: '1db618c0-d897-11eb-a27e-df4e46db7245' }).apiUrl).reply(
    withDelay([200, []]),
);
mock.onDelete(routes.ALERT_DELETE_API({ id: 'd23f2e10-d7d6-11eb-a928-71f3ef9d35d9' }).apiUrl).reply(
    withDelay([200, []]),
);
mock.onDelete(routes.ALERT_DELETE_API({ id: 'da181a00-d476-11eb-8596-2540419539a9' }).apiUrl).reply(
    withDelay([200, []]),
);
mock.onDelete(routes.ALERT_DELETE_API({ id: 'cc0ab120-d4a3-11eb-b5ee-6593c1ac8f09' }).apiUrl).reply(
    withDelay([200, []]),
);
mock.onDelete(routes.ALERT_DELETE_API({ id: '0aa12a30-996a-11eb-b009-3f6ded4fdb35' }).apiUrl).reply(
    withDelay([500, []]),
);
mock.onGet(routes.ALERT_BY_ID_API({ id: 'dc64fde0-9969-11eb-8dc3-1d415ccc50ec' }).apiUrl).reply(
    withDelay([
        200,
        {
            id: 'dc64fde0-9969-11eb-8dc3-1d415ccc50ec',
            start: '2021-06-06 00:45:34',
            end: '2021-06-06 05:00:34',
            title: 'Sample alert 2:',
            body: 'Has mock data.',
            priority_type: 'info',
            systems: ['primo', 'homepage'],
            created_by: '?',
            updated_by: 'uqtest2',
        },
    ]),
);
// mock.onAny(routes.ALERT_BY_ID_API({ id: 'dc64fde0-9969-11eb-8dc3-1d415ccc50ec' }).apiUrl).reply(withDelay([500, {}]));

mock.onGet(routes.ALERT_BY_ID_API({ id: '1db618c0-d897-11eb-a27e-df4e46db7245' }).apiUrl).reply(
    withDelay([
        200,
        {
            id: '1db618c0-d897-11eb-a27e-df4e46db7245',
            start: '2021-06-29 15:00:34',
            end: '2031-07-02 18:30:34',
            title: 'Example alert:',
            body: 'This alert can be edited in mock.[permanent][UQ community COVID-19 advice](https://about.uq.edu.au/coronavirus)',
            priority_type: 'urgent',
            systems: ['homepage'],
            created_by: 'uqtest1',
            updated_by: 'uqtest2',
        },
    ]),
);
mock.onGet(routes.ALERT_BY_ID_API({ id: 'd23f2e10-d7d6-11eb-a928-71f3ef9d35d9' }).apiUrl).reply(
    withDelay([
        200,
        {
            id: 'd23f2e10-d7d6-11eb-a928-71f3ef9d35d9',
            start: '2021-06-28 16:02:54',
            end: '2021-06-29 15:00:54',
            title: 'Face masks in the Library:',
            body: 'Test Extreme alert with a longish body content.[permanent][UQ community COVID-19 advice](https://about.uq.edu.au/coronavirus)',
            priority_type: 'extreme',
            created_by: '?',
            updated_by: null,
        },
    ]),
);
mock.onGet(routes.ALERT_BY_ID_API({ id: '0aa12a30-996a-11eb-b009-3f6ded4fdb35' }).apiUrl).reply(
    withDelay([
        200,
        {
            id: '0aa12a30-996a-11eb-b009-3f6ded4fdb35',
            start: '2031-09-04 02:00:55',
            end: '2032-09-04 03:00:55',
            title: 'Example alert:',
            body: 'This alert will return an error if deleted in mock',
            priority_type: 'info',
            created_by: '?',
            updated_by: null,
        },
    ]),
);

mock.onGet(routes.ALERT_BY_ID_API({ id: 'cc0ab120-d4a3-11eb-b5ee-6593c1ac8f09' }).apiUrl).reply(
    withDelay([
        200,
        {
            id: 'cc0ab120-d4a3-11eb-b5ee-6593c1ac8f09',
            start: '2021-06-27 14:00:57',
            end: '2021-06-27 14:50:57',
            title: 'Network outage, Duhig Tower, 2.30-2.45pm today.',
            body: 'There will be a short network outage in the Duhig Tower this afternoon (Sunday 27 June) for network maintenance. During this time the internet, library computers and printers will be affected. We apologise for any inconvenience.',
            priority_type: 'extreme',
            created_by: 'uqtest1',
            updated_by: 'uqtest2',
        },
    ]),
);
mock.onGet(routes.ALERT_BY_ID_API({ id: '232d6880-996a-11eb-8a79-e7fddae87baf' }).apiUrl).reply(withDelay([404, {}]));

function getSpecificAlert(alertId) {
    return alertList.find(alert => alert?.id === alertId);
}
mock.onGet(/alert\/.*/).reply(config => {
    const urlparts = config.url.split('/').pop();
    const alertId = urlparts.split('?')[0];
    if (alertId === '232d6880-996a-11eb-8a79-e7fddae87baf') {
        return [404, { status: 'error', message: 'No records found for that UUID' }];
    }
    return [200, getSpecificAlert(alertId)];
});

// MEMBERSHIP
// The data the form and landing chooser are built from, and whether the signed-in user has a renewal waiting.
// Grown as the membership app is migrated across.
mock.onGet(routes.MEMBERSHIP_FORM_DATA_API().apiUrl).reply(withDelay([200, membershipFormData]));

// The membership types and their expiry dates, for the admin settings screen. The save mirrors the API: a date
// equal to the computed one, or a blank one, drops the override and returns the type to its computed date; any
// other date is stored as an override. The in-memory copy is updated so a change persists across a reload the
// way the real store would hold it.
// `?responseType=membershipLoadError` fails both admin loads, so the load-failed alert can be seen.
mock.onGet(routes.MEMBERSHIP_TYPES_API().apiUrl).reply(() =>
    withDelay(responseType === 'membershipLoadError' ? [500, {}] : [200, membershipTypes])(),
);

// A well-formed but impossible date - a month past 12 or a day past 31 - models the backend refusing the value.
const isImpossibleDate = value => {
    const [day, month] = String(value).split('-').map(Number);
    return day > 31 || month > 12;
};

mock.onPost(new RegExp('^membership/admin/types/[^/]+$')).reply(config => {
    const name = config.url.split('/')[3];
    const posted = JSON.parse(config.data);
    if (posted.expiry && isImpossibleDate(posted.expiry)) {
        return withDelay([500, { message: 'The expiry date could not be saved.' }])();
    }
    const type = membershipTypes.find(item => item.name === name);
    if (type) {
        // Blank, or equal to the computed date, means "use the computed date"; anything else is an override.
        const reverts = !posted.expiry || posted.expiry === type.computed_expiry;
        type.expiry = reverts ? type.computed_expiry : posted.expiry;
    }
    return withDelay([200, type ?? posted])();
});
// The real API answers `renewing: true` only for a member who actually has a renewal due. The mock mirrors that
// so all three landing states are reachable locally: `?user=emcommunity` is due for renewal (renewal prompt);
// any other signed-in user sees the "become a member" welcome; a signed-out visitor sees the returning-member
// intro. Returning `renewing: true` for everyone hid the welcome state entirely.
mock.onGet(new RegExp(escapeRegExp('membership/check/renewing.*'))).reply(() =>
    withDelay([200, user === 'emcommunity' ? membershipRenewing : { renewing: false }])(),
);
// A submitted application: the API answers 201 with the saved record, echoing the type back. A paying type
// that sent a payment code gets its own code and a payment link; a free type gets neither.
mock.onPost(routes.MEMBERSHIP_CREATE_API().apiUrl).reply(config => {
    const { type, payment_code: paymentCode } = JSON.parse(config.data);
    const saved = membershipSubmitted('00000000-0000-0000-0000-000000000123', type, paymentCode);
    rememberSubmitted(saved);
    return withDelay([201, saved])();
});

// Whether the mock user is in the group the API gates the membership back-office on.
const isMembershipAdmin = () =>
    (mockData.accounts[user]?.groups ?? []).some(group => group.includes('lib_libapi_MembershipAdmins'));

// The received page reads an application back through this open route on a reload. Registered before the
// membership/{id}/{code} mock so `received` is not read as a code.
// The route has no auth, so anyone with the id can read it, and the answer is limited to what the page needs.
// membershipReceived covers the 403, 404 and payment link cases.
mock.onGet(new RegExp('^membership/[0-9a-f-]{36}/received$')).reply(config => {
    const id = config.url.split('/')[1];
    return withDelay(membershipReceived(id, findMembership(id)))();
});

// The admin-only full record. An applicant who isn't in the admin group is refused.
mock.onGet(new RegExp('^membership/admin/[0-9a-f-]{36}$')).reply(config =>
    withDelay(membershipAdminRead(config.url.split('/')[2], isMembershipAdmin()))(),
);

// Recording a payment on the gateway's return leg. The API answers with the id alone, and leaves the member
// unconfirmed until an admin checks the payment. The payment is saved, so a reloaded received page knows the
// applicant has paid.
mock.onPost(new RegExp('^membership/[^/]+/payment$')).reply(config =>
    withDelay(membershipPaymentRecorded(config.url.split('/')[1], JSON.parse(config.data)))(),
);

// A renewal link (membership/{id}/{code}) resolves to the record the form opens prefilled.
mock.onGet(new RegExp(`^membership/${membershipRenewal.id}/[^/]+$`)).reply(withDelay([200, membershipRenewal]));

// Submitting a renewal answers with the saved record. It keeps the stored type and clears the payment results,
// and a paying type gets its own code and a payment link whatever code the form sent.
// The renewal is saved as the API saves it, so a reload of the received page reads it back.
mock.onPost(new RegExp('^membership/[^/]+/[^/]+/renew$')).reply(config => {
    const saved = membershipRenewed(membershipRenewal, JSON.parse(config.data));
    rememberSubmitted(saved);
    return withDelay([200, saved])();
});

// Uploading a supporting document answers with the stored attachment.
mock.onPost(routes.MEMBERSHIP_FILE_UPLOAD_API().apiUrl).reply(withDelay([200, [membershipAttachment]]));

// Reading a stored document back answers with a signed URL to it, as the sole element of an array. The real
// endpoint hands back a short-lived CloudFront URL; here it points at a same-origin asset so opening it in the
// admin has something harmless to land on rather than a network the mocked app cannot reach.
mock.onGet(new RegExp('^file/membership/[^/]+$')).reply(withDelay([200, [`${window.location.origin}/favicon.ico`]]));

// Confirming an application. The real endpoint posts to Alma and Prism to issue the account. Success answers
// 200 with the confirmed record; a refusal the backend can name - here, an applicant who is already a member
// (id 104) - answers with a 4xx carrying that reason as a message, so the admin is told what actually failed
// rather than having a 200 unpacked to discover it did. The message travels as the API frames it, a
// single-element array.
mock.onPost(new RegExp('^membership/admin/[^/]+/confirm$')).reply(config => {
    const id = config.url.split('/')[2];
    const membership = membershipList.find(item => item.id === id);
    if (id.endsWith('104')) {
        return withDelay([422, ['This applicant is already a member.']])();
    }
    return withDelay([200, { ...membership, status: 'confirmed', confirmed_on: '17-07-2026' }])();
});

// Saving an edited expiry or barcode. The admin sends the whole record back with the one field changed, and
// the API answers with what it stored. Reached at the same address as reading one by id, with POST.
//
// The two ways this fails are not alike, and both are copied from the API rather than invented:
//
//   a taken barcode  -> 400, body is internal text naming the barcode and a record id
//   a bad expiry     -> 422, body is a message written to be read
//
// locale.global.errorMessages has no 400, so the first arrives at the page as a bare axios Error and the page
// supplies wording of its own; the second is merged over the 422 wording by the interceptor and shown as-is.
mock.onPost(new RegExp('^membership/admin/[0-9a-f-]{36}$')).reply(config => {
    const membership = JSON.parse(config.data);
    if (String(membership.barcode).endsWith('0000')) {
        return withDelay([
            400,
            `Membership: Barcode is already in use [barcode: ${membership.barcode}] (when checking for id = ${membership.id})`,
        ])();
    }
    if (!/^([0-2]?[0-9]|3[01])-([0]?[1-9]|1[0-2])-[0-9]{4}$/.test(String(membership.expires_on ?? ''))) {
        return withDelay([
            422,
            {
                message:
                    'The expiry date was invalid. Either it was not in the correct format of "d-m-Y" or that' +
                    " date doesn't exist (eg 31-09-2023).",
            },
        ])();
    }
    const stored = findMembership(membership.id);
    if (!stored) {
        return withDelay([404, [`Membership: user ${membership.id} Not Found`]])();
    }
    // The payment results stay as stored. Only the payment callback writes them.
    return withDelay([200, membershipAdminEdited(stored, membership)])();
});

// Resending a renewal email. The API answers a send with 204 and an empty body. A member who has paid but
// isn't confirmed yet is refused with a 422. The body is a one-element array holding the message, as the API
// sends it.
mock.onGet(new RegExp('^membership/admin/[^/]+/mail$')).reply(config => {
    const id = config.url.split('/')[2];
    if (hasPaymentAwaitingCheck(findMembership(id))) {
        return withDelay([422, [RENEWAL_EMAIL_PAYMENT_WAITING]])();
    }
    return withDelay([204])();
});

// Deleting an application - reached at the same address as reading one by id, with the DELETE method, so it
// does not collide with the GET above.
mock.onDelete(new RegExp('^membership/admin/[0-9a-f-]{36}$')).reply(withDelay([200, { status: 'ok' }]));

// The admin back-office at /admin/membership. The real queue is ~9,500 applications, so this endpoint answers
// with one searched, filtered, ordered page at a time inside an envelope - `{ data, pagination, counts }`. The
// filtering, paging and counting are all modelled here so the frontend is built against the intended contract.
//
// Day-first submitted dates are turned into a sortable YYYYMMDDHHmmss key.
const membershipSortKey = membership => {
    const [date = '', time = ''] = String(membership.submitted_on ?? '').split(' ');
    const [day = '', month = '', year = ''] = date.split('-');
    return `${year}${month}${day}${time.replace(/:/g, '')}`;
};

mock.onGet(new RegExp('^membership/admin/memberships')).reply(config => {
    if (responseType === 'membershipLoadError') {
        return withDelay([500, {}])();
    }
    const params = config.params ?? {};
    const name = params['filter[name]'];
    const type = params['filter[type]'];
    const status = params['filter[status]'];
    const ascending = params['orderBy[submitted_on]'] === 'ASC';
    const page = Number(params.page ?? 1);
    const perPage = Number(params.per_page ?? 20);

    // Name matches on any part of the name or the email; type matches exactly.
    const scoped = membershipList.filter(
        membership =>
            (!name ||
                `${membership.first_name} ${membership.sn} ${membership.mail}`
                    .toLowerCase()
                    .includes(String(name).toLowerCase())) &&
            (!type || membership.type === type),
    );

    // Counts respect the name and type search but not the status filter, so the triage tiles keep their totals
    // as the admin moves between statuses.
    const countFor = value => scoped.filter(membership => membership.status === value).length;
    const counts = {
        all: scoped.length,
        unconfirmed: countFor('unconfirmed'),
        renewing: countFor('renewing'),
        confirmed: countFor('confirmed'),
    };

    const filtered = scoped.filter(membership => !status || status === 'all' || membership.status === status);
    const sorted = [...filtered].sort((a, b) => {
        const comparison = membershipSortKey(a).localeCompare(membershipSortKey(b));
        return ascending ? comparison : -comparison;
    });

    const total = sorted.length;
    const start = (page - 1) * perPage;
    const data = sorted.slice(start, start + perPage);
    const pagination = { total, page, per_page: perPage, pages: Math.ceil(total / perPage) };

    return withDelay([200, { data, pagination, counts }])();
});

mock.onPost(new RegExp(escapeRegExp(routes.UPLOAD_PUBLIC_FILES_API().apiUrl))).reply(200, [
    {
        key: '123456-123456-123456-123456-123456',
        type: 'mimetype',
        name: 'name',
        size: 9999,
    },
]);

mock.onPost(new RegExp(escapeRegExp(routes.FILE_UPLOAD_PRESIGNED().apiUrl))).reply(() => [
    parsedQueryString?.responseStatus?.presigned || 200,
    [parsedQueryString?.responseBody?.presigned || ''],
]);

mock.onPut(/.*s3.*.amazonaws.com\/.*/).reply(() => [
    parsedQueryString?.responseStatus?.s3 || 200,
    parsedQueryString?.responseBody?.s3,
]);

// object files
mock.onDelete(new RegExp(escapeRegExp(routes.DLOR_OBJECT_FILE_DESTROY_API('.*', '.*').apiUrl))).reply(() => [
    parsedQueryString?.responseStatus?.dlorObjectFileDestroy || 200,
    [parsedQueryString?.responseBody?.dlorObjectFileDestroy || ''],
]);

function getSpecificTeam(teamId) {
    return (
        !!dlor_team_list &&
        !!dlor_team_list.data &&
        dlor_team_list.data.length > 0 &&
        dlor_team_list.data.find(team => team.team_id === teamId)
    );
}
function getSpecificDlorObject(dlorId) {
    const arrayOfOneRecord = dlor_all.data.filter(o => o.object_public_uuid === dlorId);
    const singleRecord = arrayOfOneRecord.length > 0 ? arrayOfOneRecord.pop() : null;
    !!singleRecord && (singleRecord.object_link_types = dlor_file_type_list.data);
    const currentTeamDetails = getSpecificTeam(singleRecord?.object_owning_team_id);
    if (!!singleRecord && !!currentTeamDetails) {
        singleRecord.owner.team_name = currentTeamDetails.team_name;
        singleRecord.owner.team_email = currentTeamDetails.team_email;
        singleRecord.owner.team_manager = currentTeamDetails.team_manager;
    }

    return singleRecord === null
        ? [404, {}]
        : [200, { data: { ...singleRecord, ...JSON.parse(parsedQueryString?.responseBody?.getDlorObject || '{}') } }];
}

mock.onGet(/dlor\/auth\/object\/.*\/edit/)
    .reply(config => {
        const dlorId = config.url.split('/').at(-2).split('?')[0];
        if (responseType === 'error') {
            return [500, {}];
        } else if (dlorId === 'missingRecord') {
            return [200, { data: {} }];
        } else if (dlorId === 'object_404') {
            return [404, { status: 'error', message: 'No records found for that UUID' }];
        } else {
            return getSpecificDlorObject(dlorId);
        }
    })
    .onGet(/dlor\/(public|auth)\/find\/.*/)
    .reply(config => {
        const urlparts = config.url.split('/').pop();
        const dlorId = urlparts.split('?')[0];
        if (responseType === 'error') {
            return [500, {}];
        } else if (dlorId === 'missingRecord') {
            return [200, { data: {} }]; // this would more likely be a 404
        } else if (dlorId === 'object_404') {
            return [404, { status: 'error', message: 'No records found for that UUID' }];
        } else {
            return getSpecificDlorObject(dlorId);
        }
    })
    .onGet(/dlor\/auth\/team\/.*/)
    .reply(config => {
        const urlparts = config.url.split('/').pop();
        const teamId = urlparts.split('?')[0];
        if (responseType === 'error') {
            return [500, {}];
        } else if (teamId === 'missingRecord') {
            return [200, { data: {} }]; // this would more likely be a 404
        } else if (teamId === 'object_404') {
            return [404, { status: 'error', message: 'No records found for that UUID' }];
        } else {
            return [200, { data: dlor_team_list.data.find(team => team.team_id === Number(teamId)) }];
        }
    })
    .onPut(/dlor\/admin\/object\/.*/)
    .reply(config => {
        const urlparts = config.url.split('/').pop();
        const dlorId = urlparts.split('?')[0];
        if (responseType === 'saveError') {
            return [400, {}];
        } else if (dlorId === 'missingRecord') {
            return [200, { data: {} }]; // this would more likely be a 404
        } else {
            return getSpecificDlorObject(dlorId);
        }
    })
    .onGet(/dlor\/(admin|public)\/list\/full/)
    .reply(() => {
        if (responseType === 'fullListError') {
            return [500, {}];
        } else if (responseType === 'emptyResult') {
            return [200, { data: [] }]; // this would more likely be a 404
        } else {
            const currentRecords = dlor_all.data.map(d => {
                const newObj = { ...d }; // Create a shallow copy of the object
                delete newObj.object_series; // Delete the 'series' property
                return newObj;
            });
            return [200, { data: currentRecords }];
        }
    })
    .onGet('dlor/public/list/current')
    .reply(() => {
        if (responseType === 'error') {
            return [500, {}];
        } else if (responseType === 'emptyResult') {
            return [200, { data: [] }]; // this would more likely be a 404
        } else {
            const currentRecords = dlor_all.data
                .map(d => {
                    const newObj = { ...d }; // Create a shallow copy of the object
                    delete newObj.object_series; // Delete the 'series' property
                    return newObj;
                })
                .filter(o => o.object_status === 'current');
            return [200, { data: currentRecords }];
        }
    })
    .onGet('dlor/public/facet/list')
    .reply(() => {
        if (responseType === 'filtererror') {
            return [500, {}];
        } else if (responseType === 'filterLoadError') {
            return [500, { error: 'Filter api did not load' }];
        } else if (responseType === 'filterLoadEmpty') {
            return [200, []];
        } else {
            return [200, dlor_filter_list];
        }
    })
    .onGet('dlor/public/teams/list')
    .reply(() => {
        if (responseType === 'teamsLoadError') {
            return [500, { error: 'Teams api did not load' }];
        } else if (responseType === 'emptyResult') {
            return [200, { data: [] }]; // this should really be a 404?
        } else {
            return [200, dlor_team_list];
        }
    })
    .onPost('dlor/admin/team')
    .reply(() => {
        if (responseType === 'saveError') {
            return [400, {}];
        } else {
            return [
                200,
                {
                    data: {
                        objects_count: 0,
                        team_email: 'someone@example.com',
                        team_id: dlor_team_list.data.length + 1,
                        team_manager: '',
                        team_name: 'New Team name',
                    },
                },
            ];
        }
    })
    .onPut(/dlor\/auth\/team\/.*/)
    .reply(config => {
        const urlparts = config.url.split('/').pop();
        const teamId = urlparts.split('?')[0];
        // if (responseType === 'error') {
        //     return [500, {}];
        // } else if (teamId === 'missingRecord') {
        //     return [200, { data: {} }]; // this would more likely be a 404
        // } else if (teamId === 'object_404') {
        // return [404, { status: 'error', message: 'No records found for that UUID' }];
        // } else {
        return [200, { data: dlor_team_list.data.find(team => team.team_id === Number(teamId)) }];
        // }
    })
    .onDelete(/dlor\/admin\/team\/.*/)
    .reply(() => {
        if (responseType === 'saveError') {
            return [500, {}];
        } else {
            return [200, {}];
        }
    })
    .onPost('dlor/admin/object')
    .reply(() => {
        if (responseType === 'saveError') {
            return [500, {}];
        } else {
            // return [200, { data: getSpecificDlorObject('98j3-fgf95-8j34') }]; //any old id
            return getSpecificDlorObject('98j3-fgf95-8j34'); //any old id
        }
    })
    .onPut(/dlor\/auth\/object\/.*/)
    .reply(() => {
        if (responseType === 'saveError') {
            return [500, {}];
        } else {
            // return [200, { data: getSpecificDlorObject('98j3-fgf95-8j34') }]; //any old id
            return getSpecificDlorObject('98j3-fgf95-8j34'); //any old id
        }
    })
    .onDelete(/dlor\/admin\/object\/.*/)
    .reply(config => {
        if (responseType === 'deleteError') {
            return [500, {}];
            // } else if (responseType === 'saveError') {
            //     return [500, {}];
        } else {
            return [200, {}];
        }
    })
    .onGet(/dlor\/admin\/file_types\/list/)
    .reply(config => {
        if (responseType === 'error') {
            return [500, {}];
            // } else if (responseType === 'missingRecord') {
            //     return [200, { data: {} }]; // this would more likely be a 404
            // } else if (responseType === 'object_404') {
            //     return [404, { status: 'error', message: 'No records found' }];
        } else {
            return [200, dlor_file_type_list];
        }
    })

    .onGet(/dlor\/public\/series\/list/)
    .reply(config => {
        if (responseType === 'error') {
            return [500, {}];
        } else {
            return [200, dlor_series_all];
        }
    })
    .onGet(/dlor\/public\/series\/find\/5/)
    .reply(config => {
        return [500, {}];
    })
    .onGet(/dlor\/public\/series\/find\/9/)
    .reply(config => {
        if (responseType === 'error') {
            return [500, {}];
        } else {
            return [200, dlor_series_view_nodescription];
        }
    })
    .onGet(/dlor\/public\/series\/find\/.*/)
    .reply(config => {
        if (responseType === 'error') {
            return [500, {}];
        } else {
            return [200, dlor_series_view];
        }
    })
    .onDelete(/dlor\/admin\/series\/.*/)
    .reply(() => {
        if (responseType === 'saveError') {
            return [500, {}];
        } else {
            return [200, { status: 'OK' }];
        }
    })
    .onPut(/dlor\/admin\/series\/.*/)
    .reply(config => {
        const urlparts = config.url.split('/').pop();
        const seriesId = urlparts.split('?')[0];
        if (responseType === 'saveError') {
            return [500, {}];
        } else {
            return [200, { data: dlor_series_all.data.find(series => series.series_id === Number(seriesId)) }];
        }
    })
    .onPost('dlor/admin/series')
    .reply(() => {
        if (responseType === 'saveError') {
            return [400, {}];
        } else {
            return [200, { data: { objects_count: 0, series_name: 'New Series name' } }];
        }
    })
    .onPost(routes.DLOR_DEMOGRAPHICS_SAVE_API().apiUrl)
    .reply(() => {
        if (responseType === 'notifyError') {
            return [500, {}];
        } else if (responseType === 'alreadysubscribed') {
            return [200, { status: 'OK', data: { demographics: true, subscription: false } }];
        } else {
            return [200, { status: 'OK', data: { demographics: true, subscription: true } }];
        }
    })
    .onGet(routes.DLOR_SUBSCRIPTION_CONFIRMATION_API({ id: 'a_conf_code_that_is_known' }).apiUrl)
    .reply(() => {
        return [
            200,
            {
                data: {
                    response: 'ok',
                    object_public_uuid: '938h_4986_654f',
                    object_title: 'Artificial Intelligence - Digital Essentials',
                },
            },
        ];
    })
    .onGet(routes.DLOR_SUBSCRIPTION_CONFIRMATION_API({ id: 'error' }).apiUrl)
    .reply(() => {
        return [
            500,
            {
                status: 'error',
                error: 'something went wrong',
            },
        ];
    })
    .onGet(routes.DLOR_SUBSCRIPTION_CONFIRMATION_API({ id: 'a_conf_code_that_has_already_been_used' }).apiUrl)
    .reply(() => {
        return [
            200,
            {
                data: {
                    response: 'used',
                    object_public_uuid: '938h_4986_654f',
                    object_title: 'Artificial Intelligence - Digital Essentials',
                },
            },
        ];
    })
    .onGet(/dlor\/public\/.*\/confirm\/unsubscribe/)
    .reply(config => {
        const urlparts = config.url.split('/');
        const confirmationId = urlparts[2];
        if (confirmationId === 'unsubscribeError') {
            return [500, {}];
        } else {
            return [200, { data: { response: 'ok' } }];
        }
    })
    .onGet(/dlor\/public\/.*\/confirm\/find/)
    .reply(config => {
        const urlparts = config.url.split('/');
        const confirmationId = urlparts[2];
        if (['unsubscribeExpired', 'duplicateclick', 'noSuchConf'].includes(confirmationId)) {
            return [404, { status: 'error', message: 'Subscription not found with that hash' }];
        } else if (confirmationId === 'unsubscribeFindError') {
            return [500, {}];
        } else {
            return [
                200,
                {
                    data: {
                        subscription_id: 2,
                        object_uuid: '938h_4986_654f',
                        subscription_email: 'someone@example.com',
                        object: {
                            object_id: 1,
                            object_public_uuid: '938h_4986_654f',
                            object_title: 'Artificial Intelligence - Digital Essentials',
                        },
                        // etc
                    },
                },
            ];
        }
    })
    .onGet(routes.DLOR_SUBSCRIPTION_CONFIRMATION_API({ id: 'a_known_conf_code_that_has_expired' }).apiUrl)
    .reply(() => {
        return [
            200,
            {
                data: {
                    response: 'expired',
                    object_public_uuid: '938h_4986_654f',
                    object_title: 'Artificial Intelligence - Digital Essentials',
                },
            },
        ];
        // includes when they resubscribe on one they have already clicked?
    })
    .onGet(routes.DLOR_SUBSCRIPTION_CONFIRMATION_API({ id: 'an_unexpected_response_type' }).apiUrl)
    .reply(() => {
        return [
            200,
            {
                data: {
                    response: 'something_unexpected',
                    object_public_uuid: '938h_4986_654f',
                    object_title: 'Artificial Intelligence - Digital Essentials',
                },
            },
        ];
        // includes when they resubscribe on one they have already clicked?
    })
    .onGet(routes.DLOR_SUBSCRIPTION_CONFIRMATION_API({ id: 'a_conf_code_that_is_not_known' }).apiUrl)
    .reply(() => {
        return [200, { data: { response: 'missing', object_public_uuid: null, object_title: null } }];
    })
    .onGet(routes.DLOR_SUBSCRIPTION_CONFIRMATION_API({ id: 'wrong_data' }).apiUrl)
    .reply(() => {
        return [200, { data: { response: 'something unexpected', object_public_uuid: null, object_title: null } }];
    })
    .onGet(routes.DLOR_SUBSCRIPTION_CONFIRMATION_API({ id: 'a_conf_code_that_throws_an_error' }).apiUrl)
    .reply(() => {
        return [400, { error: 'something went wrong' }];
    })
    .onPost('dlor/admin/facet')
    .reply(() => {
        return [200, { data: { response: 'ok' } }];
    })
    .onPut(/dlor\/admin\/facet\/\d+/)
    .reply(() => {
        return [200, { data: { response: 'ok' } }];
    })
    .onDelete(/dlor\/admin\/facet\/\d+/)
    .reply(() => {
        return [200, { data: { response: 'ok' } }];
    })
    .onGet('dlor/auth/favourites')
    .reply(() => {
        return [
            200,
            {
                data: [
                    {
                        favourite_id: 3,
                        object_public_uuid: '9k45_hgr4_876h',
                        favourite_username: 'uqslanca',
                    },
                    {
                        favourite_id: 2,
                        object_public_uuid: 'kj5t_8yg4_kj4f',
                        favourite_username: 'uqslanca',
                    },
                ],
            },
        ];
    })
    .onPost('dlor/auth/favourites')
    .reply(() => {
        return [
            200,
            {
                data: [
                    {
                        favourite_id: 3,
                        object_public_uuid: '9k45_hgr4_876h',
                        favourite_username: 'uqslanca',
                    },
                    {
                        favourite_id: 2,
                        object_public_uuid: 'kj5t_8yg4_kj4f',
                        favourite_username: 'uqslanca',
                    },
                ],
            },
        ];
    })
    .onDelete('dlor/auth/favourites')
    .reply(() => {
        return [200, { data: [] }];
    })
    .onGet(routes.DLOR_DEMOGRAPHICS_REPORT_API().apiUrl)
    .reply(() => {
        return [200, { data: dlor_demographics_report }];
    })
    .onGet(routes.DLOR_FAVOURITES_REPORT_API().apiUrl)
    .reply(() => {
        if (responseType === 'loadError') {
            return [500, {}];
        } else {
            return [200, { data: dlor_favourites_report }];
        }
    })
    .onGet(/dlor\/admin\/object\/notes\/.*/)
    .reply(() => {
        return [200, dlor_admin_notes];
    })
    .onPost(/dlor\/admin\/object\/notes\/.*/)
    .reply(() => {
        return [200, dlor_admin_notes];
    })
    .onPost(/dlor\/auth\/teammember/)
    .reply(() => {
        return [200, { data: [] }];
    })
    .onPost(/dlor\/admin\/keywords/)
    .reply(() => {
        return [200, { data: [] }];
    })
    .onPut(/dlor\/auth\/teammember\/\d+/)
    .reply(() => {
        return [200, { data: { success: true } }];
    })
    .onDelete(/dlor\/auth\/teammember\/\d+/)
    .reply(() => {
        return [200, { data: { success: true } }];
    })
    .onPost(/dlor\/auth\/keywords\/request/)
    .reply(() => {
        return [200, { data: { success: true } }];
    })
    .onGet(/dlor\/public\/keywords\/list/)
    .reply(() => {
        return [200, dlor_keywords];
    })
    .onPost(/dlor\/admin\/schedule/)
    .reply(() => {
        return [200, dlorSchedules];
    })
    .onPut(/dlor\/admin\/schedule\/3/)
    .reply(() => {
        return [500, { message: 'Simulated server error on schedule ID 3' }];
    })
    .onPut(/dlor\/admin\/schedule\/\d+/)
    .reply(() => {
        return [200, dlorSchedules];
    })
    .onDelete(/dlor\/admin\/schedule\/3/)
    .reply(() => {
        return [500, { message: 'Simulated server error on schedule ID 3' }];
    })
    .onDelete(/dlor\/admin\/schedule\/\d+/)
    .reply(() => {
        return [200, dlorSchedules];
    })
    .onGet(/dlor\/admin\/schedule/)
    .reply(() => {
        return [200, dlorSchedules];
    })
    .onGet(/dlor\/auth\/dashboard/)
    .reply(() => {
        return [200, dlorDashboardData];
    })
    .onGet(routes.DLOR_STATISTICS_API().apiUrl)
    .reply(() => {
        return [200, dlor_statistics];
    });

mock.onGet('exams/course/FREN1010/summary')
    .reply(() => {
        if (responseType === 'springshareError') {
            return [500, {}];
        }
        return [200, exams_FREN1010];
    })
    .onGet('exams/course/FREN1011/summary')
    .reply(() => {
        return [200, exams_FREN1011];
    })
    .onGet('exams/course/HIST1201/summary')
    .reply(() => {
        return [200, exams_HIST1201];
    })
    .onGet('exams/course/PHIL1002/summary')
    .reply(() => {
        return [200, exams_PHIL1002];
    })
    .onGet('exams/course/ACCT1101/summary')
    .reply(() => {
        return [200, exams_ACCT1101];
    })

    .onGet('library_guides/FREN1010')
    .reply(() => {
        if (responseType === 'springshareError') {
            return [500, {}];
        }
        return [200, libraryGuides_FREN1010];
    })
    .onGet('library_guides/FREN1011')
    .reply(() => {
        return [200, libraryGuides_FREN1010];
    })
    .onGet('library_guides/HIST1201')
    .reply(() => {
        return [200, libraryGuides_HIST1201];
    })
    .onGet('library_guides/PHIL1002')
    .reply(() => {
        return [200, libraryGuides_PHIL1002];
    })
    .onGet('library_guides/ACCT1101')
    .reply(() => {
        return [200, libraryGuides_ACCT1101];
    })

    .onGet('learning_resources/reading_list/count/FREN1010/St Lucia/Semester%25202%25202020')
    .reply(() => {
        return [200, courseReadingList_FREN1010];
    })
    .onGet('learning_resources/reading_list/count/PHYS1101E/UQ College/Semester%25202%25202020')
    .reply(() => {
        return [404, 'Unable to retrieve this course list: Title for PHYS1101E not available'];
    })
    .onGet('library_guides/PHYS1101E')
    .reply(() => {
        return [200, []];
    })
    .onGet('exams/course/PHYS1101E/summary')
    .reply(() => {
        return [200, []];
    })
    .onGet('learning_resources/reading_list/count/FREN1011//Semester%25202%25202020')
    .reply(() => {
        return [200, courseReadingList_FREN1011];
    })
    .onGet('learning_resources/reading_list/count/HIST1201/St Lucia/Semester%25202%25202020')
    .reply(() => {
        return [200, courseReadingList_HIST1201];
    })
    .onGet('learning_resources/reading_list/count/PHIL1002/St Lucia/Semester%25203%25202020')
    .reply(() => {
        return [200, courseReadingList_PHIL1002];
    })
    .onGet('learning_resources/reading_list/count/ACCT1101/St Lucia/Semester%25202%25202020')
    .reply(() => {
        return [200, courseReadingList_ACCT1101];
    })

    .onGet('learning_resources/suggestions', {
        params: {
            asymmetricMatch: actual => !!actual && actual.hint !== undefined,
        },
    })
    .reply(() => {
        return [200, subjectSearchSuggestions];
    })

    .onGet('exams/suggestions/fr')
    .reply(() => {
        return [200, examSuggestion_FREN];
    })
    .onGet('exams/suggestions/fre')
    .reply(() => {
        return [200, examSuggestion_FREN];
    })
    .onGet('exams/suggestions/fren')
    .reply(() => {
        return [200, examSuggestion_FREN];
    })
    .onGet('exams/suggestions/fren1')
    .reply(() => {
        return [200, examSuggestion_FREN];
    })
    .onGet('exams/suggestions/fren10')
    .reply(() => {
        return [200, examSuggestion_FREN];
    })
    .onGet('exams/suggestions/fren101')
    .reply(() => {
        return [200, examSuggestion_FREN];
    })
    .onGet('exams/suggestions/fren1010')
    .reply(() => {
        return [200, examSuggestion_FREN];
    })
    .onGet('exams/suggestions/em') // this course code fragment does not return any results - mnemonic: empty
    .reply(() => {
        return [200, []];
    })
    .onGet('exams/suggestions/fa') // so dev can start typing in fail without it being weird
    .reply(() => {
        return [200, []];
    })
    .onGet('exams/suggestions/fai')
    .reply(() => {
        return [200, []];
    })
    .onGet('exams/suggestions/fail')
    .reply(() => {
        return [500, []];
    })
    .onGet('exams/suggestions/XYZA')
    .reply(() => {
        return [200, []];
    })
    .onGet('exams/search/PHYS1001')
    .reply(() => {
        return [200, examSearch_PHYS1001];
    })
    .onGet('exams/search/PHYS100')
    .reply(() => {
        return [200, examSearch_PHYS1001];
    })
    .onGet('exams/search/FREN')
    .reply(() => {
        return [200, examSearch_FREN];
    })
    .onGet('exams/search/fr')
    .reply(() => {
        return [200, examSearch_FREN];
    })
    .onGet('exams/search/fre')
    .reply(() => {
        return [200, examSearch_FREN];
    })
    .onGet('exams/search/fren')
    .reply(() => {
        return [200, examSearch_FREN];
    })
    .onGet('exams/search/fren1')
    .reply(() => {
        return [200, examSearch_FREN];
    })
    .onGet('exams/search/fren10')
    .reply(() => {
        return [200, examSearch_FREN];
    })
    .onGet('exams/search/fren101')
    .reply(() => {
        return [200, examSearch_FREN];
    })
    .onGet('exams/search/fren1010')
    .reply(() => {
        return [200, examSearch_FREN];
    })
    .onGet('exams/search/dent')
    .reply(() => {
        return [200, examSearch_DENT80];
    })
    .onGet('exams/search/dent1050')
    .reply(() => {
        return [
            200,
            {
                ...examSearch_DENT80,
                papers: [
                    ...examSearch_DENT80.papers.filter(course =>
                        course.some(s => s.some(p => p?.courseCode?.toUpperCase() === 'DENT1050')),
                    ),
                ],
            },
        ];
    })
    .onGet('exams/search/mock404')
    .reply(() => {
        return [404, []];
    })
    .onGet('exams/search/empt') // this course code fragment does not return any results - mnemonic: empty
    .reply(() => {
        return [
            200,
            {
                minYear: 2017,
                maxYear: 2022,
                periods: [],
                papers: [],
            },
        ];
    })
    .onGet('exams/search/fail')
    .reply(() => {
        return [500, []];
    })
    .onGet(/exams\/search.*/)
    .reply(config => {
        const urlparts = config.url.split('/').pop();
        const engSuffix = urlparts.split('?')[0];
        if (!!engSuffix.toLowerCase().startsWith('engg')) {
            const result = filterExamPaperListByPattern(examSearch_ENGG, `${engSuffix}`);
            return [200, result];
        }
        return [404, []];
    })

    /** TEST AND TAG ROUTES **/

    // user
    .onGet(routes.TEST_TAG_USER_API().apiUrl)
    .reply(config => {
        const userVal = () => {
            switch (user) {
                case 'uqpf':
                    return testTag_user_UQPF;
                case 'uqttadmin':
                    return test_tag_user_permissions.uqttadmin;
                case 'uqttreport':
                    return test_tag_user_permissions.uqttreport;
                case 'uqttinspect':
                    return test_tag_user_permissions.uqttinspect;
                case 'uqttalter':
                    return test_tag_user_permissions.uqttalter;
                default:
                    return testTag_user;
            }
        };
        return [200, userVal()];
    })

    // dashboard CONFIG
    .onGet(routes.TEST_TAG_ONLOAD_DASHBOARD_API().apiUrl)
    .reply(config => {
        if (user === 'uqpf') {
            return [400, { status: 'Test Error' }];
        }
        return [200, testTag_dashboardOnLoad];
    })

    // inspection CONFIG
    .onGet(routes.TEST_TAG_ONLOAD_INSPECT_API().apiUrl)
    .reply(config => {
        return [200, config?.headers['X-Uql-Token'] === 'uqpf' ? testTag_onLoadUQPF : testTag_inspectionOnLoad];
    })

    // T&T SITES
    .onGet(routes.TEST_TAG_SITE_API().apiUrl)
    .reply(config => {
        return [200, testTag_siteList];
    })

    // T&T BUILDINGS

    // T&T FLOORS
    .onGet(/test-and-tag\/building\/\d+\/current/)
    .reply(config => {
        const r = /\d+/;
        const id = parseInt(config.url.match(r)?.[0], 10 ?? 0);
        return [200, { data: testTag_floorList.data.find(floor => floor.building_id === id) }];
    })

    // T&T ROOMS
    .onGet(/test-and-tag\/floor\/\d+\/current/)
    .reply(config => {
        const r = /\d+/;
        const id = parseInt(config.url.match(r)?.[0], 10 ?? 0);
        return [200, { data: testTag_roomList.data.find(room => room.floor_id === id) }];
    })

    // T&T LOCATIONS
    .onPost(routes.TEST_TAG_ADD_LOCATION_API('site').apiUrl)
    .reply(() => [200, { status: 'OK' }])
    .onPut(new RegExp(panelRegExp(routes.TEST_TAG_MODIFY_LOCATION_API({ type: 'site', id: '.*' }).apiUrl)))
    .reply(() => [200, { status: 'OK' }])
    .onPost(routes.TEST_TAG_ADD_LOCATION_API('building').apiUrl)
    .reply(() => [200, { status: 'OK' }])
    .onPut(new RegExp(panelRegExp(routes.TEST_TAG_MODIFY_LOCATION_API({ type: 'building', id: '.*' }).apiUrl)))
    .reply(() => [200, { status: 'OK' }])
    .onPost(routes.TEST_TAG_ADD_LOCATION_API('floor').apiUrl)
    .reply(() => [200, { status: 'OK' }])
    .onPut(new RegExp(panelRegExp(routes.TEST_TAG_MODIFY_LOCATION_API({ type: 'floor', id: '.*' }).apiUrl)))
    .reply(() => [200, { status: 'OK' }])
    .onPost(routes.TEST_TAG_ADD_LOCATION_API('room').apiUrl)
    .reply(() => [200, { status: 'OK' }])
    .onPut(new RegExp(panelRegExp(routes.TEST_TAG_MODIFY_LOCATION_API({ type: 'room', id: '.*' }).apiUrl)))
    .reply(() => [200, { status: 'OK' }])
    .onDelete(/test-and-tag\/site|building|floor\/5/)
    .reply(() => [200, { status: 'OK' }])
    // .onDelete(/test-and-tag\/site|building|floor\/.*/)
    // .reply(() => [400, { message: '52 is a test error', status: 'error' }])
    // T&T MANAGE INSPECTION DEVICES
    .onGet(routes.TEST_TAG_INSPECTION_DEVICE_API().apiUrl)
    .reply(() => {
        return [200, testTag_inspectionDevices];
    })
    .onPost(routes.TEST_TAG_ADD_INSPECTION_DEVICE_API().apiUrl)
    .reply(() => [200, { status: 'OK' }])
    .onPut(new RegExp(panelRegExp(routes.TEST_TAG_MODIFY_INSPECTION_DEVICE_API('.*').apiUrl)))
    .reply(() => [200, { status: 'OK' }])
    .onDelete(new RegExp(panelRegExp(routes.TEST_TAG_MODIFY_INSPECTION_DEVICE_API('.*').apiUrl)))
    .reply(() => [200, { status: 'OK' }])

    .onGet(/test-and-tag\/asset\/search\/current\/.*[?]without_discards=1&all_teams=1/)
    .reply(config => {
        const patternTmp = config.url.split('/').pop();
        const pattern = patternTmp.split('?')[0];
        const allAssets = [...testTag_assets.data, ...testTag_assets_all.data];
        // filter array to matching asset id's
        return [
            200,
            {
                data: allAssets.filter(
                    asset =>
                        asset.asset_id_displayed.toUpperCase().startsWith(pattern.toUpperCase()) &&
                        asset.asset_status !== 'DISCARDED',
                ),
            },
        ];
    })
    .onGet(/test-and-tag\/asset\/search\/current\/.*[?]without_discards=1/)
    .reply(config => {
        const patternTmp = config.url.split('/').pop();
        const pattern = patternTmp.split('?')[0];
        // filter array to matching asset id's
        return [
            200,
            {
                data: testTag_assets.data.filter(
                    asset =>
                        asset.asset_id_displayed.toUpperCase().startsWith(pattern.toUpperCase()) &&
                        asset.asset_status !== 'DISCARDED',
                ),
            },
        ];
    })
    .onGet(/test-and-tag\/asset\/search\/current\/.*[?]all_teams=1/)
    .reply(config => {
        const patternTmp = config.url.split('/').pop();
        const pattern = patternTmp.split('?')[0];
        const allAssets = [...testTag_assets.data, ...testTag_assets_all.data];
        // filter array to matching asset id's
        return [
            200,
            {
                data: allAssets.filter(asset =>
                    asset.asset_id_displayed.toUpperCase().startsWith(pattern.toUpperCase()),
                ),
            },
        ];
    })

    // ASSETS (with pattern matching)
    .onGet(/test-and-tag\/asset\/search\/current\/*/)
    .reply(config => {
        const pattern = config.url.split('/').pop();
        // filter array to matching asset id's
        return [
            200,
            {
                data: testTag_assets.data.filter(asset =>
                    asset.asset_id_displayed.toUpperCase().startsWith(pattern.toUpperCase()),
                ),
            },
        ];
    })

    .onPost(routes.TEST_TAG_ASSET_ACTION().apiUrl)
    .reply(() => [
        200,
        {
            data: {
                asset_status: 'CURRENT',
                asset_id_displayed: 'UQL000298',
                user_licence_number: '13962556',
                action_date: '2022-11-16',
                asset_next_test_due_date: '2023Nov16',
            },
        },
    ])
    .onPost(routes.TEST_TAG_ASSETTYPE_ADD().apiUrl)
    // .reply(() => {
    //     return [500, []];
    // })
    .reply(() => [
        200,
        {
            status: 'ok',
            data: {
                asset_type_id: 99999,
                asset_type_name: 'PWRC13-10',
                asset_type_class: 'Cable',
                asset_type_power_rating: '10',
                asset_type: 'IEC C13 Power Cable (10 Amp)',
                asset_type_notes: 'Standard Computer Type Cable',
            },
        },
    ])

    // Test and Tag Asset Types
    .onGet(routes.TEST_TAG_ASSETTYPE_API().apiUrl)
    .reply(() => [
        200,
        {
            status: 'OK',
            data: test_tag_asset_types.data,
        },
    ])
    .onPost(routes.TEST_TAG_ADD_ASSET_TYPE_API().apiUrl)
    .reply(() => [
        200,
        {
            status: 'OK',
        },
    ])
    .onPut(/test-and-tag\/asset-type\/\d+/)
    .reply(
        withDelay([
            200,
            {
                status: 'OK',
            },
        ]),
    )
    .onPost(routes.TEST_TAG_DELETE_REASSIGN_ASSETTYPE_API().apiUrl)
    .reply(() => [
        200,
        {
            status: 'OK',
            data: {
                effected_assets: 1,
                effected_asset_types: 1,
            },
        },
    ])
    .onDelete(/test-and-tag\/asset-type\/52/)
    .reply(() => {
        return [
            400,
            {
                status: 'error',
                message: '52 is a test error',
            },
        ];
    })
    .onDelete(/test-and-tag\/asset-type\/\d+/)
    .reply(() => {
        return [200, { status: 'OK' }];
    })
    .onGet(routes.TEST_TAG_REPORT_INSPECTIONS_DUE_API({ period: '3', periodType: 'month' }).apiUrl)
    .reply(() => [200, test_tag_pending_inspections])
    .onGet(routes.TEST_TAG_REPORT_INSPECTIONS_DUE_API({ period: '3', periodType: 'month', teamSlug: 'WSS' }).apiUrl)
    .reply(() => [
        200,
        { data: test_tag_pending_inspections.data.filter(inspection => inspection.asset_team_owned_by === 'WSS') },
    ])
    .onGet(routes.TEST_TAG_REPORT_INSPECTIONS_DUE_API({ period: '3', periodType: 'month', teamSlug: 'SPACES' }).apiUrl)
    .reply(() => [
        200,
        { data: test_tag_pending_inspections.data.filter(inspection => inspection.asset_team_owned_by === 'SPACES') },
    ])
    .onGet(
        routes.TEST_TAG_REPORT_INSPECTIONS_DUE_API({
            period: '3',
            periodType: 'month',
            locationId: '1',
            locationType: 'site',
        }).apiUrl,
    )
    .reply(() => [200, test_tag_pending_inspections_site])
    .onGet(
        routes.TEST_TAG_REPORT_INSPECTIONS_DUE_API({
            period: '3',
            periodType: 'month',
            locationId: '1',
            locationType: 'building',
        }).apiUrl,
    )
    .reply(() => [200, test_tag_pending_inspections_building])
    .onGet(
        routes.TEST_TAG_REPORT_INSPECTIONS_DUE_API({
            period: '3',
            periodType: 'month',
            locationId: '1',
            locationType: 'floor',
        }).apiUrl,
    )
    .reply(() => [200, test_tag_pending_inspections_floor])
    .onGet(
        routes.TEST_TAG_REPORT_INSPECTIONS_DUE_API({
            period: '3',
            periodType: 'month',
            locationId: '1',
            locationType: 'room',
        }).apiUrl,
    )
    .reply(() => [200, test_tag_pending_inspections_room])
    // .onGet(
    //     new RegExp(
    //         panelRegExp(routes.TEST_TAG_REPORT_INSPECTIONS_BY_LICENCED_USER_API('.*').apiUrl),
    //     ),
    // )
    // .reply(config => {
    //     const url = new URL(`${config.baseURL}${config.url}`);
    //     const params = url.searchParams;
    //     const userRange = params.has('user_range')
    //         ? params
    //               .get('user_range')
    //               .split(',')
    //               .map(item => parseInt(item, 10))
    //         : null;
    //     const dateStart = params.has('start_date') ? params.get('start_date') : null;
    //     const dateEnd = params.has('start_date') ? params.get('end_date') : null;
    //     const data =
    //         !!userRange || !!dateStart || !!dateEnd
    //             ? test_tag_inspections_by_licenced_user.data.user_inspections.filter(
    //                   user =>
    //                       (!!userRange ? userRange.includes(user.user_id) : user.user_id !== '') &&
    //                       (!!dateStart ? user.start_date >= dateStart : user.start_date !== '') &&
    //                       (!!dateEnd ? user.start_date <= dateEnd : user.end_date !== ''),
    //               )
    //             : test_tag_inspections_by_licenced_user.data.user_inspections;

    //     const total = data.reduce((prev, curr) => prev + curr.total_for_user, 0);

    //     return [
    //         200,
    //         {
    //             data: {
    //                 user_inspections: data,
    //                 total_inspections: total,
    //             },
    //         },
    //     ];
    // })

    .onGet(
        new RegExp(
            escapeRegExp(
                routes.TEST_TAG_REPORT_INSPECTIONS_BY_LICENCED_USER_API({
                    startDate: null,
                    endDate: null,
                    userRange: null,
                    teamSlug: 'WSS',
                }).apiUrl,
            ),
        ),
    )
    .reply(() => {
        const user_inspections = test_tag_inspections_by_licenced_user.data.user_inspections.filter(
            user => user.user_team === 'WSS',
        );
        const total_inspections = user_inspections.reduce((total, user) => total + user.total_for_user, 0);
        return [200, { data: { user_inspections, total_inspections } }];
    })
    .onGet(
        new RegExp(
            escapeRegExp(
                routes.TEST_TAG_REPORT_INSPECTIONS_BY_LICENCED_USER_API({
                    teamSlug: 'SPACES',
                }).apiUrl,
            ),
        ),
    )
    .reply(() => {
        const user_inspections = test_tag_inspections_by_licenced_user.data.user_inspections.filter(
            user => user.user_team === 'SPACES',
        );
        const total_inspections = user_inspections.reduce((total, user) => total + user.total_for_user, 0);
        return [200, { data: { user_inspections, total_inspections } }];
    })
    .onGet(
        new RegExp(
            escapeRegExp(
                routes.TEST_TAG_REPORT_INSPECTIONS_BY_LICENCED_USER_API({
                    startDate: null,
                    endDate: null,
                    userRange: null,
                    teamSlug: null,
                }).apiUrl,
            ),
        ),
    )
    .reply(() => [200, test_tag_inspections_by_licenced_user])
    .onGet(routes.TEST_TAG_REPORT_UTILITY_LICENCED_USERS().apiUrl)
    .reply(() => [200, test_tag_licenced_inspectors])
    .onGet(routes.TEST_TAG_TAGGED_BUILDING_LIST().apiUrl)
    .reply(() => [200, test_tag_tagged_building_list])
    .onGet(
        routes.TEST_TAG_ASSET_REPORT_BY_FILTERS_LIST({
            assetStatus: 'OUTFORREPAIR',
            locationType: 'building',
            locationId: '4',
            inspectionDateFrom: null,
            inspectionDateTo: null,
            teamSlug: null,
        }).apiUrl,
    )
    .reply(() => [200, test_tag_assets_report_assets])
    .onGet(
        new RegExp(
            escapeRegExp(
                routes.TEST_TAG_ASSET_REPORT_BY_FILTERS_LIST({
                    locationType: 'building',
                    teamSlug: 'WSS',
                }).apiUrl,
            ),
        ),
    )
    .reply(() => [200, { data: test_tag_assets_mine.data.filter(asset => asset.asset_team_owned_by === 'WSS') }])
    .onGet(
        new RegExp(
            escapeRegExp(
                routes.TEST_TAG_ASSET_REPORT_BY_FILTERS_LIST({
                    locationType: '.*',
                    teamSlug: 'SPACES',
                }).apiUrl,
            ),
        ),
    )
    .reply(() => [200, { data: test_tag_assets_mine.data.filter(asset => asset.asset_team_owned_by === 'SPACES') }])
    // .onGet(/test-and-tag\/asset\/search\/mine.*/)
    // .reply(config => {
    //    const url = new URL(`${config.baseURL}${config.url}`);
    //    const params = url.searchParams;
    //    const location = params.has('location_type') ? `${params.get('location_type')}_id` : 'room_id';
    //    const locationId = params.has('location_type') ? parseInt(params.get('location_id'),10) : undefined;

    //     return [200, {data: test_tag_assets_mine.data.filter(asset=> asset.asset_type_id === (params.get('asset_type_id') ?? asset.asset_type_id) &&
    //         asset[location] === (locationId ?? asset[location]) &&
    //         asset.inspect_comment.indexOf(params.get('inspect_comment') ?? asset.inspect_comment) > -1)}]
    // })
    .onGet(new RegExp(escapeRegExp(routes.TEST_TAG_ASSETS_MINE_API({ teamSlug: 'WSS' }).apiUrl)))
    .reply(() => [200, { data: test_tag_assets_mine.data.filter(asset => asset.asset_team_owned_by === 'WSS') }])
    .onGet(new RegExp(escapeRegExp(routes.TEST_TAG_ASSETS_MINE_API({ teamSlug: 'SPACES' }).apiUrl)))
    .reply(() => [200, { data: test_tag_assets_mine.data.filter(asset => asset.asset_team_owned_by === 'SPACES') }])
    .onGet(/test-and-tag\/asset\/search\/mine.*/)
    .reply(() => [200, test_tag_assets_mine])
    .onPut(routes.TEST_TAG_BULK_UPDATE_API().apiUrl)
    .reply(() => [200, { status: 'OK' }])
    .onPut(new RegExp(panelRegExp(routes.TEST_TAG_MODIFY_INSPECTION_DETAILS_API('.*').apiUrl)))
    .reply(() => [200, { status: 'OK' }])

    // users
    .onGet(routes.TEST_TAG_USER_LIST_API().apiUrl)
    .reply(withDelay([200, test_tag_user_list]))
    .onPut(/test-and-tag\/user\/5/)
    .reply(withDelay([400, {}]))
    .onPut(/test-and-tag\/user\/\d*/)
    .reply(
        withDelay([
            200,
            {
                status: 'OK',
            },
        ]),
    )
    .onPost(/test-and-tag\/user/)
    .reply(
        withDelay([
            200,
            {
                status: 'OK',
            },
        ]),
    )
    .onDelete(/test-and-tag\/user\/5/)
    .reply(withDelay([400, {}]))
    .onDelete(/test-and-tag\/user\/\d*/)
    .reply(
        withDelay([
            200,
            {
                status: 'OK',
            },
        ]),
    )

    // teams
    .onGet(routes.TEST_TAG_TEAM_LIST_API().apiUrl)
    .reply(withDelay([200, test_tag_team_list_uql]))
    .onPut(/test-and-tag\/team\/TESTFAIL/)
    .reply(withDelay([400, {}]))
    .onPut(/test-and-tag\/team\/[a-zA-Z0-9]+/)
    .reply(
        withDelay([
            200,
            {
                status: 'OK',
            },
        ]),
    )
    .onPost(/test-and-tag\/team/)
    .reply(
        withDelay([
            200,
            {
                status: 'OK',
            },
        ]),
    )
    .onDelete(/test-and-tag\/team\/TESTFAIL/)
    .reply(withDelay([400, {}]))
    .onDelete(/test-and-tag\/team\/[a-zA-Z0-9]+/)
    .reply(
        withDelay([
            200,
            {
                status: 'OK',
            },
        ]),
    )
    .onGet(routes.TEST_TAG_PRINTER_TEMPLATE_LIST_API().apiUrl)
    .reply(() => [200, test_tag_printer_templates_uql])
    .onPost(routes.TEST_TAG_ADD_PRINTER_TEMPLATE_API().apiUrl)
    .reply(
        withDelay([
            200,
            {
                status: 'OK',
            },
        ]),
    )
    .onPut(new RegExp(panelRegExp(routes.TEST_TAG_UPDATE_PRINTER_TEMPLATE_API('.*').apiUrl)))
    .reply(() => [200, { status: 'OK' }])
    .onDelete(new RegExp(panelRegExp(routes.TEST_TAG_DELETE_PRINTER_TEMPLATE_API('.*').apiUrl)))
    .reply(
        withDelay([
            200,
            {
                status: 'OK',
            },
        ]),
    )

    .onGet('https://assets.library.uq.edu.au/reusable-webcomponents-staging/api/homepage/articles.json')
    .reply(() => {
        if (responseType === 'drupalError') {
            return [500, {}];
        }
        return [200, drupalArticles];
    })
    .onGet(routes.JOURNAL_SEARCH_API().apiUrl)
    .reply(() => {
        switch (user) {
            case 'uqpf':
                return [403, {}];
            case 'uqresearcher':
                return [200, { ...journalSearchFavouritesLarge }];
            case 's2222222':
                return [200, { ...journalSearchNoFavourites }];
            default:
                return [200, journalSearchFavourites];
        }
    })
    .onGet(routes.LOANS_API().apiUrl)
    .reply(() => {
        function addFineEntry(_loans, newFine) {
            const newFineObject = { fineAmount: newFine };
            const fineEntries = [...(_loans?.fines || []), newFineObject];
            return {
                ..._loans,
                fines: fineEntries,
                total_fines_count: fineEntries.length,
            };
        }
        if (responseType === 'almaError') {
            return [500, {}];
        }
        switch (user) {
            case 's1111111':
                return [200, loans];
            case 's2222222':
                return [200, addFineEntry(loans, 17.04)];
            case 's3333333':
                return [200, { ...loans, total_holds_count: 4, total_loans_count: 0, total_fines_count: 0 }];
            case 'uqresearcher':
                return [200, { ...loans, total_loans_count: 7, total_holds_count: 0, total_fines_count: 0 }];
            default:
                return [200, { ...loans, fines: [], total_fines_count: 0 }];
        }
    })
    .onGet(routes.SPACES_ALL_API().apiUrl)
    .reply(config => {
        if (responseType === 'error-spaces') {
            return [500, {}];
        } else if (responseType === 'empty-spaces') {
            return [200, []];
        } else if (responseType === '404-spaces') {
            return [404, {}];
        } else {
            const includeDrafts =
                config?.params?.include_drafts === true ||
                config?.params?.include_drafts === 'true' ||
                (config?.url || '').includes('include_drafts=true');

            const locations = (bookableSpaces_all?.data?.locations || []).filter(space => !space?.space_deleted);

            if (includeDrafts) {
                return [
                    200,
                    {
                        ...bookableSpaces_all,
                        data: {
                            ...bookableSpaces_all?.data,
                            locations,
                        },
                    },
                ];
            }

            return [
                200,
                {
                    ...bookableSpaces_all,
                    data: {
                        ...bookableSpaces_all?.data,
                        locations: locations.filter(space => !space?.space_draftmode),
                    },
                },
            ];
        }
    })
    .onGet(routes.SPACES_ARCHIBUS_TREE_API().apiUrl)
    .reply(() => {
        return [
            200,
            {
                status: 'OK',
                data: {
                    sites: archibusTreeSites,
                },
            },
        ];
    })
    .onGet(/bookable_spaces\/space\/\d+\/outages.*/)
    .reply(config => {
        const urlTail = config.url.split('/').slice(-2).join('/');
        const spaceId = urlTail.split('/')[0];
        return [200, { status: 'OK', data: getMockSpaceOutagesForSpace(spaceId) }];
    })
    .onPost(/bookable_spaces\/space\/\d+\/outages.*/)
    .reply(config => {
        const body = JSON.parse(config.data);
        const urlTail = config.url.split('/').slice(-2).join('/');
        const spaceId = body?.space_id || urlTail.split('/')[0];
        const newOutage = {
            space_outage_id: getNextMockSpaceOutageId(),
            space_id: Number(spaceId),
            space_outage_start: body?.space_outage_start,
            space_outage_end: body?.space_outage_end,
            space_outage_reason: body?.space_outage_reason || null,
            space_outage_show_time_public:
                body?.space_outage_show_time_public === undefined ? true : !!body?.space_outage_show_time_public,
        };
        mockSpaceOutageRecords = [...mockSpaceOutageRecords, newOutage];
        return [200, { status: 'OK', data: newOutage }];
    })
    .onPut(/bookable_spaces\/space_outage\/\d+.*/)
    .reply(config => {
        const outageId = config.url.split('/').pop().split('?')[0];
        const body = JSON.parse(config.data);
        const existingOutage = mockSpaceOutageRecords.find(
            outage => String(outage?.space_outage_id) === String(outageId),
        );
        const updatedOutage = {
            ...existingOutage,
            ...body,
            space_outage_id: Number(outageId),
            space_id: Number(body?.space_id || existingOutage?.space_id),
        };
        mockSpaceOutageRecords = mockSpaceOutageRecords.map(outage =>
            String(outage?.space_outage_id) === String(outageId) ? updatedOutage : outage,
        );
        return [200, { status: 'OK', data: updatedOutage }];
    })
    .onDelete(/bookable_spaces\/space_outage\/\d+.*/)
    .reply(config => {
        const outageId = config.url.split('/').pop().split('?')[0];
        mockSpaceOutageRecords = mockSpaceOutageRecords.filter(
            outage => String(outage?.space_outage_id) !== String(outageId),
        );
        return [200, { status: 'OK' }];
    })
    .onGet(/bookable_spaces\/admin\/space\/\d+\/notes.*/)
    .reply(config => {
        const urlParts = config.url.split('/');
        const spaceId = urlParts[urlParts.length - 2];
        return [200, { status: 'OK', data: getMockSpaceNotesForSpace(spaceId) }];
    })
    .onPost(/bookable_spaces\/admin\/space\/\d+\/notes.*/)
    .reply(config => {
        const body = JSON.parse(config.data || '{}');
        const urlParts = config.url.split('/');
        const spaceId = Number(urlParts[urlParts.length - 2]);

        const newNote = {
            space_note_id: getNextMockSpaceNoteId(),
            space_note_space_id: Number(body?.space_note_space_id || spaceId),
            space_note_user: body?.space_note_user || 'uqtest1',
            space_note_note: body?.space_note_note || '',
            space_note_created_at: new Date().toISOString(),
        };

        mockSpaceNoteRecords = [newNote, ...mockSpaceNoteRecords];

        return [200, { status: 'OK', data: newNote }];
    })
    // SPACES_SINGLE_API
    .onGet(/bookable_spaces\/space\/.*/)
    .reply(config => {
        const urlparts = config.url.split('/').pop();
        const spaceUuid = urlparts.split('?')[0]; //strip any params off the url, eg userid
        if (spaceUuid === 'error') {
            return [500, { status: 'error', message: 'Server error' }];
        } else if (spaceUuid === 'missingRecord') {
            return [200, { status: 'ok', data: {} }]; // empty records are a 200
        } else if (spaceUuid === '404') {
            // route missing - unlikely
            return [404, { status: 'error', message: 'Not Found' }];
        } else {
            const result = bookableSpaces_all.data.locations.find(space => space.space_uuid === spaceUuid) || {};
            return [200, { data: result }];
        }
    })
    // SPACES_FAVOURITES_API
    .onGet('bookable_spaces/favourites')
    .reply(() => {
        return [200, { data: buildMockSpaceFavourites() }];
    })
    .onPost('bookable_spaces/favourites')
    .reply(config => {
        const body = JSON.parse(config.data);
        const favouriteList = buildMockSpaceFavourites();
        return [
            200,
            {
                data: [
                    ...favouriteList.filter(favourite => favourite.space_id !== body.space_id),
                    {
                        favourite_id: favouriteList.length + 1,
                        space_id: body.space_id,
                        favourite_username: user || 'vanilla',
                    },
                ],
            },
        ];
    })
    .onDelete('bookable_spaces/favourites')
    .reply(config => {
        const body = JSON.parse(config.data);
        const favouriteList = buildMockSpaceFavourites();
        return [
            200,
            {
                data: [...favouriteList.filter(favourite => favourite.space_id !== body.space_id)],
            },
        ];
    })
    .onGet(routes.WEEKLYHOURS_API().apiUrl)
    .reply(() => {
        if (responseType === 'weeklyHoursError') {
            return [500, {}];
        } else if (responseType === 'weeklyHoursEmpty') {
            return [200, []];
        } else if (responseType === 'weeklyHours404') {
            return [404, {}];
        } else {
            return [200, resetWeeklyHourDatesToBeCurrent(hours_weekly)];
        }
    })
    .onGet(routes.SPACES_FACILITY_TYPE_ALL_API().apiUrl)
    .reply(() => {
        const emptyFacilityTypes = {
            status: 'OK',
            data: {
                facility_type_groups: [],
            },
        };
        const singleEntry = {
            status: 'OK',
            data: {
                facility_type_groups: [
                    {
                        facility_type_group_id: 4,
                        facility_type_group_name: 'Noise level',
                        facility_type_group_help: 'Choose the typical noise level for this area.',
                        facility_type_group_order: 1,
                        facility_type_group_type: 'choose-one',
                        facility_type_children: [
                            {
                                facility_type_id: 1,
                                facility_type_name: 'Noise level Low',
                            },
                        ],
                    },
                ],
            },
        };
        if (responseType === 'facilityTypesAllError') {
            return [500, {}];
        } else if (responseType === 'facilityTypesAll404') {
            return [404, {}];
        } else if (responseType === 'facilityTypesAllEmpty') {
            return [200, emptyFacilityTypes];
        } else if (responseType === 'facilityTypesWithOne') {
            return [200, singleEntry];
        } else {
            return [200, facilityTypes_all];
        }
    })
    .onPost(routes.SPACES_FACILITY_TYPE_CREATE_API().apiUrl)
    .reply(withDelay([200, { status: 'OK' }]))
    .onDelete(new RegExp(panelRegExp(routes.SPACES_FACILITY_TYPE_UPDATE_API({ id: '.*' }).apiUrl)))
    .reply(withDelay([200, { status: 'OK' }]))
    .onPut(new RegExp(panelRegExp(routes.SPACES_FACILITY_TYPE_UPDATE_API({ id: '.*' }).apiUrl)))
    .reply(() => {
        if (responseType === 'error') {
            return [500, {}];
        } else if (responseType === 'empty') {
            return [200, []];
        } else if (responseType === '404') {
            return [404, {}];
        } else if (responseType === 'randomfailures') {
            return [404, {}];
        } else {
            // some random data
            const result = {
                facility_type_group_name: 'new group name',
                facility_type_group_id: 88,
                facility_type_group_order: 99,
                facility_type_group_type: 'choose-many',
            };
            return [200, { status: 'OK', data: result }];
        }
    })
    .onPost(routes.SPACES_FACILITY_TYPE_GROUP_CREATE_API().apiUrl)
    .reply(config => {
        const requestBody = config?.data ? JSON.parse(config.data) : {};
        if (responseType === 'error') {
            return [500, {}];
        } else if (responseType === 'empty') {
            return [200, []];
        } else if (responseType === '404') {
            return [404, {}];
        } else {
            // some random data
            const result = {
                facility_type_group_name: requestBody?.facility_type_group_name || 'new group name',
                facility_type_group_help: requestBody?.facility_type_group_help || null,
                facility_type_group_id: 88,
                facility_type_group_order: 99,
                facility_type_group_type: 'choose-many',
            };
            return [200, { status: 'OK', data: result }];
        }
    })
    .onPut(new RegExp(panelRegExp(routes.SPACES_FACILITY_TYPE_GROUP_UPDATE_SINGLE_API({ id: '.*' }).apiUrl)))
    .reply(config => {
        const requestBody = config?.data ? JSON.parse(config.data) : {};
        if (responseType === 'error') {
            return [500, {}];
        } else if (responseType === 'empty') {
            return [200, []];
        } else if (responseType === '404') {
            return [404, {}];
        } else if (responseType === 'randomfailures') {
            return [404, {}];
        } else {
            // some random data
            const result = {
                facility_type_group_name: requestBody?.facility_type_group_name || 'edited group name',
                facility_type_group_help: requestBody?.facility_type_group_help || null,
                facility_type_group_id: 88,
                facility_type_group_order: 99,
                facility_type_group_type: 'choose-many',
            };
            return [200, { status: 'OK', data: result }];
        }
    })
    .onPut(new RegExp(panelRegExp(routes.SPACES_FACILITY_TYPE_GROUP_UPDATE_LIST_API().apiUrl)))
    .reply(() => {
        if (responseType === 'reorderError') {
            return [500, {}];
        } else {
            // some random data
            const result = [{ facility_type_group_id: 1, facility_type_group_order: 99 }];
            return [200, { status: 'OK', data: result }];
        }
    })
    .onDelete(new RegExp(panelRegExp(routes.SPACES_FACILITY_TYPE_GROUP_UPDATE_SINGLE_API({ id: '.*' }).apiUrl)))
    .reply(withDelay([200, { status: 'OK' }]))
    .onGet(routes.SPACES_SITE_API().apiUrl)
    .reply(() => {
        if (responseType === 'error') {
            return [500, {}];
        } else if (responseType === 'empty') {
            return [200, []];
        } else if (responseType === '404') {
            return [404, {}];
        } else {
            return [200, location_sites_all];
        }
    })

    // Bookable Spaces (site, library, floor)
    .onPost(routes.SPACES_ADD_LOCATION_API({ type: 'campus' }).apiUrl)
    .reply(() => {
        if (responseType === 'space-create-error') {
            return [500, {}];
        } else if (responseType === 'empty') {
            return [200, []];
        } else if (responseType === '404') {
            return [404, {}];
        } else {
            return [200, { status: 'OK' }];
        }
    })
    .onPost(routes.SPACES_ADD_LOCATION_API({ type: 'library' }).apiUrl)
    .reply(() => [200, { status: 'OK' }])
    .onPost(routes.SPACES_ADD_LOCATION_API({ type: 'floor' }).apiUrl)
    .reply(() => {
        if (responseType === 'floorAddError') {
            return [500, {}];
        }
        return [200, { status: 'OK', data: { floor_id: 99, other_fields: '...' } }];
    })
    .onPost(routes.SPACES_ADD_LOCATION_API({ type: 'space' }).apiUrl)
    .reply(() => {
        if (responseType === 'space-create-error') {
            return [500, {}];
        }
        if (responseType === 'spaceAddError') {
            return [400, { status: 'error', message: 'space-name is not valid' }];
        }
        return [200, { status: 'OK', data: newSpace }];
    })

    // .onPut(new RegExp(panelRegExp(routes.SPACES_MODIFY_LOCATION_API({ type: 'campus', id: '.*' }).apiUrl)))
    // .reply(() => [200, { status: 'OK' }])
    .onPut(new RegExp(panelRegExp(routes.SPACES_MODIFY_LOCATION_API({ type: 'campus', id: '.*' }).apiUrl)))
    .reply(withDelay([200, { status: 'OK' }]))
    .onPut(new RegExp(panelRegExp(routes.SPACES_MODIFY_LOCATION_API({ type: 'library', id: '.*' }).apiUrl)))
    .reply(() => [200, { status: 'OK' }])
    .onPut(new RegExp(panelRegExp(routes.SPACES_MODIFY_LOCATION_API({ type: 'floor', id: '.*' }).apiUrl)))
    .reply(() => [200, { status: 'OK' }])
    .onPut(new RegExp(panelRegExp(routes.SPACES_MODIFY_LOCATION_API({ type: 'space', id: '.*' }).apiUrl)))
    .reply(() => {
        if (responseType === 'spaceUpdate500Error') {
            return [
                500,
                {
                    status: 'error',
                    message:
                        'SQLSTATE[HY000] [2002] php_network_getaddresses: getaddrinfo for rds failed: Name does not resolve (Connection: rds_db, SQL: select count(*) as aggregate from `facility_type` where `facility_type_id` = 2)',
                },
            ];
        }
        return [200, { status: 'OK' }];
    })

    .onDelete(new RegExp(panelRegExp(routes.SPACES_MODIFY_LOCATION_API({ type: 'campus', id: '.*' }).apiUrl)))
    .reply(() => [200, { status: 'OK' }])
    .onDelete(new RegExp(panelRegExp(routes.SPACES_MODIFY_LOCATION_API({ type: 'library', id: '.*' }).apiUrl)))
    .reply(() => [200, { status: 'OK' }])
    .onDelete(new RegExp(panelRegExp(routes.SPACES_MODIFY_LOCATION_API({ type: 'floor', id: '.*' }).apiUrl)))
    .reply(() => [200, { status: 'OK' }])
    .onDelete(new RegExp(panelRegExp(routes.SPACES_MODIFY_LOCATION_API({ type: 'space', id: '.*' }).apiUrl)))
    .reply(() => [200, { status: 'OK' }])
    .onPut(new RegExp(panelRegExp(routes.SPACES_SPACETYPE_UPDATE_API({ id: '.*' }).apiUrl)))
    .reply(() => {
        if (responseType === 'spaceTypeCreateError') {
            return [500, {}];
        }
        return [200, { status: 'OK' }];
    })
    .onPost(new RegExp(panelRegExp(routes.SPACES_SPACETYPE_CREATE_API().apiUrl)))
    .reply(() => {
        if (responseType === 'spaceTypeCreateError') {
            return [500, {}];
        }
        return [200, { status: 'OK' }];
    })
    .onDelete(new RegExp(panelRegExp(routes.SPACES_SPACETYPE_DELETE_API({ id: '.*' }).apiUrl)))
    .reply(() => {
        if (responseType === 'spaceTypeDeleteError') {
            return [500, {}];
        }
        return [200, { status: 'OK' }];
    })
    // .onDelete(/bookable_spaces\/campus|library|floor\/.*/)
    // .reply(() => {
    //     if (responseType === 'error') {
    //         return [500, {}];
    //     }
    //     return [200, { status: 'OK' }];
    // })
    .onPut(new RegExp(panelRegExp(routes.SPACES_BULK_FACILITIES_API({ id: '.*' }).apiUrl)))
    .reply(
        withDelay([
            responseType === 'bulkFacilitiesUpdateError' ? 500 : 200,
            responseType === 'bulkFacilitiesUpdateError' ? {} : { status: 'OK' },
        ]),
    )
    // SPACES_ADMIN_ALL_API - returns all spaces including drafts/deleted for admin
    .onGet(/bookable_spaces\/admin\/spaces\/all.*/)
    .reply(config => {
        const includeDeleted =
            config?.params?.include_deleted === true ||
            config?.params?.include_deleted === 'true' ||
            (config?.url || '').includes('include_deleted=true');
        const includeDrafts =
            config?.params?.include_drafts === true ||
            config?.params?.include_drafts === 'true' ||
            (config?.url || '').includes('include_drafts=true');
        let locations = bookableSpaces_all?.data?.locations || [];
        if (!includeDrafts) {
            locations = locations.filter(space => !space?.space_draftmode);
        }
        if (!includeDeleted) {
            locations = locations.filter(space => !space?.space_deleted);
        }
        return [200, { ...bookableSpaces_all, data: { ...bookableSpaces_all?.data, locations } }];
    })
    // SPACES_ADMIN_SINGLE_API - returns a single space by uuid for admin (includes deleted metadata)
    .onGet(/bookable_spaces\/admin\/space\/.*/)
    .reply(config => {
        const spaceUuid = config.url.split('/').pop().split('?')[0];
        if (spaceUuid === 'error') {
            return [500, { status: 'error', message: 'Server error' }];
        } else if (spaceUuid === '404') {
            return [404, { status: 'error', message: 'Not Found' }];
        }
        const result = bookableSpaces_all.data.locations.find(space => space.space_uuid === spaceUuid) || {};
        return [200, { data: result }];
    })
    // SPACES_MODIFY_LOCATION_API (PUT) - handles soft-delete toggle and other space updates
    .onPut(/bookable_spaces\/space\/\d+.*/)
    .reply(config => {
        const spaceId = Number(config.url.split('/').pop().split('?')[0]);
        const body = JSON.parse(config.data || '{}');
        const space = bookableSpaces_all.data.locations.find(s => s.space_id === spaceId);
        if (!space) {
            return [404, { message: 'Space not found' }];
        }
        Object.assign(space, body);
        return [200, { status: 'OK', data: space }];
    })
    .onAny()
    .reply(function (config) {
        console.log('url not mocked...', config.url);
        return [404, { message: `MOCK URL NOT FOUND: ${config.url}` }];
    });

function filterExamPaperListByPattern(data, pattern) {
    // Create a deep copy of the original data to avoid mutation
    const filteredData = {
        minYear: data.minYear,
        maxYear: data.maxYear,
        periods: [...data.periods],
        papers: [],
    };

    // Filter the papers array
    data.papers.forEach(courseGroup => {
        // Filter each course group (array of period arrays)
        const filteredCourseGroup = courseGroup
            .map(periodArray => {
                // Filter each period array to only include matching course codes
                return periodArray.filter(exam => exam.courseCode && exam.courseCode.startsWith(pattern));
            })
            .filter(periodArray => periodArray.length > 0); // Remove empty period arrays

        // Only add the course group if it has matching courses
        if (filteredCourseGroup.length > 0) {
            filteredData.papers.push(filteredCourseGroup);
        }
    });

    return filteredData;
}

function resetWeeklyHourDatesToBeCurrent(data) {
    const timezone = 'Australia/Brisbane';

    const now = new Date();
    const dateString = now.toLocaleString('en-US', { timeZone: timezone });
    const currentDate = new Date(dateString);

    const currentDayOfWeek = currentDate.getDay();

    const startOfWeek = new Date(currentDate);
    const daysFromMonday = currentDayOfWeek === 0 ? 6 : currentDayOfWeek - 1;
    startOfWeek.setDate(currentDate.getDate() - daysFromMonday);

    const dayOffsets = {
        Monday: 0,
        Tuesday: 1,
        Wednesday: 2,
        Thursday: 3,
        Friday: 4,
        Saturday: 5,
        Sunday: 6,
    };

    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    function getDateForDay(dayName, weekOffset = 0) {
        const date = new Date(startOfWeek);
        const dayOffset = dayOffsets[dayName];
        date.setDate(startOfWeek.getDate() + dayOffset + weekOffset * 7);
        return formatDate(date);
    }

    const updatedData = JSON.parse(JSON.stringify(data)); // don't mutate original

    updatedData.locations.forEach(location => {
        location.departments?.forEach(department => {
            department.weeks?.forEach((week, weekIndex) => {
                Object.keys(week).forEach(dayName => {
                    if (week[dayName].date) {
                        week[dayName].date = getDateForDay(dayName, weekIndex);
                    }
                });
            });
        });
    });

    return updatedData;
}
