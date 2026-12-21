import { StyleSheet, Text, type TextProps } from 'react-native';

import { FONT, TONE } from '@/constants/ui';

/** Rounded, soft-charcoal text. */
export function AppText({ style, ...rest }: TextProps) {
  return <Text maxFontSizeMultiplier={1.3} {...rest} style={[styles.base, style]} />;
}

const styles = StyleSheet.create({ base: { fontFamily: FONT, color: TONE.ink, fontSize: 17 } });
