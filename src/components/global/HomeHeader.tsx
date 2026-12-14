import CustomText from '@/components/global/CustomText';
import LanguageToggle from '@/components/global/LanguageToggle';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { getGreetingKey, useTranslation } from '@/i18n/useTranslation';
import { moderateScale, moderateScaleVertical } from '@/utils/responsiveSize';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { memo } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { RFValue } from 'react-native-responsive-fontsize';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { useAuthStore } from '@/states/authStore';

// Same green gradient as VendorHeader
const HEADER_GRADIENT = {
  colors: [Colors.drawerGradientStart, Colors.drawerGradientEnd] as const,
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
};

type Props = {
  greeting?: string;
  firmName?: string;
  notificationCount?: number;
  onMenuPress?: () => void;
  onNotificationPress?: () => void;
};

function HomeHeader({
  greeting,
  firmName,
  onMenuPress,
}: Props) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const user = useAuthStore(s => s.user);
  const { t } = useTranslation();

  const displayGreeting = greeting ?? t(getGreetingKey());
  const displayFirmName =
    firmName ??
    (user?.name?.trim() || user?.firm_name?.trim() || t('common.storeManager'));

  function handleMenuPress() {
    if (onMenuPress) {
      onMenuPress();
    } else {
      navigation.dispatch(DrawerActions.openDrawer());
    }
  }

  return (
    <View
      style={[
        styles.gradient,
        {
          paddingTop: insets.top + moderateScaleVertical(12),
          paddingBottom: moderateScaleVertical(12),
        },
      ]}
    >
      <LinearGradient
        colors={[...HEADER_GRADIENT.colors]}
        start={HEADER_GRADIENT.start}
        end={HEADER_GRADIENT.end}
        style={StyleSheet.absoluteFill}
      />
      {/* Left Menu Button */}
      <TouchableOpacity
        onPress={handleMenuPress}
        style={styles.circleBtn}
        accessibilityLabel="Open drawer menu"
        activeOpacity={0.85}
      >
        <Ionicons name="menu" size={24} color={Colors.white} />
      </TouchableOpacity>

      {/* Center Greeting & Store Details */}
      <View style={styles.textWrap}>
        <CustomText
          variant="h7"
          fontFamily={Fonts.montserrat.medium}
          style={styles.greeting}
          numberOfLine={1}
        >
          {displayGreeting}
        </CustomText>
        <CustomText
          variant="h6"
          fontFamily={Fonts.montserrat.semiBold}
          style={styles.firmName}
          numberOfLine={1}
        >
          {displayFirmName}
        </CustomText>
      </View>

      <LanguageToggle />
    </View>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(16),

  },
  circleBtn: {
    width: moderateScale(50),
    height: moderateScale(50),
    borderRadius: moderateScale(25),
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
    marginHorizontal: moderateScale(12),
    justifyContent: 'center',
  },
  greeting: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: RFValue(11),
    // marginBottom: moderateScaleVertical(1),
  },
  firmName: {
    color: Colors.white,
    fontSize: RFValue(15),
  },
});

export default memo(HomeHeader);
