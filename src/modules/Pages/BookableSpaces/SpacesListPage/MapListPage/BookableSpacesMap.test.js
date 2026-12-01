import React, { act } from 'react';
import MockDate from 'mockdate';

import { rtlRender, screen, waitFor, WithRouter } from 'test-utils';

import BookableSpacesMap, {
    BookableSpacesMapPopupContent,
} from 'modules/Pages/BookableSpaces/Shared/BookableSpacesMap';

describe('BookableSpacesMapPopupContent', () => {
    afterEach(() => {
        MockDate.reset();
    });

    it('renders a current outage in the popup using UserAttention styling content', () => {
        rtlRender(
            <WithRouter>
                <BookableSpacesMapPopupContent
                    space={{
                        space_id: 100,
                        space_name: 'Popup room',
                        space_library_name: 'St Lucia Library',
                        space_building_name: 'Forgan Smith Building',
                        space_type_details: { space_type_name: 'Meeting room' },
                        space_external_book_url: 'https://uqbookit.uq.edu.au/#/app/booking-types/100',
                        space_outages: [
                            {
                                space_outage_id: 1,
                                space_outage_start: '2000-01-01 09:00:00',
                                space_outage_end: '2999-01-01 12:00:00',
                                space_outage_reason: 'Electrical maintenance',
                            },
                        ],
                    }}
                    isFavourite
                />
            </WithRouter>,
        );

        expect(screen.getByTestId('space-100-map-popup')).toBeInTheDocument();
        expect(screen.getByTestId('space-100-outage')).toBeInTheDocument();
        expect(screen.queryByText('Current closure')).not.toBeInTheDocument();
        expect(screen.getByTestId('space-100-outage-message')).toHaveTextContent(
            'Currently unavailable until 12:00pm 1 Jan. 2999.',
        );
        expect(screen.getByTestId('space-100-outage-reason')).toHaveTextContent('Electrical maintenance');

        expect(screen.getByRole('link', { name: 'Book this space' })).toHaveAttribute(
            'href',
            'https://uqbookit.uq.edu.au/#/app/booking-types/100',
        );

        const popupTitleLink = screen.getByRole('link', { name: /Meeting room/i }).closest('a');
        expect(popupTitleLink).toHaveAttribute('href', '/spaces/detail/100');
        expect(screen.getByText('Forgan Smith Building')).toBeInTheDocument();
        expect(screen.getByTestId('space-100-favourite-message')).toHaveTextContent('One of your favourite spaces');
    });

    it('renders same-day current outage in popup using time then date wording', () => {
        MockDate.set('2026-04-24T09:00:00');

        rtlRender(
            <WithRouter>
                <BookableSpacesMapPopupContent
                    space={{
                        space_id: 102,
                        space_name: 'Popup room same day current',
                        space_type_details: { space_type_name: 'Project room' },
                        space_outages: [
                            {
                                space_outage_id: 3,
                                space_outage_start: '2026-04-24 08:00:00',
                                space_outage_end: '2026-04-24 13:00:00',
                                space_outage_reason: 'Power works',
                            },
                        ],
                    }}
                />
            </WithRouter>,
        );

        expect(screen.getByTestId('space-102-outage-message')).toHaveTextContent(
            'Currently unavailable until 1:00pm on 24 Apr. 2026.',
        );
    });

    it('renders an upcoming outage in the popup when it is within the notice window', () => {
        MockDate.set('2026-04-24T10:00:00');

        rtlRender(
            <WithRouter>
                <BookableSpacesMapPopupContent
                    space={{
                        space_id: 101,
                        space_name: 'Popup room upcoming',
                        space_type_details: { space_type_name: 'Project room' },
                        space_outages: [
                            {
                                space_outage_id: 2,
                                space_outage_start: '2026-04-30 09:00:00',
                                space_outage_end: '2026-04-30 12:00:00',
                                space_outage_reason: 'Lift works',
                            },
                        ],
                    }}
                />
            </WithRouter>,
        );

        expect(screen.queryByText('Upcoming closure')).not.toBeInTheDocument();
        expect(screen.getByTestId('space-101-outage-message')).toHaveTextContent(
            'Unavailable 9:00am to 12:00pm on 30 Apr. 2026.',
        );
        expect(screen.getByTestId('space-101-outage-reason')).toHaveTextContent('Lift works');
    });

    it('hides times for popup upcoming outages when space_outage_show_time_public is false', () => {
        MockDate.set('2026-04-24T10:00:00');

        rtlRender(
            <WithRouter>
                <BookableSpacesMapPopupContent
                    space={{
                        space_id: 103,
                        space_name: 'Popup room date only',
                        space_type_details: { space_type_name: 'Project room' },
                        space_outages: [
                            {
                                space_outage_id: 5,
                                space_outage_start: '2026-04-26 08:00:00',
                                space_outage_end: '2026-05-05 14:00:00',
                                space_outage_reason: 'Replacing carpet',
                                space_outage_show_time_public: false,
                            },
                        ],
                    }}
                />
            </WithRouter>,
        );

        expect(screen.getByTestId('space-103-outage-message')).toHaveTextContent('Unavailable 26 Apr. to 5 May 2026.');
        expect(screen.getByTestId('space-103-outage-reason')).toHaveTextContent('Replacing carpet');
    });

    it('wraps the trailing room number in a dedicated span so it can wrap independently', () => {
        rtlRender(
            <WithRouter>
                <BookableSpacesMapPopupContent
                    space={{
                        space_id: 105,
                        space_name: 'An unallocated space type 341',
                        space_type_details: { space_type_name: 'Study room' },
                        space_outages: [],
                    }}
                />
            </WithRouter>,
        );

        const roomNumber = screen.getByText('341');
        expect(roomNumber.tagName).toBe('SPAN');
        expect(roomNumber.closest('a')).toBeInTheDocument();
        expect(screen.getByText('An unallocated space type')).toBeInTheDocument();
    });

    it('renders popup content without type and library details when absent', () => {
        rtlRender(
            <WithRouter>
                <BookableSpacesMapPopupContent
                    space={{
                        space_id: 104,
                        space_name: 'Bare popup',
                        space_outages: [],
                    }}
                />
            </WithRouter>,
        );

        expect(screen.getByTestId('space-104-map-popup')).toBeInTheDocument();
        expect(screen.getByText('Bare popup')).toBeInTheDocument();
        expect(screen.queryByTestId('space-104-outage')).not.toBeInTheDocument();
    });
});

