import Svg, { Circle, Path } from 'react-native-svg';

// Line icons from the design: 24px grid, round caps, same stroke weight.
const PATHS = {
  bell: ['M6 17V11a6 6 0 0112 0v6l2 2H4z', 'M10 21h4'],
  plane: ['M4 11l16-7-7 16-2-7z'],
  // Settings: two sliders. Simpler than a gear and drawn like the bell and plane.
  settings: ['M4 8h7', 'M17 8h3', 'M4 16h3', 'M13 16h7'],
  back: ['M15 5l-7 7 7 7'],
  check: ['M5 12.5l4.5 4.5L19 7.5'],
  swap: ['M4 8h15l-4-4', 'M20 16H5l4 4'],
  chevron: ['M9 5l7 7-7 7'],
  globe: ['M3 12h18', 'M12 3a14 14 0 010 18', 'M12 3a14 14 0 000 18'],
  swapV: ['M8 4v16l-4-4', 'M16 20V4l4 4'],
  send: ['M4 11l16-7-7 16-2-7z'],
  route: ['M6 4v10a4 4 0 004 4h8', 'M15 15l3 3-3 3'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  plus: ['M12 5v14', 'M5 12h14'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  phone: ['M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z'],
  map: ['M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z', 'M9 4v14', 'M15 6v14'],
};

export function Icon({ name, size = 24, color = '#FFFFFF', strokeWidth = 2 }) {
  if (name === 'checkBadge') {
    // White dot with a dark tick, used on selected line bullets.
    return (
      <Svg width={size} height={size} viewBox="0 0 20 20">
        <Circle cx="10" cy="10" r="10" fill="#FFFFFF" />
        <Path d="M5.5 10.5l3 3 6-6.5" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {(PATHS[name] || []).map((d) => <Path key={d} d={d} />)}
      {name === 'globe' ? <Circle cx="12" cy="12" r="9" /> : null}
      {name === 'settings' ? (
        <>
          <Circle cx="14" cy="8" r="3" />
          <Circle cx="10" cy="16" r="3" />
        </>
      ) : null}
    </Svg>
  );
}
