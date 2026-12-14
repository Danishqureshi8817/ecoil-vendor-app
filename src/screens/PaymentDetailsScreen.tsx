import CustomText from '@/components/global/CustomText';
import { KnparisesDatePickerField } from '@/components/global/KnparisesDatePickerField';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { fetchPaymentDetails, type PaymentDetailRow } from '@/api/paymentApi';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { ExternalLayout } from '@/layouts/ExternalLayout';
import { StackNav } from '@/navigations/NavigationKeys';
import { useAuthStore } from '@/states/authStore';
import { externalUi } from '@/styles/externalUi';
import { screen, shadowStyle } from '@/styles/ui';
import {
  defaultPaymentDateRange,
  parseKnparisesDate,
} from '@/utils/knparisesDate';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';
import { clearSession } from '@/utils/sessionStorage';
import { vendorUserId } from '@/utils/vendorUser';
import { buildVendorNavItems } from '@/utils/vendorNavItems';
import { resetAndNavigate } from '@/utils/NavigationUtils';
import { moderateScale, moderateScaleVertical } from '@/utils/responsiveSize';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Linking,
  ListRenderItem,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import { Container } from '@/components/global/Container';
import AppBar from '@/components/global/AppBar';
import { useTranslation } from '@/i18n/useTranslation';

const PAYMENT_EMPTY_IMAGE = require('@/assets/images/paymentNo.png');

const FIELDS: { labelKey: string; key: keyof PaymentDetailRow }[] = [
  { labelKey: 'payment.firm', key: 'firm_name' },
  { labelKey: 'payment.branch', key: 'branch_name' },
  { labelKey: 'payment.storeCode', key: 'store_code' },
  { labelKey: 'payment.volume', key: 'weight' },
  { labelKey: 'payment.amount', key: 'amount' },
  { labelKey: 'payment.pickup', key: 'pickup_date' },
  { labelKey: 'payment.paymentDate', key: 'payment_date' },
  { labelKey: 'payment.receiptNo', key: 'receipt_no' },
  { labelKey: 'payment.invoice', key: 'invoice_number' },
  { labelKey: 'payment.remarks', key: 'payment_remarks' },
];

function PaymentEmptyState() {
  const { t } = useTranslation();
  return (
    <View style={styles.emptyBody}>
      <Image source={PAYMENT_EMPTY_IMAGE} style={styles.emptyImage} resizeMode="contain" />
      <CustomText variant="h5" fontFamily={Fonts.montserrat.bold} style={styles.emptyTitle}>
        {t('payment.noRecord')}
      </CustomText>
      <CustomText variant="h7" fontFamily={Fonts.montserrat.regular} style={styles.emptySub}>
        {t('payment.noRecordBody')}
      </CustomText>
    </View>
  );
}

