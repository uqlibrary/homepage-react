import {
    buildSpacesActiveFilters,
    getSpacesSpaceName,
    trackSpacesFavouriteClick,
    trackSpacesFilterCheckbox,
    trackSpacesFilterGroupToggle,
    trackSpacesFilterSelection,
    trackSpacesNavigationClick,
    trackSpacesPageView,
    trackSpacesSpaceNavigationClick,
} from './spacesAnalytics';

describe('trackSpacesFavouriteClick', () => {
    beforeEach(() => {
        delete window.dataLayer;
    });

    it('uses consistent labels for adding and removing favourites', () => {
        trackSpacesFavouriteClick({
            isFavourite: false,
            click_label: 'Add to Favourites',
            click_class: 'space-42-detail-favourite',
        });
        trackSpacesFavouriteClick({
            isFavourite: true,
            click_label: 'Unfavourite Space Group meeting room L215 in Dorothy Hill Library',
            click_class: 'space-42-detail-unfavourite',
        });

        expect(window.dataLayer).toEqual([
            expect.objectContaining({
                click_action: 'select',
                click_label: 'Add to Favourites',
            }),
            expect.objectContaining({
                click_action: 'deselect',
                click_label: 'Remove from favourites',
            }),
        ]);
    });
});

describe('getSpacesSpaceName', () => {
    it('builds the displayed space name and returns null when no name is available', () => {
        expect(
            getSpacesSpaceName({
                space_type_details: { space_type_name: 'Communal space' },
                space_name: '342',
            }),
        ).toBe('Communal space 342');
        expect(getSpacesSpaceName({})).toBeNull();
    });
});

describe('trackSpacesSpaceNavigationClick', () => {
    beforeEach(() => {
        delete window.dataLayer;
    });

    it('handles a missing destination URL and uses the supplied click label', () => {
        trackSpacesSpaceNavigationClick({
            space: { space_id: 43, space_type_details: { space_type_name: 'Training room' }, space_name: 'D108' },
            clickLabel: 'Training room D108',
            clickClass: 'spaces-result-list-item-43',
            clickUrl: null,
        });

        expect(window.dataLayer).toEqual([
            {
                event: 'library spaces click',
                click_category: 'space',
                click_action: 'click',
                click_label: 'Training room D108',
                click_class: 'spaces-result-list-item-43',
                click_url: null,
                click_space_name: 'Training room D108',
                click_campus: null,
                click_library: null,
                click_active_filters: {},
            },
        ]);
    });
});

