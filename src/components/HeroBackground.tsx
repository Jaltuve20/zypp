import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '../theme';

export function HeroBackground() {
  return (
    <View style={styles.container} pointerEvents="none">
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 390 400"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Círculo amarillo decorativo grande muy transparente */}
        <Circle cx={335} cy={55} r={145} fill={colors.yellow} fillOpacity={0.08} />
        <Circle cx={40} cy={340} r={95} fill={colors.yellow} fillOpacity={0.04} />

        {/* Ruta curva punteada amarilla al 35% de opacidad */}
        <Path
          d="M -15 320 C 75 265, 130 315, 200 230 C 265 150, 315 175, 405 70"
          stroke={colors.yellow}
          strokeOpacity={0.35}
          strokeWidth={2.5}
          strokeDasharray="7 7"
          strokeLinecap="round"
          fill="none"
        />

        {/* Puntos sutiles de origen y destino sobre la ruta */}
        <Circle cx={72} cy={282} r={4} fill={colors.yellow} fillOpacity={0.35} />
        <Circle cx={324} cy={138} r={4.5} fill={colors.yellow} fillOpacity={0.35} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
  },
});
