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
      {name === 'settings' ? (
        <>
          <Circle cx="14" cy="8" r="3" />
          <Circle cx="10" cy="16" r="3" />
        </>
      ) : null}
    </Svg>
  );
}
