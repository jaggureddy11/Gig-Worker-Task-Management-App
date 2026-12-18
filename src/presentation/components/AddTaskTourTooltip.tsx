import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { cardElevation, colors, radii, spacing } from '../theme/tokens';

interface AddTaskTourTooltipProps {
  visible: boolean;
  message?: string;
  onPressCta: () => void;
  onDismiss: () => void;
}

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

/**
 * Light, dreamy thought-cloud cue anchored above the centered "+" button
 * on the user's first visit to the dashboard.
 */
export function AddTaskTourTooltip({
  visible,
  message = 'Tap + to add your first task',
  onPressCta,
  onDismiss,
}: AddTaskTourTooltipProps) {
  const [opacity] = useState(() => new Animated.Value(0));
  const [scale] = useState(() => new Animated.Value(0.84));
  const [floatY] = useState(() => new Animated.Value(6));

  useEffect(() => {
    if (!visible) {
      return;
    }

    opacity.setValue(0);
    scale.setValue(0.84);
    floatY.setValue(8);

    let floatLoop: Animated.CompositeAnimation | null = null;

    const entrance = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 280,
        delay: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: 340,
        delay: 240,
        easing: Easing.out(Easing.back(1.4)),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(floatY, {
        toValue: 0,
        duration: 320,
        delay: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]);

    entrance.start(({ finished }) => {
      if (!finished) {
        return;
      }
      floatLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(floatY, {
            toValue: -5,
            duration: 1100,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(floatY, {
            toValue: 0,
            duration: 1100,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ])
      );
      floatLoop.start();
    });

    return () => {
      entrance.stop();
      floatLoop?.stop();
    };
  }, [visible, opacity, scale, floatY]);

  if (!visible) {
    return null;
  }

  return (
    <View style={styles.anchorWrap} pointerEvents="box-none">
      <Animated.View
        style={[
          styles.animatedWrap,
          {
            opacity,
            transform: [{ translateY: floatY }, { scale }],
          },
        ]}
      >
        <View style={[styles.cloudBubble, cardElevation(2)]}>
          <Pressable
            onPress={onPressCta}
            style={styles.ctaPress}
            accessibilityRole="button"
            accessibilityLabel={message}
          >
            <View style={styles.ideaBadge}>
              <Ionicons name="bulb-outline" size={14} color={colors.accent} />
            </View>
            <Text style={styles.message}>{message}</Text>
          </Pressable>

          <Pressable
            onPress={onDismiss}
            hitSlop={10}
            style={styles.closeBtn}
            accessibilityRole="button"
            accessibilityLabel="Dismiss tour tip"
          >
            <Ionicons name="close" size={13} color={colors.textMuted} />
          </Pressable>
        </View>

        <View style={styles.thoughtTrail} pointerEvents="none">
          <View style={[styles.thoughtDotLg, cardElevation(1)]} />
          <View style={[styles.thoughtDotMd, cardElevation(1)]} />
          <View style={styles.thoughtDotSm} />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  anchorWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 6,
    alignItems: 'center',
    zIndex: 20,
  },
  animatedWrap: {
    alignItems: 'center',
  },
  cloudBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#E8E4DC',
    borderRadius: 28,
    paddingVertical: 8,
    paddingLeft: 10,
    paddingRight: 10,
    gap: 8,
  },
  ctaPress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ideaBadge: {
    width: 26,
    height: 26,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.textPrimary,
    letterSpacing: -0.1,
  },
  closeBtn: {
    width: 22,
    height: 22,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.xs / 2,
  },
  thoughtTrail: {
    alignItems: 'center',
    marginTop: 4,
    gap: 3,
  },
  thoughtDotLg: {
    width: 11,
    height: 11,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#E8E4DC',
    marginRight: 4,
  },
  thoughtDotMd: {
    width: 7,
    height: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#E8E4DC',
    marginLeft: 3,
  },
  thoughtDotSm: {
    width: 4.5,
    height: 4.5,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#E8E4DC',
    marginRight: 1,
  },
});
