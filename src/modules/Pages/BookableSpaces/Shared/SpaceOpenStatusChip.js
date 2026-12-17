import React from 'react';
import PropTypes from 'prop-types';

import { getVisibleSpaceOutage } from 'modules/Pages/Admin/BookableSpaces/Spaces/Form/spaceOutageHelpers';
import { StyledIconWordWrapperDiv } from 'modules/Pages/BookableSpaces/Shared/SharedStyles';
import { getSpaceOpenStatus } from 'modules/Pages/BookableSpaces/Shared/spacesHelpers';

export const closingSoonMessage = (message = 'Closing soon') => {
    return (
        <StyledIconWordWrapperDiv data-testid={'spaces-journey-open-status-chip-closing-soon'}>
            <span>{message}</span>
        </StyledIconWordWrapperDiv>
    );
};
const closedNowMessage = (message = 'Currently closed') => {
    return (
        <StyledIconWordWrapperDiv data-testid={'spaces-journey-open-status-chip-closed'}>
            <span>{message}</span>
        </StyledIconWordWrapperDiv>
    );
};
const openNowMessage = (message = 'Open now') => {
    return (
        <StyledIconWordWrapperDiv data-testid={'spaces-journey-open-status-chip-open'}>
            <span>{message}</span>
        </StyledIconWordWrapperDiv>
    );
};

export const SpaceOpenStatusChip = ({ space, weeklyHours, weeklyHoursLoading, weeklyHoursError }) => {
    const visibleOutage = getVisibleSpaceOutage(space?.space_outages);
    if (visibleOutage?.status === 'Current') {
        return closedNowMessage();
    }
    if (visibleOutage?.status === 'Upcoming') {
        return closingSoonMessage();
    }

    if (weeklyHoursLoading || weeklyHoursError || !weeklyHours) {
        return null;
    }

    const status = getSpaceOpenStatus(space, weeklyHours);
    if (!status) {
        return null;
    }

    if (status === 'open') {
        return openNowMessage();
    }
    if (status === 'closing-soon') {
        return closingSoonMessage();
    }
    return closedNowMessage();
};

SpaceOpenStatusChip.propTypes = {
    space: PropTypes.object,
    weeklyHours: PropTypes.object,
    weeklyHoursLoading: PropTypes.bool,
    weeklyHoursError: PropTypes.bool,
    chipStyles: PropTypes.any,
};

export default SpaceOpenStatusChip;
