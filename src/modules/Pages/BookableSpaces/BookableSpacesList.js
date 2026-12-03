import React, { useCallback, useRef, useState } from 'react';
import PropTypes from 'prop-types';

import { loadDrupalArticles } from 'data/actions/drupalArticlesActions';

import { useCookies } from 'react-cookie';
import { useDispatch } from 'react-redux';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import { useTheme } from '@mui/material/styles';
import { styled } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import TuneIcon from '@mui/icons-material/Tune';
import TravelExploreIcon from '@mui/icons-material/TravelExplore';

import { breadcrumbs } from 'config/routes';

import { StandardPage } from 'modules/SharedComponents/Toolbox/StandardPage';
import { StandardCard } from 'modules/SharedComponents/Toolbox/StandardCard';
import { InlineLoader } from 'modules/SharedComponents/Toolbox/Loaders';
import { addClass, removeClass, standardText } from 'helpers/general';
import { useAccountContext } from 'context';

import BookableSpacesWrapper from 'modules/Pages/BookableSpaces/SpacesListPage/SimpleListPage/components/BookableSpacesWrapper';
import { StyledFilterShowHideButton } from 'modules/Pages/BookableSpaces/SpacesListPage/SimpleListPage/components/journeyViewStyles';
import SidebarSpacesList from 'modules/Pages/BookableSpaces/SpacesListPage/MapListPage/components/SidebarSpacesList';
import {
    getSpacesClickContext,
    getSpacesSpaceName,
    trackSpacesBookingClick,
    trackSpacesFavouriteClick,
    trackSpacesFilterGroupToggle,
    trackSpacesFilterSelection,
    trackSpacesNavigationClick,
    trackSpacesSpaceNavigationClick,
} from 'modules/Pages/BookableSpaces/Shared/spacesAnalytics';

import BookableSpacesMap from 'modules/Pages/BookableSpaces/Shared/BookableSpacesMap';
import SidebarFilters from 'modules/Pages/BookableSpaces/Shared/SidebarFilters';
import { getVisibleSpaceOutage } from 'modules/Pages/Admin/BookableSpaces/Spaces/Form/spaceOutageHelpers';
import {
    FACILITY_TYPE_CHECKBOX,
    FACILITY_TYPE_SLIDER,
    FILTER_BOOKABLE_ACTION_NAME,
    FILTER_BOOKABLE_TYPE_ID,
    FILTER_CAPACITY_TYPE_ID,
    FILTER_CURRENTLY_OPEN_ACTION_NAME,
    FILTER_DISPLAY_ON_MAP,
    FILTER_DISPLAY_ON_BOTH,
    FILTER_DISPLAY_ON_SIMPLE,
    FILTER_SPACE_CAPACITY_ACTION_NAME,
    getActiveSelectedFacilityTypes,
    getFlatFacilityTypeList,
    isBookable,
    isSpaceCurrentlyOpen,
    matchesCapacityFilter,
    normalizeFilterDisplayOn,
    readJourneyLiveFilterState,
    removeJourneyLiveFilterState,
    writeJourneyLiveFilterState,
    writeJourneyViewState,
} from 'modules/Pages/BookableSpaces/Shared/spacesHelpers';
import { CAMPUS_DUTTON_PARK } from 'config/locale';

const StyledStandardCard = styled(StandardCard)(({ theme }) => ({
    ...standardText(theme),
    fontWeight: '400 !important',
    '& .MuiCardHeader-root': {
        paddingBottom: 0,
    },
    '& .MuiCardContent-root': {
        paddingBlock: 0,
    },
    '&.mobileHighlightPanel': {
        // do clever things here for mobile
    },
    transition: 'background-color 1s linear, border 1s linear',
    '&.highlightPanel': {
        border: `1px solid ${theme.palette.primary.main}`,
        backgroundColor: '#eee9f2', // purple-50
        transition: 'background-color 1s linear, border 1s linear',
    },
}));
const StyledBookableSpacesListWrapperDiv = styled('div')(({ theme }) => ({
    position: 'relative',
    backgroundColor: 'rgb(243, 243, 244)',
    marginBottom: '-50px',

    /* move the mazemaps floor indicator when the filter sidebar is open */
    '&:has(.filterSideBar.popupFilterList) .mapboxgl-ctrl-bottom-left': {
        left: '21.1rem',
    },

    [theme.breakpoints.up('lg')]: {
        '&:has(.spacesListHolder.hide)': {
            '& .mapHolder': {
                '& .leaflet-control-container': {
                    position: 'absolute',
                    left: '195px',
                },
            },
        },
        '&:has(.spacesListHolder.spacesList)': {
            '& .mapHolder': {
                '& .leaflet-control-container': {
                    position: 'absolute',
                    left: '330px',
                },
            },
        },
    },
}));
const StyledBookableSpaceGridItem = styled(Grid)({
    marginTop: '12px',
});

const StyledMapFilterToggle = styled(StyledFilterShowHideButton)(({ theme }) => ({
    '&&': {
        display: 'inline-flex',
        position: 'fixed',
        zIndex: 998,
        backgroundColor: `${theme.palette.primary.main} !important`,
        color: '#fff',
        borderRadius: '0 20px 20px 0',
    },
}));

const StyledLayoutWrapper = styled('div')(() => ({
    position: 'relative',
    height: '99vh',
    marginInline: '2rem',
    overflow: 'hidden',
    '& .popupFilterList': {
        position: 'absolute',
        top: 0,
        left: 0,
        height: '100%',
        width: '20rem',
        maxWidth: '50%',
        zIndex: 997,
    },
    '& .popupSpacesList': {
        position: 'absolute',
        top: 0,
        right: 0,
        width: '20rem',
        maxWidth: '50%',
        zIndex: 997,
        paddingLeft: '0.5rem',
    },
    '& .popupSpacesSidebar': {
        position: 'absolute',
        top: 0,
        right: 0,
        width: '20rem',
        maxWidth: '50%',
        zIndex: 997,
        paddingLeft: '0.5rem',
        height: '100%',
    },
    '& .hide': {
        display: 'none',
    },
}));
const StyledSidebarTab = styled('button')(({ theme }) => ({
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    zIndex: 998,
    width: '1.5rem',
    height: '4.5rem',
    padding: 0,
    border: `1px solid ${theme.palette.primary.light}`,
    backgroundColor: '#fff',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '2px',
    color: theme.palette.primary.main,
    '&:hover, &:focus-visible': {
        backgroundColor: theme.palette.primary.main,
        color: '#fff',
        outline: `2px solid ${theme.palette.primary.dark}`,
        outlineOffset: '1px',
    },
    '& .tab-count': {
        fontSize: '0.6rem',
        fontWeight: 'bold',
        lineHeight: 1,
    },
    '&.spacesTab': {
        borderRadius: '6px 0 0 6px',
        borderRight: 'none',
    },
}));

export const buildJourneyNavigationUrl = ({
    currentUrl,
    selectedFacilityTypes,
    selectedCampus,
    selectedLibrary,
    capacityFilterValue,
    showFavouriteSpacesOnly = false,
}) => {
    const url = new URL(currentUrl);
    const hashValue = url.hash || '';
    const isHashRouting = hashValue.startsWith('#/');

    const hasSelectedFacilityFilters = (selectedFacilityTypes || /* istanbul ignore next */ []).some(
        filter => filter?.selected,
    );
    const normalizedSelectedCampus = Number(selectedCampus);
    const normalizedSelectedLibrary = Number(selectedLibrary);
    const hasActiveCampusSelection = Number.isFinite(normalizedSelectedCampus) && normalizedSelectedCampus > 1;
    const hasActiveLibrarySelection = Number.isFinite(normalizedSelectedLibrary) && normalizedSelectedLibrary !== 0;
    const hasActiveCapacitySelection = Array.isArray(capacityFilterValue) && capacityFilterValue.length > 0;
    const hasActiveFavouritesSelection = Boolean(showFavouriteSpacesOnly);
    const hasActiveJourneyFilters =
        hasSelectedFacilityFilters ||
        hasActiveCampusSelection ||
        hasActiveLibrarySelection ||
        hasActiveCapacitySelection ||
        hasActiveFavouritesSelection;

    // Used only for dev platform testing.
    /* istanbul ignore next */
    if (isHashRouting) {
        url.search = '';
        url.hash = hasActiveJourneyFilters ? '#/spaces/results' : '#/spaces';
        return url.toString();
    }

    url.pathname = hasActiveJourneyFilters ? '/spaces/results' : '/spaces';
    url.search = '';
    url.hash = '';

    return url.toString();
};

