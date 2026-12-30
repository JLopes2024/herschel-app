// Coordenadas da cena SVG, de 0 a 1000 em cada eixo.
export const experiment = {
  optics: {
    beamX: 500, sourceY: 265, sourceRadius: 10, endRadius: 50,
    projectionY: 765, maxY: 850, halfHeight: 50,
    minWidth: 340, maxWidth: 560, infraredFraction: 0.12,
  },
  thermometer: {
    start: { x: 804, y: 563 },
    bounds: { left: 42, right: 958, top: 365, bottom: 958 },
  },
  heat: {
    ambient: 9.2, direct: 13.6, peak: 14.2,
    visible: [10.3, 10.5, 10.7, 11, 11.7, 12.4, 13.1],
    warming: 1.5, cooling: 2.5,
  },
  prism: {
    start: { x: 230, y: 455 },
    bounds: { left: 104, right: 896, top: 440, bottom: 890 },
  },
}
