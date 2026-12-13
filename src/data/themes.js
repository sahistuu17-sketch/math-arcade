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
  ocean: {
    id: 'ocean',
    name: 'Ocean',
    price: 250,
    ink: '#06283D',
    paper: '#F1FAFF',
    danger: '#FF6B35',
    bgs: ['#7FDBFF', '#4DD0E1', '#80CBC4', '#64B5F6', '#4FC3F7'],
  },
  retro: {
    id: 'retro',
    name: 'Retro',
    price: 250,
    ink: '#2B1B17',
    paper: '#FFF4DC',
    danger: '#D7263D',
    bgs: ['#F4D35E', '#EE964B', '#F95738', '#7FB069', '#8E7DBE'],
  },
  mono: {
    id: 'mono',
    name: 'Mono',
    price: 150,
    ink: '#111111',
    paper: '#FFFFFF',
    danger: '#E11D48',
    bgs: ['#EDEDED', '#DCDCDC', '#CBCBCB', '#B9B9B9', '#A5A5A5'],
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
