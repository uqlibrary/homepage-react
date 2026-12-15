import React from 'react';
import MockDate from 'mockdate';

import { fireEvent, rtlRender, screen } from 'test-utils';

import { BookingLink } from 'modules/Pages/BookableSpaces/Shared/BookingLink';
import MapSpaceDetails from 'modules/Pages/BookableSpaces/SpacesListPage/MapListPage/components/MapSpaceDetails';

jest.mock(
    '../../../../../../../public/images/spaces/hero-jk-murray-library-gatton-students-outdoor-study.jpg',
    () => 'mock-journey-hero-image',
);
jest.mock(
    '../../../../../../../public/images/digital-learning-hub-hero-shot-wide.png',
    () => 'mock-journey-detail-image',
);

describe('MapSpaceDetails collapsed summary', () => {
    it('matches the content shown in a journey result', () => {
        const onToggle = jest.fn();
        const onBookingClick = jest.fn(event => {
            expect(event.currentTarget).toHaveAttribute('data-analytics-id', 'space-42-map-booking-link');
        });

        rtlRender(
            <MapSpaceDetails
                weeklyHours={[]}
                weeklyHoursLoading={false}
                weeklyHoursError={null}
                collapsed
                bookableSpace={{
                    space_id: 42,
                    space_name: 'Window seat',
                    space_library_name: 'Central Library',
                    space_type_details: { space_type_description: 'Individual study space' },
                    space_description: '<p>Quiet area near the windows.</p>',
                    space_external_book_url: 'https://example.com/book',
                }}
                onToggle={onToggle}
                onBookingClick={onBookingClick}
            />,
        );

        expect(screen.getByText('Central Library')).toBeInTheDocument();
        expect(screen.getByText('Individual study space')).toBeInTheDocument();
        expect(screen.getByTestId('space-42-description')).toHaveTextContent('Quiet area near the windows.');
        fireEvent.click(screen.getByTestId('space-42-map-booking-link'));
        expect(onBookingClick).toHaveBeenCalledTimes(1);
        expect(onBookingClick.mock.calls[0][1]).toMatchObject({ space_id: 42 });
        fireEvent.click(screen.getByTestId('space-42-toggle-panel-button'));
        expect(onToggle).toHaveBeenCalledWith(
            expect.anything(),
            expect.objectContaining({ space_id: 42 }),
            true,
        );
    });

    it('uses the default booking link id when no analytics id is provided', () => {
        rtlRender(
            <BookingLink
                bookableSpace={{
                    space_id: 43,
                    space_external_book_url: 'https://example.com/book',
                }}
            />,
        );

        expect(screen.getByTestId('space-43-booking-link')).toHaveAttribute('href', 'https://example.com/book');
    });

    it('renders collapsed outage details and supports a missing toggle callback', () => {
        rtlRender(
            <MapSpaceDetails
                weeklyHours={[]}
                weeklyHoursLoading={false}
                weeklyHoursError={null}
                collapsed
                bookableSpace={{
                    space_id: 44,
                    space_name: 'Closed room',
                    space_outages: [
                        {
                            space_outage_id: 5,
                            space_outage_start: '2000-01-01 09:00:00',
                            space_outage_end: '2999-01-01 10:00:00',
                            space_outage_reason: 'Maintenance',
                        },
                    ],
                }}
            />,
        );

        expect(screen.getByTestId('space-44-outage-message')).toBeInTheDocument();
        fireEvent.click(screen.getByTestId('space-44-toggle-panel-button'));
    });
});

