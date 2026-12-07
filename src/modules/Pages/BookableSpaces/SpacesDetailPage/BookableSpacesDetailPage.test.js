import React from 'react';
import { fireEvent, rtlRender, WithRouter, screen } from 'test-utils';
import { useAccountContext } from 'context';
import { useTitle } from 'hooks';
import { BookableSpacesDetailPage } from './BookableSpacesDetailPage';

jest.mock('context', () => ({
    useAccountContext: jest.fn(),
}));

jest.mock('hooks', () => ({
    useTitle: jest.fn(),
}));

jest.mock('modules/Pages/BookableSpaces/SpacesListPage/MapListPage/components/JourneySpaceDetailsView', () => {
    const { BookingLink } = jest.requireActual('modules/Pages/BookableSpaces/Shared/BookingLink');

    return {
        __esModule: true,
        default: ({
            selectedSpace,
            isFavourite,
            showMap,
            bookingLinkTestId,
            onBookingClick,
            onFavouriteToggleClick,
        }) => (
            <div data-testid="journey-space-details-view">
                <span>{selectedSpace?.space_name}</span>
                <span data-testid="is-favourite-value">{String(Boolean(isFavourite))}</span>
                {showMap ? <span data-testid="show-map">map</span> : null}
                <button
                    type="button"
                    aria-label={isFavourite ? 'Unfavourite Space' : 'Add to Favourites'}
                    data-testid={`space-${selectedSpace?.space_id}-detail-${isFavourite ? 'un' : ''}favourite`}
                    onClick={event =>
                        onFavouriteToggleClick?.(event, { bookableSpace: selectedSpace, isFavourite })
                    }
                >
                    Favourite
                </button>
                <BookingLink
                    bookableSpace={selectedSpace}
                    analyticsId={bookingLinkTestId}
                    onBookingClick={onBookingClick}
                />
            </div>
        ),
    };
});

jest.mock('../SpacesListPage/SimpleListPage/components/JourneyBreadcrumbs', () => ({
    __esModule: true,
    default: () => <div data-testid="journey-breadcrumbs">Breadcrumbs</div>,
}));

const buildDetailResult = overrides => ({
    data: {
        space_id: 42,
        space_uuid: 'space-1',
        space_name: 'Study room alpha',
        ...overrides,
    },
});

const defaultActions = {
    loadABookableSpacesRoom: jest.fn(),
    loadWeeklyHours: jest.fn(),
    loadSpacesFavourites: jest.fn(),
};

function setup({
    actions = defaultActions,
    bookableSpaceGetting = false,
    bookableSpaceGetError = false,
    bookableSpaceGetResult = buildDetailResult(),
    bookableSpacesRoomList,
    spacesFavouritesList = [],
    spacesFavouritesError = false,
    weeklyHours = { locations: [] },
    weeklyHoursLoading = false,
    weeklyHoursError = false,
    route = '/spaces/details/:spaceUuid',
    initialEntries = ['/spaces/details/space-1'],
} = {}) {
    return rtlRender(
        <WithRouter route={route} initialEntries={initialEntries}>
            <BookableSpacesDetailPage
                actions={actions}
                weeklyHours={weeklyHours}
                weeklyHoursLoading={weeklyHoursLoading}
                weeklyHoursError={weeklyHoursError}
                bookableSpaceGetting={bookableSpaceGetting}
                bookableSpaceGetError={bookableSpaceGetError}
                bookableSpaceGetResult={bookableSpaceGetResult}
                bookableSpacesRoomList={bookableSpacesRoomList}
                spacesFavouritesList={spacesFavouritesList}
                spacesFavouritesError={spacesFavouritesError}
            />
        </WithRouter>,
    );
}

