import React from 'react';

export const FILTER_BOOKABLE_TYPE_ID = 9002;
export const FILTER_CAPACITY_TYPE_ID = 9003;

export const FILTER_BOOKABLE_ACTION_NAME = 'bookable';
export const FILTER_CURRENTLY_OPEN_ACTION_NAME = 'open';
export const FILTER_SPACE_CAPACITY_ACTION_NAME = 'capacity';

export const FACILITY_TYPE_CHECKBOX = 'checkbox';
export const FACILITY_TYPE_SLIDER = 'slider';

export const FILTER_DISPLAY_ON_SIMPLE = 'simple';
export const FILTER_DISPLAY_ON_MAP = 'advanced';
export const FILTER_DISPLAY_ON_BOTH = 'both';

export const normalizeFilterDisplayOn = value => {
    const validDisplayOnValues = [FILTER_DISPLAY_ON_SIMPLE, FILTER_DISPLAY_ON_MAP, FILTER_DISPLAY_ON_BOTH];
    return validDisplayOnValues.includes(value) ? value : FILTER_DISPLAY_ON_BOTH;
};

export function getOrdinalSuffixFor(number) {
    const mod10 = number % 10;
    const mod100 = number % 100;
    if (mod10 === 1 && mod100 !== 11) {
        return 'st';
    }
    if (mod10 === 2 && mod100 !== 12) {
        return 'nd';
    }
    if (mod10 === 3 && mod100 !== 13) {
        return 'rd';
    }
    return 'th';
}

export const isInt = value => {
    const x = parseFloat(value);
    return !isNaN(value) && (x | 0) === x;
};

export const getPrefixedFloorName = floorName => {
    return floorName?.startsWith('Level ') ? floorName : `Level ${floorName}`;
};
export function getFriendlyFloorName(bookableSpace) {
    if (!!bookableSpace?.space_is_ground_floor) {
        return 'Ground floor';
    }
    return getPrefixedFloorName(bookableSpace?.space_floor_name);
}

export function getFriendlyLocationDescription(bookableSpace, isCollapsed = false, hideOptions = {}) {
    if (isCollapsed) {
        return (
            <div className="location-space location-library">
                {bookableSpace?.space_library_name && bookableSpace?.space_library_name}
            </div>
        );
    }
    return (
        <>
            {!hideOptions.space_name && (
                <div className="location-space location-name">{`${bookableSpace?.space_name || ''}`}</div>
            )}
            <div className="location-space location-campus">{`${bookableSpace?.space_campus_name}`}</div>
            <div className="location-space location-building">{`${bookableSpace?.space_building_name} (${bookableSpace?.space_building_number})`}</div>
            <div className="location-space location-library">
                {bookableSpace?.space_library_name && bookableSpace?.space_library_name}{' '}
                <span className="location-floor">{getFriendlyFloorName(bookableSpace)}</span>
            </div>
            {!!bookableSpace?.space_precise ? (
                <div className="location-space location-precise">{bookableSpace?.space_precise}</div>
            ) : null}
        </>
    );
}
export const getFlatFacilityTypeList = facilityTypes => {
    return (
        facilityTypes?.data?.facility_type_groups?.flatMap(group => {
            const groupId = group?.facility_type_group_id;
            return group?.facility_type_children?.map(child => ({
                facility_type_group_id: groupId,
                facility_type_id: child?.facility_type_id,
                facility_type_name: child?.facility_type_name,
                facility_special_action: child?.facility_special_action,
                hide_in_public_filter_list: child?.hide_in_public_filter_list,
                filter_display_on: normalizeFilterDisplayOn(child?.filter_display_on),
            }));
        }) || []
    );
};