function PaymentCard({ row, index }: { row: PaymentDetailRow; index: number }) {
  const { t } = useTranslation();
  return (
    <View style={[externalUi.listCard, styles.paymentCard]}>
      <View style={styles.cardHeaderRow}>
        <CustomText variant="h6" fontFamily={Fonts.montserrat.semiBold}>
          {t('payment.paymentN', { n: index + 1 })}
        </CustomText>
        <View style={styles.verifiedBadge}>
          <Ionicons
            name="checkmark-circle"
            size={moderateScale(14)}
            color={Colors.brand}
          />
          <CustomText
            variant="h7"
            fontFamily={Fonts.montserrat.semiBold}
            style={styles.verifiedText}>
            {t('payment.paid')}
          </CustomText>
        </View>
      </View>
      {FIELDS.map(({ labelKey, key }) => {
        const value = row[key];
        if (value == null || value === '') {
          return null;
        }
        return (
          <View key={key} style={externalUi.metaRow}>
            <CustomText variant="h7" style={externalUi.metaDt}>
              {t(labelKey)}
            </CustomText>
            <CustomText variant="h7" style={externalUi.metaDd}>
              {String(value)}
            </CustomText>
          </View>
        );
      })}
      {row.payment_ref_2_url ? (
        <View style={styles.receiptRow}>
          <Pressable
            onPress={() => void Linking.openURL(row.payment_ref_2_url!)}
            style={({pressed}) => [styles.receiptBtn, pressed && styles.receiptBtnPressed]}>
            <Ionicons name="document-text-outline" size={moderateScale(14)} color={Colors.white} />
            <CustomText
              variant="h7"
              fontFamily={Fonts.montserrat.semiBold}
              style={styles.receiptBtnText}>
              {t('payment.viewReceipt')}
            </CustomText>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

export default function PaymentDetailsScreen() {
  const { t } = useTranslation();
  const user = useAuthStore(s => s.user);
  const defaultRange = defaultPaymentDateRange();
  const [dateFrom, setDateFrom] = useState(defaultRange.date_from);
  const [dateUpto, setDateUpto] = useState(defaultRange.date_upto);
  const [rows, setRows] = useState<PaymentDetailRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const dateFromValue = useMemo(() => parseKnparisesDate(dateFrom), [dateFrom]);
  const dateUptoValue = useMemo(() => parseKnparisesDate(dateUpto), [dateUpto]);
  const isEmpty = !loading && !error && rows.length === 0;

  async function load(from: string, upto: string) {
    setError('');
    const vendorId = vendorUserId(user);
    if (!vendorId) {
      setError(t('payment.vendorMissing'));
      setRows([]);
      return;
    }
    try {
      const result = await fetchPaymentDetails({
        vendor_id: vendorId,
        date_from: from,
        date_upto: upto,
      });
      setRows(result.payments);
    } catch (err) {
      setError(getApiErrorMessage(err, t('payment.loadFailed')));
      setRows([]);
    }
  }

  useEffect(() => {
    void (async () => {
      setLoading(true);
      await load(defaultRange.date_from, defaultRange.date_upto);
      setLoading(false);
    })();
  }, []);

  function handleLogout() {
    clearSession();
    useAuthStore.getState().logout();
    resetAndNavigate(StackNav.Login, 0);
  }

  async function handleShowData() {
    setSubmitting(true);
    setLoading(true);
    await load(dateFrom, dateUpto);
    setSubmitting(false);
    setLoading(false);
  }

  const renderItem: ListRenderItem<PaymentDetailRow> = useCallback(
    ({ item, index }) => (
      // <View style={styles.listItem}>
        <PaymentCard row={item} index={index} />
      // </View>
    ),
    [],
  );

  const keyExtractor = useCallback(
    (item: PaymentDetailRow, index: number) => String(item.id ?? index),
    [],
  );

  const listEmpty = useMemo(() => {
    if (loading) {
      return (
        <View style={styles.emptyBody}>
          <ActivityIndicator size="large" color={Colors.brand} />
          <CustomText variant="h7" fontFamily={Fonts.montserrat.regular} style={styles.loadingText}>
            {t('payment.loading')}
          </CustomText>
        </View>
      );
    }
    if (error) {
      return null;
    }
    return <PaymentEmptyState />;
  }, [loading, error, t]);

  return (
    // <ExternalLayout
    //   title="Payment Details"
    //   activeKey={StackNav.PaymentDetails}
    //   navItems={buildVendorNavItems(StackNav.PaymentDetails, user)}
    //   onLogout={handleLogout}
    //   headerHideAvatar
    //   headerCenterTitle>
    <Container fullScreen statusBarStyle='light-content'>
      <AppBar title={t('payment.title')} leading='menu' />

      <View style={styles.page}>
        <View style={styles.filterCard}>
          <View style={styles.dateRow}>
            <KnparisesDatePickerField
              label={t('payment.dateFrom')}
              variant="outlined"
              value={dateFrom}
              onChange={setDateFrom}
              maximumDate={dateUptoValue ?? undefined}
            />
            <KnparisesDatePickerField
              label={t('payment.dateUpto')}
              variant="outlined"
              value={dateUpto}
              onChange={setDateUpto}
              minimumDate={dateFromValue ?? undefined}
            />
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.showDataBtn,
              pressed && styles.showDataBtnPressed,
              submitting && styles.showDataBtnDisabled,
            ]}
            disabled={submitting}
            onPress={() => void handleShowData()}>
            {submitting ? (
              <ActivityIndicator color={Colors.white} size="small" />
            ) : (
              <CustomText variant="h7" fontFamily={Fonts.montserrat.semiBold} style={styles.showDataText}>
                {t('payment.showData')}
              </CustomText>
            )}
          </Pressable>
        </View>

        {error ? (
          <View style={styles.errorWrap}>
            <ErrorBanner message={error} />
          </View>
        ) : null}

        <FlatList
          style={styles.list}
          data={rows}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          ListEmptyComponent={listEmpty}
          contentContainerStyle={[
            screen.scroll,
            (loading && rows.length === 0) || isEmpty ? styles.emptyContent : null,
            styles.listContent,
          ]}
          showsVerticalScrollIndicator={false}
        />
      </View>
      {/* </ExternalLayout> */}
    </Container>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  filterCard: {
    marginHorizontal: moderateScale(15),
    marginTop: moderateScaleVertical(15),
    marginBottom: moderateScaleVertical(8),
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScaleVertical(16),
    paddingBottom: moderateScaleVertical(18),
    borderRadius: moderateScale(16),
    backgroundColor: Colors.white,
    ...shadowStyle,
    gap: moderateScaleVertical(16),
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: moderateScale(12),
  },
  showDataBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.buttonPrimary,
    borderRadius: moderateScale(999),
    paddingVertical: moderateScaleVertical(14),
    minHeight: moderateScaleVertical(48),
  },
  showDataBtnPressed: {
    opacity: 0.92,
  },
  showDataBtnDisabled: {
    opacity: 0.75,
  },
  showDataText: {
    color: Colors.white,
    fontSize: RFValue(12),
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingTop: moderateScaleVertical(8),
    paddingBottom: moderateScaleVertical(24),
  },
  emptyContent: {
    flexGrow: 1,
  },
  emptyBody: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: moderateScale(24),
    minHeight: moderateScaleVertical(360),
  },
  emptyImage: {
    width: moderateScale(220),
    height: moderateScaleVertical(180),
    marginBottom: moderateScaleVertical(20),
  },
  emptyTitle: {
    color: Colors.black,
    fontSize: RFValue(16),
    textAlign: 'center',
    marginBottom: moderateScaleVertical(10),
  },
  emptySub: {
    color: Colors.muted,
    fontSize: RFValue(12),
    lineHeight: RFValue(18),
    textAlign: 'center',
  },
  loadingText: {
    marginTop: moderateScaleVertical(12),
    color: Colors.muted,
    fontSize: RFValue(12),
    textAlign: 'center',
  },
  listItem: {
    // paddingHorizontal: moderateScale(16),
    // backgroundColor:'red'
  },
  errorWrap: {
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScaleVertical(8),
  },
  paymentCard: {
    marginBottom: moderateScaleVertical(12),
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(4),
    backgroundColor: Colors.drawerIconBgColor,
    paddingVertical: moderateScaleVertical(4),
    paddingHorizontal: moderateScale(10),
    borderRadius: moderateScale(999),
  },
  verifiedText: {
    color: Colors.brand,
    fontSize: RFValue(10),
  },
  receiptRow: {
    marginTop: moderateScaleVertical(12),
    alignItems: 'flex-end',
  },
  receiptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(6),
    backgroundColor: Colors.buttonPrimary,
    paddingVertical: moderateScaleVertical(9),
    paddingHorizontal: moderateScale(14),
    borderRadius: moderateScale(999),
  },
  receiptBtnPressed: {
    opacity: 0.92,
  },
  receiptBtnText: {
    color: Colors.white,
    fontSize: RFValue(10),
  },
});
