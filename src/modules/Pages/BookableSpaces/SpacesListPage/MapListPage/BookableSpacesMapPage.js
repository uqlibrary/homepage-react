import React from 'react';
import { useLocation } from 'react-router';
import { useTitle } from 'hooks';
import BookableSpacesListContainer from 'modules/Pages/BookableSpaces/BookableSpacesListContainer';
import BookableSpacesPageLayout from 'modules/Pages/BookableSpaces/Shared/BookableSpacesPageLayout';
import { trackSpacesPageView } from 'modules/Pages/BookableSpaces/Shared/spacesAnalytics';

const BookableSpacesMapPage = props => {
    const location = useLocation();
    const pageTitle = 'Bookable Spaces map - UQ Library';
    useTitle(pageTitle);

    React.useEffect(() => {
        trackSpacesPageView(pageTitle, location.key);
    }, [location.key, pageTitle]);

    return (
        <BookableSpacesPageLayout>
            <BookableSpacesListContainer {...props} forceAdvanced />
        </BookableSpacesPageLayout>
    );
};

export default BookableSpacesMapPage;