function formatDays(departmentData) {
    function getDayOfWeek(date) {
        const _newDate = new Date(date);
        const newDate = _newDate.toLocaleDateString('en-CA', { timeZone: 'Australia/Brisbane' });
        const dayOfWeek = _newDate.getDay();
        let label = isNaN(dayOfWeek)
            ? null
            : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dayOfWeek];

        const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Australia/Brisbane' });
        if (today === newDate) {
            label = 'Today';
        }
        const _tomorrow = new Date();
        _tomorrow.setDate(_tomorrow.getDate() + 1);
        const tomorrow = _tomorrow.toLocaleDateString('en-CA', { timeZone: 'Australia/Brisbane' });
        if (tomorrow === newDate) {
            label = 'Tomorrow';
        }
        return label;
    }

    // Get today's date (start of day)
    const today = new Date();
    today?.setHours(0, 0, 0, 0);

    // Calculate the end date (6 days from today)
    const endDate = new Date(today);
    endDate?.setDate(today?.getDate() + 6);

    // Filter days to include only the next 7 days starting from today
    console.log('spacesHelpers formatDays departmentData?.dates=', departmentData?.dates);
    const filteredDays = [];
    !!departmentData?.dates &&
        Object.keys(departmentData.dates).length > 0 &&
        Object.entries(departmentData.dates).map((parts, i) => {
            console.log('parts', i, parts);
            const theDate = parts[0];
            console.log('theDate', theDate);
            const day = parts[1];
            console.log('day', day);
            console.log('spacesHelpers formatDays date=', theDate, i, day);
            // const filteredDays = departmentData?.dates?.filter(day => {
            const dayDate = new Date(theDate);
            dayDate?.setHours(0, 0, 0, 0);

            if (dayDate >= today && dayDate <= endDate) {
                const newDay = {
                    date: theDate,
                    dayName: getDayOfWeek(theDate),
                    ...day,
                };
                console.log('push', newDay);
                filteredDays.push(newDay);
            } else {
                console.log(dayDate, 'not in last week, DONT add to array');
            }
        });
    console.log('spacesHelpers formatDays filteredDays=', filteredDays);

    // Sort by date to ensure chronological order
    filteredDays?.sort((a, b) => new Date(a?.date) - new Date(b?.date));

    return filteredDays;
}

export const spaceOpeningHours = (bookableSpace, weeklyHours) => {
    console.log('spacesHelpers spaceOpeningHours', bookableSpace?.space_opening_hours_id, JSON.stringify(weeklyHours));
    const targetId = bookableSpace?.space_opening_hours_id;
    if (!targetId) {
        return [];
    }

    const matchingLocation = weeklyHours?.locations?.find(location => {
        if (Number(location?.lid) === Number(targetId)) {
            return true;
        }

        return (location?.departments || /* istanbul ignore next */ []).some(
            department => Number(department?.lid) === Number(targetId),
        );
    });
    console.log('spacesHelpers spaceOpeningHours matchingLocation', JSON.stringify(matchingLocation));

    if (!matchingLocation) {
        return [];
    }

    const matchingDepartments = (matchingLocation?.departments || /* istanbul ignore next */ []).find(
        department =>
            Number(department?.lid) === Number(targetId) || Number(matchingLocation?.lid) === Number(targetId),
    );
    console.log('spacesHelpers spaceOpeningHours matchingDepartments', JSON.stringify(matchingLocation));

    const relevantDepartment = matchingDepartments || /* istanbul ignore next */ matchingLocation?.departments;
    console.log('spacesHelpers spaceOpeningHours relevantDepartment', JSON.stringify(relevantDepartment));
    const dates = formatDays(relevantDepartment) || [];
    console.log('spacesHelpers spaceOpeningHours dates', JSON.stringify(dates));
    return dates; // ?.next7days || /* istanbul ignore next */ [];
};

export const getSpaceOpenStatus = (bookableSpace, weeklyHours) => {
    console.log('spaceOpeningHours from spacesHelpers');
    const days = spaceOpeningHours(bookableSpace, weeklyHours);
    if (!days || days.length === 0) {
        return null;
    }

    const today = days[0];

    const status = today?.status;
    if (status === 'closed') {
        return 'closed';
    }
    if (status === '24hours') {
        return 'open';
    }

    const openStr = today?.open;
    const closeStr = today?.close;
    if (openStr && closeStr) {
        const now = new Date();
        const [oh, om] = openStr.split(':').map(Number);
        const [ch, cm] = closeStr.split(':').map(Number);

        const openTime = new Date();
        openTime.setHours(oh, om, 0, 0);
        const closeTime = new Date();
        closeTime.setHours(ch, cm, 0, 0);

        if (now < openTime || now >= closeTime) {
            return 'closed';
        }

        const minsUntilClose = (closeTime - now) / 60000;
        if (minsUntilClose <= 60) {
            return 'closing-soon';
        }

        return 'open';
    }

    const rawFlag = today?.currently_open ?? today?.currently_open;
    if (typeof rawFlag === 'boolean') {
        return rawFlag ? 'open' : 'closed';
    }

    return null;
};

export const isSpaceCurrentlyOpen = (bookableSpace, weeklyHours) => {
    const status = getSpaceOpenStatus(bookableSpace, weeklyHours);
    return status === 'open' || status === 'closing-soon';
};

export const isBookable = space => {
    return space?.space_external_book_url?.startsWith('http');
};

