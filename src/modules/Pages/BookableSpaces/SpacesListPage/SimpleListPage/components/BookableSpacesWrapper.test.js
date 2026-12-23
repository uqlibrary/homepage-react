import React from 'react';
import MockDate from 'mockdate';

import { waitFor } from '@testing-library/react';

import { fireEvent, rtlRender, screen, WithRouter } from 'test-utils';
import { AccountContext } from 'context';

if (typeof globalThis.Request === 'undefined') {
    globalThis.Request = class Request {
        constructor(input, init) {
            this.url = typeof input === 'string' ? input : input?.url || '';
            this.method = (init?.method || 'GET').toUpperCase();
            this.headers = init?.headers || {};
            this.signal = init?.signal || new AbortController().signal;
        }
    };
}

jest.mock(
    '../../../../../../../public/images/spaces/hero-jk-murray-library-gatton-students-outdoor-study.jpg',
    () => 'mock-journey-hero-image',
);
jest.mock(
    '../../../../../../../public/images/digital-learning-hub-hero-shot-wide.png',
    () => 'mock-journey-detail-image',
);

import BookableSpacesWrapper, {
    applyJourneyIntentFilters,
    buildLegacyBrowseNavigationUrl,
    getSpacesClickContext,
    resolveJourneyIntentFilters,
} from 'modules/Pages/BookableSpaces/SpacesListPage/SimpleListPage/components/BookableSpacesWrapper';
import {
    JourneyResultsView,
    applyJourneySidebarFilters,
    clampJourneyPage,
    getJourneyDetailUrl,
    getJourneyResultSummary,
    getJourneySpaceDetailId,
    handleJourneySidebarToggle,
    toggleJourneySidebarFilter,
} from 'modules/Pages/BookableSpaces/SpacesListPage/SimpleListPage/components/JourneyResultsView';
import { StyledJourneyPanelSection } from 'modules/Pages/BookableSpaces/SpacesListPage/SimpleListPage/components/journeyViewStyles';

import OpenSpaceDetailsButton from 'modules/Pages/BookableSpaces/SpacesListPage/MapListPage/components/OpenSpaceDetailsButton';

import SidebarFilters from 'modules/Pages/BookableSpaces/Shared/SidebarFilters';
import * as spacesHelpers from 'modules/Pages/BookableSpaces/Shared/spacesHelpers';
import { parseJourneyStateFromUrl, serialiseJourneyUrl } from 'modules/Pages/BookableSpaces/Shared/spacesHelpers';

jest.mock('@mui/material', () => {
    const actual = jest.requireActual('@mui/material');
    return {
        ...actual,
        useMediaQuery: jest.fn(() => true),
    };
});

jest.mock('modules/Pages/BookableSpaces/Shared/BookableSpacesMap', () => {
    return function MockBookableSpacesMap() {
        return <div data-testid="mock-bookable-spaces-map" />;
    };
});

