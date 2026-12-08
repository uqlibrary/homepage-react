import React from 'react';

import { rtlRender, screen } from 'test-utils';

import {
    isSpacesMapResultsRoute,
    SpacesMapAccessibilityAnnouncement,
} from './SpacesMapAccessibilityAnnouncement';

describe('SpacesMapAccessibilityAnnouncement', () => {
    it('announces the page title before the accessible alternative', () => {
        rtlRender(<SpacesMapAccessibilityAnnouncement />);

        const announcement = screen.getByTestId('spaces-map-page-announcement');
        const notice = screen.getByTestId('spaces-map-accessibility-notice');
        expect(announcement).toHaveAttribute('aria-live', 'polite');
        expect(announcement).toHaveTextContent(/^Bookable Spaces map/);
        expect(notice).toHaveTextContent(
            'This page relies heavily on a map interface that may not work well with assistive technology. We recommend using www.library.uq.edu.au/spaces/results instead as it has the same content in a more accessible format.',
        );
        expect(screen.getByText('Bookable Spaces map').compareDocumentPosition(notice)).toBe(
            Node.DOCUMENT_POSITION_FOLLOWING,
        );
    });

    it('recognises browser and hash-routed map results pages', () => {
        expect(isSpacesMapResultsRoute({ pathname: '/spaces/mapresults' })).toBe(true);
        expect(isSpacesMapResultsRoute({ pathname: '/', hash: '#/spaces/mapresults' })).toBe(true);
        expect(isSpacesMapResultsRoute()).toBe(false);
    });
});
