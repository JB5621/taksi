import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';

import { Accent } from '@/constants/theme';
import { useColors } from '@/lib/store';

type Props = {
  /** home: you-are-here dot; route: drawn route to a destination; driver: route with the car on it. */
  variant: 'home' | 'route' | 'driver';
  height: number;
  /** Show car markers (online only). */
  cars?: boolean;
};

/**
 * The stylised Ashgabat map from the design. It is an illustration, not a real map:
 * a live map needs a native map library and a development build.
 */
export function MapArt({ variant, height, cars }: Props) {
  const { c } = useColors();
  const m = c.map;
  const H = variant === 'home' ? 844 : 340;
  return (
    <View style={[StyleSheet.absoluteFill, { height, backgroundColor: c.mapBg }]} pointerEvents="none">
      <Svg width="100%" height={height} viewBox={`0 0 390 ${H}`} preserveAspectRatio="xMidYMin slice">
        {variant === 'home' ? (
          <>
            <Rect x="236" y="130" width="140" height="100" rx="18" fill={m.park} />
            <Rect x="14" y="350" width="130" height="84" rx="18" fill={m.park} />
            <G stroke={m.road} strokeWidth={9} strokeLinecap="round" fill="none">
              <Path d="M-10 110 L400 92" />
              <Path d="M-10 250 L400 232" />
              <Path d="M-10 470 L400 450" />
              <Path d="M-10 600 L400 584" />
              <Path d="M68 -10 L92 860" />
              <Path d="M196 -10 L214 860" />
              <Path d="M318 -10 L338 860" />
            </G>
            <Path d="M-10 336 C 110 314, 250 370, 400 288" stroke={m.main} strokeWidth={18} fill="none" />
            <SvgText x="250" y="186" fontSize="10" fontWeight="600" fill={m.parkLabel}>
              Ylham seýilgähi
            </SvgText>
            <SvgText x="210" y="318" fontSize="10" fontWeight="600" fill={m.label} rotation={-14} originX={210} originY={318}>
              Bitarap Türkmenistan şaý.
            </SvgText>
            <SvgText x="98" y="174" fontSize="10" fontWeight="600" fill={m.label}>
              Parahat 7
            </SvgText>
            {cars ? (
              <G fill={Accent} stroke={c.mapBg} strokeWidth={2}>
                <Rect x="110" y="214" width="22" height="12" rx="4" rotation={-8} originX={121} originY={220} />
                <Rect x="252" y="264" width="22" height="12" rx="4" rotation={80} originX={263} originY={270} />
                <Rect x="40" y="440" width="22" height="12" rx="4" rotation={-6} originX={51} originY={446} />
                <Rect x="302" y="400" width="22" height="12" rx="4" rotation={84} originX={313} originY={406} />
              </G>
            ) : null}
            <Circle cx="160" cy={cars ? 350 : 240} r="40" fill={Accent} opacity={0.1} />
            <Circle cx="160" cy={cars ? 350 : 240} r="9" fill="#F2F5F3" stroke={Accent} strokeWidth={5} />
          </>
        ) : (
          <>
            <Rect x="236" y="60" width="140" height="80" rx="18" fill={m.park} />
            <G stroke={m.road} strokeWidth={9} strokeLinecap="round" fill="none">
              <Path d="M-10 90 L400 76" />
              <Path d="M-10 210 L400 196" />
              <Path d="M68 -10 L84 350" />
              <Path d="M196 -10 L208 350" />
              <Path d="M318 -10 L330 350" />
            </G>
            <Path d="M-10 270 C 110 250, 250 300, 400 230" stroke={m.main} strokeWidth={16} fill="none" />
            <Path
              d="M78 270 L74 206 L204 198 L210 270 L326 256 L322 140"
              stroke={Accent}
              strokeWidth={14}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              opacity={0.18}
            />
            <Path
              d="M78 270 L74 206 L204 198 L210 270 L326 256 L322 140"
              stroke={Accent}
              strokeWidth={5}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <Circle cx="78" cy="270" r="9" fill="#F2F5F3" stroke={Accent} strokeWidth={5} />
            <Rect x="312" y="128" width="20" height="20" rx="6" fill="#F2F5F3" stroke={c.mapBg} strokeWidth={3} />
            {variant === 'driver' ? (
              <G>
                <Circle cx="140" cy="202" r="20" fill={Accent} opacity={0.15} />
                <Rect x="128" y="195" width="24" height="14" rx="4" fill={Accent} stroke={c.mapBg} strokeWidth={2} />
              </G>
            ) : null}
          </>
        )}
      </Svg>
    </View>
  );
}
