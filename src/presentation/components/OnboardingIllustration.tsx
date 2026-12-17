import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

const WELCOME_ILLUSTRATION = require('../../../assets/illustrations/onboarding-welcome.png');
const NOTIFICATIONS_ILLUSTRATION = require('../../../assets/illustrations/onboarding-notifications.png');

interface OnboardingIllustrationProps {
  variant: 'welcome' | 'notifications';
}

/**
 * Renders the custom transparent-background onboarding illustrations.
 */
export function OnboardingIllustration({ variant }: OnboardingIllustrationProps) {
  const source =
    variant === 'welcome' ? WELCOME_ILLUSTRATION : NOTIFICATIONS_ILLUSTRATION;

  return (
    <View style={styles.container}>
      <Image
        source={source}
        style={styles.image}
        resizeMode="contain"
        accessibilityLabel={
          variant === 'welcome'
            ? 'Welcome illustration'
            : 'Task reminder notifications illustration'
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 224,
    height: 224,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
