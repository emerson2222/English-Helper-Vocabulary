import { ReactNode, useEffect, useRef, useState } from 'react';
import { Keyboard, View } from 'react-native';

/** Pads by exactly the part the keyboard covers, measured on screen, so it works on screens and modals. */
export function KeyboardSpace({ children }: { children: ReactNode }) {
  const ref = useRef<any>(null);
  const [cover, setCover] = useState(0);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', (e) =>
      ref.current?.measureInWindow((_x: number, y: number, _w: number, h: number) => setCover(Math.max(0, y + h - e.endCoordinates.screenY))));
    const hide = Keyboard.addListener('keyboardDidHide', () => setCover(0));
    return () => { show.remove(); hide.remove(); };
  }, []);
  return (
    <View ref={ref} collapsable={false} style={{ flex: 1 }}>
      <View style={{ flex: 1, paddingBottom: cover }}>{children}</View>
    </View>
  );
}