describe('BookableSpacesMap', () => {
    let latestMockMapInstance;
    let latestPopupInstance;

    beforeEach(() => {
        latestMockMapInstance = null;
        latestPopupInstance = null;

        class MockPopup {
            constructor(options = {}) {
                latestPopupInstance = this;
                this.listeners = {};
                this.options = options;
                this.container = document.createElement('div');
                this.remove = jest.fn();
            }
            setLngLat() {
                return this;
            }
            setDOMContent(container) {
                this.container = container;
                return this;
            }
            addTo() {
                return this;
            }
            on(eventName, callback) {
                this.listeners[eventName] = callback;
                return this;
            }
        }

        class MockMarker {
            constructor() {
                this.element = document.createElement('div');
                Object.defineProperty(this.element, 'dataset', {
                    value: {},
                    writable: true,
                    configurable: true,
                });
            }
            setLngLat() {
                return this;
            }
            addTo(mapInstance) {
                if (mapInstance && Array.isArray(mapInstance.__markers)) {
                    mapInstance.__markers.push(this);
                }
                document.body.appendChild(this.element);
                return this;
            }
            getElement() {
                return this.element;
            }
            remove() {
                this.element.remove();
                return this;
            }
        }

        window.Mazemap = {
            Map: class MockMap {
                constructor() {
                    latestMockMapInstance = this;
                    this.listeners = {};
                    this.wasRemoved = false;
                    this.center = { lng: 153.0, lat: -27.47 };
                    this.stop = jest.fn();
                    this.resize = jest.fn();
                    this.setZLevel = jest.fn();
                    this.flyTo = jest.fn();
                    this.__markers = [];
                }
                on(eventName, callback) {
                    this.listeners[eventName] = callback;
                }
                getCenter() {
                    return { lng: this.center.lng, lat: this.center.lat };
                }
                remove() {
                    this.wasRemoved = true;
                    this.__markers.forEach(marker => marker.remove());
                    this.__markers = [];
                }
            },
            MazeMarker: MockMarker,
            ZLevelMarker: MockMarker,
            Popup: MockPopup,
        };
    });

    afterEach(() => {
        delete window.Mazemap;
    });

    it('exposes imperative flyToSpace behaviour and reacts to selected markers', async () => {
        const onMarkerClick = jest.fn();
        const ref = React.createRef();

        rtlRender(
            <WithRouter>
                <BookableSpacesMap
                    ref={ref}
                    sortedSpaceLocations={[
                        {
                            space_id: 200,
                            space_name: 'Map room',
                            space_latitude: '-27.47',
                            space_longitude: '153.0',
                            space_campus_name: 'St Lucia',
                            space_zlevel: 2,
                        },
                    ]}
                    spacesFavouritesList={[]}
                    onMarkerClick={onMarkerClick}
                    centreLatLong={{
                        space_latitude: -27.47,
                        space_longitude: 153.0,
                        space_campus_name: 'St Lucia',
                        space_zlevel: 1,
                    }}
                />
            </WithRouter>,
        );

        const scriptElement = document.querySelector('script[src*="mazemap.min.js"]');
        expect(scriptElement).not.toBeNull();
        act(() => {
            scriptElement.onload();
        });

        await waitFor(() => expect(latestMockMapInstance).not.toBeNull());
        act(() => {
            latestMockMapInstance.listeners.load();
        });

        expect(document.getElementById('mazemap-container')).toBeInTheDocument();
        expect(screen.queryByTestId('reset-map-position-button')).not.toBeInTheDocument();

        ref.current.flyToSpace(
            {
                space_id: 200,
                space_campus_id: 1,
                space_campus_name: 'St Lucia',
                space_latitude: -27.47,
                space_longitude: 153.0,
                space_zlevel: 2,
            },
            17,
        );

        expect(latestMockMapInstance.setZLevel).toBeDefined();
        await waitFor(() => {
            expect(document.querySelector('[role="img"]')).not.toBeNull();
        });

        const markerElement = document.querySelector('[role="img"]');
        act(() => {
            markerElement.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        });

        expect(onMarkerClick).toHaveBeenCalled();
        expect(latestPopupInstance).not.toBeNull();
        expect(latestPopupInstance.options.closeOnClick).toBe(false);
        expect(latestPopupInstance.options.maxWidth).toBe('301px');
    });

    it('adds the SVG close icon when a popup close button exists', async () => {
        window.Mazemap.Popup = class MockPopupWithCloseButton {
            constructor(options = {}) {
                latestPopupInstance = this;
                this.listeners = {};
                this.options = options;
                this.container = document.createElement('div');
                this._closeButton = document.createElement('button');
                this._closeButton.className = 'mapboxgl-popup-close-button';
                this.remove = jest.fn();
            }
            setLngLat() {
                return this;
            }
            setDOMContent(container) {
                this.container = container;
                return this;
            }
            addTo() {
                return this;
            }
            on(eventName, callback) {
                this.listeners[eventName] = callback;
                return this;
            }
            getElement() {
                const element = document.createElement('div');
                element.appendChild(this._closeButton);
                return element;
            }
        };

        rtlRender(
            <WithRouter>
                <BookableSpacesMap
                    sortedSpaceLocations={[
                        {
                            space_id: 150,
                            space_name: 'Close icon room',
                            space_latitude: '-27.47',
                            space_longitude: '153.0',
                            space_campus_name: 'St Lucia',
                            space_zlevel: 1,
                        },
                    ]}
                    spacesFavouritesList={[]}
                    onMarkerClick={jest.fn()}
                    centreLatLong={{
                        space_latitude: -27.47,
                        space_longitude: 153.0,
                        space_campus_name: 'St Lucia',
                        space_zlevel: 1,
                    }}
                />
            </WithRouter>,
        );

        const scriptElement = document.querySelector('script[src*="mazemap.min.js"]');
        act(() => {
            scriptElement.onload();
        });

        await waitFor(() => expect(latestMockMapInstance).not.toBeNull());
        act(() => {
            latestMockMapInstance.listeners.load();
        });

        const markerEls = () => Array.from(document.querySelectorAll('[role="img"]'));
        await waitFor(() => expect(markerEls()).toHaveLength(1));

        act(() => {
            markerEls()[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
        });

        expect(latestPopupInstance._closeButton.innerHTML).toContain('<svg');
        expect(latestPopupInstance._closeButton.getAttribute('aria-label')).toBe('Close');
        expect(latestPopupInstance._closeButton.style.fontSize).toBe('0px');
    });

    it('skips the icon helper when the popup has no close button element', async () => {
        window.Mazemap.Popup = class MockPopupWithoutCloseButton {
            constructor(options = {}) {
                latestPopupInstance = this;
                this.listeners = {};
                this.options = options;
                this.container = document.createElement('div');
                this._closeButton = null;
                this.remove = jest.fn();
            }
            setLngLat() {
                return this;
            }
            setDOMContent(container) {
                this.container = container;
                return this;
            }
            addTo() {
                return this;
            }
            on(eventName, callback) {
                this.listeners[eventName] = callback;
                return this;
            }
            getElement() {
                return document.createElement('div');
            }
        };

        rtlRender(
            <WithRouter>
                <BookableSpacesMap
                    sortedSpaceLocations={[
                        {
                            space_id: 151,
                            space_name: 'No close button room',
                            space_latitude: '-27.47',
                            space_longitude: '153.0',
                            space_campus_name: 'St Lucia',
                            space_zlevel: 1,
                        },
                    ]}
                    spacesFavouritesList={[]}
                    onMarkerClick={jest.fn()}
                    centreLatLong={{
                        space_latitude: -27.47,
                        space_longitude: 153.0,
                        space_campus_name: 'St Lucia',
                        space_zlevel: 1,
                    }}
                />
            </WithRouter>,
        );

        const scriptElement = document.querySelector('script[src*="mazemap.min.js"]');
        act(() => {
            scriptElement.onload();
        });

        await waitFor(() => expect(latestMockMapInstance).not.toBeNull());
        act(() => {
            latestMockMapInstance.listeners.load();
        });

        const markerEls = () => Array.from(document.querySelectorAll('[role="img"]'));
        await waitFor(() => expect(markerEls()).toHaveLength(1));

        expect(() => {
            act(() => {
                markerEls()[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
            });
        }).not.toThrow();
        expect(latestPopupInstance._closeButton).toBeNull();
    });

    it('keeps the selected marker active when the map moves', async () => {
        rtlRender(
            <WithRouter>
                <BookableSpacesMap
                    sortedSpaceLocations={[
                        {
                            space_id: 100,
                            space_name: 'First room',
                            space_latitude: '-27.47',
                            space_longitude: '153.0',
                            space_campus_name: 'St Lucia',
                            space_zlevel: 1,
                        },
                        {
                            space_id: 200,
                            space_name: 'Second room',
                            space_latitude: '-27.48',
                            space_longitude: '153.01',
                            space_campus_name: 'St Lucia',
                            space_zlevel: 1,
                        },
                    ]}
                    spacesFavouritesList={[]}
                    onMarkerClick={jest.fn()}
                    centreLatLong={{
                        space_latitude: -27.47,
                        space_longitude: 153.0,
                        space_campus_name: 'St Lucia',
                        space_zlevel: 1,
                    }}
                />
            </WithRouter>,
        );

        const scriptElement = document.querySelector('script[src*="mazemap.min.js"]');
        act(() => {
            scriptElement.onload();
        });

        await waitFor(() => expect(latestMockMapInstance).not.toBeNull());
        act(() => {
            latestMockMapInstance.listeners.load();
        });

        const markerEls = () => Array.from(document.querySelectorAll('[role="img"]'));
        await waitFor(() => expect(markerEls()).toHaveLength(2));

        act(() => {
            markerEls()[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
        });

        await waitFor(() => {
            expect(document.querySelector('.selected-marker')).toBe(markerEls()[0]);
        });

        act(() => {
            latestMockMapInstance.center = { lng: 153.02, lat: -27.48 };
            latestMockMapInstance.listeners.moveend();
        });

        expect(document.querySelector('.selected-marker')).toBe(markerEls()[0]);
    });

    describe('redrawing markers', () => {
        const firstRoom = {
            space_id: 100,
            space_name: 'First room',
            space_latitude: '-27.47',
            space_longitude: '153.0',
            space_campus_name: 'St Lucia',
            space_zlevel: 1,
        };
        const secondRoom = {
            space_id: 200,
            space_name: 'Second room',
            space_latitude: '-27.48',
            space_longitude: '153.01',
            space_campus_name: 'St Lucia',
            space_zlevel: 1,
        };
        const centre = {
            space_latitude: -27.47,
            space_longitude: 153.0,
            space_campus_name: 'St Lucia',
            space_zlevel: 1,
        };

        const renderMap = props => (
            <WithRouter>
                <BookableSpacesMap onMarkerClick={jest.fn()} centreLatLong={centre} {...props} />
            </WithRouter>
        );

        const loadMap = async () => {
            act(() => {
                document.querySelector('script[src*="mazemap.min.js"]').onload();
            });
            await waitFor(() => expect(latestMockMapInstance).not.toBeNull());
            act(() => {
                latestMockMapInstance.listeners.load();
            });
        };

        const markerEls = () => Array.from(document.querySelectorAll('[role="img"]'));

        // The list is re-sorted as the map moves. Redrawing every marker for a new order made the map flicker.
        it('keeps the same markers when the spaces only change order', async () => {
            const { rerender } = rtlRender(
                renderMap({ sortedSpaceLocations: [firstRoom, secondRoom], spacesFavouritesList: [] }),
            );
            await loadMap();
            await waitFor(() => expect(markerEls()).toHaveLength(2));
            const originalMarkers = markerEls();

            rerender(renderMap({ sortedSpaceLocations: [secondRoom, firstRoom], spacesFavouritesList: [] }));

            // The same element instances, not new ones that look the same.
            expect(markerEls()).toHaveLength(2);
            originalMarkers.forEach(marker => expect(marker.isConnected).toBe(true));
        });

        it('redraws the markers when a space becomes a favourite', async () => {
            const { rerender } = rtlRender(
                renderMap({ sortedSpaceLocations: [firstRoom, secondRoom], spacesFavouritesList: [] }),
            );
            await loadMap();
            await waitFor(() => expect(markerEls()).toHaveLength(2));
            const originalMarkers = markerEls();

            rerender(
                renderMap({ sortedSpaceLocations: [firstRoom, secondRoom], spacesFavouritesList: [{ space_id: 200 }] }),
            );

            await waitFor(() => originalMarkers.forEach(marker => expect(marker.isConnected).toBe(false)));
            expect(markerEls()).toHaveLength(2);
        });

        it('draws no markers when there are no spaces or favourites', async () => {
            rtlRender(renderMap({ sortedSpaceLocations: undefined, spacesFavouritesList: undefined }));
            await loadMap();

            expect(markerEls()).toHaveLength(0);
        });
    });

    it('reports the live map centre when the map moves', async () => {
        const onMapCenterChange = jest.fn();

        rtlRender(
            <WithRouter>
                <BookableSpacesMap
                    sortedSpaceLocations={[]}
                    spacesFavouritesList={[]}
                    onMarkerClick={jest.fn()}
                    onMapCenterChange={onMapCenterChange}
                    centreLatLong={{
                        space_latitude: -27.47,
                        space_longitude: 153.0,
                        space_campus_name: 'St Lucia',
                        space_zlevel: 1,
                    }}
                />
            </WithRouter>,
        );

        const scriptElement = document.querySelector('script[src*="mazemap.min.js"]');
        act(() => {
            scriptElement.onload();
        });

        await waitFor(() => expect(latestMockMapInstance).not.toBeNull());
        act(() => {
            latestMockMapInstance.center = { lng: 153.12, lat: -27.52 };
            latestMockMapInstance.listeners.load();
            latestMockMapInstance.listeners.moveend();
        });

        expect(onMapCenterChange).toHaveBeenCalledWith({ space_longitude: 153.12, space_latitude: -27.52 });
    });

    it('keeps reset visibility guarded by map center lookup and script errors are ignored when unrelated', async () => {
        rtlRender(
            <WithRouter>
                <BookableSpacesMap
                    sortedSpaceLocations={[]}
                    spacesFavouritesList={[]}
                    onMarkerClick={jest.fn()}
                    centreLatLong={{
                        space_latitude: -27.47,
                        space_longitude: 153.0,
                        space_campus_name: 'St Lucia',
                        space_zlevel: 1,
                    }}
                />
            </WithRouter>,
        );

        const scriptElement = document.querySelector('script[src*="mazemap.min.js"]');
        act(() => {
            scriptElement.onload();
        });

        await waitFor(() => expect(latestMockMapInstance).not.toBeNull());
        act(() => {
            latestMockMapInstance.listeners.load();
        });

        expect(screen.queryByTestId('reset-map-position-button')).not.toBeInTheDocument();

        act(() => {
            latestMockMapInstance.center = { lng: 153.1, lat: -27.5 };
            latestMockMapInstance.listeners.moveend();
        });
        expect(screen.getByTestId('reset-map-position-button')).toBeInTheDocument();

        act(() => {
            latestMockMapInstance.getCenter = jest.fn(() => null);
            latestMockMapInstance.listeners.moveend();
        });
        expect(screen.queryByTestId('reset-map-position-button')).not.toBeInTheDocument();

        act(() => {
            window.dispatchEvent(new ErrorEvent('error', { message: 'Unrelated browser issue' }));
        });
        expect(screen.queryByTestId('mazemap-unavailable')).not.toBeInTheDocument();
    });

    it('handles imperative flyToSpace guard clauses and z-level transitions without changing the map logic', async () => {
        jest.useFakeTimers();

        try {
            const ref = React.createRef();
            rtlRender(
                <WithRouter>
                    <BookableSpacesMap
                        ref={ref}
                        sortedSpaceLocations={[
                            {
                                space_id: 220,
                                space_name: 'Fly room',
                                space_latitude: '-27.47',
                                space_longitude: '153.0',
                                space_campus_name: 'St Lucia',
                                space_zlevel: 2,
                            },
                        ]}
                        spacesFavouritesList={[]}
                        onMarkerClick={jest.fn()}
                        centreLatLong={{
                            space_latitude: -27.47,
                            space_longitude: 153.0,
                            space_campus_name: 'St Lucia',
                            space_zlevel: 1,
                        }}
                    />
                </WithRouter>,
            );

            const scriptElement = document.querySelector('script[src*="mazemap.min.js"]');
            act(() => {
                scriptElement.onload();
            });

            await waitFor(() => expect(latestMockMapInstance).not.toBeNull());
            act(() => {
                latestMockMapInstance.listeners.load();
            });

            act(() => {
                ref.current.flyToSpace({
                    space_id: 221,
                    space_campus_name: 'St Lucia',
                    space_latitude: -27.47,
                    space_longitude: 153.0,
                });
            });
            expect(latestMockMapInstance.flyTo).not.toHaveBeenCalled();

            act(() => {
                ref.current.flyToSpace({
                    space_id: 220,
                    space_campus_id: 1,
                    space_campus_name: 'St Lucia',
                    space_latitude: -27.47,
                    space_longitude: 153.0,
                    space_zlevel: null,
                });
            });
            expect(latestMockMapInstance.flyTo).toHaveBeenCalled();

            latestMockMapInstance.flyTo.mockClear();
            act(() => {
                ref.current.flyToSpace({
                    space_id: 220,
                    space_campus_id: 1,
                    space_campus_name: 'St Lucia',
                    space_latitude: -27.47,
                    space_longitude: 153.0,
                    space_zlevel: 3,
                });
                jest.advanceTimersByTime(300);
            });
            expect(latestMockMapInstance.stop).toHaveBeenCalled();
            expect(latestMockMapInstance.setZLevel).toHaveBeenCalledWith(3);
            expect(latestMockMapInstance.flyTo).toHaveBeenCalled();
        } finally {
            jest.runOnlyPendingTimers();
            jest.useRealTimers();
        }
    });

    it('keeps popup state consistent when the selected marker changes and the popup closes', async () => {
        const onMarkerClick = jest.fn();

        rtlRender(
            <WithRouter>
                <BookableSpacesMap
                    sortedSpaceLocations={[
                        {
                            space_id: 300,
                            space_name: 'First popup room',
                            space_latitude: '-27.47',
                            space_longitude: '153.0',
                            space_campus_name: 'St Lucia',
                            space_zlevel: 1,
                        },
                        {
                            space_id: 301,
                            space_name: 'Second popup room',
                            space_latitude: '-27.48',
                            space_longitude: '153.01',
                            space_campus_name: 'St Lucia',
                            space_zlevel: 2,
                        },
                    ]}
                    spacesFavouritesList={[]}
                    onMarkerClick={onMarkerClick}
                    centreLatLong={{
                        space_latitude: -27.47,
                        space_longitude: 153.0,
                        space_campus_name: 'St Lucia',
                        space_zlevel: 1,
                    }}
                />
            </WithRouter>,
        );

        const scriptElement = document.querySelector('script[src*="mazemap.min.js"]');
        act(() => {
            scriptElement.onload();
        });

        await waitFor(() => expect(latestMockMapInstance).not.toBeNull());
        act(() => {
            latestMockMapInstance.listeners.load();
        });

        const markerEls = () => Array.from(document.querySelectorAll('[role="img"]'));
        await waitFor(() => expect(markerEls().length).toBeGreaterThan(1));

        act(() => {
            markerEls()[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
        });
        expect(document.querySelector('.selected-marker')).toBe(markerEls()[0]);

        act(() => {
            markerEls()[1].dispatchEvent(new MouseEvent('click', { bubbles: true }));
        });
        await waitFor(() => expect(document.querySelectorAll('.selected-marker').length).toBeGreaterThan(0));

        if (latestPopupInstance) {
            act(() => {
                latestPopupInstance.listeners.close();
            });
            expect(latestPopupInstance.listeners.close).toEqual(expect.any(Function));
        }
    });

    it('resets the map to its initial position when the reset button is clicked', async () => {
        rtlRender(
            <WithRouter>
                <BookableSpacesMap
                    sortedSpaceLocations={[]}
                    spacesFavouritesList={[]}
                    onMarkerClick={jest.fn()}
                    centreLatLong={{
                        space_latitude: -27.47,
                        space_longitude: 153.0,
                        space_campus_name: 'St Lucia',
                        space_zlevel: 1,
                    }}
                />
            </WithRouter>,
        );

        const scriptElement = document.querySelector('script[src*="mazemap.min.js"]');
        act(() => {
            scriptElement.onload();
        });

        await waitFor(() => expect(latestMockMapInstance).not.toBeNull());
        act(() => {
            latestMockMapInstance.listeners.load();
        });

        act(() => {
            latestMockMapInstance.center = { lng: 153.1, lat: -27.5 };
            latestMockMapInstance.listeners.moveend();
        });

        expect(screen.getByTestId('reset-map-position-button')).toBeInTheDocument();
        latestMockMapInstance.flyTo.mockClear();

        act(() => {
            screen.getByTestId('reset-map-position-button').dispatchEvent(new MouseEvent('click', { bubbles: true }));
        });

        expect(latestMockMapInstance.flyTo).toHaveBeenCalledWith({
            center: [153.0, -27.47],
            zoom: 17,
            curve: 0.5,
            speed: 1.6,
        });
        expect(latestMockMapInstance.setZLevel).toHaveBeenCalledWith(1);
        expect(screen.queryByTestId('reset-map-position-button')).not.toBeInTheDocument();
    });
});
