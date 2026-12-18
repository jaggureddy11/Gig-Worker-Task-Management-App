import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSplashStore } from '../store/useSplashStore';
import { colors } from '../theme/tokens';
import { BrandLogo } from './BrandLogo';

interface SplashOverlayProps {
  ready: boolean;
  expectsAuthScreen: boolean;
}

const USE_NATIVE_DRIVER = Platform.OS !== 'web';
const SPLASH_ZOOM_SCALE = 1.65;

/**
 * Centered zoom-in launch splash with layered SVG bottom waves that smoothly
 * resizes and glides the Gig. wordmark into either the Login or Home header.
 */
export function SplashOverlay({ ready, expectsAuthScreen }: SplashOverlayProps) {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const { phase, measureTarget, setPhase } = useSplashStore();
  const [introHoldDone, setIntroHoldDone] = useState(false);
  const [targetWaitTimedOut, setTargetWaitTimedOut] = useState(false);
  const morphStartedRef = useRef(false);
  const isMountedRef = useRef(true);
  const failsafeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (failsafeTimerRef.current) {
        clearTimeout(failsafeTimerRef.current);
        failsafeTimerRef.current = null;
      }
    };
  }, []);

  const [scale] = useState(() => new Animated.Value(0.82));
  const [translateX] = useState(() => new Animated.Value(0));
  const [translateY] = useState(() => new Animated.Value(0));
  const [logoOpacity] = useState(() => new Animated.Value(0));
  const [bgOpacity] = useState(() => new Animated.Value(1));
  const [waveTranslateY] = useState(() => new Animated.Value(28));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(scale, {
        toValue: SPLASH_ZOOM_SCALE,
        duration: 540,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(waveTranslateY, {
        toValue: 0,
        duration: 560,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();

    const holdTimer = setTimeout(() => {
      setIntroHoldDone(true);
    }, 820);

    return () => clearTimeout(holdTimer);
  }, [logoOpacity, scale, waveTranslateY]);

  useEffect(() => {
    if (!ready || !introHoldDone || measureTarget || phase !== 'intro') {
      return;
    }
    const waitTimer = setTimeout(() => {
      setTargetWaitTimedOut(true);
    }, 1000);
    return () => clearTimeout(waitTimer);
  }, [ready, introHoldDone, measureTarget, phase]);

  useEffect(() => {
    if (phase !== 'morphing') {
      return;
    }
    const hardStop = setTimeout(() => {
      setPhase('done');
    }, 950);
    return () => clearTimeout(hardStop);
  }, [phase, setPhase]);

  useEffect(() => {
    if (!ready || !introHoldDone || phase !== 'intro' || morphStartedRef.current) {
      return;
    }
    if (!measureTarget && !targetWaitTimedOut) {
      return;
    }

    morphStartedRef.current = true;

    const finish = () => {
      if (failsafeTimerRef.current) {
        clearTimeout(failsafeTimerRef.current);
        failsafeTimerRef.current = null;
      }
      if (isMountedRef.current) {
        setPhase('done');
      }
    };

    const runMorph = async () => {
      const targetRect = measureTarget ? await measureTarget() : null;
      if (!isMountedRef.current) {
        return;
      }

      setPhase('morphing');
      const glideEase = Easing.inOut(Easing.cubic);

      if (targetRect && targetRect.height > 0) {
        const targetCenterX = targetRect.x + targetRect.width / 2;
        const targetCenterY = targetRect.y + targetRect.height / 2;
        const deltaX = targetCenterX - windowWidth / 2;
        const deltaY = targetCenterY - windowHeight / 2;

        failsafeTimerRef.current = setTimeout(finish, 800);

        Animated.parallel([
          Animated.timing(bgOpacity, {
            toValue: 0,
            duration: 520,
            delay: 80,
            easing: Easing.out(Easing.quad),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(waveTranslateY, {
            toValue: 40,
            duration: 520,
            easing: Easing.in(Easing.quad),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(scale, {
            toValue: targetRect.targetScale,
            duration: 640,
            easing: glideEase,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(translateX, {
            toValue: deltaX,
            duration: 640,
            easing: glideEase,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(translateY, {
            toValue: deltaY,
            duration: 640,
            easing: glideEase,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ]).start(finish);
        return;
      }

      failsafeTimerRef.current = setTimeout(finish, 420);

      Animated.parallel([
        Animated.timing(bgOpacity, {
          toValue: 0,
          duration: 320,
          easing: Easing.out(Easing.quad),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(logoOpacity, {
          toValue: 0,
          duration: 280,
          easing: Easing.out(Easing.quad),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(scale, {
          toValue: 1.12,
          duration: 320,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start(finish);
    };

    void runMorph();
  }, [
    ready,
    introHoldDone,
    expectsAuthScreen,
    targetWaitTimedOut,
    phase,
    measureTarget,
    setPhase,
    windowWidth,
    windowHeight,
    bgOpacity,
    logoOpacity,
    scale,
    translateX,
    translateY,
    waveTranslateY,
  ]);

  if (phase === 'done') {
    return null;
  }

  return (
    <Animated.View
      pointerEvents={phase === 'morphing' ? 'none' : 'auto'}
      style={styles.root}
    >
      <Animated.View style={[styles.backdrop, { opacity: bgOpacity }]}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.wavesWrap,
            { transform: [{ translateY: waveTranslateY }] },
          ]}
        >
          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 400 220"
            preserveAspectRatio="none"
          >
            <Path
              d="M0,132 C95,62 215,172 400,88 L400,220 L0,220 Z"
              fill="rgba(24, 24, 27, 0.055)"
            />
            <Path
              d="M0,164 C128,96 258,198 400,122 L400,220 L0,220 Z"
              fill="rgba(234, 88, 12, 0.10)"
            />
            <Path
              d="M0,192 C115,152 275,134 400,178 L400,220 L0,220 Z"
              fill="rgba(234, 88, 12, 0.16)"
            />
          </Svg>
        </Animated.View>
      </Animated.View>

      <View style={styles.centerLayer} pointerEvents="none">
        <Animated.View
          style={[
            styles.logoStage,
            {
              opacity: logoOpacity,
              transform: [{ translateX }, { translateY }, { scale }],
            },
          ]}
        >
          <BrandLogo size="md" />
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    zIndex: 100,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  wavesWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 230,
  },
  centerLayer: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoStage: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
