// Each theme provides: ink (text/borders), paper (cards), danger (alerts)
// and five background colors, one per score multiplier tier (x1 ... x5).
export const THEMES = {
  sunrise: {
    id: 'sunrise',
    name: 'Sunrise',
    price: 0,
    ink: '#000000',
    paper: '#FFFFFF',
    danger: '#FF2D2D',
    bgs: ['#FFD60A', '#FF6FB5', '#5CF2B0', '#6C8CFF', '#FF8A3D'],
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight',
    price: 200,
    ink: '#F4F4F5',
    paper: '#14172B',
    danger: '#FF4D6D',
    bgs: ['#0B1020', '#2A0F3A', '#0B3B2E', '#0C2A5B', '#5B2A0C'],
  },
  bubblegum: {
    id: 'bubblegum',
    name: 'Bubblegum',
    price: 200,
    ink: '#3B1D5A',
    paper: '#FFFFFF',
    danger: '#E0245E',
    bgs: ['#FFC8DD', '#BDE0FE', '#CDEAC0', '#FFE5A5', '#D9C2FF'],
  },
  terminal: {
    id: 'terminal',
    name: 'Terminal',
    price: 300,
    ink: '#3DFF6B',
    paper: '#021208',
    danger: '#FF5A36',
    bgs: ['#031A0B', '#06280F', '#0A3A17', '#0E4A1F', '#12602A'],
  },
}

export const THEME_LIST = Object.values(THEMES)
