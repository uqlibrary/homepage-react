import React from 'react';

const screenReaderOnlyStyle = {
    position: 'absolute',
    width: '1px',
    height: '1px',
    padding: 0,
    margin: '-1px',
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    whiteSpace: 'nowrap',
    border: 0,
};

export const isSpacesMapResultsRoute = ({ pathname = '', hash = '' } = {}) =>
    pathname.startsWith('/spaces/mapresults') || hash.includes('#/spaces/mapresults');

export const SpacesMapAccessibilityAnnouncement = () => (
    <div
        aria-live="polite"
        aria-atomic="true"
        data-testid="spaces-map-page-announcement"
        style={screenReaderOnlyStyle}
    >
        <span>Bookable Spaces map</span>
        <p data-testid="spaces-map-accessibility-notice">
            This page relies heavily on a map interface that may not work well with assistive technology. We recommend
            using www.library.uq.edu.au/spaces/results instead as
            it has the same content in a more accessible format.
        </p>
    </div>
);

export default SpacesMapAccessibilityAnnouncement;
