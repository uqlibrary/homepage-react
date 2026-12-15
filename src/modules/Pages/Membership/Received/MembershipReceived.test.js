import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { ThemeProvider, StyledEngineProvider } from '@mui/material/styles';
import { mui1theme } from 'config';

import { MEMBERSHIP_TYPES } from '../membershipFieldRules';
import locale from '../membership.locale';
import MembershipReceived, { canPay } from './MembershipReceived';

const { received } = locale;

jest.mock('helpers/redirect', () => ({ redirectTo: jest.fn() }));

const { redirectTo } = require('helpers/redirect');

beforeEach(() => redirectTo.mockClear());

const tree = (props, route) => (
    <StyledEngineProvider injectFirst>
        <ThemeProvider theme={mui1theme}>
            <MemoryRouter initialEntries={[route]}>
                <Routes>
                    <Route path="/membership/received/:id" element={<MembershipReceived {...props} />} />
                    <Route path="/membership/received" element={<MembershipReceived {...props} />} />
                </Routes>
            </MemoryRouter>
        </ThemeProvider>
    </StyledEngineProvider>
);

const setup = (props = {}, route = '/membership/received/abc-123') => {
    const actions = { loadMembership: jest.fn(), ...props.actions };

    const utils = render(tree({ ...props, actions }, route));
    // Swap in new store props, the way the store delivers a record read back after the page opened.
    const rerenderWith = next => utils.rerender(tree({ ...props, ...next, actions }, route));

    return { ...utils, actions, rerenderWith };
};

