/** Central HSJA visual tokens. Update this file to change the website theme. */
export const hsjaTheme = {
  colors: {
    background: '#F7F8F5',
    surface: '#FFFFFF',
    primary: '#123D32',
    primaryHover: '#205646',
    accent: '#D8A63B',
    text: '#263238',
    muted: '#65736D',
    lightGreen: '#E8F0EC',
    border: '#E4E8E5',
    danger: '#A02221',
  },
  layout: { container: '1200px', sectionDesktop: '80px', sectionMobile: '48px' },
  radius: { button: '8px', card: '12px', section: '16px' },
  shadow: { card: '0 4px 20px rgba(0,0,0,0.06)' },
  breakpoints: { mobile: '375px', largeMobile: '430px', tablet: '768px', laptop: '1024px', desktop: '1366px', wide: '1920px' },
} as const;