describe('MapSpaceDetails outage notices', () => {
    afterEach(() => {
        MockDate.reset();
    });

    const baseProps = {
        weeklyHours: [],
        weeklyHoursLoading: false,
        weeklyHoursError: null,
        collapsed: false,
        isExpanded: true,
        onToggle: jest.fn(),
        isSelectedSpaceFavourite: false,
    };

    it('renders a red current outage notice and keeps booking link', () => {
        rtlRender(
            <MapSpaceDetails
                {...baseProps}
                isFavouriteActionInProgress={false}
                bookableSpace={{
                    space_id: 123,
                    space_name: 'Current outage room',
                    space_type_details: { space_type_description: 'A quiet room' },
                    space_external_book_url: 'https://example.com/book',
                    space_outages: [
                        {
                            space_outage_id: 1,
                            space_outage_start: '2000-01-01 09:00:00',
                            space_outage_end: '2999-01-01 10:00:00',
                            space_outage_reason: 'Electrical maintenance',
                        },
                    ],
                }}
            />,
        );

        expect(screen.queryByText('Current closure')).not.toBeInTheDocument();
        expect(screen.queryByText('Currently closed')).not.toBeInTheDocument();
        expect(screen.getByTestId('space-123-outage-message')).toHaveTextContent(
            'Currently unavailable until 10:00am 1 Jan. 2999.',
        );
        expect(screen.getByTestId('space-123-outage-reason')).toHaveTextContent('Electrical maintenance');
        expect(screen.getByRole('link', { name: /book this space/i })).toBeInTheDocument();
    });

    it('renders same-day current outage using time then date wording', () => {
        MockDate.set('2026-04-24T09:00:00');

        rtlRender(
            <MapSpaceDetails
                {...baseProps}
                bookableSpace={{
                    space_id: 124,
                    space_name: 'Current outage same day room',
                    space_type_details: { space_type_description: 'A quiet room' },
                    space_external_book_url: 'https://example.com/book',
                    space_outages: [
                        {
                            space_outage_id: 3,
                            space_outage_start: '2026-04-24 08:00:00',
                            space_outage_end: '2026-04-24 13:00:00',
                            space_outage_reason: 'Power works',
                        },
                    ],
                }}
            />,
        );

        expect(screen.getByTestId('space-124-outage-message')).toHaveTextContent(
            'Currently unavailable until 1:00pm on 24 Apr. 2026.',
        );
    });

    it('renders a yellow upcoming outage notice for outages within a week', () => {
        MockDate.set('2026-04-24T10:00:00');

        rtlRender(
            <MapSpaceDetails
                {...baseProps}
                bookableSpace={{
                    space_id: 456,
                    space_name: 'Upcoming outage room',
                    space_type_details: { space_type_description: 'A project room' },
                    space_external_book_url: 'https://example.com/book',
                    space_outages: [
                        {
                            space_outage_id: 2,
                            space_outage_start: '2026-04-30 09:00:00',
                            space_outage_end: '2026-04-30 17:00:00',
                            space_outage_reason: 'Air conditioning works',
                        },
                    ],
                }}
            />,
        );

        expect(screen.queryByText('Upcoming closure')).not.toBeInTheDocument();
        expect(screen.getByTestId('space-456-outage-message')).toHaveTextContent(
            'Unavailable 9:00am to 5:00pm on 30 Apr. 2026.',
        );
        expect(screen.getByTestId('space-456-outage-reason')).toHaveTextContent('Air conditioning works');
        expect(screen.getByRole('link', { name: /book this space/i })).toBeInTheDocument();
    });

    it('hides times for upcoming outages when space_outage_show_time_public is false', () => {
        MockDate.set('2026-04-24T10:00:00');

        rtlRender(
            <MapSpaceDetails
                {...baseProps}
                bookableSpace={{
                    space_id: 457,
                    space_name: 'Upcoming outage room date only',
                    space_type_details: { space_type_description: 'A project room' },
                    space_external_book_url: 'https://example.com/book',
                    space_outages: [
                        {
                            space_outage_id: 4,
                            space_outage_start: '2026-04-26 08:00:00',
                            space_outage_end: '2026-05-05 14:00:00',
                            space_outage_reason: 'Replacing carpet',
                            space_outage_show_time_public: false,
                        },
                    ],
                }}
            />,
        );

        expect(screen.getByTestId('space-457-outage-message')).toHaveTextContent('Unavailable 26 Apr. to 5 May 2026.');
        expect(screen.getByTestId('space-457-outage-reason')).toHaveTextContent('Replacing carpet');
    });
});
