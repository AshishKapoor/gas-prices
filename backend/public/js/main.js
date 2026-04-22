document.addEventListener('DOMContentLoaded', () => {
    const map = L.map('map', {
        zoomControl: false
    }).setView([12.9716, 77.5946], 11);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
    }).addTo(map);

    // Leaflet native locate control (floating button, bottom-right)
    const locateControl = L.control.locate({
        position: 'bottomright',
        flyTo: true,
        flyToBoundsOptions: { maxZoom: 14 },
        showPopup: false,
        strings: { title: 'Show my location' },
        locateOptions: { enableHighAccuracy: true }
    }).addTo(map);

    locateControl.start();

    // Fetch and render nearby coffee shops via Overpass API
    const coffeeLayer = L.layerGroup().addTo(map);

    const coffeeIcon = L.divIcon({
        className: 'custom-map-marker',
        html: `<div class="coffee-marker-dot"></div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11]
    });

    function haversineKm(lat1, lng1, lat2, lng2) {
        const R = 6371;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLng = (lng2 - lng1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    function filterRideCardsByLocation(userLat, userLng) {
        const NEARBY_KM = 150;
        let anyVisible = false;
        document.querySelectorAll('.route-card').forEach((card, i) => {
            const ride = rides[i];
            const dist = haversineKm(userLat, userLng, ride.lat, ride.lng);
            const visible = dist <= NEARBY_KM;
            card.style.display = visible ? '' : 'none';
            if (visible) anyVisible = true;
        });
        const panel = document.getElementById('routes-list');
        let emptyMsg = panel.querySelector('.no-rides-msg');
        if (!anyVisible) {
            if (!emptyMsg) {
                emptyMsg = document.createElement('p');
                emptyMsg.className = 'no-rides-msg';
                emptyMsg.style.cssText = 'color:var(--text-secondary);font-size:0.85rem;padding:8px 0;';
                emptyMsg.textContent = 'No rides found near your location.';
                panel.appendChild(emptyMsg);
            }
        } else if (emptyMsg) {
            emptyMsg.remove();
        }
    }

    async function loadNearbyCoffeeShops(lat, lng) {
        coffeeLayer.clearLayers();

        const coffeeSection = document.getElementById('coffee-section');
        const coffeeList = document.getElementById('coffee-list');
        coffeeList.innerHTML = '<p style="color:var(--text-secondary);font-size:0.85rem;">Loading…</p>';
        coffeeSection.style.display = 'block';

        const radius = 1500;

        try {
            const res = await fetch(
                `/api/v1/nearby/cafes?lat=${lat}&lng=${lng}&radius=${radius}`
            );
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            coffeeList.innerHTML = '';

            if (!data.elements.length) {
                coffeeList.innerHTML = '<p style="color:var(--text-secondary);font-size:0.85rem;">No coffee shops found nearby.</p>';
                return;
            }

            data.elements.forEach(el => {
                const lat = el.lat ?? el.center?.lat;
                const lon = el.lon ?? el.center?.lon;
                if (!lat || !lon) return;

                const name = el.tags.name || 'Coffee Shop';
                const hours = el.tags.opening_hours || '';

                const marker = L.marker([lat, lon], { icon: coffeeIcon });
                marker.bindPopup(
                    `<div style="font-family:'Outfit';color:#0f172a;padding:5px;">` +
                    `<h3 style="margin:0 0 4px;font-size:1rem;">${name}</h3>` +
                    (hours ? `<p style="margin:0;font-size:0.85rem;">🕐 ${hours}</p>` : '') +
                    `</div>`
                );
                coffeeLayer.addLayer(marker);

                const card = document.createElement('div');
                card.className = 'coffee-card';
                card.innerHTML =
                    `<h4>${name}</h4>` +
                    (hours ? `<p>🕐 ${hours}</p>` : '') +
                    `<span class="tag-coffee">Café</span>`;
                card.addEventListener('click', () => {
                    map.flyTo([lat, lon], 16, { duration: 1.2 });
                    marker.openPopup();
                });
                coffeeList.appendChild(card);
            });
        } catch (err) {
            coffeeList.innerHTML = '<p style="color:#f87171;font-size:0.85rem;">Failed to load coffee shops.</p>';
            console.warn('Overpass query failed:', err);
        }
    }

    map.on('locationfound', e => {
        filterRideCardsByLocation(e.latlng.lat, e.latlng.lng);
        loadNearbyCoffeeShops(e.latlng.lat, e.latlng.lng);
    });

    // Mock ride data
    const rides = [
        {
            id: 1,
            title: "Nandi Hills Sunrise Ride",
            distance: "60 km",
            duration: "2hrs",
            type: "Scenic",
            lat: 13.3702,
            lng: 77.6835,
            desc: "A beautiful early morning ride to catch the sunrise."
        },
        {
            id: 2,
            title: "Avalabetta Explorer",
            distance: "90 km",
            duration: "3hrs",
            type: "Adventure",
            lat: 13.5786,
            lng: 77.7514,
            desc: "Winding roads and breathtaking cliff views."
        },
        {
            id: 3,
            title: "Mysore Highway Cruise",
            distance: "140 km",
            duration: "4hrs",
            type: "Highway",
            lat: 12.2958,
            lng: 76.6394,
            desc: "Smooth tarmac for a high-speed cruising experience."
        }
    ];

    const markers = [];
    const routesListPanel = document.getElementById('routes-list');

    const defaultIcon = L.divIcon({
        className: 'custom-map-marker',
        html: `<div style="background-color:#38bdf8;width:16px;height:16px;border-radius:50%;border:3px solid #0f172a;box-shadow:0 0 10px rgba(56,189,248,0.8);"></div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11]
    });

    const activeIcon = L.divIcon({
        className: 'custom-map-marker active',
        html: `<div style="background-color:#f43f5e;width:20px;height:20px;border-radius:50%;border:3px solid #0f172a;box-shadow:0 0 15px rgba(244,63,94,0.8);"></div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
    });

    rides.forEach((ride, index) => {
        const card = document.createElement('div');
        card.className = 'route-card';
        card.innerHTML = `
            <h3>${ride.title}</h3>
            <p>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                ${ride.distance} • ${ride.duration}
            </p>
            <p style="font-size:0.85rem;margin-top:8px;">${ride.desc}</p>
            <span class="tag">${ride.type}</span>
        `;

        const marker = L.marker([ride.lat, ride.lng], { icon: defaultIcon }).addTo(map);
        marker.bindPopup(`
            <div style="font-family:'Outfit';color:#0f172a;padding:5px;">
                <h3 style="margin:0 0 5px;font-size:1.1rem;color:#0f172a;">${ride.title}</h3>
                <p style="margin:0;">Distance: ${ride.distance}</p>
            </div>
        `);
        markers.push(marker);

        card.addEventListener('click', () => {
            markers.forEach(m => m.setIcon(defaultIcon));
            marker.setIcon(activeIcon);
            map.flyTo([ride.lat, ride.lng], 12, { duration: 1.5, easeLinearity: 0.25 });
            marker.openPopup();
            document.querySelectorAll('.route-card').forEach(c => c.style.borderColor = 'rgba(255,255,255,0.1)');
            card.style.borderColor = '#38bdf8';
        });

        card.style.animation = `slideIn 0.5s ease-out ${index * 0.1 + 0.3}s both`;
        routesListPanel.appendChild(card);
    });

    const group = new L.featureGroup(markers);
    setTimeout(() => map.fitBounds(group.getBounds().pad(0.2)), 500);
});
