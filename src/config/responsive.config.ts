export const responsiveConfig = {
  breakpoints: { smallMobile: '320px', mobile: '375px', largeMobile: '430px', tablet: '768px', largeTablet: '1024px', laptop: '1366px', desktop: '1440px', wide: '1920px' },
  principles: ['mobile-first', 'no-horizontal-overflow', 'touch-friendly-controls', 'responsive-media', 'keyboard-accessible-navigation'],
} as const;

export const responsiveViewports = [
  { name: 'small-mobile', width: 320, height: 568, device: 'compact phone' },
  { name: 'mobile', width: 375, height: 812, device: 'phone' },
  { name: 'large-mobile', width: 430, height: 932, device: 'large phone' },
  { name: 'android-mobile', width: 360, height: 800, device: 'Android phone' },
  { name: 'tablet-portrait', width: 768, height: 1024, device: 'tablet portrait' },
  { name: 'tablet-landscape', width: 1024, height: 768, device: 'tablet landscape' },
  { name: 'small-desktop', width: 1280, height: 800, device: 'small desktop' },
  { name: 'laptop', width: 1366, height: 768, device: 'laptop' },
  { name: 'desktop', width: 1440, height: 900, device: 'desktop' },
  { name: 'wide-desktop', width: 1920, height: 1080, device: 'wide desktop' },
] as const;
