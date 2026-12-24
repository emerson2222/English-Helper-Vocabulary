import { Pressable, StyleProp, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { c } from '../theme';

export const AiButton = ({ onPress, style }: { onPress: () => void; style?: StyleProp<ViewStyle> }) => (
  <Pressable accessibilityLabel="Explain with AI" onPress={onPress} hitSlop={10} style={style}>
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={c.cyan} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M7 21v-4H5v-4H3l2-4a7 7 0 1 1 11 7v5" />
      <Path d="M12 6l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" />
    </Svg>
  </Pressable>
);
