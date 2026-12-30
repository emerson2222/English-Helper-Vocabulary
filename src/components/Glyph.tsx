import Svg, { Path } from 'react-native-svg';
import { c } from '../theme';

const paths = {
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6',
  book: 'M12 6C10 4 6 4 3 5v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1zM12 6v14',
  play: 'M8 5l11 7-11 7z', plus: 'M12 5v14M5 12h14',
  bank: 'M3 9l9-5 9 5zM5 11v7M10 11v7M14 11v7M19 11v7M3 21h18',
  chat: 'M4 5h16v11H10l-5 4v-4H4zM8 10.5h.1M12 10.5h.1M16 10.5h.1',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', trophy: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 4 3 4M17 6h3c0 3-1 4-3 4M12 14v4M8 20h8',
  next: 'M9 5l7 7-7 7', down: 'M5 9l7 7 7-7', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5',
  share: 'M6 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 11l8-5M8 13l8 5',
  speaker: 'M4 9h4l5-4v14l-5-4H4zM16 9c1 2 1 4 0 6M19 7c2 3 2 7 0 10',
  eye: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  replay: 'M5 12a7 7 0 1 0 2-5M7 3v4h4', spark: 'M11 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 3v4M17 5h4',
  robot: 'M5 9h14v10H5zM12 9V5M12 4v.1M9 13v1M15 13v1M9 17h6M2 13v3M22 13v3',
  logout: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9', help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-1 .5-1 1-1 2M12 17v.1',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5v.1',
};
export type GlyphName = keyof typeof paths;
export const Glyph = ({ name, size = 22, color = c.cyan }: { name: GlyphName; size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><Path d={paths[name]} /></Svg>
);
export const Flag = () => (
  <Svg width={32} height={24} viewBox="0 0 32 24"><Path d="M0 0h11v24H0z" fill="#1E5FD6" /><Path d="M11 0h10v24H11z" fill="#fff" /><Path d="M21 0h11v24H21z" fill="#F0414B" /></Svg>
);
