import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii } from '../theme/tokens';

interface BrandLogoProps {
  size?: 'sm' | 'md';
}

/**
 * Pure typographic wordmark ("Gig.") with geometric Signal Tangerine dot.
 */
export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const isSmall = size === 'sm';

  return (
    <View style={styles.wordmarkRow} accessibilityLabel="Gig logo">
      <Text style={[styles.brandLead, isSmall && styles.brandLeadSm]}>Gig</Text>
      <View style={[styles.brandDot, isSmall && styles.brandDotSm]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wordmarkRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  brandLead: {
    fontFamily: 'Syne_700Bold',
    fontSize: 34,
    letterSpacing: -1.1,
    color: colors.textPrimary,
    includeFontPadding: false,
  },
  brandLeadSm: {
    fontSize: 22,
    letterSpacing: -0.7,
  },
  brandDot: {
    width: 10,
    height: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
    marginLeft: 3,
    marginBottom: 7,
  },
  brandDotSm: {
    width: 6.5,
    height: 6.5,
    marginLeft: 2,
    marginBottom: 4.5,
  },
});