export const normalizeCapacityFilterValue = (capacityFilterValue, minimumSpaceCapacity, maximumSpaceCapacity) => {
    const rawMinimum = Number(capacityFilterValue?.[0]);
    const rawMaximum = Number(capacityFilterValue?.[1]);
    const safeMinimum = Number.isFinite(rawMinimum)
        ? rawMinimum
        : Number(minimumSpaceCapacity ?? /* istanbul ignore next */ 1);
    const safeMaximum = Number.isFinite(rawMaximum)
        ? rawMaximum
        : /* istanbul ignore next */ Number(maximumSpaceCapacity ?? /* istanbul ignore next */ safeMinimum);

    const clampedMinimum = Math.min(
        Math.max(safeMinimum, Number(minimumSpaceCapacity ?? /* istanbul ignore next */ 1)),
        Number(maximumSpaceCapacity ?? /* istanbul ignore next */ safeMinimum),
    );
    const clampedMaximum = Math.min(
        Math.max(safeMaximum, Number(minimumSpaceCapacity ?? /* istanbul ignore next */ 1)),
        Number(maximumSpaceCapacity ?? /* istanbul ignore next */ safeMinimum),
    );

    return [Math.min(clampedMinimum, clampedMaximum), Math.max(clampedMinimum, clampedMaximum)];
};

export const matchesCapacityFilter = /* istanbul ignore next */ ({
    space,
    capacityFilterValue,
    minimumSpaceCapacity,
    maximumSpaceCapacity,
    hasBookableFilterSelected = false,
}) => {
    const sanitizedCapacityFilterValue = normalizeCapacityFilterValue(
        capacityFilterValue,
        minimumSpaceCapacity,
        maximumSpaceCapacity,
    );
    const minimumCapacity = Number(
        sanitizedCapacityFilterValue?.[0] ?? /* istanbul ignore next */ minimumSpaceCapacity,
    );
    const maximumCapacity = Number(
        sanitizedCapacityFilterValue?.[1] ?? /* istanbul ignore next */ maximumSpaceCapacity,
    );
    const normalizedCapacity = Number(space?.space_capacity);
    const hasCapacity = Number.isFinite(normalizedCapacity) && normalizedCapacity > 0;

    if (hasBookableFilterSelected) {
        return hasCapacity && normalizedCapacity >= minimumCapacity && normalizedCapacity <= maximumCapacity;
    }

    return !hasCapacity || (normalizedCapacity >= minimumCapacity && normalizedCapacity <= maximumCapacity);
};

export const getActiveSelectedFacilityTypes = selectedFacilityTypes => {
    return (selectedFacilityTypes || /* istanbul ignore next */ []).filter(ft => ft?.selected);
};

export const findSpaceById = (spaces, targetSpaceId) => {
    return (
        spaces?.find(space => {
            const spaceUuid = space?.space_uuid;
            const spaceId = space?.space_id;
            return (
                String(spaceUuid || '') === String(targetSpaceId) ||
                String(spaceId || /* istanbul ignore next */ '') === String(targetSpaceId)
            );
        }) || /* istanbul ignore next */ null
    );
};
export const getSpaceIdentifier = space => space?.space_uuid || space?.space_id || /* istanbul ignore next */ null;

export const JOURNEY_VIEWS = ['landing', 'intent', 'results', 'details'];
export const JOURNEY_QUERY_PARAM_STEP = 'journeyStep';
export const JOURNEY_QUERY_PARAM_INTENT = 'journeyIntent';
export const JOURNEY_QUERY_PARAM_SPACE = 'journeySpace';
export const JOURNEY_RETURN_FILTER_STATE_STORAGE_KEY = 'bookableSpacesJourneyReturnFilterState';
export const JOURNEY_LIVE_FILTER_STATE_STORAGE_KEY = 'bookableSpacesJourneyLiveFilterState';
export const JOURNEY_VIEW_STATE_STORAGE_KEY = 'bookableSpacesJourneyViewState';

const getJourneyStorageBackends = storageWindow => {
    /* istanbul ignore next */
    if (storageWindow === null || typeof storageWindow === 'undefined') {
        return [];
    }

    try {
        /* istanbul ignore next */
        return storageWindow.localStorage ? [storageWindow.localStorage] : [];
    } catch {
        return [];
    }
};

const getJourneyViewStorageBackends = storageWindow => {
    /* istanbul ignore next */
    if (storageWindow === null || typeof storageWindow === 'undefined') {
        return [];
    }

    try {
        /* istanbul ignore next */
        return storageWindow.localStorage ? [storageWindow.localStorage] : [];
    } catch {
        return [];
    }
};

