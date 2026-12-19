import f0 from '@fontsource/inter/files/inter-latin-400-normal.woff2?inline';
import f1 from '@fontsource/inter/files/inter-vietnamese-400-normal.woff2?inline';
import f2 from '@fontsource/inter/files/inter-latin-600-normal.woff2?inline';
import f3 from '@fontsource/inter/files/inter-vietnamese-600-normal.woff2?inline';
import f4 from '@fontsource/inter/files/inter-latin-700-normal.woff2?inline';
import f5 from '@fontsource/inter/files/inter-vietnamese-700-normal.woff2?inline';
import f6 from '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2?inline';
import f7 from '@fontsource/ibm-plex-mono/files/ibm-plex-mono-vietnamese-400-normal.woff2?inline';
import f8 from '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff2?inline';
import f9 from '@fontsource/ibm-plex-mono/files/ibm-plex-mono-vietnamese-600-normal.woff2?inline';

// Phông nhúng thẳng vào báo cáo (dạng data URI) để tệp mở ở máy khác vẫn đúng chữ mà không cần mạng.
const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const VIETNAMESE = 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB';
const FACES: Array<[string, number, string, string]> = [
  ['Inter', 400, f0, LATIN],
  ['Inter', 400, f1, VIETNAMESE],
  ['Inter', 600, f2, LATIN],
  ['Inter', 600, f3, VIETNAMESE],
  ['Inter', 700, f4, LATIN],
  ['Inter', 700, f5, VIETNAMESE],
  ['IBM Plex Mono', 400, f6, LATIN],
  ['IBM Plex Mono', 400, f7, VIETNAMESE],
  ['IBM Plex Mono', 600, f8, LATIN],
  ['IBM Plex Mono', 600, f9, VIETNAMESE],
];

export const reportFontCss = () => FACES.map(([family, weight, url, range]) => `@font-face{font-family:"${family}";font-weight:${weight};src:url(${url}) format("woff2");unicode-range:${range}}`).join('');
