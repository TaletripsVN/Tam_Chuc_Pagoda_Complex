/* ==========================================================================
   TALETRIP – INTERACTIVE LEAFLET MAPS v3
   - Khắc phục triệt để xung đột biến toàn cục L (Lenis vs Leaflet)
   - Tự động chuyển nguồn tile OpenStreetMap -> CARTO Voyager (dữ liệu OSM)
     khi mở trực tiếp qua file:// hoặc khi tile OSM bị giới hạn Referer
   - Tự động invalidateSize() qua ResizeObserver & IntersectionObserver
   - Hỗ trợ chuyển lớp Kết nối vùng / Quần thể Tam Chúc, Fit Bounds & Google Maps
   ========================================================================== */

(function () {
  const TAM_CHUC_DEST = '20.5641,105.8197';

  const TILE_PROVIDERS = [
    {
      name: 'OpenStreetMap',
      url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      options: {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
      }
    },
    {
      name: 'Esri World Street Map',
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
      options: {
        maxZoom: 19,
        attribution: 'Tiles &copy; Esri &mdash; OpenStreetMap &amp; GIS Community'
      }
    },
    {
      name: 'Esri Satellite',
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      options: {
        maxZoom: 18,
        attribution: 'Tiles &copy; Esri &mdash; Earthstar Geographics'
      }
    }
  ];

  function getPack() {
    return window.TaleTripI18n
      ? window.TaleTripI18n.getContentPack()
      : window.TaleTripContentVI;
  }

  function createHeritageIcon(index, isPrimary) {
    return L.divIcon({
      className: '',
      html: `<div class="custom-heritage-marker ${isPrimary ? 'custom-heritage-marker--primary' : ''}"><span>${index}</span></div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -30]
    });
  }

  function attachResilientTileLayer(map) {
    // Ưu tiên OpenStreetMap làm lớp bản đồ mặc định; tự chuyển sang Esri World Street Map
    // nếu nguồn OSM gặp lỗi mạng/giới hạn, đồng thời cung cấp nút chọn lớp Vệ tinh.
    const osmLayer = L.tileLayer(TILE_PROVIDERS[0].url, TILE_PROVIDERS[0].options);
    const esriStreetLayer = L.tileLayer(TILE_PROVIDERS[1].url, TILE_PROVIDERS[1].options);
    const satelliteLayer = L.tileLayer(TILE_PROVIDERS[2].url, TILE_PROVIDERS[2].options);

    osmLayer.addTo(map);

    let osmErrors = 0;
    let switchedToFallback = false;
    osmLayer.on('tileerror', () => {
      osmErrors += 1;
      if (osmErrors >= 3 && !switchedToFallback && map.hasLayer(osmLayer)) {
        switchedToFallback = true;
        map.removeLayer(osmLayer);
        esriStreetLayer.addTo(map);
      }
    });

    L.control.layers(
      {
        'OpenStreetMap': osmLayer,
        'Bản đồ đường phố': esriStreetLayer,
        'Vệ tinh': satelliteLayer
      },
      null,
      { position: 'topright', collapsed: true }
    ).addTo(map);
  }

  function buildInteractiveMap(options) {
    const {
      containerId,
      sidebarId,
      initialDataKey,
      defaultCenter,
      defaultZoom,
      type,
      modeSwitchSelector
    } = options;

    const mapEl = document.getElementById(containerId);
    const sidebarEl = document.getElementById(sidebarId);
    if (!mapEl || !sidebarEl) return;

    let currentDataKey = initialDataKey;
    const initialItems = getPack()?.[currentDataKey];
    if (!initialItems || !initialItems.length) return;

    if (typeof L === 'undefined' || typeof L.map !== 'function') {
      mapEl.innerHTML = `<div class="map-offline-notice">${getPack()?.ui?.mapError || 'Không thể tải thư viện bản đồ Leaflet. Vui lòng kiểm tra kết nối mạng.'}</div>`;
      return;
    }

    const map = L.map(containerId, {
      scrollWheelZoom: false,
      zoomControl: true
    }).setView(defaultCenter, defaultZoom);

    attachResilientTileLayer(map);

    const markerLayer = L.layerGroup().addTo(map);
    let markers = {};
    let activePinId = initialItems[0].id;

    // Nút "Xem tất cả điểm" (Fit Bounds) trong sidebar
    let toolsBar = sidebarEl.querySelector('.map-sidebar__tools');
    if (!toolsBar) {
      toolsBar = document.createElement('div');
      toolsBar.className = 'map-sidebar__tools';
      const fitBtn = document.createElement('button');
      fitBtn.type = 'button';
      fitBtn.className = 'map-fit-btn';
      fitBtn.dataset.i18n = 'fitAllPins';
      fitBtn.textContent = getPack()?.ui?.fitAllPins || 'Xem tất cả điểm';
      fitBtn.addEventListener('click', () => fitCurrentBounds(true));
      toolsBar.appendChild(fitBtn);
      sidebarEl.appendChild(toolsBar);
    }

    function fitCurrentBounds(animate) {
      const items = getPack()?.[currentDataKey] || [];
      if (!items.length) return;
      const bounds = L.latLngBounds(items.map((loc) => loc.coords));
      map.fitBounds(bounds, {
        padding: [42, 42],
        maxZoom: currentDataKey === 'complexSpots' ? 14 : 13,
        animate: Boolean(animate)
      });
    }

    function renderLayerAndSidebar(shouldFit) {
      const pack = getPack();
      const items = pack?.[currentDataKey] || [];
      const ui = pack?.ui || {};

      markerLayer.clearLayers();
      markers = {};
      sidebarEl.querySelectorAll('.map-pin-btn').forEach((btn) => btn.remove());

      const fitBtn = sidebarEl.querySelector('.map-fit-btn');
      if (fitBtn && ui.fitAllPins) fitBtn.textContent = ui.fitAllPins;

      if (!items.some((i) => i.id === activePinId) && items.length) {
        activePinId = items[0].id;
      }

      items.forEach((loc, idx) => {
        const viItem = window.TaleTripContentVI?.[currentDataKey]?.[idx] || loc;
        const marker = L.marker(loc.coords, {
          icon: createHeritageIcon(idx + 1, Boolean(loc.primary))
        }).addTo(markerLayer);
        markers[loc.id] = marker;

        let gmapsUrl;
        let gmapsLabel;
        if (type === 'food') {
          gmapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(viItem.name + ', ' + (viItem.address || 'Ninh Bình'))}`;
          gmapsLabel = ui.openGmaps || 'Mở trên Google Maps →';
        } else if (loc.isDestination) {
          gmapsUrl = `https://www.google.com/maps/search/?api=1&query=${loc.coords[0]},${loc.coords[1]}`;
          gmapsLabel = ui.openGmaps || 'Mở trên Google Maps →';
        } else {
          gmapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${loc.coords[0]},${loc.coords[1]}&destination=${TAM_CHUC_DEST}`;
          gmapsLabel = ui.routeToTamChuc || ui.viewDirections || 'Chỉ đường đến Tam Chúc →';
        }

        const popupHtml = type === 'food'
          ? `
            <div class="map-popup">
              ${loc.category ? `<span class="map-popup__badge">${loc.category}</span>` : ''}
              <strong class="map-popup__title">${loc.name}</strong>
              <div class="map-popup__meta">${loc.address}</div>
              <div class="map-popup__desc"><strong>${ui.dishLabel || 'Món nổi bật:'}</strong> ${loc.dish}</div>
              <a href="${gmapsUrl}" target="_blank" rel="noopener noreferrer" class="map-popup__link">${gmapsLabel}</a>
            </div>
          `
          : `
            <div class="map-popup">
              <span class="map-popup__badge">${loc.role}</span>
              <strong class="map-popup__title">${loc.name}</strong>
              <div class="map-popup__desc">${loc.desc}</div>
              <a href="${gmapsUrl}" target="_blank" rel="noopener noreferrer" class="map-popup__link">${gmapsLabel}</a>
            </div>
          `;

        marker.bindPopup(popupHtml);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'map-pin-btn' + (loc.id === activePinId ? ' is-active' : '');
        btn.dataset.pinId = loc.id;
        btn.innerHTML = `
          <span class="map-pin-btn__name">${idx + 1}. ${loc.name}</span>
          <span class="map-pin-btn__meta">${type === 'food' ? loc.address : loc.role}</span>
        `;

        btn.addEventListener('click', () => {
          activePinId = loc.id;
          sidebarEl.querySelectorAll('.map-pin-btn').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          map.invalidateSize();
          const targetZoom = currentDataKey === 'complexSpots' ? 14 : (type === 'food' ? 14 : 12);
          map.flyTo(loc.coords, targetZoom, { duration: 0.85 });
          marker.openPopup();
        });

        marker.on('click', () => {
          activePinId = loc.id;
          sidebarEl.querySelectorAll('.map-pin-btn').forEach((b) => {
            b.classList.toggle('is-active', b.dataset.pinId === loc.id);
          });
        });

        sidebarEl.appendChild(btn);
      });

      if (shouldFit) fitCurrentBounds(true);
    }

    renderLayerAndSidebar(false);

    // Đảm bảo tính lại kích thước bản đồ sau khi layout, font và reveal animation ổn định
    const refreshMapLayout = (shouldFit) => {
      map.invalidateSize({ animate: false });
      if (shouldFit) fitCurrentBounds(false);
    };

    requestAnimationFrame(() => refreshMapLayout(true));
    setTimeout(() => refreshMapLayout(true), 250);
    window.addEventListener('load', () => refreshMapLayout(true));
    window.addEventListener('resize', () => map.invalidateSize());

    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => map.invalidateSize({ animate: false }));
      ro.observe(mapEl);
    }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            refreshMapLayout(false);
          }
        },
        { threshold: 0.05 }
      );
      io.observe(mapEl);
    }

    window.addEventListener('taletrip:langchange', () => renderLayerAndSidebar(false));

    if (modeSwitchSelector) {
      const modeBtns = document.querySelectorAll(modeSwitchSelector);
      modeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextKey = btn.dataset.mapDataset;
          if (!nextKey || nextKey === currentDataKey) return;
          currentDataKey = nextKey;
          modeBtns.forEach((b) => {
            const active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', String(active));
          });
          map.invalidateSize({ animate: false });
          renderLayerAndSidebar(true);
        });
      });
    }

    document.querySelectorAll('[data-focus-pin]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const pinId = trigger.dataset.focusPin;
        const targetBtn = sidebarEl.querySelector(`[data-pin-id="${pinId}"]`);
        mapEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (targetBtn) {
          setTimeout(() => targetBtn.click(), 180);
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    buildInteractiveMap({
      containerId: 'foodMap',
      sidebarId: 'foodMapSidebar',
      initialDataKey: 'foodLocations',
      defaultCenter: [20.558, 105.875],
      defaultZoom: 12,
      type: 'food'
    });

    buildInteractiveMap({
      containerId: 'routeMap',
      sidebarId: 'routeMapSidebar',
      initialDataKey: 'routeWaypoints',
      defaultCenter: [20.68, 105.86],
      defaultZoom: 9,
      type: 'route',
      modeSwitchSelector: '[data-map-dataset]'
    });
  });
})();
