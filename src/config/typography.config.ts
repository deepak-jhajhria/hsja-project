export const typographyConfig = {
  english: 'Inter',
  hindi: 'Noto Sans Devanagari',
  weights: [400, 500, 600, 700] as const,
  sizes: { h1: '56px', h2: '40px', h3: '28px', h4: '22px', body: '16px', small: '14px', caption: '12px', button: '15px' },
  lineHeight: { body: 1.7, heading: 1.2, compact: 1.4 },
} as const;