export const BookableSpacesList = ({
    actions,
    bookableSpacesRoomList,
    bookableSpacesRoomListLoading,
    bookableSpacesRoomListError,
    weeklyHours,
    weeklyHoursLoading,
    weeklyHoursError,
    facilityTypeList,
    facilityTypeListLoading,
    facilityTypeListError,
    spacesFavouritesList,
    drupalArticleList,
    forceAdvanced = false,
    // isFavouriteActionInProgress,
}) => {
    const { account } = useAccountContext();
    const isLoggedIn = !!account?.id;

    const dispatch = useDispatch();
    React.useEffect(() => {
        if (!drupalArticleList || drupalArticleList?.length < 1) {
            dispatch(loadDrupalArticles());
        }
    }, [drupalArticleList, dispatch]);

    const servicesAndSpacesArticles = React.useMemo(
        () =>
            drupalArticleList?.filter(article =>
                article?.categories?.some(cat => cat.toLowerCase() === 'services and spaces'),
            ) ?? [],
        [drupalArticleList],
    );

    const theme = useTheme();
    const isMobileView = useMediaQuery(theme.breakpoints.down('sm')) || false;
    const _isTabletViewJust = useMediaQuery(theme.breakpoints.down('lg')) || false;
    const isTabletView = isMobileView ? false : _isTabletViewJust;
    const isDesktopView = !isTabletView && !isMobileView;

    const FACILITY_TYPE_NAME_AVAILABILITY = 'Availability';

    const FIRST_CAMPUS_ID = 1;
    const ALL_CAMPUSES_ID = 0;
    const ALL_LIBRARIES_ID = 0;
    const ZOOM_IN_TO_LIBRARY = 20;

    const [campusList, setCampusList] = useState([]);
    const [librariesForCampus, setCampusLibraryList] = useState([]);

    const [selectedFacilityTypes, setSelectedFacilityTypes2] = useState([]);
    const setSelectedFacilityTypes = useCallback(x => {
        return setSelectedFacilityTypes2(x);
    }, []);
    const [showFilterSelectorPopup, setShowFilterSelectorPopup] = useState(!isMobileView);
    const [showSpacesSelectorPopup, setShowSpacesSelectorPopup] = useState(isDesktopView);
    const [shouldStickFilterToggle, setShouldStickFilterToggle] = useState(true);
    const [filterToggleFlowStyle, setFilterToggleFlowStyle] = useState(null);
    const filterToggleRef = useRef(null);
    const spacesWrapperRef = useRef(null);
    const footerIsVisibleRef = useRef(false);
    const BOOKABLE_SPACES_SELECTED_SPACE_STORAGE_KEY = 'bookableSpacesSelectedSpaceId';
    const [expandedSpaceId, setExpandedSpaceId] = useState(() => {
        // Browser compatibility block - likely not used.
        /* istanbul ignore next */
        if (typeof window === 'undefined' || !window.localStorage) {
            return null;
        }

        try {
            const rawSelectedSpaceId = window.localStorage.getItem(BOOKABLE_SPACES_SELECTED_SPACE_STORAGE_KEY);
            if (!rawSelectedSpaceId) {
                return null;
            }

            const normalizedSelectedSpaceId = Number(rawSelectedSpaceId);
            return Number.isFinite(normalizedSelectedSpaceId)
                ? normalizedSelectedSpaceId
                : /* istanbul ignore next */ null;
        } catch {
            // Guard only - likely never used.
            /* istanbul ignore next */
            return null;
        }
    });
    const [showFavouriteSpacesOnly, setShowFavouriteSpacesOnly] = useState(false);
    const [isMapReady, setIsMapReady] = useState(false);
    const useJourneyExperience = React.useMemo(() => !forceAdvanced, [forceAdvanced]);

    const mapRef = useRef(null);
    const hasRestoredPersistedSpaceRef = useRef(false);

    const highlightPanel = space => {
        const spacePanel = document.querySelector(`#space-${space?.space_id} > div:first-of-type`);
        addClass(spacePanel, 'highlightPanel');
        addClass(spacePanel, 'mobileHighlightPanel');

        setTimeout(() => {
            removeClass(spacePanel, 'highlightPanel');
        }, 3000);
    };

    const scrollSelectedSpaceIntoView = useCallback(space => {
        // Guard only - likely never used
        /* istanbul ignore next */
        if (!space?.space_id || typeof document === 'undefined') {
            return;
        }

        const spaceElement = document.getElementById(`space-${space.space_id}`);
        if (!spaceElement) {
            return;
        }

        const scrollContainer = spaceElement.closest('#space-wrapper') || document.getElementById('space-wrapper');
        if (
            scrollContainer &&
            scrollContainer.contains(spaceElement) &&
            typeof scrollContainer.scrollTo === 'function'
        ) {
            const containerRect = scrollContainer.getBoundingClientRect();
            const spaceRect = spaceElement.getBoundingClientRect();
            const nextTop = Math.max(0, scrollContainer.scrollTop + (spaceRect.top - containerRect.top) - 12);
            scrollContainer.scrollTo({ top: nextTop, behavior: 'smooth' });
            return;
        }

        const contentMain = document.getElementById('content') || document.querySelector('main');
        if (contentMain && contentMain.contains(spaceElement) && typeof contentMain.scrollTo === 'function') {
            const mainRect = contentMain.getBoundingClientRect();
            const spaceRect = spaceElement.getBoundingClientRect();
            const nextTop = Math.max(0, contentMain.scrollTop + (spaceRect.top - mainRect.top) - 12);
            contentMain.scrollTo({ top: nextTop, behavior: 'smooth' });
            return;
        }

        if (typeof spaceElement.scrollIntoView === 'function') {
            spaceElement.scrollIntoView({ behavior: 'smooth', block: 'start', inline: 'nearest' });
        }
    }, []);

    const persistSelectedSpaceId = useCallback(
        spaceId => {
            // Guard only - likely never used
            /* istanbul ignore next */
            if (!Number.isFinite(Number(spaceId))) {
                return;
            }
            /* istanbul ignore else */
            if (typeof window !== 'undefined' && window.localStorage) {
                window.localStorage.setItem(BOOKABLE_SPACES_SELECTED_SPACE_STORAGE_KEY, String(Number(spaceId)));
            }
        },
        [BOOKABLE_SPACES_SELECTED_SPACE_STORAGE_KEY],
    );

    const selectSpace = useCallback(
        space => {
            highlightPanel(space);
            /* istanbul ignore else */
            if (space?.space_id) {
                const normalizedSpaceId = Number(space.space_id);
                setExpandedSpaceId(normalizedSpaceId);
                persistSelectedSpaceId(normalizedSpaceId);
            }

            scrollSelectedSpaceIntoView(space);
        },
        [persistSelectedSpaceId, scrollSelectedSpaceIntoView],
    );

    const handleSpaceSelect = useCallback(
        space => {
            selectSpace(space);

            // show space's location on the map
            mapRef.current?.flyToSpace(space, ZOOM_IN_TO_LIBRARY);
        },
        [selectSpace],
    );

    const getPersistedSelectedSpaceId = React.useCallback(() => {
        // Guard only - likely never used
        /* istanbul ignore next */
        if (typeof window === 'undefined' || !window.localStorage) {
            return null;
        }

        try {
            const rawSelectedSpaceId = window.localStorage.getItem(BOOKABLE_SPACES_SELECTED_SPACE_STORAGE_KEY);
            if (!rawSelectedSpaceId) {
                return null;
            }

            const normalizedSelectedSpaceId = Number(rawSelectedSpaceId);
            return Number.isFinite(normalizedSelectedSpaceId)
                ? normalizedSelectedSpaceId
                : /* istanbul ignore next */ null;
        } catch {
            // Guard only - likely never used
            /* istanbul ignore next */
            return null;
        }
    }, [BOOKABLE_SPACES_SELECTED_SPACE_STORAGE_KEY]);

    const getPersistedJourneyLiveFilterState = React.useCallback(() => readJourneyLiveFilterState(), []);

    const [selectedLibrary, setSelectedLibrary] = React.useState(() => {
        const persistedLiveState = getPersistedJourneyLiveFilterState();
        const persistedLibraryId = Number(persistedLiveState?.selectedLibrary);
        return Number.isFinite(persistedLibraryId) && persistedLibraryId !== ALL_LIBRARIES_ID
            ? persistedLibraryId
            : ALL_LIBRARIES_ID;
    });

    const handleSpaceToggle = useCallback(
        (space, shouldExpand) => {
            if (!space?.space_id) {
                return;
            }

            if (shouldExpand) {
                setExpandedSpaceId(space.space_id);
                handleSpaceSelect(space);
                return;
            }
            /* istanbul ignore else */
            if (expandedSpaceId === space.space_id) {
                setExpandedSpaceId(null);
                /* istanbul ignore else */
                if (typeof window !== 'undefined' && window.localStorage) {
                    window.localStorage.removeItem(BOOKABLE_SPACES_SELECTED_SPACE_STORAGE_KEY);
                }
            }
        },
        [BOOKABLE_SPACES_SELECTED_SPACE_STORAGE_KEY, expandedSpaceId, handleSpaceSelect],
    );

    React.useEffect(() => {
        if (useJourneyExperience || typeof window === 'undefined' || !window.localStorage) {
            return;
        }

        if (expandedSpaceId === null || expandedSpaceId === undefined) {
            window.localStorage.removeItem(BOOKABLE_SPACES_SELECTED_SPACE_STORAGE_KEY);
            return;
        }

        window.localStorage.setItem(BOOKABLE_SPACES_SELECTED_SPACE_STORAGE_KEY, String(expandedSpaceId));
    }, [BOOKABLE_SPACES_SELECTED_SPACE_STORAGE_KEY, expandedSpaceId, useJourneyExperience]);

    const [cookies, setCookie, removeCookie] = useCookies();

    const getCampusCookieValue = React.useCallback(() => {
        const spacesPreferredCampus = cookies?.UQLspacesPreferredCampus;
        if (typeof spacesPreferredCampus === 'string' && spacesPreferredCampus.trim() !== '') {
            return spacesPreferredCampus;
        }

        /* istanbul ignore next */
        if (typeof document === 'undefined') {
            // Guard only - likely never used
            /* istanbul ignore next */
            return null;
        }

        const campusCookie = document.cookie
            .split(';')
            .map(cookie => cookie.trim())
            .find(cookie => cookie.startsWith('UQLspacesPreferredCampus='));

        if (!campusCookie) {
            return null;
        }

        const cookieValue = campusCookie.split('=').slice(1).join('=');
        return cookieValue ? decodeURIComponent(cookieValue) : /* istanbul ignore next */ null;
    }, [cookies?.UQLspacesPreferredCampus]);

    const correctedCampusId = useCallback(
        campusId => {
            const normalizedCampusId = Number(campusId);
            if (normalizedCampusId === ALL_CAMPUSES_ID) {
                return ALL_CAMPUSES_ID;
            }
            // Guard only - likely never used
            /* istanbul ignore next */
            if (!Number.isFinite(normalizedCampusId) || normalizedCampusId <= 0) {
                return ALL_CAMPUSES_ID;
            }
            if (!campusList?.length) {
                return ALL_CAMPUSES_ID;
            }
            return campusList?.find(c => c.campus_id === normalizedCampusId) ? normalizedCampusId : ALL_CAMPUSES_ID;
        },
        [campusList],
    );
    const getCampusInitialState = React.useCallback(() => {
        const persistedLiveState = getPersistedJourneyLiveFilterState();
        const persistedCampusId = Number(persistedLiveState?.selectedCampus);
        if (Number.isFinite(persistedCampusId) && persistedCampusId !== ALL_CAMPUSES_ID) {
            if (!campusList?.length) {
                return persistedCampusId;
            }
            return correctedCampusId(persistedCampusId);
        }

        const spacesPreferredCampus = getCampusCookieValue();
        if (typeof spacesPreferredCampus === 'string' && spacesPreferredCampus.trim() !== '') {
            const parsedCampusId = Number.parseInt(spacesPreferredCampus, 10);
            // Guard only - likely never used - this technically should be UNSET in this case.
            /* istanbul ignore next */
            if (Number.isNaN(parsedCampusId) || parsedCampusId === ALL_CAMPUSES_ID) {
                return ALL_CAMPUSES_ID;
            }
            return correctedCampusId(parsedCampusId);
        }
        return ALL_CAMPUSES_ID;
    }, [correctedCampusId, getCampusCookieValue, getPersistedJourneyLiveFilterState]);
    const [selectedCampus, setSelectedCampus] = React.useState(() => getCampusInitialState());
    const hasInitialisedCampusFromCookie = React.useRef(false);

    React.useEffect(() => {
        if (!campusList?.length || hasInitialisedCampusFromCookie.current) {
            return;
        }

        const campusIdFromStore = getCampusInitialState();
        const derivedCampusId = correctedCampusId(campusIdFromStore);
        if (selectedCampus !== derivedCampusId) {
            setSelectedCampus(derivedCampusId);
        }
        hasInitialisedCampusFromCookie.current = true;
    }, [campusList, correctedCampusId, getCampusInitialState, selectedCampus]);

    // based on https://stackoverflow.com/a/42234774
    // this isn't the formula I am used to, which has much more trig, but it seems good enough
    function getLatLngCentreOfCampus(spacesList, selectedCampusId) {
        function radiansToDegrees(rad) {
            return (rad * 180) / Math.PI;
        }
        function degreesToRadians(degr) {
            return (degr * Math.PI) / 180;
        }
        function formattedGeolocatedLocation(latitude, longitude, campusId, campusName) {
            const DUTTON_PARK_FLOOR_LEVEL = 6; // we only occupy level 6 at Dutton Park
            return {
                space_latitude: latitude,
                space_longitude: longitude,
                space_campus_id: campusId,
                space_campus_name: campusName,
                space_zlevel: campusName === CAMPUS_DUTTON_PARK ? DUTTON_PARK_FLOOR_LEVEL : null,
            };
        }

        const normalizedSelectedCampusId = Number(selectedCampusId);
        const fallbackCampusId =
            normalizedSelectedCampusId === ALL_CAMPUSES_ID ? FIRST_CAMPUS_ID : normalizedSelectedCampusId;
        const spacesListForCampus = spacesList?.filter(s => s.space_campus_id === fallbackCampusId);

        const buildingsOnCampus = Array.isArray(spacesListForCampus)
            ? Object.values(
                  // just get one location per building, to stop reweighting of space locations
                  spacesListForCampus.reduce(
                      (
                          acc,
                          {
                              space_building_name: spaceBuildingName,
                              space_building_number: spaceBuildingNumber,
                              space_latitude: spaceLatitude,
                              space_longitude: spaceLongitude,
                              space_campus_id: spaceCampusId,
                              space_campus_name: spaceCampusName,
                          },
                      ) => {
                          if (!acc[spaceBuildingNumber]) {
                              acc[spaceBuildingNumber] = {
                                  building_number: spaceBuildingNumber,
                                  building_name: spaceBuildingName,
                                  building_latitude: spaceLatitude,
                                  building_longitude: spaceLongitude,
                                  building_campus_id: spaceCampusId,
                                  building_campus_name: spaceCampusName,
                              };
                          }
                          return acc;
                      },
                      {},
                  ),
              )
            : [];

        if (!Array.isArray(buildingsOnCampus) || buildingsOnCampus.length === 0) {
            // this is probably unreachable - there cant be no buildings at this point
            return null;
        }

        if (buildingsOnCampus.length === 1) {
            return formattedGeolocatedLocation(
                buildingsOnCampus.at(0).building_latitude,
                buildingsOnCampus.at(0).building_longitude,
                buildingsOnCampus.at(0).building_campus_id,
                buildingsOnCampus.at(0).building_campus_name,
            );
        }

        let X = 0.0;
        let Y = 0.0;
        let Z = 0.0;

        buildingsOnCampus?.map(building => {
            const lat = degreesToRadians(building.building_latitude);
            const lon = degreesToRadians(building.building_longitude);

            const a = Math.cos(lat) * Math.cos(lon);
            const b = Math.cos(lat) * Math.sin(lon);
            const c = Math.sin(lat);

            X += a;
            Y += b;
            Z += c;
        });

        const numberOfCoords = buildingsOnCampus.length;
        X /= numberOfCoords;
        Y /= numberOfCoords;
        Z /= numberOfCoords;

        const lon = Math.atan2(Y, X);
        const hyp = Math.sqrt(X * X + Y * Y);
        const lat = Math.atan2(Z, hyp);

        return formattedGeolocatedLocation(
            radiansToDegrees(lat),
            radiansToDegrees(lon),
            fallbackCampusId,
            buildingsOnCampus.at(0).building_campus_name,
        );
    }

    const hasUserOverriddenCampusSelectionRef = React.useRef(false);
    const lastPersistedCampusIdRef = React.useRef(null);

    const persistCampusPreference = useCallback(
        campusSelection => {
            const normalizedCampusSelection = correctedCampusId(campusSelection);
            if (lastPersistedCampusIdRef.current === normalizedCampusSelection) {
                return;
            }

            lastPersistedCampusIdRef.current = normalizedCampusSelection;

            if (normalizedCampusSelection === ALL_CAMPUSES_ID) {
                removeCookie('UQLspacesPreferredCampus', { path: '/' });
                return;
            }

            const current = new Date();
            const nextYear = new Date();
            nextYear.setFullYear(current.getFullYear() + 1);
            setCookie('UQLspacesPreferredCampus', normalizedCampusSelection, { expires: nextYear, path: '/' });
        },
        [correctedCampusId, removeCookie, setCookie],
    );

    React.useEffect(() => {
        if (!hasInitialisedCampusFromCookie.current || !hasUserOverriddenCampusSelectionRef.current) {
            return;
        }

        persistCampusPreference(selectedCampus);
    }, [persistCampusPreference, selectedCampus]);

    const minimumSpaceCapacity = 1;
    const [capacityFilterValue, setCapacityFilterValue] = React.useState([]);
    const [maximumSpaceCapacity, setMaximumSpaceCapacity] = React.useState(50);

    const resetAllSpaceFilters = useCallback(() => {
        const resetFacilityTypes = (selectedFacilityTypes || /* istanbul ignore next */ []).map(filter => ({
            ...filter,
            selected: false,
            unselected: false,
        }));

        setSelectedFacilityTypes(resetFacilityTypes);
        setCapacityFilterValue([minimumSpaceCapacity, maximumSpaceCapacity]);
        setShowFavouriteSpacesOnly(false);
        /* istanbul ignore next */
        if (typeof window !== 'undefined') {
            const nextPersistedState = readJourneyLiveFilterState() || {
                ...(Number(selectedCampus) !== 0 ? /* istanbul ignore next */ { selectedCampus } : {}),
                ...(Number(selectedLibrary) !== 0 ? /* istanbul ignore next */ { selectedLibrary } : {}),
            };
            /* istanbul ignore else */
            if (nextPersistedState && typeof nextPersistedState === 'object') {
                delete nextPersistedState.capacityFilterValue;
                delete nextPersistedState.selectedFacilityTypes;
                delete nextPersistedState.showFavouriteSpacesOnly;

                const nextState = {
                    ...(Number(selectedCampus) !== 0 ? /* istanbul ignore next */ { selectedCampus } : {}),
                    ...(Number(selectedLibrary) !== 0 ? /* istanbul ignore next */ { selectedLibrary } : {}),
                };

                const persistedState = {
                    ...nextPersistedState,
                    ...nextState,
                };

                if (Object.keys(persistedState).length === 0) {
                    removeJourneyLiveFilterState();
                } else {
                    writeJourneyLiveFilterState(persistedState);
                }
            }

            writeJourneyViewState({ view: 'results', intentId: null, spaceId: null });
        }
    }, [
        maximumSpaceCapacity,
        minimumSpaceCapacity,
        selectedCampus,
        selectedLibrary,
        selectedFacilityTypes,
        setSelectedFacilityTypes,
    ]);

    const goToJourney = () => {
        const nextUrl = buildJourneyNavigationUrl({
            currentUrl: window.location.href,
            selectedFacilityTypes,
            selectedCampus,
            selectedLibrary,
            capacityFilterValue,
            showFavouriteSpacesOnly,
        });
        const clickContext = getSpacesClickContext({
            selectedCampus: correctedCampusId(selectedCampus),
            campusList,
            selectedLibrary,
            librariesForCampus,
            facilityTypeList,
            filteredFacilityTypeList,
            selectedFacilityTypes,
            capacityFilterValue,
            minimumSpaceCapacity,
            maximumSpaceCapacity,
            showFavouriteSpacesOnly,
        });
        trackSpacesNavigationClick({
            click_label: mapViewToggleLabel,
            click_class: 'spaces-view-list',
            click_url: nextUrl,
            click_space_name: null,
            ...clickContext,
        });
        window.location.assign(nextUrl);
    };

    React.useEffect(() => {
        const siteHeader = document.querySelector('uq-site-header');
        !!siteHeader &&
            !!breadcrumbs?.bookablespaces?.title &&
            siteHeader.setAttribute('secondleveltitle', breadcrumbs.bookablespaces.title);
        !!siteHeader &&
            !!breadcrumbs?.bookablespaces?.title &&
            siteHeader.setAttribute('secondLevelUrl', breadcrumbs.bookablespaces.pathname);
        actions.loadAllBookableSpacesRooms();
        if (weeklyHoursError === null && weeklyHoursLoading === null && weeklyHours === null) {
            actions.loadWeeklyHours();
        }
        if (facilityTypeListError === null && facilityTypeListLoading === null && facilityTypeList === null) {
            actions.loadAllFacilityTypes();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    React.useEffect(() => {
        if (isLoggedIn && spacesFavouritesList === null) {
            actions.loadSpacesFavourites();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isLoggedIn]);

    React.useEffect(() => {
        if (
            !bookableSpacesRoomListError &&
            !bookableSpacesRoomListLoading &&
            Array.isArray(bookableSpacesRoomList?.data?.locations) &&
            bookableSpacesRoomList.data.locations.length > 0
        ) {
            // the space with the highest capacity
            const spaceMaxCapacity = bookableSpacesRoomList.data.locations.reduce(function findMax(
                highestCapacity,
                current,
            ) {
                if (
                    typeof current.space_capacity !== 'number' ||
                    (highestCapacity && highestCapacity.space_capacity >= current.space_capacity)
                ) {
                    return highestCapacity;
                }
                return current;
            }, null);
            const calculatedMaxCapaity = spaceMaxCapacity?.space_capacity ?? minimumSpaceCapacity;
            setMaximumSpaceCapacity(calculatedMaxCapaity);
            if (!Array.isArray(capacityFilterValue) || capacityFilterValue.length === 0) {
                setCapacityFilterValue([minimumSpaceCapacity, calculatedMaxCapaity]);
            }

            const currentCampusList = Object.values(
                bookableSpacesRoomList?.data?.locations?.reduce(
                    (
                        acc,
                        {
                            space_campus_id: spaceCampusId,
                            space_campus_name: spaceCampusName,
                            space_campus_number: spaceCampusNumber,
                        },
                    ) => {
                        if (!acc[spaceCampusId]) {
                            acc[spaceCampusId] = {
                                campus_id: spaceCampusId,
                                campus_number: spaceCampusNumber,
                                campus_name: spaceCampusName,
                                campus_space_count: 0,
                            };
                        }
                        acc[spaceCampusId].campus_space_count++;
                        return acc;
                    },
                    {},
                ),
            );
            setCampusList(currentCampusList);

            // build list for library selector
            // get libraries on this campus, one entry per library (not per space)
            const currentLibraryList = Object.values(
                bookableSpacesRoomList?.data?.locations?.reduce(
                    (
                        acc,
                        {
                            space_campus_id: spaceCampusId,
                            space_library_id: spaceLibraryId,
                            space_library_name: spaceLibraryName,
                        },
                    ) => {
                        const shouldIncludeLibraryForCurrentCampus =
                            selectedCampus === ALL_CAMPUSES_ID || spaceCampusId === selectedCampus;

                        if (shouldIncludeLibraryForCurrentCampus) {
                            if (!acc[spaceLibraryId]) {
                                acc[spaceLibraryId] = {
                                    library_id: spaceLibraryId,
                                    library_name: spaceLibraryName,
                                    library_space_count: 0,
                                };
                            }
                            acc[spaceLibraryId].library_space_count++;
                        }
                        return acc;
                    },
                    {},
                ),
            );
            // add an 'all' option
            currentLibraryList?.length > 0 &&
                currentLibraryList.unshift({
                    library_id: ALL_LIBRARIES_ID,
                    library_name: 'All libraries',
                    library_space_count: 0,
                });
            currentLibraryList?.length > 0 && setCampusLibraryList(currentLibraryList);
        }
    }, [
        selectedCampus,
        bookableSpacesRoomList,
        bookableSpacesRoomListError,
        bookableSpacesRoomListLoading,
        capacityFilterValue,
    ]);

    function showSpace(space, facilityTypeToGroup, selectedFacilityTypes, selectedCurrentCampus, selectedLibrary) {
        // Guard - space draft mode wont show a space.
        /* istanbul ignore next */
        if (space?.space_draftmode) {
            return false;
        }

        if (showFavouriteSpacesOnly && isLoggedIn) {
            const isFavouriteSpace = (spacesFavouritesList || /* istanbul ignore next */ []).some(
                favourite => String(favourite?.space_id) === String(space?.space_id),
            );
            if (!isFavouriteSpace) {
                return false;
            }
        }

        if (selectedCurrentCampus !== ALL_CAMPUSES_ID && space.space_campus_id !== selectedCurrentCampus) {
            return false;
        }

        if (!!selectedLibrary && space.space_library_id !== selectedLibrary) {
            return false;
        }

        const spaceFacilityTypes = space?.facility_types?.map(item => item?.facility_type_id);

        // Create a map of facility_type_id to group_id for quick lookup
        // Group selected filters by their facility type group
        const selectedFiltersByGroup = {};
        const rejectedFilters = [];

        selectedFacilityTypes?.forEach(filter => {
            if (!filter?.selected) {
                if (filter?.unselected) {
                    rejectedFilters?.push(filter?.facility_type_id);
                }
                return;
            }

            const isSpecialFilter =
                Number(filter?.facility_type_id) === FILTER_BOOKABLE_TYPE_ID ||
                Number(filter?.facility_type_id) === FILTER_CAPACITY_TYPE_ID ||
                filter?.facility_special_action === FILTER_BOOKABLE_ACTION_NAME ||
                filter?.facility_special_action === FILTER_SPACE_CAPACITY_ACTION_NAME ||
                filter?.facility_special_action === FILTER_CURRENTLY_OPEN_ACTION_NAME;

            if (isSpecialFilter) {
                return;
            }

            const groupId = facilityTypeToGroup[filter?.facility_type_id] ?? filter?.facility_type_group_id;
            /* istanbul ignore else */
            if (groupId !== null && groupId !== undefined) {
                if (!selectedFiltersByGroup[groupId]) {
                    selectedFiltersByGroup[groupId] = [];
                }
                selectedFiltersByGroup[groupId].push(filter?.facility_type_id);
            }
        });

        // check if space should be excluded due to rejected facility types
        if (rejectedFilters?.length > 0) {
            const hasRejectedFacility = rejectedFilters?.some(rejectedId => {
                return spaceFacilityTypes?.includes(rejectedId);
            });
            /* istanbul ignore else */
            if (hasRejectedFacility) {
                return false;
            }
        }

        const hasBookableFilterSelected = (selectedFacilityTypes || /* istanbul ignore next */ []).some(filter => {
            if (!filter?.selected) {
                return false;
            }

            return (
                Number(filter?.facility_type_id) === FILTER_BOOKABLE_TYPE_ID ||
                filter?.facility_special_action === FILTER_BOOKABLE_ACTION_NAME
            );
        });
        const hasCapacityFilterSelected = (selectedFacilityTypes || /* istanbul ignore next */ []).some(filter => {
            if (!filter?.selected) {
                return false;
            }

            return (
                Number(filter?.facility_type_id) === FILTER_CAPACITY_TYPE_ID ||
                filter?.facility_special_action === FILTER_SPACE_CAPACITY_ACTION_NAME
            );
        });
        const hasCurrentlyOpenFilterSelected = (selectedFacilityTypes || /* istanbul ignore next */ []).some(filter => {
            if (!filter?.selected) {
                return false;
            }

            return filter?.facility_special_action === FILTER_CURRENTLY_OPEN_ACTION_NAME;
        });

        if (hasBookableFilterSelected && !isBookable(space)) {
            return false;
        }

        if (hasCapacityFilterSelected) {
            const capacityMatches = matchesCapacityFilter({
                space,
                capacityFilterValue,
                minimumSpaceCapacity,
                maximumSpaceCapacity,
                hasBookableFilterSelected,
            });
            if (!capacityMatches) {
                return false;
            }
        }

        const visibleOutage = getVisibleSpaceOutage(space?.space_outages);
        if (hasCurrentlyOpenFilterSelected) {
            if (visibleOutage?.status === 'Current') {
                return false;
            }
            if (!isSpaceCurrentlyOpen(space, weeklyHours)) {
                return false;
            }
        }

        // If no inclusion filters are selected, show all spaces (that haven't been rejected)
        if (Object.keys(selectedFiltersByGroup)?.length === 0) {
            return true;
        }

        // AND between groups
        /* istanbul ignore else */
        for (const groupId in selectedFiltersByGroup) {
            /* istanbul ignore else */
            if (Object.hasOwn(selectedFiltersByGroup, groupId)) {
                const selectedFiltersInGroup = selectedFiltersByGroup[groupId];

                const hasMatchInGroup = selectedFiltersInGroup?.some(filterId =>
                    spaceFacilityTypes?.includes(filterId),
                );

                if (!hasMatchInGroup) {
                    return false;
                }
            }
        }
        return true;
    }

    const nextFacilityTypeId = filteredFacilityTypeList => {
        return (
            Math.max(...filteredFacilityTypeList?.data?.facility_type_groups?.map(g => g?.facility_type_group_id)) + 1
        );
    };
    const getFilteredFacilityTypeList = useCallback(
        (bookableSpacesRoomList, facilityTypeList) => {
            // get a list of the filters used in spaces
            const campusFilterValue = correctedCampusId(selectedCampus);
            const isAllCampusesSelected = campusFilterValue === ALL_CAMPUSES_ID;
            const spaceFilters = bookableSpacesRoomList?.data?.locations
                ?.filter(space => isAllCampusesSelected || space.space_campus_id === campusFilterValue)
                ?.flatMap(space => space?.facility_types || [])
                ?.map(facilityType => facilityType?.facility_type_id);
            const spaceFiltersSet = new Set(spaceFilters);

            // filter facility types so we only show the checkboxes where there is an associated space
            // (this will remove the group completely if it has no shown checkboxes)
            const filteredFacilityTypeList = {
                ...facilityTypeList,
                data: {
                    ...facilityTypeList?.data,
                    facility_type_groups: facilityTypeList?.data?.facility_type_groups
                        ?.map(group => ({
                            ...group,
                            facility_type_children: (
                                group?.facility_type_children || /* istanbul ignore next */ []
                            )?.filter(child => {
                                const isHiddenInPublicFilterList =
                                    child?.hide_in_public_filter_list === true ||
                                    child?.hide_in_public_filter_list === 1 ||
                                    child?.hide_in_public_filter_list === '1';
                                const displayOn = normalizeFilterDisplayOn(child?.filter_display_on);
                                const isVisibleInCurrentView =
                                    displayOn === FILTER_DISPLAY_ON_BOTH ||
                                    (useJourneyExperience && displayOn === FILTER_DISPLAY_ON_SIMPLE) ||
                                    (!useJourneyExperience && displayOn === FILTER_DISPLAY_ON_MAP);
                                return (
                                    spaceFiltersSet?.has(child?.facility_type_id) &&
                                    !isHiddenInPublicFilterList &&
                                    isVisibleInCurrentView
                                );
                            }),
                        }))
                        ?.filter(group => group?.facility_type_children?.length > 0),
                },
            };

            // manually add filters
            const filterCapacityFacilityType = filteredFacilityTypeList?.data?.facility_type_groups && {
                facility_type_group_id: nextFacilityTypeId(filteredFacilityTypeList),
                facility_type_group_name: FACILITY_TYPE_NAME_AVAILABILITY,
                facility_type_group_order: -998, // force to second in list
                facility_type_group_loads_open: 1,
                facility_type_group_type: 'choose-many',
                filterType: FACILITY_TYPE_CHECKBOX, // what sort of filter is this? checkbox and slider available
                facility_type_children: [
                    {
                        facility_type_id: 9001, // must be unique!
                        facility_type_name: 'Currently open',
                        facility_special_action: FILTER_CURRENTLY_OPEN_ACTION_NAME,
                        facility_type: FACILITY_TYPE_CHECKBOX,
                        filter_display_on: FILTER_DISPLAY_ON_BOTH,
                    },
                    {
                        facility_type_id: FILTER_BOOKABLE_TYPE_ID, // must be unique!
                        facility_type_name: 'Bookable',
                        facility_special_action: FILTER_BOOKABLE_ACTION_NAME,
                        facility_type: FACILITY_TYPE_CHECKBOX,
                        filter_display_on: FILTER_DISPLAY_ON_BOTH,
                    },
                    {
                        facility_type_id: FILTER_CAPACITY_TYPE_ID, // must be unique!
                        facility_type_name: 'Space capacity',
                        facility_special_action: FILTER_SPACE_CAPACITY_ACTION_NAME,
                        facility_type: FACILITY_TYPE_SLIDER,
                        filter_display_on: FILTER_DISPLAY_ON_BOTH,
                    },
                ],
            };
            filteredFacilityTypeList?.data?.facility_type_groups?.push(filterCapacityFacilityType);

            return filteredFacilityTypeList;
        },
        [correctedCampusId, selectedCampus, useJourneyExperience],
    );
    const filteredFacilityTypeList = React.useMemo(
        () => getFilteredFacilityTypeList(bookableSpacesRoomList, facilityTypeList),
        [bookableSpacesRoomList, facilityTypeList, getFilteredFacilityTypeList],
    );

    const hasHydratedFilterStateRef = React.useRef(false);

    const getAppliedFacilityFilters = React.useCallback(() => {
        return (selectedFacilityTypes || /* istanbul ignore next */ []).reduce((acc, filter) => {
            if (!filter?.selected) {
                return acc;
            }

            acc.push({
                facility_type_group_id: filter?.facility_type_group_id,
                facility_type_id: filter?.facility_type_id,
                selected: true,
                facility_special_action: filter?.facility_special_action,
            });
            return acc;
        }, []);
    }, [selectedFacilityTypes]);

    const persistLiveFilterState = React.useCallback(
        (nextSelectedFacilityTypes, nextSelectedCampusParam, nextSelectedLibraryParam) => {
            /* istanbul ignore next */
            const nextSelectedCampus = nextSelectedCampusParam ?? selectedCampus;
            /* istanbul ignore next */
            const nextSelectedLibrary = nextSelectedLibraryParam ?? selectedLibrary;

            // Guard clause for environments without browser storage.
            /* istanbul ignore next */
            if (typeof window === 'undefined') {
                return;
            }

            const rawFacilityTypes = nextSelectedFacilityTypes || /* istanbul ignore next */ [];
            const appliedFacilityFilters = rawFacilityTypes.reduce((acc, filter) => {
                // Guard clause for unselected facility filters
                /* istanbul ignore next */
                if (!filter?.selected) {
                    return acc;
                }

                acc.push({
                    facility_type_group_id: filter?.facility_type_group_id,
                    facility_type_id: filter?.facility_type_id,
                    selected: true,
                    facility_special_action: filter?.facility_special_action,
                });
                return acc;
            }, []);

            const normalizedCampusId = Number(nextSelectedCampus);
            const normalizedLibraryId = Number(nextSelectedLibrary);
            const hasAppliedCampusFilter =
                Number.isFinite(normalizedCampusId) && normalizedCampusId !== ALL_CAMPUSES_ID;
            const hasAppliedLibraryFilter =
                Number.isFinite(normalizedLibraryId) && normalizedLibraryId !== ALL_LIBRARIES_ID;

            const hasCapacityRange = Array.isArray(capacityFilterValue) && capacityFilterValue.length >= 2;
            const hasAppliedCapacityFilter =
                hasCapacityRange &&
                (Number(capacityFilterValue[0]) !== Number(minimumSpaceCapacity) ||
                    Number(capacityFilterValue[1]) !== Number(maximumSpaceCapacity));
            const persistedCapacityFilterValue = hasAppliedCapacityFilter ? [...capacityFilterValue] : null;

            const hasAppliedFavouriteFilter = Boolean(showFavouriteSpacesOnly);

            let statePayload = {
                ...(appliedFacilityFilters.length > 0 ? { selectedFacilityTypes: appliedFacilityFilters } : {}),
                ...(hasAppliedCampusFilter ? { selectedCampus: normalizedCampusId } : {}),
                ...(hasAppliedLibraryFilter ? { selectedLibrary: normalizedLibraryId } : {}),
                ...(persistedCapacityFilterValue ? { capacityFilterValue: persistedCapacityFilterValue } : {}),
                ...(hasAppliedFavouriteFilter ? { showFavouriteSpacesOnly: true } : {}),
            };

            const existingState = readJourneyLiveFilterState();
            if (!hasAppliedCapacityFilter && existingState) {
                if (Object.prototype.hasOwnProperty.call(existingState, 'capacityFilterValue')) {
                    delete existingState.capacityFilterValue;
                    statePayload = {
                        ...existingState,
                        ...statePayload,
                    };
                }
            }

            if (Object.keys(statePayload).length === 0) {
                removeJourneyLiveFilterState();
                return;
            }

            writeJourneyLiveFilterState(statePayload);
        },
        [
            ALL_CAMPUSES_ID,
            ALL_LIBRARIES_ID,
            capacityFilterValue,
            maximumSpaceCapacity,
            minimumSpaceCapacity,
            selectedCampus,
            selectedLibrary,
            showFavouriteSpacesOnly,
        ],
    );

    React.useEffect(() => {
        // Guard clause for environments without a browser storage backend.
        /* istanbul ignore next */
        if (hasHydratedFilterStateRef.current || typeof window === 'undefined') {
            return;
        }

        const persistedState = readJourneyLiveFilterState();
        if (!persistedState) {
            hasHydratedFilterStateRef.current = true;
            return;
        }

        // Only proceed if facility type list is loaded
        if (
            !Array.isArray(filteredFacilityTypeList?.data?.facility_type_groups) ||
            filteredFacilityTypeList.data.facility_type_groups.length === 0
        ) {
            return;
        }

        const flatFacilityTypeList = getFlatFacilityTypeList(filteredFacilityTypeList);

        try {
            const parsedState = persistedState;

            if (Number.isFinite(Number(parsedState?.selectedCampus))) {
                setSelectedCampus(Number(parsedState.selectedCampus));
            }
            if (Number.isFinite(Number(parsedState?.selectedLibrary))) {
                setSelectedLibrary(Number(parsedState.selectedLibrary));
            }

            const appliedFacilityFilters = Array.isArray(parsedState?.selectedFacilityTypes)
                ? parsedState.selectedFacilityTypes.filter(filter => filter?.selected)
                : [];

            if (
                appliedFacilityFilters.length > 0 &&
                Array.isArray(flatFacilityTypeList) &&
                flatFacilityTypeList.length > 0
            ) {
                setSelectedFacilityTypes(appliedFacilityFilters);
            }
            if (Array.isArray(parsedState?.capacityFilterValue) && parsedState.capacityFilterValue.length > 0) {
                setCapacityFilterValue(parsedState.capacityFilterValue);
            }
            setShowFavouriteSpacesOnly(parsedState?.showFavouriteSpacesOnly === true);
        } catch (error) {
            // Ignore malformed state and continue with defaults.
        } finally {
            hasHydratedFilterStateRef.current = true;
        }
    }, [
        filteredFacilityTypeList,
        setCapacityFilterValue,
        setSelectedCampus,
        setSelectedFacilityTypes,
        setSelectedLibrary,
        setShowFavouriteSpacesOnly,
    ]);

    React.useEffect(() => {
        // Guard clause for environments without browser storage.
        /* istanbul ignore next */
        if (!hasHydratedFilterStateRef.current || typeof window === 'undefined') {
            return;
        }

        persistLiveFilterState(getAppliedFacilityFilters(), selectedCampus, selectedLibrary);
    }, [
        capacityFilterValue,
        getAppliedFacilityFilters,
        persistLiveFilterState,
        selectedCampus,
        selectedFacilityTypes,
        selectedLibrary,
        showFavouriteSpacesOnly,
    ]);

    React.useEffect(() => {
        const scrollContainer = document.getElementById('content-container');
        const updateFilterTogglePosition = () => {
            const footerNode = document.getElementById('full-footer-block');
            if (!footerNode) {
                footerIsVisibleRef.current = false;
                setShouldStickFilterToggle(true);
                return;
            }

            const footerRect = footerNode.getBoundingClientRect();
            const footerIsVisible = footerRect.bottom > 0 && footerRect.top < window.innerHeight;
            if (footerIsVisible && !footerIsVisibleRef.current) {
                const toggleRect = filterToggleRef.current?.getBoundingClientRect();
                const wrapperRect = spacesWrapperRef.current?.getBoundingClientRect();
                if (toggleRect && wrapperRect) {
                    setFilterToggleFlowStyle({
                        position: 'absolute',
                        top: `${toggleRect.top - wrapperRect.top}px`,
                        left: `${toggleRect.left - wrapperRect.left}px`,
                        transform: 'none',
                    });
                }
            } else if (!footerIsVisible && footerIsVisibleRef.current) {
                setFilterToggleFlowStyle(null);
            }
            footerIsVisibleRef.current = footerIsVisible;
            setShouldStickFilterToggle(!footerIsVisible);
        };

        updateFilterTogglePosition();
        window.addEventListener('scroll', updateFilterTogglePosition, { passive: true });
        scrollContainer?.addEventListener('scroll', updateFilterTogglePosition, { passive: true });
        window.addEventListener('resize', updateFilterTogglePosition);

        return () => {
            window.removeEventListener('scroll', updateFilterTogglePosition);
            scrollContainer?.removeEventListener('scroll', updateFilterTogglePosition);
            window.removeEventListener('resize', updateFilterTogglePosition);
        };
    }, [bookableSpacesRoomListLoading, isMobileView]);

    const getCurrentSpacesClickContext = () =>
        getSpacesClickContext({
            selectedCampus: correctedCampusId(selectedCampus),
            campusList,
            selectedLibrary,
            librariesForCampus,
            facilityTypeList,
            filteredFacilityTypeList,
            selectedFacilityTypes,
            capacityFilterValue,
            minimumSpaceCapacity,
            maximumSpaceCapacity,
            showFavouriteSpacesOnly,
        });
    const toggleFilterPopupVisibility = () => {
        const isExpanded = !showFilterSelectorPopup;
        const clickLabel = isExpanded ? 'Show filters' : 'Hide filters';
        trackSpacesFilterGroupToggle({
            isExpanded,
            filterName: clickLabel,
            clickClass: isExpanded ? 'spaces-filter-show-button' : 'spaces-filter-hide-button',
            clickContext: getCurrentSpacesClickContext(),
        });
        setShowFilterSelectorPopup(isExpanded);
    };
    const toggleSpacesListPopupVisibility = () => {
        const isExpanded = !showSpacesSelectorPopup;
        const clickLabel = isExpanded ? 'Show spaces list' : 'Hide spaces list';
        trackSpacesNavigationClick({
            click_action: isExpanded ? 'expand' : 'collapse',
            click_label: clickLabel,
            click_class: 'spaces-open-spaces-list-button',
            click_url: null,
            ...getCurrentSpacesClickContext(),
        });
        setShowSpacesSelectorPopup(isExpanded);
    };

    const [liveMapCentre, setLiveMapCentre] = React.useState(() =>
        getLatLngCentreOfCampus(bookableSpacesRoomList?.data?.locations, correctedCampusId(selectedCampus)),
    );

    const handleCampusSelection = e => {
        const campusId = Number(e?.target?.value);
        if (Number.isNaN(campusId)) {
            return;
        }
        hasUserOverriddenCampusSelectionRef.current = true;
        setSelectedCampus(campusId);

        setSelectedLibrary(ALL_LIBRARIES_ID); // clear the library on changing campus

        setExpandedSpaceId(null);
        persistCampusPreference(campusId);

        const locationOfCentreOfCampus = getLatLngCentreOfCampus(bookableSpacesRoomList?.data?.locations, campusId);
        /* istanbul ignore else */
        if (locationOfCentreOfCampus) {
            setLiveMapCentre(locationOfCentreOfCampus);
            mapRef.current?.flyToSpace(locationOfCentreOfCampus);
        }
    };

    const handleLibrarySelection = e => {
        const libraryId = Number(e?.target?.value);
        if (Number.isNaN(libraryId)) {
            return;
        }
        hasUserOverriddenCampusSelectionRef.current = true;
        setSelectedLibrary(libraryId);

        if (libraryId === ALL_LIBRARIES_ID) {
            // all libraries chosen
            const locationOfCentreOfCampus = getLatLngCentreOfCampus(
                bookableSpacesRoomList?.data?.locations,
                selectedCampus,
            );
            !!locationOfCentreOfCampus && mapRef.current?.flyToSpace(locationOfCentreOfCampus);
        } else {
            // particular library chosen
            const libraryDetails = bookableSpacesRoomList?.data?.locations?.find(s => s.space_library_id === libraryId);
            !!libraryDetails && mapRef.current?.flyToSpace(libraryDetails, ZOOM_IN_TO_LIBRARY);
        }
    };

    const trackCampusFilterSelection = (event, testId) => {
        const campusId = Number(event?.target?.value);
        if (Number.isNaN(campusId)) {
            return;
        }

        const campusName =
            campusId === ALL_CAMPUSES_ID
                ? 'All campuses'
                : campusList.find(campus => Number(campus.campus_id) === campusId)?.campus_name || String(campusId);
        trackSpacesFilterSelection({
            filterName: 'Campus',
            selection: campusName,
            clickClass: testId || 'filter-by-campus',
            clickContext: getSpacesClickContext({
                selectedCampus: campusId,
                campusList,
                selectedLibrary: ALL_LIBRARIES_ID,
                librariesForCampus,
                facilityTypeList,
                filteredFacilityTypeList,
                selectedFacilityTypes,
                capacityFilterValue,
                minimumSpaceCapacity,
                maximumSpaceCapacity,
                showFavouriteSpacesOnly,
            }),
        });
    };

    const trackLibraryFilterSelection = (event, testId) => {
        const libraryId = Number(event?.target?.value);
        if (Number.isNaN(libraryId)) {
            return;
        }

        const libraryName =
            libraryId === ALL_LIBRARIES_ID
                ? 'All libraries'
                : librariesForCampus?.find(library => Number(library.library_id) === libraryId)?.library_name ||
                  String(libraryId);
        trackSpacesFilterSelection({
            filterName: 'Library',
            selection: libraryName,
            clickClass: testId || 'filter-by-library',
            clickContext: getSpacesClickContext({
                selectedCampus: correctedCampusId(selectedCampus),
                campusList,
                selectedLibrary: libraryId,
                librariesForCampus,
                facilityTypeList,
                filteredFacilityTypeList,
                selectedFacilityTypes,
                capacityFilterValue,
                minimumSpaceCapacity,
                maximumSpaceCapacity,
                showFavouriteSpacesOnly,
            }),
        });
    };

    React.useEffect(() => {
        const campusId = correctedCampusId(selectedCampus);

        if (campusId === ALL_CAMPUSES_ID) {
            const defaultCampusCentre = getLatLngCentreOfCampus(
                bookableSpacesRoomList?.data?.locations,
                FIRST_CAMPUS_ID,
            );
            if (!defaultCampusCentre) {
                return;
            }

            setLiveMapCentre(current => {
                if (
                    current &&
                    Number(current.space_latitude) === Number(defaultCampusCentre.space_latitude) &&
                    Number(current.space_longitude) === Number(defaultCampusCentre.space_longitude) &&
                    Number(current.space_campus_id) === Number(defaultCampusCentre.space_campus_id)
                ) {
                    return current;
                }
                return defaultCampusCentre;
            });
            return;
        }

        const currentCampusCentre = getLatLngCentreOfCampus(bookableSpacesRoomList?.data?.locations, campusId);
        // Guard clause for no campus centre
        /* istanbul ignore next */
        if (!currentCampusCentre) {
            return;
        }

        setLiveMapCentre(current => {
            if (
                current &&
                Number(current.space_latitude) === Number(currentCampusCentre.space_latitude) &&
                Number(current.space_longitude) === Number(currentCampusCentre.space_longitude) &&
                Number(current.space_campus_id) === Number(currentCampusCentre.space_campus_id)
            ) {
                return current;
            }
            return currentCampusCentre;
        });
    }, [bookableSpacesRoomList?.data?.locations, correctedCampusId, selectedCampus]);

    const activeMapCentre = liveMapCentre;

    const campusDistanceLookup = React.useMemo(() => {
        const campusCoordinates = {};
        (bookableSpacesRoomList?.data?.locations || []).forEach(space => {
            const campusName = space?.space_campus_name;
            const latitude = Number(space?.space_latitude);
            const longitude = Number(space?.space_longitude);
            // Guard clause for invalid campus coordinates
            /* istanbul ignore next */
            if (!campusName || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
                return;
            }
            if (!campusCoordinates[campusName]) {
                campusCoordinates[campusName] = { latitudeTotal: 0, longitudeTotal: 0, count: 0 };
            }
            campusCoordinates[campusName].latitudeTotal += latitude;
            campusCoordinates[campusName].longitudeTotal += longitude;
            campusCoordinates[campusName].count += 1;
        });

        return Object.fromEntries(
            Object.entries(campusCoordinates).map(([campusName, values]) => [
                campusName,
                {
                    space_latitude: values.latitudeTotal / values.count,
                    space_longitude: values.longitudeTotal / values.count,
                },
            ]),
        );
    }, [bookableSpacesRoomList?.data?.locations]);

    const getCampusDistanceKm = React.useCallback(
        (campusName, referencePoint) => {
            if (!referencePoint) {
                return Number.MAX_SAFE_INTEGER;
            }

            const campusPoint = campusDistanceLookup[campusName];
            // Guard clause for missing campus coordinates
            /* istanbul ignore next */
            if (!campusPoint) {
                return Number.MAX_SAFE_INTEGER;
            }

            const toRadians = degrees => (degrees * Math.PI) / 180;
            const latDelta = toRadians(campusPoint.space_latitude - referencePoint.space_latitude);
            const lonDelta = toRadians(campusPoint.space_longitude - referencePoint.space_longitude);
            const a =
                Math.sin(latDelta / 2) * Math.sin(latDelta / 2) +
                Math.cos(toRadians(referencePoint.space_latitude)) *
                    Math.cos(toRadians(campusPoint.space_latitude)) *
                    Math.sin(lonDelta / 2) *
                    Math.sin(lonDelta / 2);
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            return 6371 * c;
        },
        [campusDistanceLookup],
    );

    // Memoize so that MazeMaps state changes (isMazeMapScriptReady, isMazeMapReady, mapContainer)
    // don't cause SidebarSpacesList to receive a new array reference and re-render unnecessarily.
    const sortedSpaceLocations = React.useMemo(() => {
        const allFilterTypes = {};
        getFilteredFacilityTypeList(bookableSpacesRoomList, facilityTypeList)?.data?.facility_type_groups?.forEach(
            group => {
                group?.facility_type_children?.forEach(child => {
                    allFilterTypes[child?.facility_type_id] = group?.facility_type_group_id;
                });
            },
        );
        const filtered = bookableSpacesRoomList?.data?.locations?.filter(space =>
            showSpace(space, allFilterTypes, selectedFacilityTypes, correctedCampusId(selectedCampus), selectedLibrary),
        );
        if (!filtered) return filtered;
        return [...filtered].sort((a, b) => {
            const aFav = spacesFavouritesList?.some(fav => fav.space_id === a?.space_id);
            const bFav = spacesFavouritesList?.some(fav => fav.space_id === b?.space_id);
            if (aFav && !bFav) return -1;
            if (!aFav && bFav) return 1;

            const fallbackCampusPriority = {
                'St Lucia': 0,
                'Dutton Park': 1,
                Herston: 2,
                Gatton: 3,
            };

            const aCampusDistance = getCampusDistanceKm(a?.space_campus_name, activeMapCentre);
            const bCampusDistance = getCampusDistanceKm(b?.space_campus_name, activeMapCentre);

            const aCampusOrder = fallbackCampusPriority[a?.space_campus_name] ?? Number.MAX_SAFE_INTEGER;
            const bCampusOrder = fallbackCampusPriority[b?.space_campus_name] ?? Number.MAX_SAFE_INTEGER;

            const aSortValue = Number.isFinite(aCampusDistance)
                ? aCampusDistance
                : /* istanbul ignore next */ aCampusOrder;
            const bSortValue = Number.isFinite(bCampusDistance)
                ? bCampusDistance
                : /* istanbul ignore next */ bCampusOrder;

            if (aSortValue !== bSortValue) {
                return aSortValue - bSortValue;
            }

            return aCampusOrder - bCampusOrder;
        });
        // capacityFilterValue is read inside showSpace via closure; include it so the list
        // recomputes when the slider changes even though it is not a direct parameter.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        bookableSpacesRoomList,
        facilityTypeList,
        selectedFacilityTypes,
        capacityFilterValue,
        spacesFavouritesList,
        selectedCampus,
        selectedLibrary,
        showFavouriteSpacesOnly,
        isLoggedIn,
        activeMapCentre,
        getCampusDistanceKm,
    ]);

    React.useEffect(() => {
        if (
            useJourneyExperience ||
            hasRestoredPersistedSpaceRef.current ||
            !isMapReady ||
            !sortedSpaceLocations?.length
        ) {
            return;
        }

        const savedSelectedSpaceId = getPersistedSelectedSpaceId();
        if (savedSelectedSpaceId === null) {
            hasRestoredPersistedSpaceRef.current = true;
            return;
        }

        const selectedSpace = sortedSpaceLocations.find(
            space => Number(space?.space_id) === Number(savedSelectedSpaceId),
        );

        if (!selectedSpace) {
            hasRestoredPersistedSpaceRef.current = true;
            /* istanbul ignore else */
            if (typeof window !== 'undefined' && window.localStorage) {
                window.localStorage.removeItem(BOOKABLE_SPACES_SELECTED_SPACE_STORAGE_KEY);
            }
            setExpandedSpaceId(null);
            return;
        }
        hasRestoredPersistedSpaceRef.current = true;
        /* istanbul ignore next */
        if (Number(expandedSpaceId) !== Number(savedSelectedSpaceId)) {
            // Guard only - likely never used
            /* istanbul ignore next */
            setExpandedSpaceId(Number(savedSelectedSpaceId));
        }

        mapRef.current?.flyToSpace(selectedSpace, ZOOM_IN_TO_LIBRARY);
    }, [
        BOOKABLE_SPACES_SELECTED_SPACE_STORAGE_KEY,
        expandedSpaceId,
        getPersistedSelectedSpaceId,
        isMapReady,
        sortedSpaceLocations,
        useJourneyExperience,
    ]);

    // const visibleSpacesCountBadge = () => {
    //     return sortedSpaceLocations?.length > 0 &&
    //         sortedSpaceLocations?.length < bookableSpacesRoomList?.data?.locations?.length ? (
    //         <Badge
    //             badgeContent={sortedSpaceLocations?.length}
    //             max={bookableSpacesRoomList?.data?.locations?.length}
    //             color="primary"
    //             style={{ marginRight: '0.3rem' }} // it tries to sit too far to the right
    //             data-testid="space-space-count"
    //         />
    //     ) : null;
    // };

    React.useEffect(() => {
        if (useJourneyExperience || !sortedSpaceLocations?.length || sortedSpaceLocations.length !== 1) {
            return;
        }

        const singleVisibleSpace = sortedSpaceLocations[0];
        if (!singleVisibleSpace || expandedSpaceId === singleVisibleSpace.space_id) {
            return;
        }

        const tryAutoSelect = attempt => {
            if (isMapReady && typeof mapRef.current?.flyToSpace === 'function') {
                setExpandedSpaceId(singleVisibleSpace.space_id);
                handleSpaceSelect(singleVisibleSpace);
                return;
            }

            if (attempt < 8) {
                window.setTimeout(() => tryAutoSelect(attempt + 1), 100);
            }
        };

        tryAutoSelect(0);
    }, [sortedSpaceLocations, expandedSpaceId, useJourneyExperience, isMapReady, handleSpaceSelect]);

    const handleMarkerClick = (e, space) => {
        const eventToStop = e?.originalEvent ?? e;
        eventToStop?.stopPropagation?.();
        eventToStop?.preventDefault?.();

        selectSpace(space);

        const spaceElement = document.getElementById(`space-${space?.space_id}`);
        !!spaceElement && spaceElement?.focus();
    };

    const hasActiveCapacityFilter =
        Array.isArray(capacityFilterValue) &&
        capacityFilterValue.length === 2 &&
        (Number(capacityFilterValue[0]) !== Number(minimumSpaceCapacity) ||
            Number(capacityFilterValue[1]) !== Number(maximumSpaceCapacity));
    const activeSelectedFacilityTypes = (
        getActiveSelectedFacilityTypes(selectedFacilityTypes) || /* istanbul ignore next */ []
    ).filter(
        filter =>
            Number(filter?.facility_type_id) !== FILTER_CAPACITY_TYPE_ID &&
            filter?.facility_special_action !== FILTER_SPACE_CAPACITY_ACTION_NAME,
    );
    const activeFilterCount =
        (activeSelectedFacilityTypes?.length || 0) +
        (showFavouriteSpacesOnly ? 1 : 0) +
        (hasActiveCapacityFilter ? 1 : 0);
    const handleFavouriteToggleClick = React.useCallback(
        (event, { bookableSpace, isFavourite }) => {
            const button = event.currentTarget;
            const clickContext = getSpacesClickContext({
                selectedCampus: correctedCampusId(selectedCampus),
                campusList,
                selectedLibrary,
                librariesForCampus,
                facilityTypeList,
                filteredFacilityTypeList,
                selectedFacilityTypes,
                capacityFilterValue,
                minimumSpaceCapacity,
                maximumSpaceCapacity,
                showFavouriteSpacesOnly,
            });

            trackSpacesFavouriteClick({
                isFavourite,
                click_label: button.getAttribute('aria-label'),
                click_class: button.getAttribute('data-testid'),
                click_url: null,
                click_space_name: getSpacesSpaceName(bookableSpace),
                ...clickContext,
            });
        },
        [
            campusList,
            capacityFilterValue,
            correctedCampusId,
            facilityTypeList,
            filteredFacilityTypeList,
            librariesForCampus,
            maximumSpaceCapacity,
            minimumSpaceCapacity,
            selectedCampus,
            selectedFacilityTypes,
            selectedLibrary,
            showFavouriteSpacesOnly,
        ],
    );
    const handleSpaceExpandClick = React.useCallback(
        (event, bookableSpace) => {
            const title = event.currentTarget;
            const clickContext = getSpacesClickContext({
                selectedCampus: correctedCampusId(selectedCampus),
                campusList,
                selectedLibrary,
                librariesForCampus,
                facilityTypeList,
                filteredFacilityTypeList,
                selectedFacilityTypes,
                capacityFilterValue,
                minimumSpaceCapacity,
                maximumSpaceCapacity,
                showFavouriteSpacesOnly,
            });

            trackSpacesNavigationClick({
                click_category: 'space',
                click_action: 'expand',
                click_label:
                    title.getAttribute('aria-label') || title.textContent?.trim() || getSpacesSpaceName(bookableSpace),
                click_class: title.getAttribute('data-analytics-id'),
                click_url: null,
                click_space_name: getSpacesSpaceName(bookableSpace),
                ...clickContext,
            });
        },
        [
            campusList,
            capacityFilterValue,
            correctedCampusId,
            facilityTypeList,
            filteredFacilityTypeList,
            librariesForCampus,
            maximumSpaceCapacity,
            minimumSpaceCapacity,
            selectedCampus,
            selectedFacilityTypes,
            selectedLibrary,
            showFavouriteSpacesOnly,
        ],
    );
    const handleSpaceToggleClick = React.useCallback(
        (eventOrSpace, spaceOrShouldExpand, shouldExpand) => {
            if (!eventOrSpace?.currentTarget) {
                handleSpaceToggle(eventOrSpace, spaceOrShouldExpand);
                return;
            }
            const event = eventOrSpace;
            const space = spaceOrShouldExpand;
            const toggle = event.currentTarget;
            const clickContext = getSpacesClickContext({
                selectedCampus: correctedCampusId(selectedCampus),
                campusList,
                selectedLibrary,
                librariesForCampus,
                facilityTypeList,
                filteredFacilityTypeList,
                selectedFacilityTypes,
                capacityFilterValue,
                minimumSpaceCapacity,
                maximumSpaceCapacity,
                showFavouriteSpacesOnly,
            });

            trackSpacesNavigationClick({
                click_category: 'space',
                click_action: shouldExpand ? 'expand' : 'collapse',
                click_label:
                    toggle.getAttribute('aria-label') ||
                    toggle.textContent?.trim() ||
                    getSpacesSpaceName(space),
                click_class: toggle.getAttribute('data-analytics-id'),
                click_url: null,
                click_space_name: getSpacesSpaceName(space),
                ...clickContext,
            });
            handleSpaceToggle(space, shouldExpand);
        },
        [
            campusList,
            capacityFilterValue,
            correctedCampusId,
            facilityTypeList,
            filteredFacilityTypeList,
            handleSpaceToggle,
            librariesForCampus,
            maximumSpaceCapacity,
            minimumSpaceCapacity,
            selectedCampus,
            selectedFacilityTypes,
            selectedLibrary,
            showFavouriteSpacesOnly,
        ],
    );
    const handleSpaceDetailsClick = React.useCallback(
        (event, bookableSpace, detailUrl) => {
            const link = event.currentTarget;
            const clickContext = getSpacesClickContext({
                selectedCampus: correctedCampusId(selectedCampus),
                campusList,
                selectedLibrary,
                librariesForCampus,
                facilityTypeList,
                filteredFacilityTypeList,
                selectedFacilityTypes,
                capacityFilterValue,
                minimumSpaceCapacity,
                maximumSpaceCapacity,
                showFavouriteSpacesOnly,
            });
            const clickLabel = link.getAttribute('aria-label') || getSpacesSpaceName(bookableSpace) || 'Unnamed space';

            trackSpacesSpaceNavigationClick({
                space: bookableSpace,
                clickLabel,
                clickClass: link.getAttribute('data-analytics-id') || link.getAttribute('data-testid'),
                clickUrl: link.getAttribute('href') || detailUrl || null,
                clickContext,
            });
        },
        [
            campusList,
            capacityFilterValue,
            correctedCampusId,
            facilityTypeList,
            filteredFacilityTypeList,
            librariesForCampus,
            maximumSpaceCapacity,
            minimumSpaceCapacity,
            selectedCampus,
            selectedFacilityTypes,
            selectedLibrary,
            showFavouriteSpacesOnly,
        ],
    );
    const handleBookingClick = React.useCallback(
        (event, bookableSpace) => {
            const link = event.currentTarget;
            const clickContext = getSpacesClickContext({
                selectedCampus: correctedCampusId(selectedCampus),
                campusList,
                selectedLibrary,
                librariesForCampus,
                facilityTypeList,
                filteredFacilityTypeList,
                selectedFacilityTypes,
                capacityFilterValue,
                minimumSpaceCapacity,
                maximumSpaceCapacity,
                showFavouriteSpacesOnly,
            });

            trackSpacesBookingClick({
                space: bookableSpace,
                clickClass: link.getAttribute('data-analytics-id'),
                clickUrl: link.getAttribute('href'),
                clickContext,
            });
        },
        [
            campusList,
            capacityFilterValue,
            correctedCampusId,
            facilityTypeList,
            filteredFacilityTypeList,
            librariesForCampus,
            maximumSpaceCapacity,
            minimumSpaceCapacity,
            selectedCampus,
            selectedFacilityTypes,
            selectedLibrary,
            showFavouriteSpacesOnly,
        ],
    );
    const mapViewToggleLabel = 'Help me find a space';
    const highlightedSpace = React.useMemo(() => {
        const validHighlightedSpaces =
            bookableSpacesRoomList?.data?.locations?.filter(
                space => space?.space_highlighted && !space?.space_draftmode,
            ) || [];

        if (validHighlightedSpaces.length === 0) {
            return null;
        }

        if (validHighlightedSpaces.length === 1) {
            return validHighlightedSpaces[0];
        }

        const randomIndex = Math.floor(Math.random() * validHighlightedSpaces.length);
        return validHighlightedSpaces[randomIndex];
    }, [bookableSpacesRoomList?.data?.locations]);

    return (
        <StyledBookableSpacesListWrapperDiv ref={spacesWrapperRef}>
            {(() => {
                if (!!bookableSpacesRoomListLoading || !!facilityTypeListLoading || !!weeklyHoursLoading) {
                    return (
                        <Grid container spacing={3} data-testid="library-spaces">
                            <StyledBookableSpaceGridItem size={{ xs: 12, md: 9 }}>
                                <InlineLoader message="Loading" />
                            </StyledBookableSpaceGridItem>
                        </Grid>
                    );
                } else if (!!bookableSpacesRoomListError || !!facilityTypeListError) {
                    // but not weeklyHoursError as we handle bad hours internally
                    return (
                        <StandardPage title="Library spaces">
                            <p data-testid="spaces-error">Something went wrong - please try again later.</p>
                        </StandardPage>
                    );
                } else if (
                    !bookableSpacesRoomList?.data?.locations ||
                    bookableSpacesRoomList?.data?.locations?.length === 0
                ) {
                    return (
                        <StandardPage title="Library spaces">
                            <p data-testid="no-spaces">No locations found yet - please try again soon.</p>
                        </StandardPage>
                    );
                } else if (useJourneyExperience) {
                    return (
                        <BookableSpacesWrapper
                            actions={actions}
                            filteredSpaceLocations={sortedSpaceLocations}
                            allSpaceLocations={bookableSpacesRoomList?.data?.locations || /* istanbul ignore next */ []}
                            totalSpaceCount={
                                bookableSpacesRoomList?.data?.locations?.length || /* istanbul ignore next */ 0
                            }
                            highlightedSpace={highlightedSpace}
                            isLoggedIn={isLoggedIn}
                            spacesFavouritesList={spacesFavouritesList}
                            servicesAndSpacesArticles={servicesAndSpacesArticles}
                            selectedFacilityTypes={selectedFacilityTypes}
                            setSelectedFacilityTypes={setSelectedFacilityTypes}
                            filteredFacilityTypeList={filteredFacilityTypeList}
                            facilityTypeList={facilityTypeList}
                            facilityTypeListLoading={facilityTypeListLoading}
                            facilityTypeListError={facilityTypeListError}
                            minimumSpaceCapacity={minimumSpaceCapacity}
                            maximumSpaceCapacity={maximumSpaceCapacity}
                            capacityFilterValue={capacityFilterValue}
                            setCapacityFilterValue={setCapacityFilterValue}
                            campusList={campusList}
                            selectedCampus={correctedCampusId(selectedCampus)}
                            handleCampusSelection={handleCampusSelection}
                            onCampusFilterSelection={trackCampusFilterSelection}
                            activeFilterCount={activeFilterCount}
                            librariesForCampus={librariesForCampus}
                            selectedLibrary={selectedLibrary}
                            handleLibrarySelection={handleLibrarySelection}
                            onLibraryFilterSelection={trackLibraryFilterSelection}
                            weeklyHours={weeklyHours}
                            weeklyHoursLoading={weeklyHoursLoading}
                            weeklyHoursError={weeklyHoursError}
                            showFavouriteSpacesOnly={showFavouriteSpacesOnly}
                            setShowFavouriteSpacesOnly={setShowFavouriteSpacesOnly}
                            onResetAllFilters={resetAllSpaceFilters}
                            onFavouriteToggleClick={handleFavouriteToggleClick}
                            hasFavouriteSpaces={(spacesFavouritesList || []).length > 0}
                            hasJourneyMapFilterState={false}
                        />
                    );
                } else {
                    return (
                        <>
                            <StyledMapFilterToggle
                                ref={filterToggleRef}
                                id="toggleFilterButton"
                                data-testid="spaces-filter-show-hide-button"
                                data-analytics-id={
                                    showFilterSelectorPopup ? 'spaces-filter-hide-button' : 'spaces-filter-show-button'
                                }
                                onClick={() => toggleFilterPopupVisibility()}
                                title={showFilterSelectorPopup ? 'Hide filters' : 'Show filters'}
                                aria-expanded={showFilterSelectorPopup}
                                aria-label={showFilterSelectorPopup ? 'Hide filters' : 'Show filters'}
                                style={
                                    shouldStickFilterToggle
                                        ? {
                                              top: '50vh',
                                              transform: 'translateY(-50%)',
                                              left: showFilterSelectorPopup
                                                  ? 'calc(2rem + min(20rem, (100% - 4rem) / 2))'
                                                  : '-1rem',
                                          }
                                        : {
                                              ...filterToggleFlowStyle,
                                              left: showFilterSelectorPopup
                                                  ? 'calc(2rem + min(20rem, (100% - 4rem) / 2))'
                                                  : '-1rem',
                                          }
                                }
                            >
                                <TuneIcon />
                                {activeFilterCount > 0 && (
                                    <span
                                        style={{
                                            fontSize: '0.6rem',
                                            fontWeight: 700,
                                            lineHeight: 1,
                                            marginLeft: '0.35rem',
                                        }}
                                    >
                                        {activeFilterCount}
                                    </span>
                                )}
                            </StyledMapFilterToggle>
                            <StyledLayoutWrapper data-testid="library-spaces">
                                <div>
                                    <SidebarFilters
                                        facilityTypeList={facilityTypeList}
                                        facilityTypeListLoading={facilityTypeListLoading}
                                        facilityTypeListError={facilityTypeListError}
                                        selectedFacilityTypes={selectedFacilityTypes}
                                        setSelectedFacilityTypes={setSelectedFacilityTypes}
                                        filteredFacilityTypeList={filteredFacilityTypeList}
                                        suppliedClassName={showFilterSelectorPopup ? 'popupFilterList' : 'hide'}
                                        minimumSpaceCapacity={minimumSpaceCapacity}
                                        maximumSpaceCapacity={maximumSpaceCapacity}
                                        capacityFilterValue={capacityFilterValue}
                                        setCapacityFilterValue={setCapacityFilterValue}
                                        campusList={campusList}
                                        selectedCampus={correctedCampusId(selectedCampus)}
                                        handleCampusSelection={handleCampusSelection}
                                        onCampusFilterSelection={trackCampusFilterSelection}
                                        activeFilterCount={activeFilterCount}
                                        librariesForCampus={librariesForCampus}
                                        selectedLibrary={selectedLibrary}
                                        handleLibrarySelection={handleLibrarySelection}
                                        onLibraryFilterSelection={trackLibraryFilterSelection}
                                        onResetAllFilters={resetAllSpaceFilters}
                                        hasJourneyMapFilterState={false}
                                        showFavouriteSpacesOnly={showFavouriteSpacesOnly}
                                        setShowFavouriteSpacesOnly={setShowFavouriteSpacesOnly}
                                        isLoggedIn={isLoggedIn}
                                        hasFavouriteSpaces={(spacesFavouritesList || []).length > 0}
                                    />
                                </div>
                                {isDesktopView && (
                                    <>
                                        <StyledSidebarTab
                                            id="toggleSpacesListButton"
                                            data-testid="spaces-open-spaces-list-button"
                                            data-analytics-id="spaces-open-spaces-list-button"
                                            onClick={() => toggleSpacesListPopupVisibility()}
                                            title={showSpacesSelectorPopup ? 'Hide spaces list' : 'Show spaces list'}
                                            aria-expanded={showSpacesSelectorPopup}
                                            aria-label={
                                                showSpacesSelectorPopup ? 'Hide spaces list' : 'Show spaces list'
                                            }
                                            className="spacesTab"
                                            style={{ right: showSpacesSelectorPopup ? '20.5rem' : '0' }}
                                        >
                                            {showSpacesSelectorPopup ? (
                                                <ChevronRightIcon fontSize="small" />
                                            ) : (
                                                <ChevronLeftIcon fontSize="small" />
                                            )}
                                            {sortedSpaceLocations?.length > 0 &&
                                                sortedSpaceLocations?.length <
                                                    bookableSpacesRoomList?.data?.locations?.length && (
                                                    <span className="tab-count">{sortedSpaceLocations.length}</span>
                                                )}
                                        </StyledSidebarTab>
                                        <div
                                            className={
                                                showSpacesSelectorPopup
                                                    ? 'spacesListHolder spacesList' // only controls placement of +/- on map
                                                    : 'spacesListHolder hide'
                                            }
                                        >
                                            <SidebarSpacesList
                                                actions={actions}
                                                filteredSpaceLocations={sortedSpaceLocations}
                                                totalSpaceCount={
                                                    bookableSpacesRoomList?.data?.locations?.length ||
                                                    /* istanbul ignore next */ 0
                                                }
                                                activeFilterCount={activeFilterCount}
                                                weeklyHours={weeklyHours}
                                                weeklyHoursLoading={weeklyHoursLoading}
                                                weeklyHoursError={weeklyHoursError}
                                                StyledStandardCard={StyledStandardCard}
                                                showAllData={!isMobileView}
                                                suppliedClassName={
                                                    showSpacesSelectorPopup ? 'popupSpacesSidebar' : 'hide'
                                                }
                                                spacesFavouritesList={spacesFavouritesList}
                                                isLoggedIn={isLoggedIn}
                                                onFavouriteToggleClick={handleFavouriteToggleClick}
                                                onSpaceExpandClick={handleSpaceExpandClick}
                                                onSpaceDetailsClick={handleSpaceDetailsClick}
                                                onBookingClick={handleBookingClick}
                                                onSpaceSelect={handleSpaceSelect}
                                                onSpaceToggle={handleSpaceToggleClick}
                                                expandedSpaceId={expandedSpaceId}
                                            />
                                        </div>
                                    </>
                                )}

                                <div
                                    id="mapWrapper"
                                    className="mapHolder"
                                    style={{ height: '100%', position: 'relative' }}
                                >
                                    <Box
                                        sx={{
                                            position: 'absolute',
                                            top: 12,
                                            left: '50%',
                                            transform: 'translateX(-50%)',
                                            zIndex: 1000,
                                            display: 'flex',
                                            gap: 1,
                                            flexWrap: 'wrap',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <Button
                                            data-testid="spaces-advanced-go-to-journey"
                                            data-analytics-id="spaces-view-list"
                                            variant="contained"
                                            startIcon={<TravelExploreIcon />}
                                            onClick={goToJourney}
                                            sx={{
                                                textTransform: 'none',
                                                backgroundColor: '#51247a',
                                                color: '#fff',
                                                fontWeight: 600,
                                                border: '2px solid rgba(255, 255, 255, 0.85)',
                                                boxShadow: '0 2px 8px rgba(0,0,0,0.35)',
                                                '&:hover': {
                                                    backgroundColor: '#3c1a5b',
                                                    borderColor: '#fff',
                                                },
                                            }}
                                        >
                                            {mapViewToggleLabel}
                                        </Button>
                                    </Box>
                                    <BookableSpacesMap
                                        ref={mapRef}
                                        sortedSpaceLocations={sortedSpaceLocations}
                                        spacesFavouritesList={spacesFavouritesList}
                                        onMarkerClick={handleMarkerClick}
                                        onSpaceDetailsClick={handleSpaceDetailsClick}
                                        onBookingClick={handleBookingClick}
                                        centreLatLong={activeMapCentre}
                                        onMapReady={setIsMapReady}
                                        onMapCenterChange={nextCenter => {
                                            if (
                                                nextCenter &&
                                                Number.isFinite(nextCenter.space_latitude) &&
                                                Number.isFinite(nextCenter.space_longitude)
                                            ) {
                                                setLiveMapCentre(nextCenter);
                                            }
                                        }}
                                    />
                                </div>
                            </StyledLayoutWrapper>
                        </>
                    );
                }
            })()}
        </StyledBookableSpacesListWrapperDiv>
    );
};

BookableSpacesList.propTypes = {
    actions: PropTypes.any,
    bookableSpacesRoomList: PropTypes.any,
    bookableSpacesRoomListLoading: PropTypes.bool,
    bookableSpacesRoomListError: PropTypes.any,
    weeklyHours: PropTypes.any,
    weeklyHoursLoading: PropTypes.bool,
    weeklyHoursError: PropTypes.any,
    facilityTypeList: PropTypes.any,
    facilityTypeListLoading: PropTypes.any,
    facilityTypeListError: PropTypes.any,
    spacesFavouritesList: PropTypes.any,
    drupalArticleList: PropTypes.array,
    drupalArticlesLoading: PropTypes.bool,
    drupalArticlesError: PropTypes.bool,
    forceAdvanced: PropTypes.bool,
    // isFavouriteActionInProgress: PropTypes.any,
};

export default React.memo(BookableSpacesList);