describe('MembershipReceived', () => {
    describe('getting the application back', () => {
        // The record is not kept across a reload or a bookmarked link, so it has to be fetched.
        it('fetches the application when the store does not have it', () => {
            const { actions } = setup({ membership: null });

            expect(actions.loadMembership).toHaveBeenCalledWith('abc-123');
        });

        it('does not fetch what it already has', () => {
            const { actions } = setup({ membership: { id: 'abc-123', type: 'fryer' } });

            expect(actions.loadMembership).not.toHaveBeenCalled();
        });

        it('does not fetch again while a request is in flight, or after one failed', () => {
            const inFlight = setup({ membership: null, membershipLoading: true });
            expect(inFlight.actions.loadMembership).not.toHaveBeenCalled();
            inFlight.unmount();

            const failed = setup({ membership: null, membershipError: 'Forbidden' });
            expect(failed.actions.loadMembership).not.toHaveBeenCalled();
        });

        it('has nothing to fetch when there is no id in the link', () => {
            const { actions } = setup({ membership: null }, '/membership/received');

            expect(actions.loadMembership).not.toHaveBeenCalled();
        });

        it('waits while it fetches', () => {
            setup({ membership: null, membershipLoading: true });

            expect(screen.getByRole('progressbar')).toBeInTheDocument();
        });

        // The application went through - only reading it back did not - so it is not reported as a failure.
        // The API reads an application back only while it is unconfirmed, so an applicant who returns after
        // staff have processed it lands here. Their application is fine and nothing they can do will re-read
        // it, so the page says so and hands them what AskUs will ask for.
        describe('when the record cannot be read back', () => {
            const forbidden = { membership: null, membershipError: 'Forbidden' };

            it('still thanks the applicant, and says the application is safe', () => {
                setup(forbidden);

                expect(screen.getByTestId('membership-received')).toHaveTextContent(received.thankYou);
                expect(screen.getByTestId('membership-received-load-error')).toHaveTextContent(
                    received.loadFailed.reassure,
                );
            });

            it('says why the details are not shown, rather than looking broken', () => {
                setup(forbidden);

                expect(screen.getByTestId('membership-received-load-error')).toHaveTextContent(
                    received.loadFailed.explain,
                );
            });

            // Never "your application failed" and never "payment failed" - neither is true, and an applicant
            // who believes either will apply or pay a second time.
            it('does not tell them anything failed', () => {
                setup(forbidden);

                const alert = screen.getByTestId('membership-received-load-error');
                expect(alert.textContent).not.toMatch(/fail|error|unsuccessful|could not be/i);
            });

            it('gives them the reference AskUs will ask for', () => {
                setup(forbidden);

                expect(screen.getByTestId('membership-received-reference')).toHaveTextContent('abc-123');
            });

            it('offers a way to reach AskUs that carries the reference with it', () => {
                setup(forbidden);

                const link = screen.getByTestId('membership-received-askus');
                expect(link).toHaveAttribute('href', expect.stringContaining('mailto:askus@library.uq.edu.au'));
                expect(link).toHaveAttribute('href', expect.stringContaining('abc-123'));
            });

            // Reached via /membership/received with no id at all, so there is no reference to quote.
            it('leaves out the reference when there is no id to quote', () => {
                setup(forbidden, '/membership/received');

                expect(screen.queryByTestId('membership-received-reference')).not.toBeInTheDocument();
                expect(screen.getByTestId('membership-received-askus')).toBeInTheDocument();
            });
        });
    });

    // Back from UQ Payments can restore the page from the browser's page cache with the record it had before.
    // The applicant may have paid since, so the record is read again.
    describe('coming back from the page cache', () => {
        const community = {
            id: 'abc-123',
            type: MEMBERSHIP_TYPES.COMMUNITY,
            uq_payments_url: 'https://payments.uq.edu.au/pay?x=1',
        };
        const pageShow = persisted => {
            const event = new Event('pageshow');
            event.persisted = persisted;
            act(() => {
                window.dispatchEvent(event);
            });
        };

        it('reads the application again when the page is restored from the cache', () => {
            const { actions } = setup({ membership: { id: 'abc-123', type: MEMBERSHIP_TYPES.FRYER } });

            pageShow(true);

            expect(actions.loadMembership).toHaveBeenCalledWith('abc-123');
        });

        it('does not read it again on an ordinary page show', () => {
            const { actions } = setup({ membership: { id: 'abc-123', type: MEMBERSHIP_TYPES.FRYER } });

            pageShow(false);

            expect(actions.loadMembership).not.toHaveBeenCalled();
        });

        it('has nothing to read again when there is no id in the link', () => {
            const { actions } = setup({ membership: { type: MEMBERSHIP_TYPES.FRYER } }, '/membership/received');

            pageShow(true);

            expect(actions.loadMembership).not.toHaveBeenCalled();
        });

        it('stops listening once the page is gone', () => {
            const { actions, unmount } = setup({ membership: { id: 'abc-123', type: MEMBERSHIP_TYPES.FRYER } });
            unmount();

            pageShow(true);

            expect(actions.loadMembership).not.toHaveBeenCalled();
        });

        // The fresh answer decides what shows, and a restored page never sends them to the gateway by itself.
        it('offers Pay now from the fresh answer without redirecting', async () => {
            const { rerenderWith } = setup({ membership: community });
            await waitFor(() => expect(redirectTo).toHaveBeenCalledTimes(1));
            redirectTo.mockClear();

            pageShow(true);
            rerenderWith({ membership: { ...community, uq_payments_url: 'https://payments.uq.edu.au/pay?x=2' } });

            expect(screen.getByTestId('membership-received-pay')).toBeEnabled();
            expect(redirectTo).not.toHaveBeenCalled();
        });

        // The store keeps the old record when a read fails, so the stale link must not come back as a button.
        it('offers no payment from the old record when the fresh read fails', async () => {
            const { rerenderWith } = setup({ membership: community });
            await waitFor(() => expect(redirectTo).toHaveBeenCalledTimes(1));
            redirectTo.mockClear();

            pageShow(true);
            rerenderWith({ membership: community, membershipError: 'Forbidden' });

            expect(screen.getByTestId('membership-received-load-error')).toBeInTheDocument();
            expect(screen.queryByTestId('membership-received-payment')).not.toBeInTheDocument();
            expect(screen.queryByTestId('membership-received-pay')).not.toBeInTheDocument();
            expect(redirectTo).not.toHaveBeenCalled();
        });

        it('shows the neutral notice when the fresh answer has no payment link', async () => {
            const { rerenderWith } = setup({ membership: community });
            await waitFor(() => expect(redirectTo).toHaveBeenCalledTimes(1));

            pageShow(true);
            rerenderWith({ membership: { id: 'abc-123', type: MEMBERSHIP_TYPES.COMMUNITY } });

            expect(screen.getByTestId('membership-received-no-payment-url')).toHaveTextContent(
                received.noPaymentLink.paid,
            );
            expect(screen.queryByTestId('membership-received-pay')).not.toBeInTheDocument();
        });
    });

    describe('a type that does not pay', () => {
        it('thanks them and tells them what happens next', () => {
            setup({ membership: { id: 'abc-123', type: MEMBERSHIP_TYPES.FRYER } });

            expect(screen.getByTestId('membership-received')).toHaveTextContent(received.thankYou);
            expect(screen.getByTestId('membership-received-notified')).toHaveTextContent(received.notifiedByEmail);
            expect(screen.queryByTestId('membership-received-payment')).not.toBeInTheDocument();
        });

        it('does not send them anywhere', () => {
            setup({ membership: { id: 'abc-123', type: MEMBERSHIP_TYPES.FRYER, uq_payments_url: 'https://pay.uq' } });

            expect(redirectTo).not.toHaveBeenCalled();
        });

        it('offers a way back to the Library', () => {
            setup({ membership: { id: 'abc-123', type: MEMBERSHIP_TYPES.FRYER } });

            expect(screen.getByRole('link', { name: received.backToHomePage.label })).toHaveAttribute(
                'href',
                received.backToHomePage.url,
            );
        });
    });

    describe('a type that pays', () => {
        const community = {
            id: 'abc-123',
            type: MEMBERSHIP_TYPES.COMMUNITY,
            uq_payments_url: 'https://payments.uq.edu.au/pay?x=1',
        };

        it('takes a community applicant to the payment gateway', async () => {
            setup({ membership: community });

            await waitFor(() => expect(redirectTo).toHaveBeenCalledWith('https://payments.uq.edu.au/pay?x=1'));
            expect(screen.getByTestId('membership-redirecting')).toHaveTextContent(received.redirecting);
        });

        it('takes an alumni friend to the payment gateway too', async () => {
            setup({ membership: { ...community, type: MEMBERSHIP_TYPES.ALUMNI_FRIENDS } });

            await waitFor(() => expect(redirectTo).toHaveBeenCalled());
        });

        it('does not tell them to wait for an email, because they are not done yet', () => {
            setup({ membership: community });

            expect(screen.queryByTestId('membership-received-notified')).not.toBeInTheDocument();
        });

        it('leaves a button to press if the redirect does not happen', async () => {
            setup({ membership: community });

            const payNow = screen.getByTestId('membership-received-pay');
            expect(payNow).toHaveTextContent(received.payNow);
            // it is already on its way, so pressing again would only send them twice
            await waitFor(() => expect(payNow).toBeDisabled());
        });

        // A reload, or Back from the gateway without the browser's page cache, reads the record back. Sending
        // the applicant to the gateway again then would leave them no way off this page, so they get the
        // button instead.
        it('offers the button rather than redirecting when the record is read back after a reload', async () => {
            const { rerenderWith } = setup({ membership: null });
            rerenderWith({ membership: community });

            const payNow = screen.getByTestId('membership-received-pay');
            expect(payNow).toBeEnabled();
            expect(redirectTo).not.toHaveBeenCalled();

            await userEvent.click(payNow);

            expect(redirectTo).toHaveBeenCalledWith('https://payments.uq.edu.au/pay?x=1');
            expect(screen.getByTestId('membership-redirecting')).toHaveTextContent(received.redirecting);
        });

        // The API sends no payment url once the applicant has paid, and the page can't tell that apart from a
        // missing url. So it neither sends them anywhere nor says anything failed, and its wording fits both.
        it('gives wording that holds whether or not they have paid when there is no payment url', () => {
            setup({ membership: { id: 'abc-123', type: MEMBERSHIP_TYPES.COMMUNITY } });

            const notice = screen.getByTestId('membership-received-no-payment-url');
            expect(notice).toHaveTextContent(received.noPaymentLink.paid);
            expect(notice).toHaveTextContent(received.noPaymentLink.unpaid);
            expect(notice.textContent).not.toMatch(/fail|could not be/i);
            expect(screen.getByTestId('membership-received-reference')).toHaveTextContent('abc-123');
            expect(screen.getByTestId('membership-received-askus')).toHaveAttribute(
                'href',
                expect.stringContaining('abc-123'),
            );
            expect(screen.queryByTestId('membership-received-pay')).not.toBeInTheDocument();
            expect(redirectTo).not.toHaveBeenCalled();
        });

        it('leaves out the reference with no payment url when there is no id to quote', () => {
            setup({ membership: { type: MEMBERSHIP_TYPES.COMMUNITY } }, '/membership/received');

            expect(screen.getByTestId('membership-received-no-payment-url')).toHaveTextContent(
                received.noPaymentLink.unpaid,
            );
            expect(screen.queryByTestId('membership-received-reference')).not.toBeInTheDocument();
        });
    });

    // The form already asks alumni to accept the services and policies, so this page is only a confirmation.
    // A second checkbox here did nothing when ticked and left applicants unsure whether they had finished.
    describe('alumni applicants', () => {
        it.each([MEMBERSHIP_TYPES.ALUMNI, MEMBERSHIP_TYPES.ALUMNI_NEW])(
            'shows %s a confirmation with no checkbox to tick',
            type => {
                setup({ membership: { id: 'abc-123', type } });

                expect(screen.getByTestId('membership-received')).toHaveTextContent(received.thankYou);
                expect(screen.getByTestId('membership-received-notified')).toHaveTextContent(received.notifiedByEmail);
                expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
            },
        );
    });

    describe('helpers', () => {
        it('knows which types pay', () => {
            expect(canPay({ type: MEMBERSHIP_TYPES.COMMUNITY })).toBe(true);
            expect(canPay({ type: MEMBERSHIP_TYPES.ALUMNI_FRIENDS })).toBe(true);
            expect(canPay({ type: MEMBERSHIP_TYPES.ALUMNI })).toBe(false);
            expect(canPay({ type: MEMBERSHIP_TYPES.FRYER })).toBe(false);
            expect(canPay(null)).toBe(false);
        });
    });

    it('tells the site header where it is, for the breadcrumb', () => {
        const setAttribute = jest.fn();
        const realQuerySelector = document.querySelector.bind(document);
        jest.spyOn(document, 'querySelector').mockImplementation(selector =>
            selector === 'uq-site-header' ? { setAttribute } : realQuerySelector(selector),
        );

        setup({ membership: { id: 'abc-123', type: MEMBERSHIP_TYPES.FRYER } });

        expect(setAttribute).toHaveBeenCalledWith('secondleveltitle', 'Membership');
        document.querySelector.mockRestore();
    });
});