describe('BookableSpacesWrapper browser back navigation', () => {
    const originalScrollIntoView = window.HTMLElement.prototype.scrollIntoView;

    it('builds tracking context for selected campus and library names and grouped filters', () => {
        expect(
            getSpacesClickContext({
                selectedCampus: 1,
                campusList: [{ campus_id: 1, campus_name: 'St Lucia' }],
                selectedLibrary: 2,
                librariesForCampus: [{ library_id: 2, library_name: 'Central Library' }],
                facilityTypeList: {
                    data: {
                        facility_type_groups: [
                            {
                                facility_type_group_id: 5,
                                facility_type_group_name: 'Study Environment',
                                facility_type_children: [{ facility_type_id: 51, facility_type_name: 'Quiet' }],
                            },
                        ],
                    },
                },
                filteredFacilityTypeList: { data: { facility_type_groups: [] } },
                selectedFacilityTypes: [{ facility_type_group_id: 5, facility_type_id: 51, selected: true }],
            }),
        ).toEqual({
            click_campus: 'St Lucia',
            click_library: 'Central Library',
            click_active_filters: { study_environment: ['Quiet'] },
        });
    });

    it('uses all-campus defaults, empty filter lists, and safely handles unknown selections', () => {
        expect(getSpacesClickContext()).toEqual({
            click_campus: null,
            click_library: null,
            click_active_filters: {},
        });

        expect(
            getSpacesClickContext({
                selectedCampus: 0,
                selectedLibrary: 0,
                facilityTypeList: null,
                filteredFacilityTypeList: { data: { facility_type_groups: [] } },
            }),
        ).toEqual({
            click_campus: 'All campuses',
            click_library: 'All libraries',
            click_active_filters: {},
        });

        expect(
            getSpacesClickContext({
                selectedCampus: 99,
                campusList: [],
                selectedLibrary: 99,
                librariesForCampus: [],
                facilityTypeList: { data: { facility_type_groups: [] } },
                filteredFacilityTypeList: null,
            }),
        ).toEqual({
            click_campus: null,
            click_library: null,
            click_active_filters: {},
        });
    });

    beforeAll(() => {
        window.HTMLElement.prototype.scrollIntoView = jest.fn();
    });

    afterAll(() => {
        window.HTMLElement.prototype.scrollIntoView = originalScrollIntoView;
    });

    const baseSpace = {
        space_id: 101,
        space_uuid: 'test-space-uuid-1234',
        space_name: 'Space999',
        space_library_name: 'Central Library',
        space_type_details: {
            space_type_name: 'Silent study',
            space_type_description: 'Designed for quiet independent study.',
        },
        space_description: 'A very quiet area for focused work.',
        space_capacity: 8,
        space_latitude: -27.5,
        space_longitude: 153.0,
        space_campus_id: 1,
        space_external_book_url: 'https://example.com/book/quiet-room-a',
        facility_types: [{ facility_type_id: 11, facility_type_name: 'Quiet' }],
    };

    const defaultProps = {
        filteredSpaceLocations: [baseSpace],
        totalSpaceCount: 1,
        highlightedSpace: baseSpace,
        selectedFacilityTypes: [],
        setSelectedFacilityTypes: jest.fn(),
        filteredFacilityTypeList: { data: { facility_type_groups: [] } },
        facilityTypeList: { data: { facility_type_groups: [] } },
        facilityTypeListLoading: false,
        facilityTypeListError: null,
        minimumSpaceCapacity: 1,
        maximumSpaceCapacity: 20,
        capacityFilterValue: [1, 20],
        setCapacityFilterValue: jest.fn(),
        campusList: [{ campus_id: 1, campus_name: 'St Lucia' }],
        selectedCampus: 1,
        handleCampusSelection: jest.fn(),
        activeFilterCount: 0,
        librariesForCampus: [{ library_id: 1, library_name: 'Central Library' }],
        selectedLibrary: 1,
        handleLibrarySelection: jest.fn(),
        weeklyHours: null,
        weeklyHoursLoading: false,
        weeklyHoursError: null,
    };

    const mockUsers = {
        loggedOut: { id: null, label: 'Guest' },
        noFavourites: { id: 101, label: 'No favourites user' },
        withFavourites: { id: 202, label: 'Favourite user' },
    };

    beforeEach(() => {
        MockDate.reset();
        window.history.replaceState({}, '', '/#/spaces');
        window.localStorage.clear();
        delete window.dataLayer;
    });

    it('covers the exported journey result helper branches', () => {
        expect(clampJourneyPage(4, 3)).toBe(3);
        expect(clampJourneyPage(2, 3)).toBe(2);

        expect(getJourneyResultSummary(4, 10)).toBe('4 of 10');
        expect(getJourneyResultSummary(4)).toBe('4');

        expect(getJourneySpaceDetailId({ space_uuid: 'abc-123', space_id: 998 })).toBe('abc-123');
        expect(getJourneySpaceDetailId({ space_id: 998 })).toBe('998');
        expect(getJourneySpaceDetailId({})).toBe('');

        expect(getJourneyDetailUrl({ space_uuid: 'abc-123' })).toContain('/spaces/detail/abc-123');
        expect(getJourneyDetailUrl({ space_id: 998 })).toContain('/spaces/detail/998');

        document.body.innerHTML = '<div id="filterSidebar" class="mobileHidden"></div>';
        expect(toggleJourneySidebarFilter('filterSidebar')).toBe(true);
        expect(document.getElementById('filterSidebar').classList.contains('mobileHidden')).toBe(false);

        document.body.innerHTML = '<div id="filterSidebar"></div>';
        expect(toggleJourneySidebarFilter('filterSidebar')).toBe(false);
        expect(document.getElementById('filterSidebar').classList.contains('mobileHidden')).toBe(true);

        document.body.innerHTML = '';
        expect(toggleJourneySidebarFilter('filterSidebar')).toBe(false);

        document.body.innerHTML = '<div id="filterSidebar" class="mobileHidden"></div>';
        expect(handleJourneySidebarToggle()).toBe(true);
        expect(document.getElementById('filterSidebar').classList.contains('mobileHidden')).toBe(false);

        const setShowAdvancedFilters = jest.fn();
        applyJourneySidebarFilters({ isDesktopResultsLayout: false, setShowAdvancedFilters });
        expect(setShowAdvancedFilters).toHaveBeenCalledWith(false);

        applyJourneySidebarFilters({ isDesktopResultsLayout: true, setShowAdvancedFilters });
        expect(setShowAdvancedFilters).toHaveBeenCalledTimes(1);
    });

    it('scrolls to the list filters only when opening them', () => {
        document.body.innerHTML =
            '<div id="filterSidebar" class="mobileHidden"><h2 id="topOfSidebar">Filter spaces</h2></div>';
        const heading = document.getElementById('topOfSidebar');
        heading.scrollIntoView.mockClear();

        expect(handleJourneySidebarToggle()).toBe(true);
        expect(heading.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });

        expect(handleJourneySidebarToggle()).toBe(false);
        expect(heading.scrollIntoView).toHaveBeenCalledTimes(1);
    });

    it('anchors the list filter toggle when the footer enters and restores it when the footer leaves', () => {
        const footer = document.createElement('div');
        footer.id = 'full-footer-block';
        document.body.appendChild(footer);
        let footerTop = window.innerHeight + 100;
        jest.spyOn(footer, 'getBoundingClientRect').mockImplementation(() => ({
            top: footerTop,
            bottom: footerTop + 200,
        }));

        const { unmount } = rtlRender(
            <WithRouter>
                <JourneyResultsView {...defaultProps} intentSpaceLocations={[baseSpace]} />
            </WithRouter>,
        );
        const button = screen.getByTestId('spaces-filter-show-hide-button');
        const panel = screen.getByTestId('bookable-spaces-journey-results-view');
        jest.spyOn(button, 'getBoundingClientRect').mockReturnValue({ top: 400, left: -16 });
        jest.spyOn(panel, 'getBoundingClientRect').mockReturnValue({ top: 200, left: 0 });

        expect(button).toHaveAccessibleName('Show filters');
        expect(button).toHaveAttribute('title', 'Show filters');
        fireEvent.click(button);
        expect(button).toHaveAccessibleName('Hide filters');
        expect(button).toHaveAttribute('title', 'Hide filters');
        fireEvent.click(button);
        expect(button).toHaveAccessibleName('Show filters');

        expect(button).not.toHaveStyle({ position: 'absolute' });
        footerTop = window.innerHeight - 10;
        fireEvent.scroll(window);
        expect(button).toHaveStyle({ position: 'absolute', top: '200px', left: '-16px' });

        footerTop = window.innerHeight - 40;
        fireEvent.scroll(window);
        expect(button).toHaveStyle({ position: 'absolute', top: '200px' });

        footerTop = window.innerHeight + 100;
        fireEvent.scroll(window);
        expect(button).not.toHaveStyle({ position: 'absolute' });

        button.getBoundingClientRect.mockReturnValue(null);
        footerTop = window.innerHeight - 10;
        fireEvent.scroll(window);
        expect(button).not.toHaveStyle({ position: 'absolute' });

        document.querySelectorAll('#full-footer-block').forEach(node => node.remove());
        expect(document.getElementById('full-footer-block')).toBeNull();
        fireEvent.scroll(window);
        expect(button).not.toHaveStyle({ position: 'absolute' });
        unmount();
    });

    it('tracks opening and closing the mobile results filters', () => {
        rtlRender(
            <WithRouter>
                <JourneyResultsView {...defaultProps} intentSpaceLocations={[baseSpace]} />
            </WithRouter>,
        );

        const button = screen.getByTestId('spaces-filter-show-hide-button');
        expect(button).toHaveAttribute('data-analytics-id', 'spaces-filter-show-button');

        fireEvent.click(button);
        expect(button).toHaveAttribute('data-analytics-id', 'spaces-filter-hide-button');
        fireEvent.click(button);
        expect(button).toHaveAttribute('data-analytics-id', 'spaces-filter-show-button');

        expect(window.dataLayer).toEqual([
            {
                event: 'library spaces click',
                click_category: 'filters',
                click_action: 'expand',
                click_label: 'Show filters',
                click_class: 'spaces-filter-show-button',
                click_url: null,
                click_space_name: null,
                click_campus: 'St Lucia',
                click_library: 'Central Library',
                click_active_filters: {},
            },
            {
                event: 'library spaces click',
                click_category: 'filters',
                click_action: 'collapse',
                click_label: 'Hide filters',
                click_class: 'spaces-filter-hide-button',
                click_url: null,
                click_space_name: null,
                click_campus: 'St Lucia',
                click_library: 'Central Library',
                click_active_filters: {},
            },
        ]);
    });

    it('shows a type description without adding body-description spacing when the body is absent', () => {
        rtlRender(
            <WithRouter>
                <JourneyResultsView
                    {...defaultProps}
                    intentSpaceLocations={[
                        {
                            ...baseSpace,
                            space_description: '',
                            space_type_details: {
                                space_type_name: 'Silent study',
                                space_type_description: 'Quiet zone',
                            },
                        },
                    ]}
                />
            </WithRouter>,
        );

        expect(screen.getByText('Quiet zone')).toBeInTheDocument();
        expect(screen.queryByText(baseSpace.space_description)).not.toBeInTheDocument();
    });

    it('covers the remaining default, fallback, and invalid-value intent filter branches', () => {
        const quietIntent = { id: 'quiet', matchers: [/quiet/i, /low noise/i] };
        const facilityTypeList = {
            data: {
                facility_type_groups: [
                    {
                        facility_type_group_id: 10,
                        facility_type_group_name: 'Features',
                        facility_type_children: [
                            { facility_type_id: 39, facility_type_name: 'Power points' },
                            { facility_type_id: 8, facility_type_name: 'Quiet study' },
                        ],
                    },
                ],
            },
        };
        const mixedList = {
            data: {
                facility_type_groups: [
                    {
                        facility_type_group_id: 10,
                        facility_type_group_name: 'Features',
                        facility_type_children: {
                            invalid: true,
                        },
                    },
                    {
                        facility_type_group_id: 12,
                        facility_type_group_name: 'Study types',
                        facility_type_children: [
                            { facility_type_id: 'not-a-number', facility_type_name: undefined },
                            { facility_type_id: 8, facility_type_name: 'Quiet study' },
                        ],
                    },
                ],
            },
        };

        const defaultCallSetSelectedFacilityTypes = jest.fn();
        const defaultResult = applyJourneyIntentFilters({
            intent: quietIntent,
            facilityTypeList,
            setSelectedFacilityTypes: defaultCallSetSelectedFacilityTypes,
        });
        expect(defaultResult.applied).toBe(true);
        expect(defaultResult.lastAppliedIntentId).toBe('quiet');

        const fallbackResult = resolveJourneyIntentFilters({
            intent: quietIntent,
            selectedFacilityTypes: null,
            facilityTypeList: mixedList,
            setSelectedFacilityTypes: jest.fn(),
        });
        expect(fallbackResult.applied).toBe(true);
        expect(fallbackResult.nextFilters).toEqual(
            expect.arrayContaining([
                expect.objectContaining({ facility_type_id: 8, facility_type_name: 'Quiet study', selected: true }),
            ]),
        );

        const noNameResult = resolveJourneyIntentFilters({
            intent: quietIntent,
            selectedFacilityTypes: [
                { facility_type_id: 8, facility_type_name: null, selected: false, unselected: false },
            ],
            facilityTypeList: mixedList,
            replaceExistingFilters: true,
            setSelectedFacilityTypes: jest.fn(),
        });
        expect(noNameResult.applied).toBe(true);
        expect(noNameResult.nextFilters[0]).toMatchObject({ facility_type_id: 8, facility_type_name: 'Quiet study' });
    });

    it('covers the exported intent filter helper branches and the landing guard', () => {
        const facilityTypeList = {
            data: {
                facility_type_groups: [
                    {
                        facility_type_group_id: 10,
                        facility_type_group_name: 'Features',
                        facility_type_children: [
                            { facility_type_id: 39, facility_type_name: 'Power points' },
                            { facility_type_id: 8, facility_type_name: 'Quiet study' },
                        ],
                    },
                ],
            },
        };
        const unmatchedFacilityTypeList = {
            data: {
                facility_type_groups: [
                    {
                        facility_type_group_id: 10,
                        facility_type_group_name: 'Features',
                        facility_type_children: [{ facility_type_id: 39, facility_type_name: 'Power points' }],
                    },
                ],
            },
        };

        const quietIntent = { id: 'quiet', matchers: [/quiet/i, /low noise/i] };
        const setSelectedFacilityTypes = jest.fn();

        expect(
            resolveJourneyIntentFilters({
                intent: quietIntent,
                facilityTypeList: { data: { facility_type_groups: [] } },
                setSelectedFacilityTypes,
            }),
        ).toMatchObject({ applied: false, lastAppliedIntentId: null });

        const defaultArgResult = resolveJourneyIntentFilters({ intent: quietIntent, facilityTypeList });
        expect(defaultArgResult.applied).toBe(true);
        expect(defaultArgResult.lastAppliedIntentId).toBe('quiet');

        const selectedResult = resolveJourneyIntentFilters({
            intent: quietIntent,
            selectedFacilityTypes: [
                {
                    facility_type_group_id: 10,
                    facility_type_id: 8,
                    facility_type_name: 'Quiet study',
                    selected: false,
                    unselected: false,
                    facility_special_action: null,
                },
            ],
            facilityTypeList,
            replaceExistingFilters: false,
            setSelectedFacilityTypes,
        });
        expect(selectedResult.applied).toBe(true);
        expect(selectedResult.lastAppliedIntentId).toBe('quiet');

        const mismatchResult = resolveJourneyIntentFilters({
            intent: quietIntent,
            selectedFacilityTypes: [
                {
                    facility_type_group_id: 10,
                    facility_type_id: 39,
                    facility_type_name: 'Power points',
                    selected: false,
                    unselected: false,
                    facility_special_action: null,
                },
            ],
            facilityTypeList,
            replaceExistingFilters: true,
            setSelectedFacilityTypes,
        });
        expect(mismatchResult.applied).toBe(true);
        expect(mismatchResult.lastAppliedIntentId).toBe('quiet');

        const noMatchResult = resolveJourneyIntentFilters({
            intent: quietIntent,
            selectedFacilityTypes: [
                {
                    facility_type_group_id: 10,
                    facility_type_id: 39,
                    facility_type_name: 'Power points',
                    selected: false,
                    unselected: false,
                    facility_special_action: null,
                },
            ],
            facilityTypeList: unmatchedFacilityTypeList,
            replaceExistingFilters: true,
            setSelectedFacilityTypes,
        });
        expect(noMatchResult.applied).toBe(false);
        expect(noMatchResult.lastAppliedIntentId).toBe(null);

        const unchangedResult = resolveJourneyIntentFilters({
            intent: quietIntent,
            selectedFacilityTypes: [
                {
                    facility_type_group_id: 10,
                    facility_type_id: 8,
                    facility_type_name: 'Quiet study',
                    selected: true,
                    unselected: false,
                    facility_special_action: null,
                },
            ],
            facilityTypeList,
            replaceExistingFilters: false,
            setSelectedFacilityTypes,
        });
        expect(unchangedResult.applied).toBe(true);
        expect(unchangedResult.lastAppliedIntentId).toBe('quiet');

        renderJourney({
            ...defaultProps,
            initialView: 'landing',
            showFavouriteSpacesOnly: true,
            selectedFacilityTypes: [],
            facilityTypeListError: false,
        });
        expect(screen.getByText('Bookable Spaces')).toBeInTheDocument();
    });

    const renderJourney = props => {
        const currentHashRoute = window.location.hash.startsWith('#/') ? window.location.hash.slice(1) : '';
        const currentRoute = currentHashRoute || window.location.pathname || '/spaces';
        const routeForProps = props?.initialView === 'results' ? '/spaces/results' : currentRoute;

        return rtlRender(
            <WithRouter route="*" initialEntries={[routeForProps]}>
                <BookableSpacesWrapper {...props} />
            </WithRouter>,
        );
    };

    it('forwards real result-page campus and library changes to analytics callbacks', async () => {
        const trackedCampusSelection = jest.fn();
        const trackedLibrarySelection = jest.fn();
        const onCampusFilterSelection = jest.fn((event, testId) => trackedCampusSelection(event.target.value, testId));
        const onLibraryFilterSelection = jest.fn((event, testId) =>
            trackedLibrarySelection(event.target.value, testId),
        );
        renderJourney({
            ...defaultProps,
            initialView: 'results',
            campusList: [
                { campus_id: 1, campus_name: 'St Lucia', campus_space_count: 10 },
                { campus_id: 2, campus_name: 'Gatton', campus_space_count: 4 },
            ],
            librariesForCampus: [
                { library_id: 0, library_name: 'All libraries' },
                { library_id: 1, library_name: 'Central Library' },
                { library_id: 2, library_name: 'Law Library' },
            ],
            onCampusFilterSelection,
            onLibraryFilterSelection,
        });

        fireEvent.mouseDown(screen.getAllByRole('combobox')[0]);
        fireEvent.click(await screen.findByRole('option', { name: 'Gatton' }));

        expect(trackedCampusSelection).toHaveBeenCalledWith(2, 'filter-by-campus');

        const librarySelect = screen.getAllByTestId('filter-by-library')[0].querySelector('[role="combobox"]');
        fireEvent.mouseDown(librarySelect);
        fireEvent.click(await screen.findByRole('option', { name: 'Law Library' }));

        expect(trackedLibrarySelection).toHaveBeenCalledWith(2, 'filter-by-library');
    });

    const renderLoggedInJourney = (props, route = '/spaces') =>
        rtlRender(
            <AccountContext.Provider value={{ account: { id: 42 } }}>
                <WithRouter route="*" initialEntries={[route]}>
                    <BookableSpacesWrapper {...props} />
                </WithRouter>
            </AccountContext.Provider>,
        );

    it('skips hydrated journey state when both the route and storage are empty', () => {
        const parseSpy = jest.spyOn(spacesHelpers, 'parseJourneyStateFromUrl').mockReturnValue(null);
        const readSpy = jest.spyOn(spacesHelpers, 'readJourneyViewState').mockReturnValue(null);

        renderJourney({
            ...defaultProps,
            initialView: 'results',
        });

        expect(parseSpy).toHaveBeenCalled();
        expect(screen.getByTestId('bookable-spaces-journey-results-view')).toBeInTheDocument();

        parseSpy.mockRestore();
        readSpy.mockRestore();
    });

    it('persists a right-click intent selection with cleared filters before navigating', () => {
        renderJourney({
            ...defaultProps,
            initialView: 'landing',
        });

        fireEvent.contextMenu(screen.getByTestId('spaces-journey-intent-card-quiet'));

        expect(window.localStorage.getItem('bookableSpacesJourneyViewState')).toContain('"intentId":"quiet"');
        expect(screen.getByTestId('spaces-journey-intent-card-quiet')).toBeInTheDocument();
    });

    it('tracks once per route when navigating from landing to all spaces', async () => {
        renderJourney(defaultProps);

        await waitFor(() => {
            expect(window.dataLayer).toEqual([
                {
                    event: 'library spaces pageview',
                    page_title: 'Bookable Spaces - UQ Library',
                },
            ]);
        });

        fireEvent.click(screen.getByTestId('spaces-journey-showall'));

        await waitFor(() => {
            expect(window.dataLayer).toEqual([
                {
                    event: 'library spaces pageview',
                    page_title: 'Bookable Spaces - UQ Library',
                },
                {
                    event: 'library spaces click',
                    click_category: 'navigation',
                    click_action: 'click',
                    click_space_name: null,
                    click_campus: 'St Lucia',
                    click_library: 'Central Library',
                    click_active_filters: {},
                    click_label: 'See all spaces',
                    click_class: 'spaces-journey-showall',
                    click_url: expect.stringContaining('/spaces/results'),
                },
                {
                    event: 'library spaces pageview',
                    page_title: 'Bookable Spaces search results - UQ Library',
                },
            ]);
        });
    });

    it('tracks the results page View on map navigation with the current filter context', () => {
        const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
        renderJourney({
            ...defaultProps,
            initialView: 'results',
        });

        fireEvent.click(screen.getByTestId('spaces-view-map'));

        expect(window.dataLayer).toContainEqual(
            expect.objectContaining({
                event: 'library spaces click',
                click_category: 'navigation',
                click_action: 'click',
                click_label: 'View on map',
                click_class: 'spaces-view-map',
                click_url: expect.stringContaining('/spaces/mapresults'),
                click_space_name: null,
                click_campus: 'St Lucia',
                click_library: 'Central Library',
                click_active_filters: {},
            }),
        );
        consoleError.mockRestore();
    });

    it('tracks intent card clicks with the clicked label, test id and href', async () => {
        renderJourney(defaultProps);

        fireEvent.click(screen.getByTestId('spaces-journey-intent-card-quiet'));

        await waitFor(() => {
            expect(window.dataLayer).toContainEqual(
                expect.objectContaining({
                    event: 'library spaces click',
                    click_category: 'navigation',
                    click_action: 'click',
                    click_space_name: null,
                    click_campus: 'St Lucia',
                    click_library: 'Central Library',
                    click_active_filters: {},
                    click_label: 'Quiet space',
                    click_class: 'spaces-journey-intent-card-quiet',
                    click_url: expect.stringContaining('/spaces/results/quiet'),
                }),
            );
        });
    });

    it('tracks a result space click before navigating to its details', () => {
        const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
        renderJourney({
            ...defaultProps,
            initialView: 'results',
        });

        fireEvent.click(screen.getByTestId('spaces-result-list-item-101'));

        expect(window.dataLayer).toContainEqual(
            expect.objectContaining({
                event: 'library spaces click',
                click_category: 'space',
                click_action: 'click',
                click_label: 'Silent study Space999',
                click_class: 'spaces-result-list-item-101',
                click_url: `/spaces/detail/${baseSpace.space_uuid}`,
                click_space_name: 'Silent study Space999',
                click_campus: 'St Lucia',
                click_library: 'Central Library',
                click_active_filters: {},
            }),
        );
        consoleError.mockRestore();
    });

    it('tracks booking links in journey results with the result booking class', () => {
        const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
        renderJourney({
            ...defaultProps,
            initialView: 'results',
        });

        fireEvent.click(screen.getByTestId('space-101-results-booking-link'));

        expect(window.dataLayer).toContainEqual(
            expect.objectContaining({
                event: 'library spaces click',
                click_category: 'space',
                click_action: 'click',
                click_label: 'Book this space',
                click_class: 'space-101-results-booking-link',
                click_url: 'https://example.com/book/quiet-room-a',
                click_space_name: 'Silent study Space999',
                click_campus: 'St Lucia',
                click_library: 'Central Library',
                click_active_filters: {},
            }),
        );
        consoleError.mockRestore();
    });

    it('tracks result pagination clicks with the current Spaces context', () => {
        const spaces = Array.from({ length: 12 }, (_, index) => ({
            ...baseSpace,
            space_id: 400 + index,
            space_uuid: `pagination-space-${index + 1}`,
            space_name: `Pagination room ${index + 1}`,
        }));
        renderJourney({
            ...defaultProps,
            initialView: 'results',
            filteredSpaceLocations: spaces,
            allSpaceLocations: spaces,
            highlightedSpace: null,
            totalSpaceCount: spaces.length,
        });

        fireEvent.click(screen.getByRole('button', { name: 'Next page' }));

        expect(window.dataLayer).toContainEqual(
            expect.objectContaining({
                event: 'library spaces click',
                click_category: 'navigation',
                click_action: 'click',
                click_label: 'Next page',
                click_class: 'spaces-pagination-next',
                click_url: '/spaces/results',
                click_space_name: null,
                click_campus: 'St Lucia',
                click_library: 'Central Library',
                click_active_filters: {},
            }),
        );
    });

    it('tracks a result with an unnamed space before navigating to its details', () => {
        const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
        const unnamedSpace = { space_id: 303, space_uuid: 'unnamed-space-uuid' };
        renderJourney({
            ...defaultProps,
            initialView: 'results',
            filteredSpaceLocations: [unnamedSpace],
            allSpaceLocations: [unnamedSpace],
            highlightedSpace: null,
            totalSpaceCount: 1,
        });

        fireEvent.click(screen.getByTestId('spaces-result-list-item-303'));

        expect(window.dataLayer).toContainEqual(
            expect.objectContaining({
                event: 'library spaces click',
                click_category: 'space',
                click_action: 'click',
                click_label: 'Unnamed space',
                click_class: 'spaces-result-list-item-303',
                click_url: '/spaces/detail/unnamed-space-uuid',
                click_space_name: null,
            }),
        );
        consoleError.mockRestore();
    });

    it('tracks UQ Maps browse clicks with the current Spaces context', () => {
        renderJourney(defaultProps);

        fireEvent.click(screen.getByTestId('spaces-journey-landing-browse-all'));

        expect(window.dataLayer).toContainEqual(
            expect.objectContaining({
                event: 'library spaces click',
                click_category: 'navigation',
                click_action: 'click',
                click_label: 'Browse all library study spaces with UQ Maps',
                click_class: 'spaces-journey-landing-browse-all',
                click_url: '/spaces/mapresults',
                click_space_name: null,
                click_campus: 'St Lucia',
                click_library: 'Central Library',
                click_active_filters: {},
            }),
        );
    });

    it('tracks each landing-page information link with its ID and Spaces context', () => {
        renderJourney(defaultProps);

        const informationLinks = [
            ['spaces-info-booking', 'Book a library study space', '/visit/using-library-study-spaces#bookings'],
            ['spaces-info-guide', 'Using library spaces', '/visit/using-library-study-spaces'],
            ['spaces-info-hours', 'Opening hours', '/visit/all-opening-hours'],
            ['spaces-info-facilities', 'About our facilities', '/visit/library-facilities'],
            [
                'spaces-info-accessibility',
                'Support for clients with disability',
                '/study-and-learning-support/support-clients-disability',
            ],
        ];

        informationLinks.forEach(([testId, label, url]) => {
            fireEvent.click(screen.getByTestId(testId));

            expect(window.dataLayer).toContainEqual(
                expect.objectContaining({
                    event: 'library spaces click',
                    click_category: 'navigation',
                    click_action: 'click',
                    click_label: label,
                    click_class: testId,
                    click_url: expect.stringContaining(url),
                    click_space_name: null,
                    click_campus: 'St Lucia',
                    click_library: 'Central Library',
                    click_active_filters: {},
                }),
            );
        });
    });

    it('tracks login lure clicks with the current Spaces filter context', () => {
        renderJourney({
            ...defaultProps,
            selectedFacilityTypes: [
                {
                    facility_type_group_id: 1,
                    facility_type_id: 11,
                    facility_type_name: 'Quiet',
                    selected: true,
                },
                { facility_type_group_id: 1, facility_type_id: 12, selected: true },
                {
                    facility_type_group_id: 1,
                    facility_type_id: 13,
                    facility_special_action: spacesHelpers.FILTER_SPACE_CAPACITY_ACTION_NAME,
                    selected: true,
                },
                {
                    facility_type_group_id: 20,
                    facility_type_id: spacesHelpers.FILTER_CAPACITY_TYPE_ID,
                    facility_special_action: spacesHelpers.FILTER_SPACE_CAPACITY_ACTION_NAME,
                    selected: true,
                },
                {
                    facility_type_group_id: 20,
                    facility_type_id: 9001,
                    facility_type_name: 'Currently open',
                    facility_special_action: spacesHelpers.FILTER_CURRENTLY_OPEN_ACTION_NAME,
                    selected: true,
                },
                {
                    facility_type_group_id: 20,
                    facility_type_id: spacesHelpers.FILTER_BOOKABLE_TYPE_ID,
                    facility_type_name: 'Bookable',
                    facility_special_action: spacesHelpers.FILTER_BOOKABLE_ACTION_NAME,
                    selected: true,
                },
            ],
            facilityTypeList: {
                data: {
                    facility_type_groups: [
                        {
                            facility_type_group_id: 1,
                            facility_type_group_name: 'Study Environment',
                            facility_type_children: [
                                { facility_type_id: 11, facility_type_name: 'Quiet' },
                                { facility_type_id: 12, facility_type_name: 'Natural light' },
                            ],
                        },
                    ],
                },
            },
            filteredFacilityTypeList: {
                data: {
                    facility_type_groups: [
                        {
                            facility_type_group_id: 20,
                            facility_type_group_name: 'Availability',
                            facility_type_children: [
                                { facility_type_id: 9001, facility_type_name: 'Currently open' },
                                {
                                    facility_type_id: spacesHelpers.FILTER_BOOKABLE_TYPE_ID,
                                    facility_type_name: 'Bookable',
                                },
                            ],
                        },
                    ],
                },
            },
            capacityFilterValue: [4, 12],
            showFavouriteSpacesOnly: true,
        });

        fireEvent.click(screen.getByRole('link', { name: 'Log in' }));

        expect(window.dataLayer).toContainEqual(
            expect.objectContaining({
                event: 'library spaces click',
                click_category: 'navigation',
                click_action: 'click',
                click_label: 'Log in',
                click_class: 'dlor-homepage-loginprompt',
                click_url: expect.stringContaining('https://auth.library.uq.edu.au/login'),
                click_space_name: null,
                click_campus: 'St Lucia',
                click_library: 'Central Library',
                click_active_filters: {
                    study_environment: ['Quiet', 'Natural light'],
                    availability: ['Currently open', 'Bookable'],
                    capacity: { min: 4, max: 12 },
                    favourites: true,
                },
            }),
        );
    });

    it('tracks default campus, library, and filter values when the login lure is clicked', () => {
        renderJourney({
            ...defaultProps,
            facilityTypeList: null,
            filteredFacilityTypeList: null,
            selectedCampus: 0,
            selectedLibrary: 0,
            selectedFacilityTypes: [],
            capacityFilterValue: [1, 20],
            showFavouriteSpacesOnly: false,
        });

        fireEvent.click(screen.getByRole('link', { name: 'Log in' }));

        expect(window.dataLayer).toContainEqual(
            expect.objectContaining({
                event: 'library spaces click',
                click_campus: 'All campuses',
                click_library: 'All libraries',
                click_active_filters: {},
            }),
        );
    });

    it('tracks missing campus and library names and a max-only capacity filter', () => {
        renderJourney({
            ...defaultProps,
            campusList: [],
            selectedCampus: 999,
            librariesForCampus: [],
            selectedLibrary: 999,
            selectedFacilityTypes: [],
            capacityFilterValue: [1, 12],
            showFavouriteSpacesOnly: false,
        });

        fireEvent.click(screen.getByRole('link', { name: 'Log in' }));

        expect(window.dataLayer).toContainEqual(
            expect.objectContaining({
                event: 'library spaces click',
                click_campus: null,
                click_library: null,
                click_active_filters: {
                    capacity: { min: 1, max: 12 },
                },
            }),
        );
    });

    it('renders the journey panel with and without top spacing', () => {
        const { rerender } = rtlRender(
            <StyledJourneyPanelSection data-testid="journey-panel-no-spacing" hasTopSpacing={false} />,
        );
        expect(screen.getByTestId('journey-panel-no-spacing')).toBeInTheDocument();

        rerender(<StyledJourneyPanelSection data-testid="journey-panel-with-spacing" hasTopSpacing />);
        expect(screen.getByTestId('journey-panel-with-spacing')).toBeInTheDocument();
    });

    it('renders fallback result content and the empty-state message for no results', () => {
        const fallbackSpace = {
            ...baseSpace,
            space_name: '',
            space_uuid: undefined,
            space_description: '',
            space_external_book_url: undefined,
            space_type_details: {
                space_type_name: 'Study space',
                space_type_description: '',
            },
            space_outages: [],
        };

        const { rerender } = rtlRender(
            <WithRouter>
                <JourneyResultsView
                    intentSpaceLocations={[fallbackSpace]}
                    totalSpaceCount={1}
                    handleClearJourneyFilters={jest.fn()}
                    goToLegacyBrowse={jest.fn()}
                    selectedFacilityTypes={[]}
                    setSelectedFacilityTypes={jest.fn()}
                    filteredFacilityTypeList={{ data: { facility_type_groups: [] } }}
                    facilityTypeList={{ data: { facility_type_groups: [] } }}
                    facilityTypeListLoading={false}
                    facilityTypeListError={null}
                    minimumSpaceCapacity={1}
                    maximumSpaceCapacity={20}
                    capacityFilterValue={[1, 20]}
                    setCapacityFilterValue={jest.fn()}
                    campusList={[]}
                    selectedCampus={0}
                    handleCampusSelection={jest.fn()}
                    activeFilterCount={0}
                    librariesForCampus={[]}
                    selectedLibrary={0}
                    handleLibrarySelection={jest.fn()}
                    shouldShowAdvancedFilters={false}
                    isDesktopResultsLayout={false}
                    setShowAdvancedFilters={jest.fn()}
                    weeklyHours={null}
                    weeklyHoursLoading={false}
                    weeklyHoursError={null}
                    isFavouriteActionInProgress={false}
                    onFavouriteToggle={jest.fn()}
                    spacesFavouritesList={[]}
                />
            </WithRouter>,
        );

        expect(screen.getByText(/Unnamed space/i)).toBeInTheDocument();
        expect(screen.queryByText('No results match your criteria')).not.toBeInTheDocument();

        rerender(
            <WithRouter>
                <JourneyResultsView
                    intentSpaceLocations={[]}
                    totalSpaceCount={0}
                    handleClearJourneyFilters={jest.fn()}
                    goToLegacyBrowse={jest.fn()}
                    selectedFacilityTypes={[]}
                    setSelectedFacilityTypes={jest.fn()}
                    filteredFacilityTypeList={{ data: { facility_type_groups: [] } }}
                    facilityTypeList={{ data: { facility_type_groups: [] } }}
                    facilityTypeListLoading={false}
                    facilityTypeListError={null}
                    minimumSpaceCapacity={1}
                    maximumSpaceCapacity={20}
                    capacityFilterValue={[1, 20]}
                    setCapacityFilterValue={jest.fn()}
                    campusList={[]}
                    selectedCampus={0}
                    handleCampusSelection={jest.fn()}
                    activeFilterCount={0}
                    librariesForCampus={[]}
                    selectedLibrary={0}
                    handleLibrarySelection={jest.fn()}
                    shouldShowAdvancedFilters={false}
                    isDesktopResultsLayout={false}
                    setShowAdvancedFilters={jest.fn()}
                    weeklyHours={null}
                    weeklyHoursLoading={false}
                    weeklyHoursError={null}
                    isFavouriteActionInProgress={false}
                    onFavouriteToggle={jest.fn()}
                    spacesFavouritesList={[]}
                />
            </WithRouter>,
        );

        expect(screen.getByText('No results match your criteria')).toBeInTheDocument();
    });

    it('exercises the mobile sidebar toggle helper directly for hidden, shown, and missing sidebar states', () => {
        document.body.innerHTML = '<div id="filterSidebar" class="mobileHidden"></div>';
        expect(toggleJourneySidebarFilter('filterSidebar')).toBe(true);
        expect(document.getElementById('filterSidebar').classList.contains('mobileHidden')).toBe(false);

        document.body.innerHTML = '<div id="filterSidebar"></div>';
        expect(toggleJourneySidebarFilter('filterSidebar')).toBe(false);
        expect(document.getElementById('filterSidebar').classList.contains('mobileHidden')).toBe(true);

        document.body.innerHTML = '';
        expect(toggleJourneySidebarFilter('filterSidebar')).toBe(false);
    });

    const mockUserScenarios = [
        {
            name: 'logged out user',
            state: { isLoggedIn: false, spacesFavouritesList: [] },
            expectHeading: false,
            expectEmptyState: false,
            expectFavouriteCard: false,
        },
        {
            name: 'logged in user with no favourites',
            state: { isLoggedIn: true, spacesFavouritesList: [] },
            expectHeading: true,
            expectEmptyState: true,
            expectFavouriteCard: false,
        },
        {
            name: 'logged in user with favourites',
            state: {
                isLoggedIn: true,
                spacesFavouritesList: [{ space_id: baseSpace.space_id, label: 'Space999' }],
                filteredSpaceLocations: [baseSpace],
                allSpaceLocations: [baseSpace],
                highlightedSpace: baseSpace,
            },
            expectHeading: true,
            expectEmptyState: false,
            expectFavouriteCard: true,
        },
    ];

    it.each(mockUserScenarios)(
        'renders the landing state for a $name',
        ({ state, expectHeading, expectEmptyState, expectFavouriteCard }) => {
            renderJourney({
                ...defaultProps,
                ...state,
            });

            expect(screen.getByText('Find library study spaces')).toBeInTheDocument();

            if (expectHeading) {
                expect(screen.getByText('Your favourite spaces')).toBeInTheDocument();
            } else {
                expect(screen.queryByText('Your favourite spaces')).not.toBeInTheDocument();
            }

            if (expectEmptyState) {
                expect(screen.getByTestId('spaces-homepage-favourites-empty-state')).toBeInTheDocument();
            }

            if (expectFavouriteCard) {
                expect(screen.getByText('Silent study Space999')).toBeInTheDocument();
            }
        },
    );

    const renderSidebarFilters = props =>
        rtlRender(
            <SidebarFilters
                facilityTypeList={{
                    data: {
                        facility_type_groups: [
                            {
                                facility_type_group_id: 1,
                                facility_type_group_name: 'Facilities',
                                facility_type_group_order: 1,
                                facility_type_group_loads_open: true,
                                facility_type_children: [],
                            },
                        ],
                    },
                }}
                filteredFacilityTypeList={{
                    data: {
                        facility_type_groups: [
                            {
                                facility_type_group_id: 1,
                                facility_type_group_name: 'Facilities',
                                facility_type_group_order: 1,
                                facility_type_group_loads_open: true,
                                facility_type_children: [],
                            },
                        ],
                    },
                }}
                facilityTypeListLoading={false}
                facilityTypeListError={false}
                selectedFacilityTypes={[]}
                setSelectedFacilityTypes={jest.fn()}
                minimumSpaceCapacity={1}
                maximumSpaceCapacity={20}
                capacityFilterValue={[1, 20]}
                setCapacityFilterValue={jest.fn()}
                campusList={[]}
                selectedCampus={1}
                handleCampusSelection={jest.fn()}
                activeFilterCount={0}
                librariesForCampus={[]}
                selectedLibrary={1}
                handleLibrarySelection={jest.fn()}
                suppliedClassName="journeyFilterSidebar"
                showBottomActionButtons={false}
                {...props}
            />,
        );

    // it('keeps browser back navigation inside journey steps before leaving the page', () => {
    //     const pushStateSpy = jest.spyOn(window.history, 'pushState');
    //
    //     rtlRender(<BookableSpacesWrapper {...defaultProps} />);
    //
    //     fireEvent.click(screen.getByTestId('spaces-journey-landing-get-started'));
    //     expect(screen.getByText('What sort of space would you like to find?')).toBeInTheDocument();
    //
    //     fireEvent.click(screen.getByRole('button', { name: /quiet space/i }));
    //     expect(screen.getByRole('heading', { level: 2, name: /quiet space/i })).toBeInTheDocument();
    //
    //     fireEvent.click(screen.getByRole('button', { name: /quiet study room a/i }));
    //     expect(screen.getByRole('heading', { level: 3, name: /space details/i })).toBeInTheDocument();
    //
    //     act(() => {
    //         window.dispatchEvent(new PopStateEvent('popstate', { state: { journeyView: 'results' } }));
    //     });
    //     expect(screen.getByRole('heading', { level: 2, name: /quiet space/i })).toBeInTheDocument();
    //
    //     act(() => {
    //         window.dispatchEvent(new PopStateEvent('popstate', { state: { journeyView: 'intent' } }));
    //     });
    //     expect(screen.getByText('What sort of space would you like to find?')).toBeInTheDocument();
    //
    //     act(() => {
    //         window.dispatchEvent(new PopStateEvent('popstate', { state: { journeyView: 'landing' } }));
    //     });
    //     expect(screen.getByTestId('spaces-journey-landing-get-started')).toBeInTheDocument();
    //
    //     expect(pushStateSpy).toHaveBeenCalledTimes(3);
    //     pushStateSpy.mockRestore();
    // });

    it.skip('writes permalink query params as users progress through the journey', () => {
        renderJourney(defaultProps);

        fireEvent.click(screen.getByTestId('spaces-journey-intent-card-quiet'));
        expect(window.location.pathname).toBe('/spaces/results/');

        fireEvent.click(screen.getByTestId('spaces-result-list-item-101'));
        expect(window.location.pathname).toBe(`/spaces/detail/${baseSpace.space_uuid}`);
    });

    it('scrolls to the top when the detail route is active', async () => {
        const scrollToMock = jest.fn();
        window.scrollTo = scrollToMock;

        rtlRender(
            <WithRouter route="*" initialEntries={['/spaces/detail/test-space-uuid-1234']}>
                <BookableSpacesWrapper {...defaultProps} />
            </WithRouter>,
        );

        await waitFor(() => {
            expect(scrollToMock).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'auto' });
        });
    });

    it('scrolls to the top when the results route is active', async () => {
        const scrollToMock = jest.fn();
        window.scrollTo = scrollToMock;

        rtlRender(
            <WithRouter route="*" initialEntries={['/spaces/results']}>
                <BookableSpacesWrapper {...defaultProps} />
            </WithRouter>,
        );

        await waitFor(() => {
            expect(scrollToMock).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'auto' });
        });
        expect(window.dataLayer).toEqual([
            {
                event: 'library spaces pageview',
                page_title: 'Bookable Spaces search results - UQ Library',
            },
        ]);
    });

    it('scrolls to the top when the landing route is active', async () => {
        const scrollToMock = jest.fn();
        window.scrollTo = scrollToMock;

        rtlRender(
            <WithRouter route="*" initialEntries={['/spaces']}>
                <BookableSpacesWrapper {...defaultProps} />
            </WithRouter>,
        );

        await waitFor(() => {
            expect(scrollToMock).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'auto' });
        });
        expect(window.dataLayer).toEqual([
            {
                event: 'library spaces pageview',
                page_title: 'Bookable Spaces - UQ Library',
            },
        ]);
    });

    it('scrolls to the top when a hash-based detail route is active', async () => {
        const scrollToMock = jest.fn();
        window.scrollTo = scrollToMock;

        rtlRender(
            <WithRouter route="*" initialEntries={['/#/spaces/detail/test-space-uuid-1234']}>
                <BookableSpacesWrapper {...defaultProps} />
            </WithRouter>,
        );

        await waitFor(() => {
            expect(scrollToMock).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'auto' });
        });
    });

    it('renders the empty favourites state for a logged-in user with no favourites', () => {
        const user = mockUsers.noFavourites;

        renderJourney({
            ...defaultProps,
            isLoggedIn: !!user.id,
            spacesFavouritesList: [],
            filteredSpaceLocations: [baseSpace],
            highlightedSpace: baseSpace,
        });

        expect(screen.getByTestId('spaces-homepage-favourites-empty-state')).toHaveTextContent(
            /Select the.*Add to favourites.*star icon next to a space/i,
        );
        expect(screen.queryByTestId('spaces-homepage-favourites-all-link')).not.toBeInTheDocument();
    });

    it('renders the favourites block for a logged-in user with saved spaces', () => {
        const user = mockUsers.withFavourites;

        renderJourney({
            ...defaultProps,
            isLoggedIn: !!user.id,
            spacesFavouritesList: [{ space_id: baseSpace.space_id, label: 'Space999' }],
            filteredSpaceLocations: [baseSpace],
            highlightedSpace: baseSpace,
        });

        expect(screen.getByText('Your favourite spaces')).toBeInTheDocument();
        expect(screen.getByTestId('spaces-homepage-favourites-all-link')).toBeInTheDocument();
    });

    it('does not render the favourites UI for a logged-out user', () => {
        const user = mockUsers.loggedOut;

        renderJourney({
            ...defaultProps,
            isLoggedIn: !!user.id,
            spacesFavouritesList: [],
            filteredSpaceLocations: [baseSpace],
            highlightedSpace: baseSpace,
        });

        expect(screen.queryByText('Your favourite spaces')).not.toBeInTheDocument();
        expect(screen.queryByTestId('spaces-homepage-favourites-empty-state')).not.toBeInTheDocument();
        expect(screen.queryByTestId('spaces-homepage-favourites-all-link')).not.toBeInTheDocument();
    });

    it('keeps the original results list when there are no valid campus assignments', () => {
        window.history.replaceState({}, '', '/#/spaces/results');

        renderJourney({
            ...defaultProps,
            initialView: 'results',
            campusList: [
                { campus_id: null, campus_name: 'Missing id', campus_space_count: 5 },
                { campus_id: 300, campus_name: '', campus_space_count: 5 },
            ],
            filteredSpaceLocations: [baseSpace],
            highlightedSpace: baseSpace,
        });

        expect(screen.getByText('Silent study Space999')).toBeInTheDocument();
    });

    it('ignores restored intent filters when the facility groups list is empty', async () => {
        const setSelectedFacilityTypes = jest.fn();

        window.localStorage.setItem(
            'bookableSpacesJourneyViewState',
            JSON.stringify({ view: 'results', intentId: 'quiet', spaceId: null }),
        );
        window.history.replaceState({}, '', '/#/spaces/results');

        renderJourney({
            ...defaultProps,
            setSelectedFacilityTypes,
            selectedFacilityTypes: [],
            filteredFacilityTypeList: { data: { facility_type_groups: [] } },
            facilityTypeList: { data: { facility_type_groups: [] } },
        });

        await waitFor(() => {
            expect(setSelectedFacilityTypes).not.toHaveBeenCalled();
        });
    });

    it('does not apply any intent filters when the available facility ids are invalid', async () => {
        const setSelectedFacilityTypes = jest.fn();

        window.localStorage.setItem(
            'bookableSpacesJourneyViewState',
            JSON.stringify({ view: 'results', intentId: 'quiet', spaceId: null }),
        );
        window.history.replaceState({}, '', '/#/spaces/results');

        renderJourney({
            ...defaultProps,
            setSelectedFacilityTypes,
            selectedFacilityTypes: [],
            filteredFacilityTypeList: {
                data: {
                    facility_type_groups: [
                        {
                            facility_type_group_id: 1,
                            facility_type_group_name: 'Facilities',
                            facility_type_group_order: 1,
                            facility_type_group_loads_open: true,
                            facility_type_children: [{ facility_type_id: null, facility_type_name: 'Low noise level' }],
                        },
                    ],
                },
            },
            facilityTypeList: {
                data: {
                    facility_type_groups: [
                        {
                            facility_type_group_id: 1,
                            facility_type_group_name: 'Facilities',
                            facility_type_group_order: 1,
                            facility_type_group_loads_open: true,
                            facility_type_children: [{ facility_type_id: null, facility_type_name: 'Low noise level' }],
                        },
                    ],
                },
            },
        });

        await waitFor(() => {
            expect(setSelectedFacilityTypes).not.toHaveBeenCalled();
        });
    });

    it('leaves filters unselected when the restored intent matches no facility names', async () => {
        const setSelectedFacilityTypes = jest.fn();

        window.localStorage.setItem(
            'bookableSpacesJourneyViewState',
            JSON.stringify({ view: 'results', intentId: 'quiet', spaceId: null }),
        );
        window.history.replaceState({}, '', '/#/spaces/results');

        renderJourney({
            ...defaultProps,
            setSelectedFacilityTypes,
            selectedFacilityTypes: [],
            filteredFacilityTypeList: {
                data: {
                    facility_type_groups: [
                        {
                            facility_type_group_id: 1,
                            facility_type_group_name: 'Facilities',
                            facility_type_group_order: 1,
                            facility_type_group_loads_open: true,
                            facility_type_children: [{ facility_type_id: 11, facility_type_name: 'Power points' }],
                        },
                    ],
                },
            },
            facilityTypeList: {
                data: {
                    facility_type_groups: [
                        {
                            facility_type_group_id: 1,
                            facility_type_group_name: 'Facilities',
                            facility_type_group_order: 1,
                            facility_type_group_loads_open: true,
                            facility_type_children: [{ facility_type_id: 11, facility_type_name: 'Power points' }],
                        },
                    ],
                },
            },
        });

        await waitFor(() => {
            expect(setSelectedFacilityTypes).toHaveBeenCalledWith(
                expect.arrayContaining([
                    expect.objectContaining({ facility_type_id: 11, selected: false, unselected: false }),
                ]),
            );
        });
    });

    it('ignores malformed persisted journey state instead of crashing', () => {
        window.localStorage.setItem('bookableSpacesJourneyViewState', '{not valid json');
        window.history.replaceState({}, '', '/#/spaces/results');

        renderJourney({
            ...defaultProps,
            initialView: 'results',
            filteredSpaceLocations: [baseSpace],
        });

        expect(screen.getByText('Silent study Space999')).toBeInTheDocument();
    });

    it('uses the controlled favourite filter prop without mutating local state', () => {
        const setControlledShowFavouriteSpacesOnly = jest.fn();

        renderJourney({
            ...defaultProps,
            initialView: 'results',
            isLoggedIn: true,
            showFavouriteSpacesOnly: true,
            setShowFavouriteSpacesOnly: setControlledShowFavouriteSpacesOnly,
            spacesFavouritesList: [{ space_id: baseSpace.space_id, label: 'Space999' }],
            filteredSpaceLocations: [baseSpace],
            highlightedSpace: baseSpace,
        });

        fireEvent.click(screen.getByRole('checkbox', { name: /your favourites/i }));

        expect(setControlledShowFavouriteSpacesOnly).toHaveBeenCalledWith(false);
    });

    it('does not reset scroll state when the current route is outside the journey', () => {
        const scrollToMock = jest.fn();
        window.scrollTo = scrollToMock;

        rtlRender(
            <WithRouter route="*" initialEntries={['/library']}>
                <BookableSpacesWrapper {...defaultProps} />
            </WithRouter>,
        );

        expect(scrollToMock).not.toHaveBeenCalled();
    });

    it('activates the favourites-only flow when the favourite intent is selected', () => {
        const setSelectedFacilityTypes = jest.fn();

        renderJourney({
            ...defaultProps,
            isLoggedIn: true,
            setSelectedFacilityTypes,
            spacesFavouritesList: [{ space_id: baseSpace.space_id, label: 'Space999' }],
            filteredSpaceLocations: [baseSpace],
            highlightedSpace: baseSpace,
            filteredFacilityTypeList: {
                data: {
                    facility_type_groups: [
                        {
                            facility_type_group_id: 1,
                            facility_type_group_name: 'Facilities',
                            facility_type_group_order: 1,
                            facility_type_group_loads_open: true,
                            facility_type_children: [{ facility_type_id: 11, facility_type_name: 'Low noise level' }],
                        },
                    ],
                },
            },
            facilityTypeList: {
                data: {
                    facility_type_groups: [
                        {
                            facility_type_group_id: 1,
                            facility_type_group_name: 'Facilities',
                            facility_type_group_order: 1,
                            facility_type_group_loads_open: true,
                            facility_type_children: [{ facility_type_id: 11, facility_type_name: 'Low noise level' }],
                        },
                    ],
                },
            },
        });

        fireEvent.click(screen.getByTestId('spaces-homepage-favourites-all-link'));

        expect(screen.getByTestId('bookable-spaces-journey-results-view')).toBeInTheDocument();
        const favouritesToggle = screen.getByRole('checkbox', { name: /your favourites/i });
        expect(favouritesToggle).toBeChecked();
    });

    it('tracks the see-all-favourites click with the current Spaces context', () => {
        renderJourney({
            ...defaultProps,
            isLoggedIn: true,
            spacesFavouritesList: [{ space_id: baseSpace.space_id, label: 'Space999' }],
        });

        fireEvent.click(screen.getByTestId('spaces-homepage-favourites-all-link'));

        expect(window.dataLayer).toContainEqual(
            expect.objectContaining({
                event: 'library spaces click',
                click_category: 'navigation',
                click_action: 'click',
                click_label: 'See all favourites',
                click_class: 'spaces-homepage-favourites-all-link',
                click_url: expect.stringContaining('/spaces/results'),
                click_space_name: null,
                click_campus: 'St Lucia',
                click_library: 'Central Library',
                click_active_filters: {},
            }),
        );
        expect(screen.getByTestId('bookable-spaces-journey-results-view')).toBeInTheDocument();
    });

    it('tracks favourite space clicks with the displayed name and current Spaces context', () => {
        renderJourney({
            ...defaultProps,
            isLoggedIn: true,
            spacesFavouritesList: [{ space_id: baseSpace.space_id, label: 'Space999' }],
        });

        fireEvent.click(screen.getByTestId('spaces-journey-favourite-card-1'));

        expect(window.dataLayer).toContainEqual(
            expect.objectContaining({
                event: 'library spaces click',
                click_category: 'space',
                click_action: 'click',
                click_label: 'Silent study Space999',
                click_class: 'spaces-journey-favourite-card-1',
                click_url: expect.stringContaining(`/spaces/detail/${baseSpace.space_uuid}`),
                click_space_name: 'Silent study Space999',
                click_campus: 'St Lucia',
                click_library: 'Central Library',
                click_active_filters: {},
            }),
        );
    });

    it('tracks unfavouriting a landing-page favourite with the space context', () => {
        renderLoggedInJourney({
            ...defaultProps,
            isLoggedIn: true,
            actions: { removeSpaceFavourite: jest.fn().mockResolvedValue() },
            spacesFavouritesList: [{ space_id: baseSpace.space_id, label: 'Space999' }],
        });

        fireEvent.click(screen.getByTestId('space-101-detail-unfavourite'));

        expect(window.dataLayer).toContainEqual(
            expect.objectContaining({
                event: 'library spaces click',
                click_category: 'space',
                click_action: 'deselect',
                click_label: 'Remove from favourites',
                click_class: 'space-101-detail-unfavourite',
                click_url: null,
                click_space_name: 'Silent study Space999',
                click_campus: 'St Lucia',
                click_library: 'Central Library',
                click_active_filters: {},
            }),
        );
    });

    it('tracks favouriting a space in journey search results', () => {
        renderLoggedInJourney(
            {
                ...defaultProps,
                isLoggedIn: true,
                initialView: 'results',
                actions: { addSpaceFavourite: jest.fn().mockResolvedValue() },
                spacesFavouritesList: [],
            },
            '/spaces/results',
        );

        fireEvent.click(screen.getByTestId('space-101-detail-favourite'));

        expect(window.dataLayer).toContainEqual(
            expect.objectContaining({
                event: 'library spaces click',
                click_category: 'space',
                click_action: 'select',
                click_label: 'Add to Favourites',
                click_class: 'space-101-detail-favourite',
                click_url: null,
                click_space_name: 'Silent study Space999',
                click_campus: 'St Lucia',
                click_library: 'Central Library',
                click_active_filters: {},
            }),
        );
    });

    it('clears the journey state and tracks the landing page see all spaces click', () => {
        const onResetAllFilters = jest.fn();

        renderJourney({
            ...defaultProps,
            onResetAllFilters,
            isLoggedIn: true,
            spacesFavouritesList: [{ space_id: baseSpace.space_id, label: 'Space999' }],
        });

        fireEvent.click(screen.getByRole('link', { name: /see all spaces/i }));

        expect(onResetAllFilters).toHaveBeenCalled();
        expect(window.dataLayer).toContainEqual(
            expect.objectContaining({
                event: 'library spaces click',
                click_category: 'navigation',
                click_action: 'click',
                click_space_name: null,
                click_campus: 'St Lucia',
                click_library: 'Central Library',
                click_active_filters: {},
                click_label: 'See all spaces',
                click_class: 'spaces-journey-showall',
                click_url: expect.stringContaining('/spaces/results'),
            }),
        );
    });

    it('uses an intent-specific results link for the landing card so a new tab can restore the selected intent', () => {
        window.history.replaceState({}, '', '/spaces');

        renderJourney({
            ...defaultProps,
            filteredFacilityTypeList: {
                data: {
                    facility_type_groups: [
                        {
                            facility_type_group_id: 1,
                            facility_type_group_name: 'Acceptable noise',
                            facility_type_group_order: 1,
                            facility_type_group_loads_open: true,
                            facility_type_children: [{ facility_type_id: 11, facility_type_name: 'Low noise level' }],
                        },
                    ],
                },
            },
        });

        const quietLink = screen.getByTestId('spaces-journey-intent-card-quiet');
        const hrefValue = quietLink.getAttribute('href');
        expect(hrefValue).toBe('/spaces/results/quiet');

        const parsedUrl = new URL(hrefValue, 'http://localhost:2020');
        expect(parsedUrl.pathname).toBe('/spaces/results/quiet');
        expect(parsedUrl.search).toBe('');
        expect(parsedUrl.searchParams.get('mapFilters')).toBeNull();
    });

    it('applies the matching intent filters when an intent card is clicked', () => {
        const setSelectedFacilityTypes = jest.fn();
        window.history.replaceState({}, '', '/spaces');

        renderJourney({
            ...defaultProps,
            setSelectedFacilityTypes,
            filteredFacilityTypeList: {
                data: {
                    facility_type_groups: [
                        {
                            facility_type_group_id: 1,
                            facility_type_group_name: 'Acceptable noise',
                            facility_type_group_order: 1,
                            facility_type_group_loads_open: true,
                            facility_type_children: [{ facility_type_id: 11, facility_type_name: 'Low noise level' }],
                        },
                    ],
                },
            },
        });

        fireEvent.click(screen.getByTestId('spaces-journey-intent-card-quiet'));

        expect(screen.getByTestId('bookable-spaces-journey-results-view')).toBeInTheDocument();
        expect(setSelectedFacilityTypes).toHaveBeenCalled();

        const appliedFilters = setSelectedFacilityTypes.mock.calls.at(-1)[0];
        expect(appliedFilters).toEqual(
            expect.arrayContaining([expect.objectContaining({ facility_type_id: 11, selected: true })]),
        );
    });

    it('stores the selected intent id in journey state when an intent card is clicked', () => {
        window.localStorage.clear();
        window.history.replaceState({}, '', '/spaces');

        renderJourney(defaultProps);

        fireEvent.click(screen.getByTestId('spaces-journey-intent-card-quiet'));

        const storedState = window.localStorage.getItem('bookableSpacesJourneyViewState');
        expect(storedState).toBeTruthy();
        expect(JSON.parse(storedState)).toEqual({ view: 'results', intentId: 'quiet', spaceId: null });
    });

    it('keeps the selected campus and library when capacity is reset after choosing a different intent', () => {
        const facilityTypeList = {
            data: {
                facility_type_groups: [
                    {
                        facility_type_group_id: 1,
                        facility_type_group_name: 'Acceptable noise',
                        facility_type_group_order: 1,
                        facility_type_group_loads_open: true,
                        facility_type_children: [{ facility_type_id: 11, facility_type_name: 'Low noise level' }],
                    },
                ],
            },
        };

        const defaultSessionState = {
            selectedFacilityTypes: [{ facility_type_id: 11, selected: true, unselected: false }],
            selectedCampus: 2,
            selectedLibrary: 7,
            capacityFilterValue: [4, 8],
        };

        window.localStorage.setItem('bookableSpacesJourneyLiveFilterState', JSON.stringify(defaultSessionState));
        window.history.replaceState({}, '', '/spaces');

        renderJourney({
            ...defaultProps,
            selectedCampus: 2,
            selectedLibrary: 7,
            filteredFacilityTypeList: facilityTypeList,
            facilityTypeList,
            selectedFacilityTypes: defaultSessionState.selectedFacilityTypes,
        });

        fireEvent.click(screen.getByTestId('spaces-journey-intent-card-quiet'));

        const storedState = JSON.parse(window.localStorage.getItem('bookableSpacesJourneyLiveFilterState'));
        expect(storedState.selectedCampus).toBe(2);
        expect(storedState.selectedLibrary).toBe(7);
        expect(storedState.capacityFilterValue).toBeUndefined();
    });

    it('restores results and selected intent from session state', () => {
        window.localStorage.setItem(
            'bookableSpacesJourneyViewState',
            JSON.stringify({ view: 'results', intentId: 'quiet', spaceId: null }),
        );
        window.history.replaceState({}, '', '/spaces/results');

        renderJourney(defaultProps);

        expect(screen.getByText('Silent study Space999')).toBeInTheDocument();
    });

    it('preserves a custom capacity range when restoring the current intent from the results route', () => {
        const setCapacityFilterValue = jest.fn();

        window.localStorage.setItem(
            'bookableSpacesJourneyViewState',
            JSON.stringify({ view: 'results', intentId: 'quiet', spaceId: null }),
        );
        window.localStorage.setItem(
            'bookableSpacesJourneyLiveFilterState',
            JSON.stringify({ selectedCampus: 2, selectedLibrary: 7, capacityFilterValue: [4, 8] }),
        );
        window.history.replaceState({}, '', '/#/spaces/results/quiet');

        renderJourney({
            ...defaultProps,
            setCapacityFilterValue,
            selectedCampus: 2,
            selectedLibrary: 7,
        });

        expect(setCapacityFilterValue).not.toHaveBeenCalledWith([1, 20]);
    });

    it('restores the favourites-only filter when loading the favourite route directly', async () => {
        window.history.replaceState({}, '', '/#/spaces/results');
        window.localStorage.setItem(
            'bookableSpacesJourneyViewState',
            JSON.stringify({ view: 'results', intentId: 'favourite', spaceId: null }),
        );

        const favouriteSpace = {
            ...baseSpace,
            space_id: 101,
            space_name: 'Fav888',
            space_type_details: { space_type_name: 'favspace' },
        };
        const otherSpace = {
            ...baseSpace,
            space_id: 102,
            space_name: 'Space123',
            space_type_details: { space_type_name: 'otherspace' },
        };

        renderJourney({
            ...defaultProps,
            isLoggedIn: true,
            spacesFavouritesList: [{ space_id: 101, label: 'Fav888' }],
            filteredSpaceLocations: [favouriteSpace, otherSpace],
            highlightedSpace: favouriteSpace,
        });

        await waitFor(() => {
            expect(screen.getByText('favspace Fav888')).toBeInTheDocument();
        });
    });

    it('preserves the favourites-only sidebar filter after loading the favourite route directly', async () => {
        window.history.replaceState({}, '', '/#/spaces/results');
        window.localStorage.setItem(
            'bookableSpacesJourneyViewState',
            JSON.stringify({ view: 'results', intentId: 'favourite', spaceId: null }),
        );
        window.history.replaceState({}, '', '/#/spaces/results');
        window.localStorage.setItem(
            'bookableSpacesJourneyViewState',
            JSON.stringify({ view: 'results', intentId: 'favourite', spaceId: null }),
        );
        window.history.replaceState({}, '', '/#/spaces/results');

        const favouriteSpace = {
            ...baseSpace,
            space_id: 101,
            space_name: 'Fav888',
            space_type_details: { space_type_name: 'favspace' },
        };
        const otherSpace = {
            ...baseSpace,
            space_id: 102,
            space_name: 'Space123',
            space_type_details: { space_type_name: 'otherspace' },
        };

        renderJourney({
            ...defaultProps,
            isLoggedIn: true,
            spacesFavouritesList: [{ space_id: 101, label: 'Fav888' }],
            filteredSpaceLocations: [favouriteSpace, otherSpace],
            highlightedSpace: favouriteSpace,
        });

        const favouritesCheckbox = screen.getByRole('checkbox', { name: /your favourites/i });

        fireEvent.click(favouritesCheckbox);

        await waitFor(() => {
            expect(screen.getByText('favspace Fav888')).toBeInTheDocument();
            expect(screen.queryByText('otherspace Space123')).not.toBeInTheDocument();
        });
    });

    it('treats the map-results path as a results route when parsing the URL', () => {
        window.history.replaceState({}, '', '/#/spaces/mapresults');

        const parsedState = parseJourneyStateFromUrl([{ id: 'quiet' }]);

        expect(parsedState).toEqual({ view: 'results', intentId: null, spaceId: null });
    });

    it('does not treat the legacy results/map path as a results route', () => {
        window.history.replaceState({}, '', '/#/spaces/results/map');

        const parsedState = parseJourneyStateFromUrl([{ id: 'quiet' }]);

        expect(parsedState).toEqual({ view: 'landing', intentId: null, spaceId: null });
    });

    it('shows a booking link in results for bookable spaces', async () => {
        renderJourney({
            ...defaultProps,
            initialView: 'results',
        });

        await waitFor(() => {
            const bookLink = screen.getByRole('link', { name: /book this space/i });
            expect(bookLink).toHaveAttribute('href', baseSpace.space_external_book_url);
            expect(bookLink).toHaveAttribute('target', '_blank');
        });
    });

    it('shows favourites on the landing page even when the current campus-filtered list is empty', () => {
        renderJourney({
            ...defaultProps,
            isLoggedIn: true,
            filteredSpaceLocations: [],
            allSpaceLocations: [baseSpace],
            spacesFavouritesList: [{ space_id: baseSpace.space_id, label: 'Favourite study room' }],
        });

        expect(screen.getByText('Your favourite spaces')).toBeInTheDocument();
        expect(screen.getByText('Silent study Space999')).toBeInTheDocument();
    });

    it('lets users show only their favourite spaces from the sidebar filters', () => {
        const otherSpace = {
            ...baseSpace,
            space_id: 102,
            space_uuid: 'test-space-uuid-5678',
            space_name: 'Space123',
            space_type_details: { space_type_name: 'A type' },
        };

        renderJourney({
            ...defaultProps,
            initialView: 'results',
            isLoggedIn: true,
            filteredSpaceLocations: [baseSpace, otherSpace],
            spacesFavouritesList: [
                {
                    space_id: baseSpace.space_id,
                    label: 'Space999',
                    space_type_details: { space_type_name: 'Silent study' },
                },
            ],
        });

        expect(screen.getByText('Silent study Space999')).toBeInTheDocument();
        expect(screen.getByText('A type Space123')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('checkbox', { name: /your favourites/i }));

        expect(screen.getByText('Silent study Space999')).toBeInTheDocument();
        expect(screen.queryByText('A type Space123')).not.toBeInTheDocument();
    });

    it('includes the favourites-only filter when navigating from journey results to the map view', () => {
        const nextUrl = buildLegacyBrowseNavigationUrl({
            currentUrl: 'https://example.com/spaces/results',
            selectedFacilityTypes: [],
            selectedCampus: 1,
            selectedLibrary: 0,
            capacityFilterValue: [1, 20],
            showFavouriteSpacesOnly: true,
        });

        expect(nextUrl).toBe('https://example.com/spaces/mapresults');
    });

    it('applies an intent filter when the current filter list is empty on initial load', async () => {
        const setSelectedFacilityTypes = jest.fn();

        window.localStorage.setItem(
            'bookableSpacesJourneyViewState',
            JSON.stringify({ view: 'results', intentId: 'quiet', spaceId: null }),
        );
        window.history.replaceState({}, '', '/#/spaces/results');
        rtlRender(
            <WithRouter route="/spaces/results" initialEntries={['/spaces/results']}>
                <BookableSpacesWrapper
                    {...defaultProps}
                    selectedFacilityTypes={[]}
                    setSelectedFacilityTypes={setSelectedFacilityTypes}
                    filteredFacilityTypeList={{
                        data: {
                            facility_type_groups: [
                                {
                                    facility_type_group_id: 1,
                                    facility_type_group_name: 'Facilities',
                                    facility_type_group_order: 1,
                                    facility_type_group_loads_open: true,
                                    facility_type_children: [
                                        { facility_type_id: 11, facility_type_name: 'Low noise level' },
                                    ],
                                },
                            ],
                        },
                    }}
                />
            </WithRouter>,
        );

        await waitFor(() => {
            expect(setSelectedFacilityTypes).toHaveBeenCalledWith(
                expect.arrayContaining([
                    expect.objectContaining({ facility_type_id: 11, selected: true, unselected: false }),
                ]),
            );
        });
    });

    it('retries applying an intent filter after the filter list loads if the user clicked too early', async () => {
        const placeholderFacilityTypeList = {
            data: {
                facility_type_groups: [
                    {
                        facility_type_group_id: 99,
                        facility_type_group_name: 'Open',
                        facility_type_group_order: -999,
                        facility_type_group_loads_open: true,
                        facility_type_children: [
                            {
                                facility_type_id: 9001,
                                facility_type_name: 'Currently open',
                                facility_special_action: 'open',
                            },
                        ],
                    },
                ],
            },
        };
        const delayedFacilityTypeList = {
            data: {
                facility_type_groups: [
                    {
                        facility_type_group_id: 1,
                        facility_type_group_name: 'Facilities',
                        facility_type_group_order: 1,
                        facility_type_group_loads_open: true,
                        facility_type_children: [{ facility_type_id: 11, facility_type_name: 'Low noise level' }],
                    },
                ],
            },
        };

        const Harness = () => {
            const [filters, setFilters] = React.useState([]);
            const [availableFilters, setAvailableFilters] = React.useState(placeholderFacilityTypeList);

            return (
                <>
                    <button type="button" onClick={() => setAvailableFilters(delayedFacilityTypeList)}>
                        load facility filters
                    </button>
                    <BookableSpacesWrapper
                        {...defaultProps}
                        selectedFacilityTypes={filters}
                        setSelectedFacilityTypes={setFilters}
                        filteredFacilityTypeList={availableFilters}
                        facilityTypeList={availableFilters}
                    />
                </>
            );
        };

        window.localStorage.setItem(
            'bookableSpacesJourneyViewState',
            JSON.stringify({ view: 'results', intentId: 'quiet', spaceId: null }),
        );
        window.history.replaceState({}, '', '/#/spaces/results');

        rtlRender(
            <WithRouter route="*" initialEntries={['/spaces/results']}>
                <Harness />
            </WithRouter>,
        );

        fireEvent.click(screen.getByRole('button', { name: /load facility filters/i }));

        await waitFor(() => {
            expect(screen.getByTestId('button-deselect-selected-11')).toBeInTheDocument();
        });
    });

    it('opens the selected filter group when intent-selected filters are present in journey results', async () => {
        const facilityTypeList = {
            data: {
                facility_type_groups: [
                    {
                        facility_type_group_id: 1,
                        facility_type_group_name: 'Facilities',
                        facility_type_group_order: 1,
                        facility_type_group_loads_open: false,
                        facility_type_children: [
                            { facility_type_id: 11, facility_type_name: 'Low noise level' },
                            { facility_type_id: 12, facility_type_name: 'Natural light' },
                        ],
                    },
                ],
            },
        };

        const Harness = () => {
            const [filters, setFilters] = React.useState([
                {
                    facility_type_group_id: 1,
                    facility_type_id: 11,
                    selected: true,
                    unselected: false,
                    facility_special_action: null,
                },
                {
                    facility_type_group_id: 1,
                    facility_type_id: 12,
                    selected: false,
                    unselected: false,
                    facility_special_action: null,
                },
            ]);

            return (
                <BookableSpacesWrapper
                    {...defaultProps}
                    facilityTypeListError={false}
                    selectedFacilityTypes={filters}
                    setSelectedFacilityTypes={setFilters}
                    filteredFacilityTypeList={facilityTypeList}
                    facilityTypeList={facilityTypeList}
                />
            );
        };

        window.localStorage.setItem(
            'bookableSpacesJourneyViewState',
            JSON.stringify({ view: 'results', intentId: 'quiet', spaceId: null }),
        );
        window.history.replaceState({}, '', '/#/spaces/results');

        rtlRender(
            <WithRouter route="/spaces/results" initialEntries={['/spaces/results']}>
                <Harness />
            </WithRouter>,
        );

        await waitFor(() => {
            expect(screen.getByTestId('button-deselect-selected-11')).toBeInTheDocument();
            expect(screen.getByTestId('facility-type-group-1-open')).toHaveStyle({ display: 'block' });
            expect(screen.getByTestId('facility-type-group-1-collapsed')).toHaveStyle({ display: 'none' });
        });
    });

    it('allows clearing an intent-selected filter in results without it being reapplied', async () => {
        const facilityTypeList = {
            data: {
                facility_type_groups: [
                    {
                        facility_type_group_id: 1,
                        facility_type_group_name: 'Facilities',
                        facility_type_group_order: 1,
                        facility_type_group_loads_open: true,
                        facility_type_children: [{ facility_type_id: 11, facility_type_name: 'Low noise level' }],
                    },
                ],
            },
        };

        const Harness = () => {
            const [filters, setFilters] = React.useState([
                {
                    facility_type_group_id: 1,
                    facility_type_id: 11,
                    selected: true,
                    unselected: false,
                    facility_special_action: null,
                },
            ]);

            return (
                <>
                    <div data-testid="current-filters">{JSON.stringify(filters)}</div>
                    <BookableSpacesWrapper
                        {...defaultProps}
                        facilityTypeListError={false}
                        selectedFacilityTypes={filters}
                        setSelectedFacilityTypes={setFilters}
                        filteredFacilityTypeList={facilityTypeList}
                        facilityTypeList={facilityTypeList}
                    />
                </>
            );
        };

        window.localStorage.setItem(
            'bookableSpacesJourneyViewState',
            JSON.stringify({ view: 'results', intentId: 'quiet', spaceId: null }),
        );
        window.history.replaceState({}, '', '/#/spaces/results');

        rtlRender(
            <WithRouter route="/spaces/results" initialEntries={['/spaces/results']}>
                <Harness />
            </WithRouter>,
        );

        await waitFor(() => {
            expect(screen.getByTestId('button-deselect-selected-11')).toBeInTheDocument();
        });

        fireEvent.click(screen.getByTestId('button-deselect-selected-11'));

        await waitFor(() => {
            expect(screen.queryByTestId('button-deselect-selected-11')).not.toBeInTheDocument();
            expect(screen.getByTestId('current-filters')).toHaveTextContent('"selected":false');
        });
    });

    it('applies the selected journey intent and clears prior selections when mapFilters state is present', async () => {
        const setSelectedFacilityTypes = jest.fn();
        const preselectedFilters = [
            {
                facility_type_group_id: 10,
                facility_type_id: 39,
                selected: true,
                unselected: false,
                facility_special_action: null,
            },
            {
                facility_type_group_id: 10,
                facility_type_id: 8,
                selected: true,
                unselected: false,
                facility_special_action: null,
            },
        ];
        window.localStorage.setItem(
            'bookableSpacesJourneyViewState',
            JSON.stringify({ view: 'results', intentId: 'quiet', spaceId: null }),
        );
        window.history.replaceState({}, '', '/#/spaces/results');

        renderJourney({
            ...defaultProps,
            selectedFacilityTypes: preselectedFilters,
            setSelectedFacilityTypes,
            hasJourneyMapFilterState: true,
            facilityTypeListError: false,
            facilityTypeList: {
                data: {
                    facility_type_groups: [
                        {
                            facility_type_group_id: 10,
                            facility_type_group_name: 'Features',
                            facility_type_group_order: 1,
                            facility_type_group_loads_open: 1,
                            facility_type_children: [
                                {
                                    facility_type_id: 39,
                                    facility_type_name: 'Power points',
                                    filter_display_on: 'both',
                                },
                                {
                                    facility_type_id: 8,
                                    facility_type_name: 'Whiteboards',
                                    filter_display_on: 'both',
                                },
                            ],
                        },
                    ],
                },
            },
            filteredFacilityTypeList: {
                data: {
                    facility_type_groups: [
                        {
                            facility_type_group_id: 10,
                            facility_type_group_name: 'Features',
                            facility_type_group_order: 1,
                            facility_type_group_loads_open: 1,
                            facility_type_children: [
                                {
                                    facility_type_id: 39,
                                    facility_type_name: 'Power points',
                                    filter_display_on: 'both',
                                },
                                {
                                    facility_type_id: 8,
                                    facility_type_name: 'Whiteboards',
                                    filter_display_on: 'both',
                                },
                            ],
                        },
                    ],
                },
            },
        });

        await waitFor(() => expect(screen.getByTestId('bookable-spaces-journey-results-view')).toBeInTheDocument());
        expect(setSelectedFacilityTypes).toHaveBeenCalledWith(
            expect.arrayContaining([
                expect.objectContaining({ facility_type_id: 39, selected: false, unselected: false }),
                expect.objectContaining({ facility_type_id: 8, selected: false, unselected: false }),
            ]),
        );
    });

    it('preserves a manual filter change after an intent is restored from the URL', () => {
        const Harness = () => {
            const [filters, setFilters] = React.useState([
                { facility_type_id: 11, selected: false, unselected: false },
                { facility_type_id: 12, selected: false, unselected: false },
            ]);

            return (
                <>
                    <button
                        type="button"
                        onClick={() =>
                            setFilters(prev =>
                                prev.map(filter =>
                                    filter.facility_type_id === 12
                                        ? { ...filter, selected: true, unselected: false }
                                        : filter,
                                ),
                            )
                        }
                    >
                        add extra filter
                    </button>
                    <div data-testid="current-filters">{JSON.stringify(filters)}</div>
                    <BookableSpacesWrapper
                        {...defaultProps}
                        filteredFacilityTypeList={{
                            data: {
                                facility_type_groups: [
                                    {
                                        facility_type_group_id: 1,
                                        facility_type_group_name: 'Facilities',
                                        facility_type_group_order: 1,
                                        facility_type_group_loads_open: true,
                                        facility_type_children: [
                                            { facility_type_id: 11, facility_type_name: 'Quiet' },
                                            { facility_type_id: 12, facility_type_name: 'Accessible' },
                                        ],
                                    },
                                ],
                            },
                        }}
                        selectedFacilityTypes={filters}
                        setSelectedFacilityTypes={setFilters}
                    />
                </>
            );
        };

        window.history.replaceState({}, '', '/spaces/results');
        rtlRender(
            <WithRouter>
                <Harness />
            </WithRouter>,
        );

        fireEvent.click(screen.getByRole('button', { name: /add extra filter/i }));

        expect(screen.getByTestId('current-filters')).toHaveTextContent('"facility_type_id":12');
        expect(screen.getByTestId('current-filters')).toHaveTextContent('"selected":true');
    });

    it('uses the shared journey URL serializer for the details link in hash routing', () => {
        window.history.replaceState({}, '', '/#/spaces/results');

        rtlRender(
            <WithRouter>
                <OpenSpaceDetailsButton spaceDetails={baseSpace} />
            </WithRouter>,
        );

        expect(screen.getByRole('link', { name: /open space Space999 details/i })).toHaveAttribute(
            'href',
            '#/spaces/detail/test-space-uuid-1234',
        );
    });

    it('uses the shared journey URL serializer for results-card detail links in hash routing', () => {
        window.history.replaceState({}, '', '/#/spaces/results');

        rtlRender(
            <WithRouter>
                <JourneyResultsView
                    intentSpaceLocations={[baseSpace]}
                    totalSpaceCount={1}
                    handleClearJourneyFilters={jest.fn()}
                    goToLegacyBrowse={jest.fn()}
                    selectedFacilityTypes={[]}
                    setSelectedFacilityTypes={jest.fn()}
                    filteredFacilityTypeList={{ data: { facility_type_groups: [] } }}
                    facilityTypeList={{ data: { facility_type_groups: [] } }}
                    facilityTypeListLoading={false}
                    facilityTypeListError={null}
                    minimumSpaceCapacity={1}
                    maximumSpaceCapacity={20}
                    capacityFilterValue={[1, 20]}
                    setCapacityFilterValue={jest.fn()}
                    campusList={[]}
                    selectedCampus={1}
                    handleCampusSelection={jest.fn()}
                    activeFilterCount={0}
                    librariesForCampus={[]}
                    selectedLibrary={1}
                    handleLibrarySelection={jest.fn()}
                    shouldShowAdvancedFilters={false}
                    isDesktopResultsLayout
                    setShowAdvancedFilters={jest.fn()}
                    weeklyHours={null}
                    weeklyHoursLoading={false}
                    weeklyHoursError={null}
                    isFavouriteActionInProgress={false}
                    onFavouriteToggle={jest.fn()}
                    spacesFavouritesList={[]}
                />
            </WithRouter>,
        );

        expect(screen.getByTestId('spaces-result-list-item-101')).toHaveAttribute(
            'href',
            '#/spaces/detail/test-space-uuid-1234',
        );
    });

    it('shows outage notices for current and upcoming closures in the journey results list', () => {
        MockDate.set('2026-04-24T10:00:00');

        const currentOutageSpace = {
            ...baseSpace,
            space_id: 102,
            space_uuid: 'current-outage-space-uuid',
            space_name: 'Current outage space',
            space_outages: [
                {
                    space_outage_id: 1,
                    space_outage_start: '2026-04-24 09:00:00',
                    space_outage_end: '2026-04-24 18:00:00',
                    space_outage_reason: 'Maintenance',
                },
            ],
        };
        const upcomingOutageSpace = {
            ...baseSpace,
            space_id: 103,
            space_uuid: 'upcoming-outage-space-uuid',
            space_name: 'Upcoming outage space',
            space_outages: [
                {
                    space_outage_id: 2,
                    space_outage_start: '2026-04-30 09:00:00',
                    space_outage_end: '2026-04-30 17:00:00',
                    space_outage_reason: 'Lift works',
                },
            ],
        };

        rtlRender(
            <WithRouter>
                <JourneyResultsView
                    intentSpaceLocations={[currentOutageSpace, upcomingOutageSpace]}
                    totalSpaceCount={2}
                    handleClearJourneyFilters={jest.fn()}
                    goToLegacyBrowse={jest.fn()}
                    selectedFacilityTypes={[]}
                    setSelectedFacilityTypes={jest.fn()}
                    filteredFacilityTypeList={{ data: { facility_type_groups: [] } }}
                    facilityTypeList={{ data: { facility_type_groups: [] } }}
                    facilityTypeListLoading={false}
                    facilityTypeListError={null}
                    minimumSpaceCapacity={1}
                    maximumSpaceCapacity={20}
                    capacityFilterValue={[1, 20]}
                    setCapacityFilterValue={jest.fn()}
                    campusList={[]}
                    selectedCampus={1}
                    handleCampusSelection={jest.fn()}
                    activeFilterCount={0}
                    librariesForCampus={[]}
                    selectedLibrary={1}
                    handleLibrarySelection={jest.fn()}
                    shouldShowAdvancedFilters={false}
                    isDesktopResultsLayout
                    setShowAdvancedFilters={jest.fn()}
                    weeklyHours={null}
                    weeklyHoursLoading={false}
                    weeklyHoursError={null}
                    isFavouriteActionInProgress={false}
                    onFavouriteToggle={jest.fn()}
                    spacesFavouritesList={[]}
                />
            </WithRouter>,
        );

        expect(screen.queryByText('Current closure')).not.toBeInTheDocument();
        expect(screen.queryByText('Upcoming closure')).not.toBeInTheDocument();
        expect(screen.getByTestId('space-102-outage-message')).toHaveTextContent('Currently unavailable');
        expect(screen.getByTestId('space-103-outage-message')).toHaveTextContent('Unavailable 9:00am to 5:00pm');
    });

    it('paginates long spaces lists in the journey results view', () => {
        const manySpaces = Array.from({ length: 25 }, (_, index) => ({
            ...baseSpace,
            space_id: 100 + index,
            space_name: `Space ${index + 1}`,
            space_uuid: `space-uuid-${index + 1}`,
        }));

        rtlRender(
            <WithRouter>
                <JourneyResultsView
                    intentSpaceLocations={manySpaces}
                    totalSpaceCount={manySpaces.length}
                    handleClearJourneyFilters={jest.fn()}
                    goToLegacyBrowse={jest.fn()}
                    selectedFacilityTypes={[]}
                    setSelectedFacilityTypes={jest.fn()}
                    filteredFacilityTypeList={{ data: { facility_type_groups: [] } }}
                    facilityTypeList={{ data: { facility_type_groups: [] } }}
                    facilityTypeListLoading={false}
                    facilityTypeListError={null}
                    minimumSpaceCapacity={1}
                    maximumSpaceCapacity={20}
                    capacityFilterValue={[1, 20]}
                    setCapacityFilterValue={jest.fn()}
                    campusList={[]}
                    selectedCampus={1}
                    handleCampusSelection={jest.fn()}
                    activeFilterCount={0}
                    librariesForCampus={[]}
                    selectedLibrary={1}
                    handleLibrarySelection={jest.fn()}
                    shouldShowAdvancedFilters={false}
                    isDesktopResultsLayout
                    setShowAdvancedFilters={jest.fn()}
                    weeklyHours={null}
                    weeklyHoursLoading={false}
                    weeklyHoursError={null}
                    isFavouriteActionInProgress={false}
                    onFavouriteToggle={jest.fn()}
                    spacesFavouritesList={[]}
                />
            </WithRouter>,
        );

        expect(screen.getByText(/1-10 of 25 spaces/i)).toBeInTheDocument();
        expect(screen.getByTestId('spaces-result-list-item-100')).toBeInTheDocument();
        expect(screen.queryByTestId('spaces-result-list-item-120')).not.toBeInTheDocument();

        const firstPageButton = screen.getByRole('button', { name: /page 1/i });
        const secondPageButton = screen.getByRole('button', { name: /page 2/i });

        expect(firstPageButton).toHaveAttribute('aria-current', 'page');
        expect(secondPageButton).not.toHaveAttribute('aria-current');

        fireEvent.click(secondPageButton);

        expect(screen.getByText(/11-20 of 25 spaces/i)).toBeInTheDocument();
        expect(screen.getByTestId('spaces-result-list-item-110')).toBeInTheDocument();
        expect(screen.queryByTestId('spaces-result-list-item-100')).not.toBeInTheDocument();
        expect(secondPageButton).toHaveAttribute('aria-current', 'page');
    });

    it('builds browser-router map URL with encoded mapFilters and autoSelectFirstSpace', () => {
        const nextUrl = buildLegacyBrowseNavigationUrl({
            currentUrl: 'http://localhost:2020/spaces/results',
            selectedFacilityTypes: [{ facility_type_id: 10, selected: true, unselected: false }],
            selectedCampus: 1,
            selectedLibrary: 0,
            capacityFilterValue: [1, 24],
        });

        expect(nextUrl).toBe('http://localhost:2020/spaces/mapresults');
    });

    it('builds hash-router map URL with encoded mapFilters and autoSelectFirstSpace', () => {
        const nextUrl = buildLegacyBrowseNavigationUrl({
            currentUrl: 'http://localhost:2020/#/spaces/results',
            selectedFacilityTypes: [{ facility_type_id: 10, selected: true, unselected: false }],
            selectedCampus: 1,
            selectedLibrary: 0,
            capacityFilterValue: [1, 24],
        });

        expect(nextUrl).toBe('http://localhost:2020/#/spaces/mapresults');
    });

    it('preserves a branch prefix when building a hash-router map URL', () => {
        const nextUrl = buildLegacyBrowseNavigationUrl({
            currentUrl: 'http://localhost:2020/feature-uqslanca-2/#/spaces/results',
            selectedFacilityTypes: [{ facility_type_id: 10, selected: true, unselected: false }],
            selectedCampus: 1,
            selectedLibrary: 0,
            capacityFilterValue: [1, 24],
        });

        const parsedUrl = new URL(nextUrl);
        expect(parsedUrl.pathname).toBe('/feature-uqslanca-2/');
        expect(parsedUrl.hash).toBe('#/spaces/mapresults');
    });

    it('returns a path-relative URL for browser-router links', () => {
        window.history.replaceState({}, '', '/spaces');
        window.location.hash = '';

        const nextUrl = serialiseJourneyUrl({ view: 'details', intentId: null, spaceId: 'space-123' });

        expect(nextUrl).toBe('/spaces/detail/space-123');
    });

    it('returns a plain detail URL when serialising the journey URL between views', () => {
        window.history.replaceState({}, '', '/#/spaces/results');
        window.location.hash = '';

        const nextUrl = serialiseJourneyUrl({ view: 'details', intentId: null, spaceId: 'space-123' });

        expect(nextUrl).toBe('/spaces/detail/space-123');
    });

    it('preserves a branch prefix when serialising detail links for hash routing', () => {
        window.history.replaceState({}, '', '/feature-branch/');
        window.location.hash = '#/spaces/results';

        const nextUrl = serialiseJourneyUrl({ view: 'details', intentId: null, spaceId: 'space-123' });

        expect(nextUrl).toBe('/feature-branch/#/spaces/detail/space-123');
    });

    it('returns a plain detail URL when serialising the journey URL without query params', () => {
        window.history.replaceState({}, '', '/#/spaces/results');
        window.location.hash = '';

        const nextUrl = serialiseJourneyUrl({ view: 'details', intentId: null, spaceId: 'space-123' });

        expect(nextUrl).toBe('/spaces/detail/space-123');
    });

    it('builds a plain hash-router map URL', () => {
        const nextUrl = buildLegacyBrowseNavigationUrl({
            currentUrl: 'http://localhost:2020/#/spaces/results',
            selectedFacilityTypes: [],
            selectedCampus: null,
            selectedLibrary: null,
            capacityFilterValue: null,
        });

        expect(nextUrl).toBe('http://localhost:2020/#/spaces/mapresults');
    });

    it('hides the landing highlighted space block when no highlighted space is available', () => {
        renderJourney({ ...defaultProps, highlightedSpace: null });

        expect(screen.queryByTestId('spaces-journey-landing-highlight-panel')).not.toBeInTheDocument();
    });

    it('renders a campus dropdown with available campuses and omits blank campus options', async () => {
        renderSidebarFilters({
            campusList: [
                { campus_id: 1, campus_name: 'St Lucia', campus_space_count: 1 },
                { campus_id: 2, campus_name: 'Gatton', campus_space_count: 1 },
                { campus_id: 999, campus_name: '', campus_space_count: 0 },
            ],
        });

        const campusFilter = await screen.findByRole('combobox');
        expect(campusFilter).toBeInTheDocument();
        fireEvent.mouseDown(campusFilter);
        expect(await screen.findByRole('option', { name: 'St Lucia' })).toBeInTheDocument();
        expect(await screen.findByRole('option', { name: 'Gatton' })).toBeInTheDocument();
        expect(screen.queryByRole('option', { name: '' })).not.toBeInTheDocument();
    });

    it('does not show campuses that have no spaces in the inline campus dropdown', async () => {
        renderSidebarFilters({
            campusList: [
                { campus_id: 1, campus_name: 'St Lucia', campus_space_count: 10 },
                { campus_id: 2, campus_name: 'Gatton', campus_space_count: 4 },
                { campus_id: 3, campus_name: 'Dutton Park', campus_space_count: 0 },
            ],
        });

        fireEvent.mouseDown(await screen.findByRole('combobox'));
        expect(await screen.findByRole('option', { name: 'St Lucia' })).toBeInTheDocument();
        expect(await screen.findByRole('option', { name: 'Gatton' })).toBeInTheDocument();
        expect(screen.queryByRole('option', { name: 'Dutton Park' })).not.toBeInTheDocument();
    });

    it('preserves default filter-group open state when mapFilters state exists', async () => {
        renderSidebarFilters({
            hasJourneyMapFilterState: true,
            selectedFacilityTypes: [
                {
                    facility_type_group_id: 1,
                    facility_type_id: 39,
                    selected: true,
                    unselected: false,
                    facility_special_action: null,
                },
            ],
            facilityTypeList: {
                data: {
                    facility_type_groups: [
                        {
                            facility_type_group_id: 1,
                            facility_type_group_name: 'Facilities',
                            facility_type_group_order: 1,
                            facility_type_group_loads_open: true,
                            facility_type_children: [
                                {
                                    facility_type_id: 39,
                                    facility_type_name: 'Power points',
                                    filter_display_on: 'both',
                                },
                            ],
                        },
                    ],
                },
            },
            filteredFacilityTypeList: {
                data: {
                    facility_type_groups: [
                        {
                            facility_type_group_id: 1,
                            facility_type_group_name: 'Facilities',
                            facility_type_group_order: 1,
                            facility_type_group_loads_open: true,
                            facility_type_children: [
                                {
                                    facility_type_id: 39,
                                    facility_type_name: 'Power points',
                                    filter_display_on: 'both',
                                },
                            ],
                        },
                    ],
                },
            },
        });

        await waitFor(() => {
            expect(screen.getByTestId('facility-type-group-1-open')).toHaveStyle({ display: 'block' });
            expect(screen.getByTestId('facility-type-group-1-collapsed')).toHaveStyle({ display: 'none' });
        });
    });
});