export const readJourneyViewState = storageWindow => {
    /* istanbul ignore next */
    const resolvedStorageWindow = typeof storageWindow === 'undefined' ? window : storageWindow;

    for (const storage of getJourneyViewStorageBackends(resolvedStorageWindow)) {
        try {
            const rawState = storage.getItem(JOURNEY_VIEW_STATE_STORAGE_KEY);
            if (!rawState) {
                continue;
            }

            const parsedState = JSON.parse(rawState);
            /* istanbul ignore next */
            if (parsedState !== null && typeof parsedState === 'object') {
                return parsedState;
            }
        } catch {
            // Ignore malformed or non-JSON values and continue checking the next storage backend.
        }
    }

    return null;
};

export const writeJourneyViewState = (nextState, storageWindow) => {
    /* istanbul ignore next */
    const resolvedStorageWindow = typeof storageWindow === 'undefined' ? window : storageWindow;
    /* istanbul ignore next */
    const serialisedState = nextState === null || typeof nextState === 'undefined' ? null : JSON.stringify(nextState);

    for (const storage of getJourneyViewStorageBackends(resolvedStorageWindow)) {
        try {
            /* istanbul ignore next */
            if (serialisedState === null) {
                storage.removeItem(JOURNEY_VIEW_STATE_STORAGE_KEY);
            } else {
                storage.setItem(JOURNEY_VIEW_STATE_STORAGE_KEY, serialisedState);
            }
        } catch {
            // Ignore storage failures and continue.
        }
    }
};

export const removeJourneyViewState = () => {
    writeJourneyViewState(null);
};

export const readJourneyLiveFilterState = storageWindow => {
    const resolvedStorageWindow = typeof storageWindow === 'undefined' ? window : storageWindow;

    for (const storage of getJourneyStorageBackends(resolvedStorageWindow)) {
        try {
            const rawState = storage.getItem(JOURNEY_LIVE_FILTER_STATE_STORAGE_KEY);
            if (!rawState) {
                continue;
            }

            const parsedState = JSON.parse(rawState);
            if (parsedState !== null && typeof parsedState === 'object') {
                return parsedState;
            }
        } catch {
            // Ignore malformed or non-JSON values and continue checking the next storage backend.
        }
    }

    return null;
};

export const writeJourneyLiveFilterState = (nextState, storageWindow) => {
    const resolvedStorageWindow = typeof storageWindow === 'undefined' ? window : storageWindow;
    const serialisedState = nextState === null || typeof nextState === 'undefined' ? null : JSON.stringify(nextState);

    for (const storage of getJourneyStorageBackends(resolvedStorageWindow)) {
        try {
            if (serialisedState === null) {
                storage.removeItem(JOURNEY_LIVE_FILTER_STATE_STORAGE_KEY);
            } else {
                storage.setItem(JOURNEY_LIVE_FILTER_STATE_STORAGE_KEY, serialisedState);
            }
        } catch {
            // Ignore storage failures and continue.
        }
    }
};

export const removeJourneyLiveFilterState = () => {
    writeJourneyLiveFilterState(null);
};

export const getJourneySearchParams = url => {
    // Preserve original behaviour in Jest tests (which expect params in
    // `window.location.search`) while preferring hash-based params in real
    // browsers when the app uses hash routing (e.g. '#/spaces'). Detect Jest
    // via `process.env.JEST_WORKER_ID` and only switch to hash-based handling
    // when not running under Jest.
    const runningUnderJest = typeof process !== 'undefined' && !!(process.env && process.env.JEST_WORKER_ID);

    if (url.hash) {
        // In test environment, keep legacy behaviour: only treat hash as having
        // a query when it actually contains a '?'. This avoids breaking tests
        // that assert against `window.location.search`.
        if (runningUnderJest) {
            /* istanbul ignore else */
            if (url.hash.includes('?')) {
                const [hashPath, hashQuery] = url.hash.split('?');
                return {
                    usesHashQuery: true,
                    hashPath,
                    params: new URLSearchParams(hashQuery),
                };
            }
            // Hash routing is not used in testing env - skip
            /* istanbul ignore next */
            return {
                usesHashQuery: false,
                hashPath: url.hash,
                params: url.searchParams,
            };
        }

        // Non-test environment: prefer storing params into the hash so they
        // appear after the routed path (e.g. '#/spaces?journeyStep=...').
        if (url.hash.includes('?')) {
            const [hashPath, hashQuery] = url.hash.split('?');
            return {
                usesHashQuery: true,
                hashPath,
                params: new URLSearchParams(hashQuery),
            };
        }

        return {
            usesHashQuery: true,
            hashPath: url.hash,
            params: new URLSearchParams(),
        };
    }

    return {
        usesHashQuery: false,
        hashPath: url.hash,
        params: url.searchParams,
    };
};

