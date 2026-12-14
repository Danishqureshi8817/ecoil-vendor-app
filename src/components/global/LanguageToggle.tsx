import CustomText from '@/components/global/CustomText';
import {Colors} from '@/constants/colors';
import {Fonts} from '@/constants/fonts';
import {useTranslation} from '@/i18n/useTranslation';
import {moderateScale, moderateScaleVertical} from '@/utils/responsiveSize';
import React, {memo} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {RFValue} from 'react-native-responsive-fontsize';

type Props = {
  compact?: boolean;
};

function LanguageToggle({compact = false}: Props) {
  const {t, language, setLanguage} = useTranslation();

  return (
    <View
      style={[styles.wrap, compact && styles.wrapCompact]}
      accessibilityRole="tablist"
      accessibilityLabel={t('lang.toggleA11y')}>
      <Pressable
        onPress={() => setLanguage('en')}
        style={[styles.option, language === 'en' && styles.optionActive]}
        accessibilityRole="tab"
        accessibilityState={{selected: language === 'en'}}
        hitSlop={4}>
        <CustomText
          variant="h7"
          fontFamily={Fonts.montserrat.semiBold}
          style={language === 'en' ? [styles.label, styles.labelActive] : styles.label}
          numberOfLine={1}>
          {t('lang.en')}
        </CustomText>
      </Pressable>
      <Pressable
        onPress={() => setLanguage('hi')}
        style={[styles.option, language === 'hi' && styles.optionActive]}
        accessibilityRole="tab"
        accessibilityState={{selected: language === 'hi'}}
        hitSlop={4}>
        <CustomText
          variant="h7"
          fontFamily={Fonts.montserrat.semiBold}
          style={language === 'hi' ? [styles.label, styles.labelActive] : styles.label}
          numberOfLine={1}>
          {t('lang.hi')}
        </CustomText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderRadius: moderateScale(22),
    padding: moderateScale(3),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  wrapCompact: {
    alignSelf: 'center',
  },
  option: {
    minWidth: moderateScale(34),
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScaleVertical(6),
    borderRadius: moderateScale(18),
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionActive: {
    backgroundColor: Colors.white,
  },
  label: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: RFValue(10),
  },
  labelActive: {
    color: Colors.drawerGradientEnd,
  },
});

export default memo(LanguageToggle);
