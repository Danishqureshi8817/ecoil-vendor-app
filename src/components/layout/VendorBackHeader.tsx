import CustomText from '@/components/global/CustomText';
import {useTranslation} from '@/i18n/useTranslation';
import {Colors} from '@/constants/colors';
import {Fonts} from '@/constants/fonts';
import {HEADER_GRADIENT} from '@/components/layout/VendorHeader';
import {moderateScale, moderateScaleVertical} from '@/utils/responsiveSize';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {Platform, StatusBar, StyleSheet, TouchableOpacity, View} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {RFValue} from 'react-native-responsive-fontsize';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

type Props = {
  title: string;
  onBack: () => void;
  trailing?: React.ReactNode;
};

export function VendorBackHeader({title, onBack, trailing}: Props) {
  const insets = useSafeAreaInsets();
  const {t} = useTranslation();

  return (
    <>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent={Platform.OS === 'android'}
      />
      <View
        style={[styles.gradient, {paddingTop: insets.top + moderateScaleVertical(8)}]}>
        <LinearGradient
          colors={[...HEADER_GRADIENT.colors]}
          start={HEADER_GRADIENT.start}
          end={HEADER_GRADIENT.end}
          style={StyleSheet.absoluteFill}
        />
        <TouchableOpacity
          onPress={onBack}
          style={styles.backBtn}
          accessibilityLabel={t('a11y.goBack')}
          activeOpacity={0.85}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>

        <View style={[styles.headerText, styles.headerTextCentered]}>
          <CustomText
            variant="h6"
            fontFamily={Fonts.montserrat.semiBold}
            style={styles.title}
            numberOfLine={1}>
            {title}
          </CustomText>
        </View>

        {trailing ? trailing : <View style={styles.sideSpacer} />}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(16),
    paddingBottom: moderateScaleVertical(22),
    shadowColor: Colors.drawerGradientEnd,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.32,
    shadowRadius: 24,
    elevation: 8,
  },
  backBtn: {
    width: moderateScale(50),
    height: moderateScale(50),
    borderRadius: moderateScale(50),
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    marginHorizontal: moderateScale(12),
  },
  headerTextCentered: {
    alignItems: 'center',
    marginHorizontal: moderateScale(4),
  },
  title: {
    color: Colors.white,
    fontSize: RFValue(16),
    textAlign: 'center',
  },
  sideSpacer: {
    width: moderateScale(50),
  },
});
