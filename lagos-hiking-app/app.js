// ---------------------------
// Dark / Light Mode automatisch
// ---------------------------
const darkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;

const mapStyle = darkMode 
  ? 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'
  : 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json';

// ---------------------------
// MapLibre Karte
// ---------------------------
const map = new maplibregl.Map({
  container: 'map',
  style: mapStyle,
  center: [-8.674, 37.102], // Lagos-Zentrum
  zoom: 13
});

// GPS / Standort
const geo = new maplibregl.GeolocateControl({
  positionOptions: { enableHighAccuracy: true },
  trackUserLocation: true,
  showUserHeading: true
});
map.addControl(geo);

function centerUser() { geo.trigger(); }

// ---------------------------
// Wander-Routen mit Glow
// ---------------------------
const routes = [
  { name: "Lagos ↔ Praia da Luz", gpx: "routes/lagos_praia_da_luz.gpx", color: "#FF5722" },
  { name: "Ponta da Piedade", gpx: "routes/ponta_da_piedade.gpx", color: "#4CAF50" },
  { name: "Praia Dona Ana → Ponta da Piedade", gpx: "routes/praia_dona_ana.gpx", color: "#2196F3" },
  { name: "Altstadt Lagos Walk", gpx: "routes/altstadt_lagos.gpx", color: "#9C27B0" },
  { name: "PR1 – Pedro do Galo", gpx: "routes/pr1_pedro_do_galo.gpx", color: "#FF9800" }
];

routes.forEach(route => {
  fetch(route.gpx)
    .then(res => res.text())
    .then(gpxText => {
      const geojson = toGeoJSON.gpx(new DOMParser().parseFromString(gpxText, "text/xml"));
      map.addSource(route.name, { type: "geojson", data: geojson });
      map.addLayer({
        id: route.name,
        type: "line",
        source: route.name,
        layout: { "line-join": "round", "line-cap": "round" },
        paint: { 
          "line-color": route.color, 
          "line-width": 6,
          "line-blur": 2
        }
      });
    });
});

// ---------------------------
// POIs – Emoji Marker mit Schatten
// ---------------------------
const pois = [
  // Restaurants
  { name: "Restaurante O Camilo", coords: [-8.6705, 37.0949], type: "restaurant" },
  { name: "Adega da Marina", coords: [-8.6734, 37.1038], type: "restaurant" },
  { name: "Casa do Prego", coords: [-8.6690, 37.1046], type: "restaurant" },
  { name: "Darling", coords: [-8.6768, 37.1025], type: "restaurant" },

  // Aussichtspunkte
  { name: "Ponta da Piedade Lighthouse", coords: [-8.6700, 37.0858], type: "viewpoint" },
  { name: "Praia Dona Ana Viewpoint", coords: [-8.6772, 37.0912], type: "viewpoint" },
  { name: "Camilo Beach Stairs", coords: [-8.6755, 37.0918], type: "viewpoint" },
  { name: "Marina Lagos Viewpoint", coords: [-8.6740, 37.1020], type: "viewpoint" }
];

pois.forEach(poi => {
  new maplibregl.Marker({ element: createMarker(poi.type) })
    .setLngLat(poi.coords)
    .setPopup(new maplibregl.Popup({ offset: 25 }).setText(poi.name))
    .addTo(map);
});

function createMarker(type){
  const el = document.createElement('div');
  el.innerHTML = type === "restaurant" ? "🍴" : "🏞️";
  el.style.fontSize = "28px";
  el.style.textShadow = "0 0 6px rgba(0,0,0,0.6)";
  return el;
}
