// Stub for Leaflet in Jest — it relies on browser APIs unavailable in Node
const leaflet = {
  map: jest.fn(),
  tileLayer: jest.fn(),
  marker: jest.fn(() => ({ addTo: jest.fn(), bindPopup: jest.fn() })),
  icon: jest.fn(),
  polyline: jest.fn(),
  latLngBounds: jest.fn(),
};

export default leaflet;
module.exports = leaflet;
