import { ReactNode } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { icons } from '../icons';
import { c, f } from '../theme';

export const Icon = ({ name, color = c.text, size }: { name: keyof typeof icons; color?: string; size?: number }) => (
  <SvgXml xml={icons[name]} color={color} {...(size ? { width: size, height: size } : null)} />
);

export const Screen = ({ children, style }: { children: ReactNode; style?: ViewStyle }) => (
  <SafeAreaView style={{ flex: 1, backgroundColor: c.app }}>
    <View style={[s.screen, style]}>{children}</View>
  </SafeAreaView>
);

type PressProps = { onPress: () => void; onLongPress?: () => void; label?: string; face: string; shadow: string; depth?: number; style?: StyleProp<ViewStyle>; disabled?: boolean; children: ReactNode };
export const Press3D = ({ onPress, onLongPress, label, face, shadow, depth = 5, style, disabled, children }: PressProps) => (
  <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} onLongPress={onLongPress} disabled={disabled} style={{ opacity: disabled ? 0.45 : 1 }}>
    {({ pressed }) => (
      <View style={[s.face, style, { backgroundColor: face, boxShadow: `0px ${pressed ? 1 : depth}px 0px ${shadow}`, transform: [{ translateY: pressed ? depth - 1 : 0 }] }]}>{children}</View>
    )}
  </Pressable>
);

const variants = {
  primary: [c.cyan, c.cyanDark, c.text], success: [c.green, c.greenDark, c.app],
  error: [c.red, c.redDark, c.text], secondary: ['#1B2B32', '#0E181C', c.text],
};
export const Button = ({ title, onPress, variant = 'primary', icon }: { title: string; onPress: () => void; variant?: keyof typeof variants; icon?: keyof typeof icons }) => {
  const [face, shadow, text] = variants[variant];
  return (
    <Press3D onPress={onPress} face={face} shadow={shadow} style={[s.button, variant === 'secondary' && { borderWidth: 2, borderColor: '#2E424C' }]}>
      {icon && <Icon name={icon} color={text} />}
      <Text style={{ fontFamily: f.x, fontSize: 18, letterSpacing: 0.3, color: text }}>{title}</Text>
    </Press3D>
  );
};

export const IconButton = ({ icon, onPress, label }: { icon: 'close' | 'back'; onPress: () => void; label: string }) => (
  <Pressable accessibilityLabel={label} onPress={onPress} hitSlop={8} style={s.iconButton}><Icon name={icon} color={c.muted} /></Pressable>
);

const s = StyleSheet.create({
  screen: { flex: 1, width: '100%', maxWidth: 420, alignSelf: 'center', paddingHorizontal: 24, paddingTop: 20, paddingBottom: 32 },
  face: { alignItems: 'center', justifyContent: 'center' },
  button: { height: 58, borderRadius: 18, flexDirection: 'row', gap: 10 },
  iconButton: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
});
