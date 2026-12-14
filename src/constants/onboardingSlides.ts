import type {ImageSourcePropType} from 'react-native';
import {Colors} from '@/constants/colors';

export type OnboardingIllustrationTheme = 'green' | 'yellow';

export type OnboardingSlide = {
  id: string;
  image: ImageSourcePropType;
  tipIcon: ImageSourcePropType;
  illustrationTheme: OnboardingIllustrationTheme;
  /** Translation key prefix, e.g. 'onboarding.s1' → .titlePrefix/.titleHighlight/.subtitle/.tip */
  i18nKey: string;
  showBack: boolean;
  showSkip: boolean;
};

const ILLUSTRATION_BG: Record<OnboardingIllustrationTheme, string> = {
  green: Colors.onboardingIllustrationGreen,
  yellow: Colors.onboardingIllustrationYellow,
};

export function getOnboardingIllustrationBg(theme: OnboardingIllustrationTheme): string {
  return ILLUSTRATION_BG[theme];
}

export const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    id: '1',
    image: require('@/assets/images/onboarding/onboarding1.png'),
    tipIcon: require('@/assets/images/onboarding/onboarding1icon.png'),
    illustrationTheme: 'green',
    i18nKey: 'onboarding.s1',
    showBack: false,
    showSkip: true,
  },
  {
    id: '2',
    image: require('@/assets/images/onboarding/onboarding2.png'),
    tipIcon: require('@/assets/images/onboarding/onboarding2icon.png'),
    illustrationTheme: 'yellow',
    i18nKey: 'onboarding.s2',
    showBack: true,
    showSkip: false,
  },
  {
    id: '3',
    image: require('@/assets/images/onboarding/onboarding3.png'),
    tipIcon: require('@/assets/images/onboarding/onboarding3icon.png'),
    illustrationTheme: 'green',
    i18nKey: 'onboarding.s3',
    showBack: true,
    showSkip: false,
  },
  {
    id: '4',
    image: require('@/assets/images/onboarding/onboarding4.png'),
    tipIcon: require('@/assets/images/onboarding/onboarding4icon.png'),
    illustrationTheme: 'green',
    i18nKey: 'onboarding.s4',
    showBack: true,
    showSkip: false,
  },
  {
    id: '5',
    image: require('@/assets/images/onboarding/onboarding5.png'),
    tipIcon: require('@/assets/images/onboarding/onboarding5icon.png'),
    illustrationTheme: 'yellow',
    i18nKey: 'onboarding.s5',
    showBack: true,
    showSkip: false,
  },
];
