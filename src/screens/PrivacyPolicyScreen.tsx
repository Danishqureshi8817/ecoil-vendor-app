import CustomText from '@/components/global/CustomText';
import {Container} from '@/components/global/Container';
import AppBar from '@/components/global/AppBar';
import Body from '@/components/global/Body';
import {Colors} from '@/constants/colors';
import {Fonts} from '@/constants/fonts';
import {theme} from '@/constants/theme';
import {useTranslation} from '@/i18n/useTranslation';
import {moderateScale, moderateScaleVertical} from '@/utils/responsiveSize';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {Linking, Pressable, StyleSheet, View} from 'react-native';
import {RFValue} from 'react-native-responsive-fontsize';

const EMAIL = 'arises.org@gmail.com';
const PHONE = '18008903841';
const WEBSITE = 'https://www.ecoil.in';

const COLLECT_ITEMS = [
  'privacy.collect.name',
  'privacy.collect.email',
  'privacy.collect.mobile',
  'privacy.collect.address',
  'privacy.collect.device',
  'privacy.collect.usage',
] as const;

const USE_ITEMS = [
  'privacy.use.provide',
  'privacy.use.schedule',
  'privacy.use.contact',
  'privacy.use.improve',
  'privacy.use.legal',
] as const;

const PERMISSION_ITEMS: {
  titleKey: string;
  bodyKey: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
}[] = [
  {
    titleKey: 'privacy.permCameraTitle',
    bodyKey: 'privacy.permCameraBody',
    icon: 'camera-outline',
  },
  {
    titleKey: 'privacy.permPhotosTitle',
    bodyKey: 'privacy.permPhotosBody',
    icon: 'images-outline',
  },
  {
    titleKey: 'privacy.permNotificationsTitle',
    bodyKey: 'privacy.permNotificationsBody',
    icon: 'notifications-outline',
  },
];

const DELETE_STEPS = ['privacy.deleteStep1', 'privacy.deleteStep2'] as const;

const AFTER_VERIFY = ['privacy.after1', 'privacy.after2', 'privacy.after3'] as const;

function PolicyCard({
  icon,
  title,
  children,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardIcon}>
          <Ionicons name={icon} size={moderateScale(18)} color={Colors.brand} />
        </View>
        <CustomText variant="h6" fontFamily={Fonts.montserrat.bold} style={styles.cardTitle}>
          {title}
        </CustomText>
      </View>
      {children}
    </View>
  );
}

function BulletList({items}: {items: readonly string[]}) {
  const {t} = useTranslation();
  return (
    <View style={styles.list}>
      {items.map(item => (
        <View key={item} style={styles.bulletRow}>
          <View style={styles.bullet}>
            <Ionicons name="checkmark" size={moderateScale(10)} color={Colors.brand} />
          </View>
          <CustomText variant="h7" fontFamily={Fonts.montserrat.regular} style={styles.para}>
            {t(item)}
          </CustomText>
        </View>
      ))}
    </View>
  );
}

function ContactLink({
  icon,
  label,
  hint,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  hint: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({pressed}) => [styles.contactRow, pressed && styles.pressed]}
      onPress={onPress}>
      <View style={styles.contactIcon}>
        <Ionicons name={icon} size={moderateScale(18)} color={Colors.brand} />
      </View>
      <View style={styles.contactCopy}>
        <CustomText variant="h7" fontFamily={Fonts.montserrat.medium} style={styles.contactHint}>
          {hint}
        </CustomText>
        <CustomText variant="h7" fontFamily={Fonts.montserrat.semiBold} style={styles.contactText}>
          {label}
        </CustomText>
      </View>
      <View style={styles.chevronWrap}>
        <Ionicons name="chevron-forward" size={moderateScale(14)} color={Colors.brand} />
      </View>
    </Pressable>
  );
}