describe('Spaces Detail', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        delete window.dataLayer;
        window.localStorage.clear();
        useAccountContext.mockReturnValue({ account: null });
        Object.defineProperty(window, 'scrollTo', {
            value: jest.fn(),
            writable: true,
            configurable: true,
        });
        Object.defineProperty(window.history, 'scrollRestoration', {
            value: 'auto',
            writable: true,
            configurable: true,
        });
    });

    it('shows loading indicator when space is loading', () => {
        const { getByRole } = setup({
            bookableSpaceGetting: true,
            bookableSpaceGetError: false,
            bookableSpaceGetResult: null,
        });

        expect(getByRole('progressbar')).toBeInTheDocument();
    });

    it('loads the space and weekly hours, and loads favourites only for logged-in users', () => {
        const actions = { ...defaultActions };
        useAccountContext.mockReturnValue({ account: { id: 42 } });

        setup({
            actions,
            bookableSpaceGetting: false,
            bookableSpaceGetError: false,
            bookableSpaceGetResult: buildDetailResult({ space_id: 99, space_name: 'Logged in space' }),
            spacesFavouritesList: [{ space_id: 99 }],
        });

        expect(actions.loadABookableSpacesRoom).toHaveBeenCalledWith('space-1');
        expect(actions.loadWeeklyHours).toHaveBeenCalledTimes(1);
        expect(actions.loadSpacesFavourites).toHaveBeenCalledTimes(1);
        expect(useTitle).toHaveBeenCalledWith('Space Details - Logged in space - UQ Library');
        expect(window.dataLayer).toEqual([
            {
                event: 'library spaces pageview',
                page_title: 'Space Details - Logged in space - UQ Library',
            },
        ]);
    });

    it('tracks booking links on the space detail page', () => {
        setup({
            bookableSpaceGetResult: buildDetailResult({
                space_type_details: { space_type_name: 'Training room' },
                space_name: '621',
                space_campus_name: 'St Lucia',
                space_library_name: 'Central Library',
                space_external_book_url: 'https://uqbookit.uq.edu.au/booking/room-621',
            }),
        });

        fireEvent.click(screen.getByTestId('space-42-details-booking-link'));

        expect(window.dataLayer).toContainEqual(
            expect.objectContaining({
                event: 'library spaces click',
                click_category: 'space',
                click_action: 'click',
                click_label: 'Book this space',
                click_class: 'space-42-details-booking-link',
                click_url: 'https://uqbookit.uq.edu.au/booking/room-621',
                click_space_name: 'Training room 621',
                click_campus: 'All campuses',
                click_library: 'All libraries',
                click_active_filters: {},
            }),
        );
    });

    it('tracks adding and removing the detail-page space from favourites', () => {
        const favouriteSpace = buildDetailResult({
            space_type_details: { space_type_name: 'Training room' },
            space_name: '621',
        });
        const { rerender } = setup({
            bookableSpaceGetResult: favouriteSpace,
            spacesFavouritesList: [],
        });

        fireEvent.click(screen.getByTestId('space-42-detail-favourite'));

        expect(window.dataLayer.at(-1)).toEqual({
            event: 'library spaces click',
            click_category: 'space',
            click_action: 'select',
            click_url: null,
            click_label: 'Add to Favourites',
            click_class: 'space-42-detail-favourite',
            click_space_name: 'Training room 621',
            click_campus: 'All campuses',
            click_library: 'All libraries',
            click_active_filters: {},
        });

        rerender(
            <WithRouter route="/spaces/details/:spaceUuid" initialEntries={['/spaces/details/space-1']}>
                <BookableSpacesDetailPage
                    actions={defaultActions}
                    weeklyHours={{ locations: [] }}
                    weeklyHoursLoading={false}
                    weeklyHoursError={false}
                    bookableSpaceGetting={false}
                    bookableSpaceGetError={false}
                    bookableSpaceGetResult={favouriteSpace}
                    spacesFavouritesList={[{ space_id: 42 }]}
                    spacesFavouritesError={false}
                />
            </WithRouter>,
        );

        fireEvent.click(screen.getByTestId('space-42-detail-unfavourite'));

        expect(window.dataLayer.at(-1)).toEqual(
            expect.objectContaining({
                click_action: 'deselect',
                click_label: 'Remove from favourites',
                click_class: 'space-42-detail-unfavourite',
                click_space_name: 'Training room 621',
            }),
        );
    });

    it('maps current campus and library ids while tracking detail-page bookings', () => {
        setup({
            bookableSpacesRoomList: {
                data: {
                    locations: [
                        {
                            space_campus_id: 1,
                            space_campus_name: 'St Lucia',
                            space_library_id: 2,
                            space_library_name: 'Central Library',
                        },
                    ],
                },
            },
            bookableSpaceGetResult: buildDetailResult({
                space_campus_id: 1,
                space_library_id: 2,
                space_type_details: { space_type_name: 'Training room' },
                space_name: '621',
                space_campus_name: 'St Lucia',
                space_library_name: 'Central Library',
                space_external_book_url: 'https://uqbookit.uq.edu.au/booking/room-621',
            }),
        });

        fireEvent.click(screen.getByTestId('space-42-details-booking-link'));

        expect(window.dataLayer).toContainEqual(
            expect.objectContaining({
                event: 'library spaces click',
                click_class: 'space-42-details-booking-link',
                click_space_name: 'Training room 621',
            }),
        );
    });

    it('waits for the space details to load before tracking its named pageview', () => {
        const actions = { ...defaultActions };
        const { rerender } = setup({
            actions,
            bookableSpaceGetting: null,
            bookableSpaceGetResult: null,
        });

        expect(window.dataLayer).toBeUndefined();

        rerender(
            <WithRouter route="/spaces/details/:spaceUuid" initialEntries={['/spaces/details/space-1']}>
                <BookableSpacesDetailPage
                    actions={actions}
                    weeklyHours={{ locations: [] }}
                    weeklyHoursLoading={false}
                    weeklyHoursError={false}
                    bookableSpaceGetting={false}
                    bookableSpaceGetError={false}
                    bookableSpaceGetResult={buildDetailResult({
                        space_name: '621',
                        space_type_details: { space_type_name: 'Training room' },
                    })}
                    spacesFavouritesList={[]}
                    spacesFavouritesError={false}
                />
            </WithRouter>,
        );

        expect(window.dataLayer).toEqual([
            {
                event: 'library spaces pageview',
                page_title: 'Space Details - Training room 621 - UQ Library',
            },
        ]);
    });

    it('tracks a generic detail pageview when the current request errors', () => {
        const actions = { ...defaultActions };
        const { rerender } = setup({
            actions,
            bookableSpaceGetting: true,
            bookableSpaceGetResult: null,
        });

        rerender(
            <WithRouter route="/spaces/details/:spaceUuid" initialEntries={['/spaces/details/space-1']}>
                <BookableSpacesDetailPage
                    actions={actions}
                    weeklyHours={{ locations: [] }}
                    weeklyHoursLoading={false}
                    weeklyHoursError={false}
                    bookableSpaceGetting={false}
                    bookableSpaceGetError
                    bookableSpaceGetResult={{ data: { space_uuid: 'stale-space', space_name: 'Old space' } }}
                    spacesFavouritesList={[]}
                    spacesFavouritesError={false}
                />
            </WithRouter>,
        );

        expect(window.dataLayer).toEqual([
            {
                event: 'library spaces pageview',
                page_title: 'Space Details - UQ Library',
            },
        ]);
    });

    it('tracks a generic detail pageview when the current request returns no space', () => {
        const actions = { ...defaultActions };
        const { rerender } = setup({
            actions,
            bookableSpaceGetting: true,
            bookableSpaceGetResult: null,
        });

        rerender(
            <WithRouter route="/spaces/details/:spaceUuid" initialEntries={['/spaces/details/space-1']}>
                <BookableSpacesDetailPage
                    actions={actions}
                    weeklyHours={{ locations: [] }}
                    weeklyHoursLoading={false}
                    weeklyHoursError={false}
                    bookableSpaceGetting={false}
                    bookableSpaceGetError={false}
                    bookableSpaceGetResult={{ data: {} }}
                    spacesFavouritesList={[]}
                    spacesFavouritesError={false}
                />
            </WithRouter>,
        );

        expect(window.dataLayer).toEqual([
            {
                event: 'library spaces pageview',
                page_title: 'Space Details - UQ Library',
            },
        ]);
    });

    it('does not load favourites when there is no account context', () => {
        const actions = { ...defaultActions };

        setup({
            actions,
            bookableSpaceGetting: false,
            bookableSpaceGetError: false,
            bookableSpaceGetResult: buildDetailResult({ space_id: 7, space_name: 'Public space' }),
        });

        expect(actions.loadABookableSpacesRoom).toHaveBeenCalledWith('space-1');
        expect(actions.loadWeeklyHours).toHaveBeenCalledTimes(1);
        expect(actions.loadSpacesFavourites).not.toHaveBeenCalled();
    });

    it('does not load the page data when the route does not include a space uuid', () => {
        const actions = { ...defaultActions };

        setup({
            actions,
            route: '/spaces',
            initialEntries: ['/spaces'],
            bookableSpaceGetting: false,
            bookableSpaceGetError: false,
            bookableSpaceGetResult: buildDetailResult({ space_name: 'No route match' }),
        });

        expect(actions.loadABookableSpacesRoom).not.toHaveBeenCalled();
        expect(actions.loadWeeklyHours).not.toHaveBeenCalled();
        expect(actions.loadSpacesFavourites).not.toHaveBeenCalled();
    });

    it('shows the unavailable message when the space fetch has an error', () => {
        setup({
            bookableSpaceGetting: false,
            bookableSpaceGetError: true,
            bookableSpaceGetResult: { data: {} },
        });

        expect(
            screen.getByText('Details of this Space are currently unavailable - please try again later.'),
        ).toBeInTheDocument();
    });

    it('shows the not found message when the returned space is empty or invalid', () => {
        setup({
            bookableSpaceGetting: false,
            bookableSpaceGetError: false,
            bookableSpaceGetResult: { data: {} },
        });

        expect(screen.getByText('That Space does not seem to exist')).toBeInTheDocument();
    });

    it('renders the space details view and breadcrumb for a valid space', () => {
        setup({
            bookableSpaceGetting: false,
            bookableSpaceGetError: false,
            bookableSpaceGetResult: buildDetailResult({ space_id: 12, space_name: 'Detail room' }),
            spacesFavouritesList: [{ space_id: 12 }],
        });

        expect(screen.getByTestId('journey-breadcrumbs')).toBeInTheDocument();
        expect(screen.getByTestId('journey-space-details-view')).toBeInTheDocument();
        expect(screen.getByText('Detail room')).toBeInTheDocument();
        expect(screen.getByTestId('is-favourite-value')).toHaveTextContent('true');
        expect(screen.getByTestId('show-map')).toBeInTheDocument();
    });

    it('resets scroll position and restores history scroll behavior on unmount', () => {
        const scrollToMock = jest.fn().mockImplementationOnce(() => {
            throw new Error('scroll error');
        });
        Object.defineProperty(window, 'scrollTo', {
            value: scrollToMock,
            writable: true,
            configurable: true,
        });

        const { unmount } = setup({
            bookableSpaceGetting: false,
            bookableSpaceGetError: false,
            bookableSpaceGetResult: buildDetailResult({ space_id: 5, space_name: 'Scroll room' }),
        });

        expect(scrollToMock).toHaveBeenCalled();
        expect(window.history.scrollRestoration).toBe('manual');

        unmount();
        expect(window.history.scrollRestoration).toBe('auto');
    });
});