describe('trackSpacesPageView', () => {
    beforeEach(() => {
        delete window.dataLayer;
    });

    it('initializes the data layer and pushes a Spaces pageview', () => {
        trackSpacesPageView('Bookable Spaces - UQ Library');

        expect(window.dataLayer).toEqual([
            {
                event: 'library spaces pageview',
                page_title: 'Bookable Spaces - UQ Library',
            },
        ]);
    });

    it('appends the pageview to an existing data layer', () => {
        window.dataLayer = [{ event: 'existing event' }];

        trackSpacesPageView('Bookable Spaces search results - UQ Library');

        expect(window.dataLayer).toEqual([
            { event: 'existing event' },
            {
                event: 'library spaces pageview',
                page_title: 'Bookable Spaces search results - UQ Library',
            },
        ]);
    });

    it('pushes only once for the same router location key', () => {
        trackSpacesPageView('Bookable Spaces search results - UQ Library', 'location-1');
        trackSpacesPageView('Bookable Spaces search results - UQ Library', 'location-1');

        expect(window.dataLayer).toEqual([
            {
                event: 'library spaces pageview',
                page_title: 'Bookable Spaces search results - UQ Library',
            },
        ]);
    });

    it('pushes navigation click events with the Spaces event defaults', () => {
        trackSpacesNavigationClick({
            click_label: 'Log in',
            click_class: 'dlor-homepage-loginprompt',
            click_url: 'https://auth.library.uq.edu.au/login',
            click_campus: 'St Lucia',
        });

        expect(window.dataLayer).toEqual([
            {
                event: 'library spaces click',
                click_category: 'navigation',
                click_action: 'click',
                click_space_name: null,
                click_campus: 'St Lucia',
                click_library: null,
                click_active_filters: {},
                click_label: 'Log in',
                click_class: 'dlor-homepage-loginprompt',
                click_url: 'https://auth.library.uq.edu.au/login',
            },
        ]);
    });

    it('pushes filter selection events with the selected filter and context', () => {
        trackSpacesFilterSelection({
            filterName: 'Library',
            selection: 'All libraries',
            clickClass: 'filter-by-library',
            clickContext: {
                click_campus: 'St Lucia',
                click_library: 'All libraries',
                click_active_filters: { availability: ['Bookable'] },
            },
        });

        expect(window.dataLayer).toEqual([
            {
                event: 'library spaces click',
                click_category: 'filters',
                click_action: 'select',
                click_label: 'Library=All libraries',
                click_class: 'filter-by-library',
                click_url: null,
                click_space_name: null,
                click_campus: 'St Lucia',
                click_library: 'All libraries',
                click_active_filters: { availability: ['Bookable'] },
            },
        ]);
    });

    it('pushes expand and collapse events for filter groups with the Spaces context', () => {
        const clickContext = {
            click_campus: 'St Lucia',
            click_library: 'All libraries',
            click_active_filters: { availability: ['Currently open'] },
        };

        trackSpacesFilterGroupToggle({
            isExpanded: true,
            filterName: 'Availability',
            clickClass: 'facility-type-group-12',
            clickContext,
        });
        trackSpacesFilterGroupToggle({
            isExpanded: false,
            filterName: 'Availability',
            clickClass: 'facility-type-group-12',
            clickContext,
        });

        expect(window.dataLayer).toEqual([
            {
                event: 'library spaces click',
                click_category: 'filters',
                click_action: 'expand',
                click_label: 'Availability',
                click_class: 'facility-type-group-12',
                click_url: null,
                click_space_name: null,
                ...clickContext,
            },
            {
                event: 'library spaces click',
                click_category: 'filters',
                click_action: 'collapse',
                click_label: 'Availability',
                click_class: 'facility-type-group-12',
                click_url: null,
                click_space_name: null,
                ...clickContext,
            },
        ]);
    });

    it('pushes select and deselect events for filter checkboxes', () => {
        const selectedContext = {
            click_campus: 'St Lucia',
            click_library: 'All libraries',
            click_active_filters: { study_environment: ['Low noise'] },
        };
        trackSpacesFilterCheckbox({
            isChecked: true,
            filterGroupName: 'Study environment',
            filterName: 'Low noise',
            clickClass: 'facility-type-listitem-78',
            clickContext: selectedContext,
        });
        trackSpacesFilterCheckbox({
            isChecked: false,
            filterGroupName: 'Study environment',
            filterName: 'Low noise',
            clickClass: 'facility-type-listitem-78',
            clickContext: { ...selectedContext, click_active_filters: {} },
        });

        expect(window.dataLayer).toEqual([
            {
                event: 'library spaces click',
                click_category: 'filters',
                click_action: 'select',
                click_label: 'Study environment=Low noise',
                click_class: 'facility-type-listitem-78',
                click_url: null,
                click_space_name: null,
                ...selectedContext,
            },
            {
                event: 'library spaces click',
                click_category: 'filters',
                click_action: 'deselect',
                click_label: 'Study environment=Low noise',
                click_class: 'facility-type-listitem-78',
                click_url: null,
                click_space_name: null,
                click_campus: 'St Lucia',
                click_library: 'All libraries',
                click_active_filters: {},
            },
        ]);
    });

    it('groups selected filters under each normalized group name', () => {
        expect(
            buildSpacesActiveFilters({
                facilityTypeGroups: [
                    {
                        facility_type_group_id: 3,
                        facility_type_group_name: 'Study Environment',
                        facility_type_children: [{ facility_type_id: 31, facility_type_name: 'Window seating' }],
                    },
                    {
                        facility_type_group_id: 8,
                        facility_type_group_name: 'Availability',
                        facility_type_children: [
                            { facility_type_id: 9001, facility_type_name: 'Currently open' },
                            { facility_type_id: 9002, facility_type_name: 'Bookable' },
                            { facility_type_id: 9003, facility_type_name: 'Space capacity' },
                        ],
                    },
                ],
                selectedFacilityTypes: [
                    {
                        facility_type_group_id: 3,
                        facility_type_id: 31,
                        selected: true,
                    },
                    {
                        facility_type_group_id: 8,
                        facility_type_id: 9001,
                        facility_type_name: 'Currently open',
                        facility_special_action: 'open',
                        selected: true,
                    },
                    {
                        facility_type_group_id: 8,
                        facility_type_id: 9002,
                        facility_type_name: 'Bookable',
                        facility_special_action: 'bookable',
                        selected: true,
                    },
                    {
                        facility_type_group_id: 8,
                        facility_type_id: 9003,
                        facility_type_name: 'Space capacity',
                        facility_special_action: 'capacity',
                        selected: true,
                    },
                ],
                capacityFilterValue: [1, 6],
                minimumSpaceCapacity: 1,
                maximumSpaceCapacity: 20,
                showFavouriteSpacesOnly: true,
            }),
        ).toEqual({
            study_environment: ['Window seating'],
            availability: ['Currently open', 'Bookable'],
            capacity: { min: 1, max: 6 },
            favourites: true,
        });
    });

    it('uses stable fallback keys when selected filters have no group names', () => {
        expect(
            buildSpacesActiveFilters({
                selectedFacilityTypes: [
                    {
                        facility_type_group_id: 17,
                        facility_type_id: 31,
                        facility_type_name: 'Grouped filter',
                        selected: true,
                    },
                    {
                        facility_type_group_id: 17,
                        facility_type_id: 33,
                        selected: true,
                    },
                    {
                        facility_type_id: 32,
                        facility_type_name: 'Ungrouped filter',
                        selected: true,
                    },
                ],
            }),
        ).toEqual({
            group_17: ['Grouped filter', '33'],
            other: ['Ungrouped filter'],
        });
    });

    it('returns an empty object when no filter context is provided', () => {
        expect(buildSpacesActiveFilters()).toEqual({});
    });
});
