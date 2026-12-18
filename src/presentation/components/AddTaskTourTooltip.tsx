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
 * Cute floating speech-bubble tour cue anchored right above the centered "+"
 * button on the user's first visit to the dashboard.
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
        easing: Easing.out(Easing.back(1.5)),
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
            duration: 950,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(floatY, {
            toValue: 0,
            duration: 950,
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
        <View style={[styles.bubble, cardElevation(2)]}>
          <Pressable
            onPress={onPressCta}
            style={styles.ctaPress}
            accessibilityRole="button"
            accessibilityLabel="Tap to add your first task"
          >
            <View style={styles.sparkDot}>
              <Ionicons name="sparkles" size={12} color={colors.accent} />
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
            <Ionicons name="close" size={14} color="rgba(255,255,255,0.72)" />
          </Pressable>
        </View>

        <View style={styles.pointerTail} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  anchorWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 10,
    alignItems: 'center',
    zIndex: 20,
  },
  animatedWrap: {
    alignItems: 'center',
  },
  bubble: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryDark,
    borderRadius: radii.pill,
    paddingVertical: 9,
    paddingLeft: 10,
    paddingRight: 10,
    gap: 8,
  },
  ctaPress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  sparkDot: {
    width: 22,
    height: 22,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(234, 88, 12, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.onPrimary,
    letterSpacing: -0.1,
  },
  closeBtn: {
    width: 22,
    height: 22,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.xs / 2,
  },
  pointerTail: {
    width: 0,
    height: 0,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderTopWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: colors.primaryDark,
    marginTop: -1,
  },
});
