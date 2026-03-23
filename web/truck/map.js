// js/map.js

let map = null;
let markers = {};
let userMarker = null;

function initializeMap() {
    // Center on Poblacion, Norzagaray
    const center = { lat: 14.9167, lng: 121.0500 };
    
    map = new google.maps.Map(document.getElementById('map'), {
        zoom: 15,
        center: center,
        mapTypeControl: true,
        streetViewControl: false,
        fullscreenControl: true,
        styles: getCurrentMapStyle()
    });
    
    // Add user location marker if available
    if (currentUser && currentUser.latitude && currentUser.longitude) {
        addUserMarker(currentUser.latitude, currentUser.longitude);
    }
}

function getCurrentMapStyle() {
    const isDark = document.documentElement.hasAttribute('data-theme');
    
    if (isDark) {
        // Dark mode map style
        return [
            { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
            { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
            { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
            {
                featureType: "administrative.locality",
                elementType: "labels.text.fill",
                stylers: [{ color: "#d59563" }],
            },
            {
                featureType: "poi",
                elementType: "labels.text.fill",
                stylers: [{ color: "#d59563" }],
            },
            {
                featureType: "poi.park",
                elementType: "geometry",
                stylers: [{ color: "#263c3f" }],
            },
            {
                featureType: "poi.park",
                elementType: "labels.text.fill",
                stylers: [{ color: "#6b9a76" }],
            },
            {
                featureType: "road",
                elementType: "geometry",
                stylers: [{ color: "#38414e" }],
            },
            {
                featureType: "road",
                elementType: "geometry.stroke",
                stylers: [{ color: "#212a37" }],
            },
            {
                featureType: "road",
                elementType: "labels.text.fill",
                stylers: [{ color: "#9ca5b3" }],
            },
            {
                featureType: "road.highway",
                elementType: "geometry",
                stylers: [{ color: "#746855" }],
            },
            {
                featureType: "road.highway",
                elementType: "geometry.stroke",
                stylers: [{ color: "#1f2835" }],
            },
            {
                featureType: "road.highway",
                elementType: "labels.text.fill",
                stylers: [{ color: "#f3d19c" }],
            },
            {
                featureType: "transit",
                elementType: "geometry",
                stylers: [{ color: "#2f3948" }],
            },
            {
                featureType: "transit.station",
                elementType: "labels.text.fill",
                stylers: [{ color: "#d59563" }],
            },
            {
                featureType: "water",
                elementType: "geometry",
                stylers: [{ color: "#17263c" }],
            },
            {
                featureType: "water",
                elementType: "labels.text.fill",
                stylers: [{ color: "#515c6d" }],
            },
            {
                featureType: "water",
                elementType: "labels.text.stroke",
                stylers: [{ color: "#17263c" }],
            },
        ];
    }
    
    return []; // Default light mode
}

function addUserMarker(lat, lng) {
    if (userMarker) {
        userMarker.setMap(null);
    }
    
    userMarker = new google.maps.Marker({
        position: { lat: parseFloat(lat), lng: parseFloat(lng) },
        map: map,
        icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 10,
            fillColor: '#4285F4',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2,
        },
        title: 'Your Location'
    });
    
    // Add info window
    const infoWindow = new google.maps.InfoWindow({
        content: '<div><strong>Your Location</strong></div>'
    });
    
    userMarker.addListener('click', () => {
        infoWindow.open(map, userMarker);
    });
}

function updateMap(trucks) {
    if (!map) {
        initializeMap();
    }
    
    // Clear existing truck markers
    Object.values(markers).forEach(marker => marker.setMap(null));
    markers = {};
    
    // Add truck markers
    trucks.forEach(truck => {
        if (truck.latitude && truck.longitude) {
            const position = {
                lat: parseFloat(truck.latitude),
                lng: parseFloat(truck.longitude)
            };
            
            const marker = new google.maps.Marker({
                position: position,
                map: map,
                icon: {
                    url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                        <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="10" fill="#4CAF50"/>
                            <text x="12" y="16" text-anchor="middle" fill="white" font-size="12">🚛</text>
                        </svg>
                    `),
                    scaledSize: new google.maps.Size(40, 40)
                },
                title: `Truck ${truck.truck_number}`
            });
            
            // Create info window
            const infoWindow = new google.maps.InfoWindow({
                content: `
                    <div style="padding: 8px;">
                        <h3 style="margin: 0 0 8px 0;">🚛 Truck ${truck.truck_number}</h3>
                        <p style="margin: 4px 0;"><strong>Plate:</strong> ${truck.plate_number}</p>
                        <p style="margin: 4px 0;"><strong>Collector:</strong> ${truck.collector_name || 'N/A'}</p>
                        <p style="margin: 4px 0;"><strong>Last Update:</strong> ${new Date(truck.last_update).toLocaleTimeString()}</p>
                        ${truck.speed ? `<p style="margin: 4px 0;"><strong>Speed:</strong> ${parseFloat(truck.speed).toFixed(1)} m/s</p>` : ''}
                    </div>
                `
            });
            
            marker.addListener('click', () => {
                // Close all other info windows
                Object.values(markers).forEach(m => {
                    if (m.infoWindow) m.infoWindow.close();
                });
                infoWindow.open(map, marker);
            });
            
            marker.infoWindow = infoWindow;
            markers[`truck_${truck.truck_id}`] = marker;
        }
    });
    
    // Auto-fit bounds if there are markers
    if (Object.keys(markers).length > 0) {
        const bounds = new google.maps.LatLngBounds();
        Object.values(markers).forEach(marker => {
            bounds.extend(marker.getPosition());
        });
        if (userMarker) {
            bounds.extend(userMarker.getPosition());
        }
        map.fitBounds(bounds);
    }
}

// Initialize map when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    if (typeof google !== 'undefined') {
        setTimeout(initializeMap, 1000);
    }
});

// Update map style when theme changes
const observer = new MutationObserver(() => {
    if (map) {
        map.setOptions({ styles: getCurrentMapStyle() });
    }
});

observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
});