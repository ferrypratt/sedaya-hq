import { Font } from '@react-pdf/renderer';

let registered = false;

export function registerSedayaPdfFonts() {
  if (registered) return;
  registered = true;

  const base =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : '';

  Font.register({
    family: 'National Park',
    fonts: [
      { src: `${base}/fonts/NationalPark-SemiBold.ttf`, fontWeight: 600 },
      { src: `${base}/fonts/NationalPark-Bold.ttf`, fontWeight: 700 },
      { src: `${base}/fonts/NationalPark-ExtraBold.ttf`, fontWeight: 800 },
    ],
  });

  Font.register({
    family: 'Plus Jakarta Sans',
    fonts: [
      { src: `${base}/fonts/PlusJakartaSans-Regular.ttf`, fontWeight: 400 },
      { src: `${base}/fonts/PlusJakartaSans-Medium.ttf`, fontWeight: 500 },
      { src: `${base}/fonts/PlusJakartaSans-SemiBold.ttf`, fontWeight: 600 },
      { src: `${base}/fonts/PlusJakartaSans-Bold.ttf`, fontWeight: 700 },
    ],
  });

  Font.registerHyphenationCallback((word) => [word]);
}
