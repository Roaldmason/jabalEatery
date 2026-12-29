/* ============================================================
   JABAL EATERY — Live delivery tracking (Leaflet / OpenStreetMap)
   ------------------------------------------------------------
   No API key needed: tiles come from OpenStreetMap and the map
   library is Leaflet (CDN). The rider position is simulated from
   the order timeline (Ordered → Movement → Delivered) so the
   design is finished now; to make it REAL, the rider app only
   has to POST its GPS to POST /api/orders/:id/location
   (see server.js) and this module will plot those points —
   same UI, live data. See CHANGES_DOCUMENTATION.md §6.
   ============================================================ */
(function () {
  function cfg() { return window.JABAL_CONFIG || {}; }
  function restaurant() { return cfg().restaurant || { lat: 5.6037, lng: -0.1870, name: "Jabal Eatery" }; }

  function haversineKm(a, b) {
    function rad(x) { return (x * Math.PI) / 180; }
    var dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  }

  // Deterministic pseudo-destination from the order id (stable per order)
  function destinationFor(order) {
    if (order && order.coords && isFinite(order.coords.lat) && isFinite(order.coords.lng)) {
      return { lat: Number(order.coords.lat), lng: Number(order.coords.lng) };
    }
    var seed = 0;
    var s = String((order && order.orderId) || "order");
    for (var i = 0; i < s.length; i++) seed = (seed * 31 + s.charCodeAt(i)) >>> 0;
    var bearing = (seed % 360) * Math.PI / 180;
    var distKm = 0.9 + (seed % 200) / 100; // 0.9 – 2.9 km
    var r = restaurant();
    var lat = r.lat + (distKm * Math.cos(bearing)) / 111;
    var lng = r.lng + (distKm * Math.sin(bearing)) / (111 * Math.cos(r.lat * Math.PI / 180));
    return { lat: lat, lng: lng };
  }

  // 0 = still at restaurant, 1 = delivered. Mirrors the status steps.
  function progressFor(order) {
    if (!order) return 0;
    if (order.status === "delivered") return 1;
    if (order.status === "cancelled") return 0;
    var started = new Date(order.date).getTime();
    if (order.deliveredAt) return 1;
    var hrs = (Date.now() - started) / 3600000;
    if (hrs <= 0.3) return 0;
    if (hrs >= 1.5) return 1;
    return (hrs - 0.3) / 1.2;
  }

  function pin(html, bg) {
    return L.divIcon({
      className: "",
      html: '<div style="width:34px;height:34px;border-radius:50%;background:' + bg +
        ';color:#fff;border:2px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,.35);' +
        'display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;font-family:inherit;">' + html + "</div>",
      iconSize: [34, 34],
      iconAnchor: [17, 17]
    });
  }

  // Builds the map inside `el`. Returns an update(progress) fn or null.
  function initMap(el, order) {
    if (!el || !window.L) return null;
    var from = restaurant();
    var to = destinationFor(order);
    var progress = progressFor(order);

    var map = L.map(el, { scrollWheelZoom: false }).setView([from.lat, from.lng], 14);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19
    }).addTo(map);

    var route = L.polyline([[from.lat, from.lng], [to.lat, to.lng]], { color: "#b9a7ad", weight: 5, opacity: .8 }).addTo(map);
    var doneRoute = L.polyline([[from.lat, from.lng], [to.lat, to.lng]], { color: "#16a34a", weight: 5, opacity: .95 }).addTo(map);

    L.marker([from.lat, from.lng], { icon: pin("J", "#ff0000") })
      .addTo(map).bindPopup("<strong>Jabal Eatery</strong><br>Restaurant");
    L.marker([to.lat, to.lng], { icon: pin("⌂", "#111827") })
      .addTo(map).bindPopup("<strong>Delivery address</strong><br>" + (order.address || "Your address"));

    var riderPos = [
      from.lat + (to.lat - from.lat) * progress,
      from.lng + (to.lng - from.lng) * progress
    ];
    var rider = L.marker(riderPos, { icon: pin("➤", "#f59e0b") })
      .addTo(map).bindPopup("<strong>Your rider</strong>");

    try { map.fitBounds(route.getBounds().pad(0.25)); } catch (e) {}
    setTimeout(function () { map.invalidateSize(); }, 250);

    function update(p) {
      if (typeof p !== "number") p = progressFor(order);
      var latlng = [
        from.lat + (to.lat - from.lat) * p,
        from.lng + (to.lng - from.lng) * p
      ];
      rider.setLatLng(latlng);
      doneRoute.setLatLngs([[from.lat, from.lng], latlng]);
      return p;
    }
    update(progress);
    return update;
  }

  window.JabalTracking = {
    haversineKm: haversineKm,
    destinationFor: destinationFor,
    progressFor: progressFor,
    initMap: initMap,
    restaurant: restaurant
  };
})();
