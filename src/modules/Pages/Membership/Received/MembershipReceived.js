import React, { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useParams } from 'react-router';

import Alert from '@mui/material/Alert';
import Link from '@mui/material/Link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { StandardPage } from 'modules/SharedComponents/Toolbox/StandardPage';
import { InlineLoader } from 'modules/SharedComponents/Toolbox/Loaders';
import { breadcrumbs } from 'config/routes';
import { redirectTo } from 'helpers/redirect';

import { MEMBERSHIP_TYPES } from '../membershipFieldRules';
import locale from '../membership.locale';

const { received } = locale;

// The two types that pay. The amount and the gateway URL are both decided by the API - nothing here works out
// what anything costs.
export const PAYING_TYPES = [MEMBERSHIP_TYPES.COMMUNITY, MEMBERSHIP_TYPES.ALUMNI_FRIENDS];

export const canPay = membership => PAYING_TYPES.includes(membership?.type);

// The application reference and a link to email AskUs with it, for when the applicant has to contact the
// Library about their application.
const ReferenceAndAskUs = ({ id }) => (
    <>
        {!!id && (
            <Typography variant="body2" sx={{ marginTop: 1 }}>
                {`${received.referenceLabel}: `}
                <Box component="strong" data-testid="membership-received-reference">
                    {id}
                </Box>
            </Typography>
        )}
        <Typography variant="body2" sx={{ marginTop: 1 }}>
            <Link
                href={`mailto:${received.askUs.email}?subject=${encodeURIComponent(received.askUs.subject)}${
                    id ? `&body=${encodeURIComponent(`${received.referenceLabel}: ${id}`)}` : ''
                }`}
                data-testid="membership-received-askus"
            >
                {received.askUs.label}
            </Link>
        </Typography>
    </>
);

ReferenceAndAskUs.propTypes = {
    id: PropTypes.string,
};

export const MembershipReceived = ({ actions, membership, membershipLoading, membershipError }) => {
    const { id } = useParams();
    const [isRedirecting, setIsRedirecting] = useState(false);
    // A record already in the store when the page opens came from this session's submit or renewal. A record
    // read back afterwards came from a reload, which is also what pressing Back from UQ Payments does when the
    // browser doesn't restore the page from its cache.
    const [arrivedFromSubmit, setArrivedFromSubmit] = useState(() => !!membership);

    // Back from UQ Payments can restore this page from the browser's page cache, with the record it held before
    // the applicant left. They may have paid since, so the record is read again and that answer decides whether
    // Pay now shows. It counts as a reload, so it never sends them back to the gateway on its own.
    useEffect(() => {
        const onPageShow = event => {
            if (!event.persisted) {
                return;
            }
            setArrivedFromSubmit(false);
            setIsRedirecting(false);
            !!id && actions.loadMembership(id);
        };
        window.addEventListener('pageshow', onPageShow);
        return () => window.removeEventListener('pageshow', onPageShow);
    }, [actions, id]);

    // The record normally arrives in the store from the submit that sent us here. On a reload or a bookmarked
    // link it is not there, so it is fetched.
    useEffect(() => {
        if (!!id && !membership && !membershipLoading && !membershipError) {
            actions.loadMembership(id);
        }
    }, [actions, id, membership, membershipError, membershipLoading]);

    useEffect(() => {
        const siteHeader = document.querySelector('uq-site-header');
        !!siteHeader && siteHeader.setAttribute('secondleveltitle', breadcrumbs.membership.title);
        !!siteHeader && siteHeader.setAttribute('secondLevelUrl', breadcrumbs.membership.pathname);
    }, []);

    const paymentUrl = membership?.uq_payments_url;
    // A failed read keeps the record the store held before, which after a page-cache restore may be stale.
    // Payment is not offered from it, so a stale Pay now button never shows next to the load error.
    const isPaying = !membershipError && canPay(membership);

    const pay = useCallback(() => {
        /* istanbul ignore else - the button is only offered when there is somewhere to send them */
        if (paymentUrl) {
            setIsRedirecting(true);
            redirectTo(paymentUrl);
        }
    }, [paymentUrl]);

    // A type that has to pay is taken to the gateway straight after submitting, rather than asked to press a
    // button they have no reason not to press. After a reload they get the button instead: they may have just
    // come Back from the gateway, and sending them there again would leave them no way off this page.
    useEffect(() => {
        !!arrivedFromSubmit && !!isPaying && !!paymentUrl && pay();
    }, [arrivedFromSubmit, isPaying, pay, paymentUrl]);

    if (!!id && membershipLoading) {
        return (
            <StandardPage title={received.title}>
                <InlineLoader message="Loading your application" />
            </StandardPage>
        );
    }

    return (
        <StandardPage title={received.title}>
            <div data-testid="membership-received">
                <Typography variant="h6" component="p">
                    {received.thankYou}
                </Typography>

                {/* The application went through; only reading it back did not, so it is not reported as a
                    failure. The API reads an application back only while it is unconfirmed, so an applicant
                    reaches this when they come back after staff have processed it, or from a link with an
                    unknown reference. There is nothing to fix here. Their reference is the one thing this page
                    still knows, and it is what AskUs will ask them for. */}
                {!!membershipError && (
                    <Alert severity="info" sx={{ marginTop: 2 }} data-testid="membership-received-load-error">
                        <Typography variant="body2">{received.loadFailed.reassure}</Typography>
                        <Typography variant="body2" sx={{ marginTop: 1 }}>
                            {received.loadFailed.explain}
                        </Typography>
                        <Typography variant="body2" sx={{ marginTop: 1 }}>
                            {received.loadFailed.act}
                        </Typography>
                        <ReferenceAndAskUs id={id} />
                    </Alert>
                )}

                {!!isPaying && (
                    <Box sx={{ marginTop: 2 }} data-testid="membership-received-payment">
                        {/* The API sends no link once a payment has gone through, and the page can't tell that apart
                            from a link that is missing, so the wording holds either way. */}
                        {!paymentUrl && (
                            <Alert severity="info" data-testid="membership-received-no-payment-url">
                                <Typography variant="body2">{received.noPaymentLink.paid}</Typography>
                                <Typography variant="body2" sx={{ marginTop: 1 }}>
                                    {received.noPaymentLink.unpaid}
                                </Typography>
                                <ReferenceAndAskUs id={id} />
                            </Alert>
                        )}
                        {!!paymentUrl && (
                            <>
                                <Button
                                    id="paynow"
                                    variant="contained"
                                    color="primary"
                                    onClick={pay}
                                    disabled={isRedirecting}
                                    data-testid="membership-received-pay"
                                >
                                    {received.payNow}
                                </Button>
                                {!!isRedirecting && (
                                    <Typography
                                        role="status"
                                        sx={{ marginTop: 1 }}
                                        data-testid="membership-redirecting"
                                    >
                                        {received.redirecting}
                                    </Typography>
                                )}
                            </>
                        )}
                    </Box>
                )}

                {!isPaying && (
                    <Typography sx={{ marginTop: 2 }} data-testid="membership-received-notified">
                        {received.notifiedByEmail}
                    </Typography>
                )}

                <Typography sx={{ marginTop: 3 }}>
                    <a href={received.backToHomePage.url}>{received.backToHomePage.label}</a>
                </Typography>
            </div>
        </StandardPage>
    );
};

MembershipReceived.propTypes = {
    actions: PropTypes.object,
    membership: PropTypes.object,
    membershipLoading: PropTypes.bool,
    membershipError: PropTypes.any,
};

export default MembershipReceived;