export default function PrivacyPolicyScreen() {
  const {t} = useTranslation();
  return (
    <Container fullScreen statusBarStyle="light-content">
      <AppBar title={t('screen.privacyPolicy')} leading="menu" />
      <Body contentContainerStyle={styles.content} backgroundColor="#F3F6F4">
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.heroBadge}>
              <Ionicons
                name="shield-checkmark-outline"
                size={moderateScale(14)}
                color={Colors.brand}
              />
              <CustomText
                variant="h7"
                fontFamily={Fonts.montserrat.semiBold}
                style={styles.heroBadgeText}
                numberOfLines={1}>
                {t('privacy.badge')}
              </CustomText>
            </View>
            <View style={styles.updatedPill}>
              <CustomText
                variant="h7"
                fontFamily={Fonts.montserrat.medium}
                style={styles.updatedText}
                numberOfLines={1}>
                {t('privacy.updated')}
              </CustomText>
            </View>
          </View>
          <CustomText variant="h5" fontFamily={Fonts.montserrat.bold} style={styles.heroTitle}>
            {t('privacy.title')}
          </CustomText>
          <CustomText variant="h7" fontFamily={Fonts.montserrat.regular} style={styles.heroIntro}>
            {t('privacy.heroIntro')}
          </CustomText>
        </View>

        <PolicyCard icon="document-text-outline" title={t('privacy.collectTitle')}>
          <CustomText variant="h7" fontFamily={Fonts.montserrat.regular} style={styles.lead}>
            {t('privacy.collectLead')}
          </CustomText>
          <View style={styles.chipWrap}>
            {COLLECT_ITEMS.map(item => (
              <View key={item} style={styles.chip}>
                <CustomText
                  variant="h7"
                  fontFamily={Fonts.montserrat.medium}
                  style={styles.chipText}
                  numberOfLines={2}>
                  {t(item)}
                </CustomText>
              </View>
            ))}
          </View>
        </PolicyCard>

        <PolicyCard icon="construct-outline" title={t('privacy.useTitle')}>
          <CustomText variant="h7" fontFamily={Fonts.montserrat.regular} style={styles.lead}>
            {t('privacy.useLead')}
          </CustomText>
          <BulletList items={USE_ITEMS} />
        </PolicyCard>

        <PolicyCard icon="phone-portrait-outline" title={t('privacy.permissionsTitle')}>
          <CustomText variant="h7" fontFamily={Fonts.montserrat.regular} style={styles.lead}>
            {t('privacy.permissionsLead')}
          </CustomText>
          <View style={styles.permissionList}>
            {PERMISSION_ITEMS.map(item => (
              <View key={item.titleKey} style={styles.permissionRow}>
                <View style={styles.permissionIcon}>
                  <Ionicons name={item.icon} size={moderateScale(16)} color={Colors.brand} />
                </View>
                <View style={styles.permissionCopy}>
                  <CustomText
                    variant="h7"
                    fontFamily={Fonts.montserrat.semiBold}
                    style={styles.permissionTitle}>
                    {t(item.titleKey)}
                  </CustomText>
                  <CustomText
                    variant="h7"
                    fontFamily={Fonts.montserrat.regular}
                    style={styles.permissionBody}>
                    {t(item.bodyKey)}
                  </CustomText>
                </View>
              </View>
            ))}
          </View>
          <View style={styles.noteBox}>
            <Ionicons name="information-circle-outline" size={moderateScale(16)} color={Colors.brand} />
            <CustomText variant="h7" fontFamily={Fonts.montserrat.regular} style={styles.noteText}>
              {t('privacy.permissionsNote')}
            </CustomText>
          </View>
        </PolicyCard>

        <PolicyCard icon="lock-closed-outline" title={t('privacy.securityTitle')}>
          <CustomText variant="h7" fontFamily={Fonts.montserrat.regular} style={styles.para}>
            {t('privacy.securityBody')}
          </CustomText>
        </PolicyCard>

        <PolicyCard icon="trash-outline" title={t('privacy.deleteTitle')}>
          <CustomText variant="h7" fontFamily={Fonts.montserrat.regular} style={styles.lead}>
            {t('privacy.deleteLead')}
          </CustomText>
          <CustomText variant="h7" fontFamily={Fonts.montserrat.semiBold} style={styles.subhead}>
            {t('privacy.deleteHow')}
          </CustomText>
          <BulletList items={DELETE_STEPS} />
          <CustomText variant="h7" fontFamily={Fonts.montserrat.semiBold} style={styles.subhead}>
            {t('privacy.afterVerify')}
          </CustomText>
          <BulletList items={AFTER_VERIFY} />
        </PolicyCard>

        <PolicyCard icon="refresh-outline" title={t('privacy.changesTitle')}>
          <CustomText variant="h7" fontFamily={Fonts.montserrat.regular} style={styles.para}>
            {t('privacy.changesBody')}
          </CustomText>
        </PolicyCard>

        <PolicyCard icon="mail-outline" title={t('privacy.contactTitle')}>
          <CustomText variant="h7" fontFamily={Fonts.montserrat.regular} style={styles.lead}>
            {t('privacy.contactLead')}
          </CustomText>
          <CustomText variant="h7" fontFamily={Fonts.montserrat.bold} style={styles.company}>
            {t('privacy.company')}
          </CustomText>

          <View style={styles.contactStack}>
            <ContactLink
              icon="mail-outline"
              hint={t('privacy.contactEmail')}
              label={EMAIL}
              onPress={() => void Linking.openURL(`mailto:${EMAIL}`)}
            />
            <ContactLink
              icon="globe-outline"
              hint={t('privacy.contactWebsite')}
              label="www.ecoil.in"
              onPress={() => void Linking.openURL(WEBSITE)}
            />
            <ContactLink
              icon="call-outline"
              hint={t('privacy.contactPhone')}
              label={PHONE}
              onPress={() => void Linking.openURL(`tel:${PHONE}`)}
            />
          </View>
        </PolicyCard>
      </Body>
    </Container>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScaleVertical(14),
    paddingBottom: moderateScaleVertical(40),
    flexGrow: 1,
  },
  heroCard: {
    backgroundColor: Colors.white,
    borderRadius: moderateScale(16),
    borderWidth: 1,
    borderColor: '#D8EDE0',
    padding: moderateScale(16),
    marginBottom: moderateScaleVertical(14),
    ...theme.shadow,
  },
  heroTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginBottom: moderateScaleVertical(12),
    rowGap: moderateScaleVertical(8),
    columnGap: moderateScale(8),
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    maxWidth: '100%',
    backgroundColor: '#F4FBF6',
    paddingHorizontal: moderateScale(10),
    paddingVertical: moderateScaleVertical(6),
    borderRadius: moderateScale(20),
    borderWidth: 1,
    borderColor: '#D1E7D9',
    gap: moderateScale(6),
  },
  heroBadgeText: {
    color: Colors.brandDark,
    fontSize: RFValue(10),
    flexShrink: 1,
  },
  updatedPill: {
    backgroundColor: Colors.brandSoft,
    paddingHorizontal: moderateScale(10),
    paddingVertical: moderateScaleVertical(6),
    borderRadius: moderateScale(20),
    flexShrink: 0,
  },
  updatedText: {
    color: Colors.brandDark,
    fontSize: RFValue(10),
  },
  heroTitle: {
    color: Colors.brandDark,
    fontSize: RFValue(17),
    letterSpacing: -0.4,
    marginBottom: moderateScaleVertical(8),
  },
  heroIntro: {
    color: Colors.muted,
    fontSize: RFValue(12),
    lineHeight: RFValue(18),
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: moderateScale(16),
    borderWidth: 1,
    borderColor: '#E8ECF0',
    padding: moderateScale(16),
    marginBottom: moderateScaleVertical(12),
    ...theme.shadow,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(10),
    marginBottom: moderateScaleVertical(12),
  },
  cardIcon: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(12),
    backgroundColor: Colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    flex: 1,
    color: Colors.brandDark,
    fontSize: RFValue(13),
  },
  lead: {
    color: Colors.muted,
    fontSize: RFValue(12),
    lineHeight: RFValue(17),
    marginBottom: moderateScaleVertical(10),
  },
  para: {
    color: Colors.black,
    fontSize: RFValue(12),
    lineHeight: RFValue(18),
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    marginHorizontal: moderateScale(-4),
    marginTop: moderateScaleVertical(-4),
  },
  chip: {
    backgroundColor: '#F4FBF6',
    borderWidth: 1,
    borderColor: '#D8EDE0',
    borderRadius: moderateScale(20),
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScaleVertical(7),
    marginHorizontal: moderateScale(4),
    marginTop: moderateScaleVertical(8),
    maxWidth: '100%',
  },
  chipText: {
    color: Colors.brandDark,
    fontSize: RFValue(11),
  },
  list: {
    gap: moderateScaleVertical(8),
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: moderateScale(10),
  },
  bullet: {
    width: moderateScale(18),
    height: moderateScale(18),
    borderRadius: moderateScale(9),
    backgroundColor: Colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: moderateScaleVertical(1),
  },
  permissionList: {
    gap: moderateScaleVertical(10),
  },
  permissionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: moderateScale(10),
    backgroundColor: '#F8FBF9',
    borderRadius: moderateScale(12),
    padding: moderateScale(10),
  },
  permissionIcon: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(10),
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: '#D8EDE0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionCopy: {
    flex: 1,
  },
  permissionTitle: {
    color: Colors.brandDark,
    fontSize: RFValue(12),
    marginBottom: moderateScaleVertical(2),
  },
  permissionBody: {
    color: Colors.muted,
    fontSize: RFValue(11),
    lineHeight: RFValue(16),
  },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: moderateScale(8),
    marginTop: moderateScaleVertical(12),
    backgroundColor: Colors.brandSoft,
    borderRadius: moderateScale(12),
    padding: moderateScale(10),
  },
  noteText: {
    flex: 1,
    color: Colors.brandDark,
    fontSize: RFValue(11),
    lineHeight: RFValue(16),
  },
  subhead: {
    color: Colors.brandDark,
    fontSize: RFValue(12),
    marginTop: moderateScaleVertical(12),
    marginBottom: moderateScaleVertical(8),
  },
  company: {
    color: Colors.brandDark,
    fontSize: RFValue(12),
    marginBottom: moderateScaleVertical(12),
  },
  contactStack: {
    gap: moderateScaleVertical(8),
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(10),
    backgroundColor: '#F8FBF9',
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: '#E5F0E9',
    padding: moderateScale(10),
  },
  contactIcon: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(12),
    backgroundColor: Colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactCopy: {
    flex: 1,
  },
  contactHint: {
    color: Colors.muted,
    fontSize: RFValue(10),
    marginBottom: moderateScaleVertical(2),
  },
  contactText: {
    color: Colors.brand,
    fontSize: RFValue(12),
  },
  chevronWrap: {
    width: moderateScale(26),
    height: moderateScale(26),
    borderRadius: moderateScale(13),
    backgroundColor: Colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.88,
  },
});