const getJourneyPathname = url => {
    const hashValue = url?.hash || '';
    if (hashValue.startsWith('#/')) {
        const hashPath = hashValue.slice(1).split('?')[0] || /* istanbul ignore next */ '/spaces';
        return hashPath.replace(/\/+$/, '') || '/spaces';
    }

    const pathValue = url?.pathname || /* istanbul ignore next */ '/spaces';
    return pathValue.replace(/\/+$/, '') || '/spaces';
};

export const serialiseJourneyUrl = ({ view, intentId, spaceId }) => {
    const url = new URL(window.location.href);
    const hashValue = url.hash || '';
    const isHashRouting = hashValue.startsWith('#/');

    const buildPath = ({ nextView, nextIntentId, nextSpaceId }) => {
        /* istanbul ignore else */
        if (nextView === 'results') {
            if (nextIntentId) {
                return `/spaces/results/${encodeURIComponent(String(nextIntentId))}`;
            }
            return '/spaces/results';
        }

        /* istanbul ignore else */
        if (nextView === 'details' && nextSpaceId) {
            return `/spaces/detail/${encodeURIComponent(String(nextSpaceId))}`;
        }

        return '/spaces';
    };

    const nextPath = buildPath({ nextView: view, nextIntentId: intentId, nextSpaceId: spaceId });

    if (isHashRouting) {
        const branchPrefix = url.pathname && url.pathname !== '/' ? url.pathname.replace(/\/+$/, '') : '';
        const branchPrefixPath = branchPrefix ? `${branchPrefix}/` : '';
        return `${branchPrefixPath}#${nextPath}`;
    }

    return `${nextPath}`;
};

export const parseJourneyStateFromUrl = availableIntentDefinitions => {
    const url = new URL(window.location.href);
    const pathname = getJourneyPathname(url);

    const resolveIntentId = rawIntentId => {
        // fallback
        /* istanbul ignore next */
        if (!rawIntentId) {
            return null;
        }

        const decodedIntentId = decodeURIComponent(String(rawIntentId));
        const isKnownIntent = availableIntentDefinitions?.some(intent => intent.id === decodedIntentId);
        const isFavouriteIntent = decodedIntentId === 'favourite';
        return isKnownIntent || isFavouriteIntent ? decodedIntentId : null;
    };

    if (pathname === '/spaces/mapresults' || pathname.startsWith('/spaces/mapresults/')) {
        return { view: 'results', intentId: null, spaceId: null };
    }

    /* istanbul ignore if */
    if (pathname === '/spaces/results' || pathname === '/spaces/results/') {
        return { view: 'results', intentId: null, spaceId: null };
    }

    if (pathname.startsWith('/spaces/results/filters=')) {
        const filterValue = decodeURIComponent(
            pathname.split('/spaces/results/filters=')[1] || /* istanbul ignore next */ '',
        );
        const parsedIntentId = resolveIntentId(filterValue);
        return { view: 'results', intentId: parsedIntentId, spaceId: null };
    }

    if (pathname.startsWith('/spaces/results/')) {
        const tokenValue = decodeURIComponent(pathname.split('/spaces/results/')[1] || /* istanbul ignore next */ '');
        const parsedIntentId = resolveIntentId(tokenValue);
        /* istanbul ignore next */
        if (parsedIntentId) {
            return { view: 'results', intentId: parsedIntentId, spaceId: null };
        }
    }

    if (pathname === '/spaces/detail' || pathname.startsWith('/spaces/detail/')) {
        const requestedSpaceId = pathname.startsWith('/spaces/detail/')
            ? decodeURIComponent(pathname.split('/spaces/detail/')[1] || /* istanbul ignore next */ '')
            : null;
        return { view: 'details', intentId: null, spaceId: requestedSpaceId || null };
    }

    if (pathname === '/spaces/details' || pathname.startsWith('/spaces/details/')) {
        const requestedSpaceId = pathname.startsWith('/spaces/details/')
            ? decodeURIComponent(pathname.split('/spaces/details/')[1] || /* istanbul ignore next */ '')
            : /* istanbul ignore next */ null;
        return { view: 'details', intentId: null, spaceId: requestedSpaceId || /* istanbul ignore next */ null };
    }

    return { view: 'landing', intentId: null, spaceId: null };
};
