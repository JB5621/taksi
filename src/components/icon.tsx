import Svg, { Circle, Path, Rect } from 'react-native-svg';

// Stroke icons copied from the Ýoldaş design (24×24 viewBox).
const ICONS = {
  logo: [<Path key="a" d="M5 4l7 8 7-8" />, <Path key="b" d="M12 12v8" />],
  arrowRight: [<Path key="a" d="M5 12h14M13 6l6 6-6 6" />],
  back: [<Path key="a" d="M15 5l-7 7 7 7" />],
  chevron: [<Path key="a" d="M9 5l7 7-7 7" />],
  sms: [<Path key="a" d="M4 5h16v11H9l-5 4z" />, <Path key="b" d="M8 10h8M8 13h5" />],
  message: [<Path key="a" d="M4 5h16v11H9l-5 4z" />],
  noWifi: [
    <Path key="a" d="M2 8.5a15 15 0 0 1 6-3.2M22 8.5a15 15 0 0 0-8.4-3.9M5 12a10 10 0 0 1 4.5-2.3M19 12a10 10 0 0 0-2.4-1.6M8.5 15.5a5 5 0 0 1 7 0" />,
    <Circle key="b" cx="12" cy="19" r="1" />,
    <Path key="c" d="M3 3l18 18" />,
  ],
  gps: [<Circle key="a" cx="12" cy="12" r="4" />, <Path key="b" d="M12 2v3M12 19v3M2 12h3M19 12h3" />],
  phone: [
    <Path key="a" d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z" />,
  ],
  check: [<Path key="a" d="M5 12.5l4.5 4.5L19 7" />],
  home: [<Path key="a" d="M4 11l8-7 8 7v9H4z" />, <Path key="b" d="M10 20v-5h4v5" />],
  school: [<Path key="a" d="M3 9l9-5 9 5-9 5z" />, <Path key="b" d="M7 11v5c3 2 7 2 10 0v-5" />],
  plus: [<Path key="a" d="M12 5v14M5 12h14" />],
  search: [<Circle key="a" cx="11" cy="11" r="7" />, <Path key="b" d="M20 20l-3.5-3.5" />],
  swap: [<Path key="a" d="M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4" />],
  pin: [
    <Path key="a" d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />,
    <Circle key="b" cx="12" cy="10" r="2.5" />,
  ],
  map: [<Path key="a" d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z" />, <Path key="b" d="M9 4v14M15 6v14" />],
  star: [<Path key="a" d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />],
  close: [<Path key="a" d="M6 6l12 12M18 6L6 18" />],
  car: [<Path key="a" d="M5 11l2-5h10l2 5" />, <Rect key="b" x="3" y="11" width="18" height="6" rx="2" />],
  clock: [<Circle key="a" cx="12" cy="12" r="8" />, <Path key="b" d="M12 8v4l3 2" />],
  sliders: [
    <Path key="a" d="M4 7h10M18 7h2M4 17h2M10 17h10" />,
    <Circle key="b" cx="16" cy="7" r="2" />,
    <Circle key="c" cx="8" cy="17" r="2" />,
  ],
  cash: [<Rect key="a" x="2" y="6" width="20" height="12" rx="2" />, <Circle key="b" cx="12" cy="12" r="3" />],
  edit: [<Path key="a" d="M4 20h4L19 9l-4-4L4 16z" />],
  moon: [<Path key="a" d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />],
  sun: [
    <Circle key="a" cx="12" cy="12" r="4" />,
    <Path key="b" d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />,
  ],
  device: [<Rect key="a" x="6" y="2" width="12" height="20" rx="3" />, <Path key="b" d="M11 18h2" />],
  logout: [<Path key="a" d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11" />],
  send: [<Path key="a" d="M22 2L11 13" />, <Path key="b" d="M22 2l-7 20-4-9-9-4z" />],
} as const;

export type IconName = keyof typeof ICONS;

type Props = { name: IconName; size?: number; color: string; strokeWidth?: number; fill?: string };

export function Icon({ name, size = 20, color, strokeWidth = 2, fill = 'none' }: Props) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessible={false}>
      {ICONS[name]}
    </Svg>
  );
}
