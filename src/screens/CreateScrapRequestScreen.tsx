import AppBar from '@/components/global/AppBar';
import {Container} from '@/components/global/Container';
import {useTranslation} from '@/i18n/useTranslation';
import CustomText from '@/components/global/CustomText';
import {
  parseScrapCategories,
  scrapAssignToUserId,
  scrapAssignToUserName,
  scrapCollectionId,
  SCRAP_ASSIGN_MYSELF_ID,
  type ScrapAssignUser,
  type ScrapRequestRow,
} from '@/api/scrapApi';
import {Colors} from '@/constants/colors';
import {Fonts} from '@/constants/fonts';
import {
  useAssignScrapRequest,
  useCreateScrapRequest,
  useLinkedScrapCategories,
  useLinkedScrapVendors,
  useOutletLinkedScrapVendors,
  useScrapAssignUsers,
  useUpdateScrapRequest,
} from '@/hooks/vendor/use-scrap-requests';
import {StackNav} from '@/navigations/NavigationKeys';
import {useAuthStore} from '@/states/authStore';
import {screen} from '@/styles/ui';
import {serviceUi} from '@/styles/serviceUi';
import {navigate, resetToDrawerScreen} from '@/utils/NavigationUtils';
import {moderateScale, moderateScaleVertical} from '@/utils/responsiveSize';
import {isScrapVendorUser} from '@/utils/vendorUser';
import Ionicons from '@react-native-vector-icons/ionicons';
import type {RouteProp} from '@react-navigation/native';
import {useFocusEffect} from '@react-navigation/native';
import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {useQueryClient} from '@tanstack/react-query';
import vendorService from '@/services/vendor-service';
import {
  ActivityIndicator,
  BackHandler,
  FlatList,
  ListRenderItem,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {RFValue} from 'react-native-responsive-fontsize';

type Props = {
  route: RouteProp<
    {
      [StackNav.CreateScrapRequest]:
        | {request?: ScrapRequestRow; mode?: 'outlet'}
        | undefined;
    },
    typeof StackNav.CreateScrapRequest
  >;
};

type AssignOption = {
  id: string;
  name: string;
  mobile?: string;
};

const MYSELF_OPTION: AssignOption = {
  id: SCRAP_ASSIGN_MYSELF_ID,
  name: 'My Self',
};

function initialCategoryIds(request?: ScrapRequestRow): string[] {
  if (!request) {
    return [];
  }
  return parseScrapCategories(request).map(category => category.scrap_category_id);
}

function formStateFromRoute(
  request?: ScrapRequestRow,
  users: ScrapAssignUser[] = [],
) {
  return {
    vendorId: String(request?.vendor_id ?? '').trim(),
    selectedCategoryIds: initialCategoryIds(request),
    assignToUserId: scrapAssignToUserId(request, users),
  };
}

function assignOptionLabel(
  option: AssignOption,
  myselfLabel: string,
): string {
  if (option.id === SCRAP_ASSIGN_MYSELF_ID) {
    return myselfLabel;
  }
  return option.mobile ? `${option.name} (${option.mobile})` : option.name;
}

export default function CreateScrapRequestScreen({route}: Props) {
  const {t} = useTranslation();
  const editRequest = route.params?.request;
  const isEdit = Boolean(editRequest);
  const isOutletMode = route.params?.mode === 'outlet';
  const queryClient = useQueryClient();
  const user = useAuthStore(s => s.user);
  const scrapVendorUser = isScrapVendorUser(user);
  const canAssignUsers = !scrapVendorUser && !isOutletMode;

  const scrapSideVendorsQuery = useLinkedScrapVendors(!isOutletMode);
  const outletVendorsQuery = useOutletLinkedScrapVendors(isOutletMode);
  const vendorsQuery = isOutletMode ? outletVendorsQuery : scrapSideVendorsQuery;
  const categoriesQuery = useLinkedScrapCategories();
  const assignUsersQuery = useScrapAssignUsers(canAssignUsers);
  const createMutation = useCreateScrapRequest();
  const updateMutation = useUpdateScrapRequest();
  const assignMutation = useAssignScrapRequest();

  const assignUsers = assignUsersQuery.data ?? [];
  const initialForm = formStateFromRoute(editRequest, assignUsers);
  const [vendorId, setVendorId] = useState(initialForm.vendorId);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>(
    initialForm.selectedCategoryIds,
  );
  const [assignToUserId, setAssignToUserId] = useState(initialForm.assignToUserId);
  const [initialAssignToUserId, setInitialAssignToUserId] = useState(
    initialForm.assignToUserId,
  );
  const [vendorModalOpen, setVendorModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [formError, setFormError] = useState('');

  const editRequestKey = editRequest
    ? scrapCollectionId(editRequest) || 'edit'
    : 'new';

  // Drawer screen stays mounted — reset form and load options when opened.
  useFocusEffect(
    useCallback(() => {
      const request = route.params?.request;
      const users = assignUsersQuery.data ?? [];
      const next = formStateFromRoute(request, users);
      setVendorId(next.vendorId);
      setSelectedCategoryIds(next.selectedCategoryIds);
      setAssignToUserId(next.assignToUserId);
      setInitialAssignToUserId(next.assignToUserId);
      setVendorModalOpen(false);
      setAssignModalOpen(false);
      setFormError('');
      if (request) {
        console.log('[ScrapEdit] Assign prefill', {
          resolvedId: next.assignToUserId,
          assign_to_user_id: request.assign_to_user_id,
          assigned_to_user_id: request.assigned_to_user_id,
          assigned_user_id: request.assigned_user_id,
          scrap_vendor_user_id: request.scrap_vendor_user_id,
          name: scrapAssignToUserName(request),
          keys: Object.keys(request),
        });
      }

      if (isOutletMode) {
        void queryClient.fetchQuery({
          queryKey: [vendorService.queryKeys.outletLinkedScrapVendors],
          queryFn: () => vendorService.getOutletLinkedScrapVendors(),
          staleTime: 60_000,
        });
      } else {
        void queryClient.fetchQuery({
          queryKey: [vendorService.queryKeys.linkedScrapVendors],
          queryFn: () => vendorService.getLinkedScrapVendors(),
          staleTime: 60_000,
        });
      }
      void queryClient.fetchQuery({
        queryKey: [vendorService.queryKeys.linkedScrapCategories],
        queryFn: () => vendorService.getLinkedScrapCategories(),
        staleTime: 60_000,
      });
      if (canAssignUsers) {
        void queryClient.fetchQuery({
          queryKey: [vendorService.queryKeys.scrapAssignUsers],
          queryFn: () => vendorService.getScrapAssignUsers(),
          staleTime: 60_000,
        });
      }
    }, [
      assignUsersQuery.data,
      canAssignUsers,
      editRequestKey,
      isOutletMode,
      queryClient,
      route.params?.request,
    ]),
  );

  // When getUsers arrives after edit open, re-resolve assign (id/name aliases).
  useEffect(() => {
    if (!isEdit || !editRequest || !canAssignUsers) {
      return;
    }
    const resolved = scrapAssignToUserId(editRequest, assignUsers);
    setAssignToUserId(prev => (prev === resolved ? prev : resolved));
    setInitialAssignToUserId(prev => (prev === resolved ? prev : resolved));
  }, [assignUsers, canAssignUsers, editRequest, isEdit]);

  const vendors = vendorsQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];
  /** Outlet create/edit: always use first linked scrap vendor from API. */
  const autoOutletScrapVendorId = useMemo(() => {
    if (!isOutletMode) {
      return '';
    }
    return vendors[0]?.id ?? '';
  }, [isOutletMode, vendors]);

  useEffect(() => {
    if (!isOutletMode || !autoOutletScrapVendorId) {
      return;
    }
    setVendorId(prev =>
      prev === autoOutletScrapVendorId ? prev : autoOutletScrapVendorId,
    );
  }, [autoOutletScrapVendorId, isOutletMode]);

  const assignOptions = useMemo<AssignOption[]>(() => {
    return [MYSELF_OPTION, ...assignUsers];
  }, [assignUsers]);
  const loadingOptions =
    vendorsQuery.isLoading ||
    vendorsQuery.isFetching ||
    categoriesQuery.isLoading ||
    categoriesQuery.isFetching ||
    (canAssignUsers &&
      (assignUsersQuery.isLoading || assignUsersQuery.isFetching));
  const submitting =
    createMutation.isPending ||
    updateMutation.isPending ||
    assignMutation.isPending;

  const selectedVendorLabel = useMemo(() => {
    const match = vendors.find(vendor => vendor.id === vendorId);
    return match?.firm_name ?? (vendorId ? vendorId : t('createScrap.selectOutlet'));
  }, [vendorId, vendors, t]);

  const selectedAssignLabel = useMemo(() => {
    const match = assignOptions.find(option => option.id === assignToUserId);
    if (match) {
      return assignOptionLabel(match, t('common.myself'));
    }
    const fromRequest = scrapAssignToUserName(editRequest);
    if (fromRequest) {
      return fromRequest;
    }
    return assignToUserId === SCRAP_ASSIGN_MYSELF_ID
      ? t('common.myself')
      : t('createScrap.selectUser');
  }, [assignOptions, assignToUserId, editRequest, t]);

  const toggleCategory = useCallback((categoryId: string) => {
    setSelectedCategoryIds(prev => {
      if (prev.includes(categoryId)) {
        return prev.filter(id => id !== categoryId);
      }
      return [...prev, categoryId];
    });
  }, []);

  const handleBack = useCallback(() => {
    if (isOutletMode) {
      navigate(StackNav.ScrapRequests, {mode: 'outlet'});
      return;
    }
    navigate(StackNav.ScrapRequests);
  }, [isOutletMode]);

  useFocusEffect(
    useCallback(() => {
      const onHardwareBack = () => {
        handleBack();
        return true;
      };
      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        onHardwareBack,
      );
      return () => subscription.remove();
    }, [handleBack]),
  );

  const renderVendorOption: ListRenderItem<(typeof vendors)[number]> = useCallback(
    ({item}) => {
      const selected = item.id === vendorId;
      return (
        <Pressable
          style={({pressed}) => [
            styles.modalOption,
            selected && styles.modalOptionSelected,
            pressed && styles.pressed,
          ]}
          onPress={() => {
            setVendorId(item.id);
            setVendorModalOpen(false);
          }}>
          <CustomText
            variant="h7"
            fontFamily={Fonts.montserrat.medium}
            style={selected ? styles.modalOptionTextSelected : styles.modalOptionText}>
            {item.firm_name}
          </CustomText>
        </Pressable>
      );
    },
    [vendorId],
  );

  const renderAssignOption: ListRenderItem<AssignOption> = useCallback(
    ({item}) => {
      const selected = item.id === assignToUserId;
      return (
        <Pressable
          style={({pressed}) => [
            styles.modalOption,
            selected && styles.modalOptionSelected,
            pressed && styles.pressed,
          ]}
          onPress={() => {
            setAssignToUserId(item.id);
            setAssignModalOpen(false);
          }}>
          <CustomText
            variant="h7"
            fontFamily={Fonts.montserrat.medium}
            style={selected ? styles.modalOptionTextSelected : styles.modalOptionText}>
            {assignOptionLabel(item, t('common.myself'))}
          </CustomText>
        </Pressable>
      );
    },
    [assignToUserId, t],
  );

  const vendorKeyExtractor = useCallback(
    (item: (typeof vendors)[number]) => item.id,
    [],
  );

  const assignKeyExtractor = useCallback((item: AssignOption) => item.id, []);

  async function handleSubmit() {
    setFormError('');

    const resolvedVendorId = isOutletMode
      ? autoOutletScrapVendorId
      : vendorId;

    if (!resolvedVendorId) {
      setFormError(
        isOutletMode
          ? t('createScrap.noLinkedScrapVendor')
          : t('createScrap.pleaseSelectOutlet'),
      );
      return;
    }
    if (selectedCategoryIds.length === 0) {
      setFormError(t('createScrap.pleaseSelectCategory'));
      return;
    }
    if (canAssignUsers && assignToUserId === '') {
      setFormError(t('createScrap.pleaseSelectUser'));
      return;
    }

    const assignPayload = canAssignUsers
      ? {assign_to_user_id: assignToUserId}
      : {};

    try {
      if (isEdit && editRequest) {
        const collectionId = scrapCollectionId(editRequest);
        if (isOutletMode) {
          await updateMutation.mutateAsync({
            scrap_collection_id: collectionId,
            scrap_vendor_id: resolvedVendorId,
            scrap_category_ids: selectedCategoryIds,
          });
          resetToDrawerScreen(StackNav.ScrapRequests, {mode: 'outlet'});
        } else {
          await updateMutation.mutateAsync({
            scrap_collection_id: collectionId,
            vendor_id: resolvedVendorId,
            scrap_category_ids: selectedCategoryIds,
          });
          if (
            canAssignUsers &&
            assignToUserId !== '' &&
            assignToUserId !== initialAssignToUserId
          ) {
            await assignMutation.mutateAsync({
              scrap_collection_id: collectionId,
              assign_to_user_id: assignToUserId,
            });
          }
          resetToDrawerScreen(StackNav.ScrapRequests);
        }
      } else if (isOutletMode) {
        await createMutation.mutateAsync({
          scrap_vendor_id: resolvedVendorId,
          scrap_category_ids: selectedCategoryIds,
        });
        resetToDrawerScreen(StackNav.ScrapRequests, {mode: 'outlet'});
      } else {
        await createMutation.mutateAsync({
          vendor_id: resolvedVendorId,
          scrap_category_ids: selectedCategoryIds,
          ...assignPayload,
        });
        resetToDrawerScreen(StackNav.ScrapRequests);
      }
    } catch {
      // Toast handled in mutation hooks.
    }
  }

  return (
    <Container fullScreen statusBarStyle="light-content">
      <AppBar
        title={isEdit ? t('createScrap.titleEdit') : t('createScrap.titleNew')}
        leading="back"
        onLeadingPress={handleBack}
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[screen.scroll, styles.content]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          {!isOutletMode ? (
            <>
              <CustomText
                variant="h7"
                fontFamily={Fonts.montserrat.medium}
                style={styles.fieldLabel}>
                {t('createScrap.outlet')}
              </CustomText>
              <Pressable
                style={({pressed}) => [
                  styles.vendorField,
                  pressed && styles.pressed,
                ]}
                onPress={() => setVendorModalOpen(true)}
                disabled={loadingOptions}>
                <CustomText
                  variant="h7"
                  fontFamily={Fonts.montserrat.medium}
                  style={
                    vendorId
                      ? styles.vendorValue
                      : [styles.vendorValue, styles.vendorPlaceholder]
                  }
                  numberOfLine={2}>
                  {selectedVendorLabel}
                </CustomText>
                <Ionicons
                  name="chevron-down"
                  size={moderateScale(18)}
                  color={Colors.muted}
                />
              </Pressable>
            </>
          ) : null}

          {canAssignUsers ? (
            <>
              <CustomText
                variant="h7"
                fontFamily={Fonts.montserrat.medium}
                style={[styles.fieldLabel, styles.categoryLabel]}>
                {t('createScrap.assignToUser')}
              </CustomText>
              <Pressable
                style={({pressed}) => [styles.vendorField, pressed && styles.pressed]}
                onPress={() => setAssignModalOpen(true)}
                disabled={loadingOptions}>
                <CustomText
                  variant="h7"
                  fontFamily={Fonts.montserrat.medium}
                  style={styles.vendorValue}
                  numberOfLine={2}>
                  {selectedAssignLabel}
                </CustomText>
                <Ionicons
                  name="chevron-down"
                  size={moderateScale(18)}
                  color={Colors.muted}
                />
              </Pressable>
            </>
          ) : null}

          <CustomText
            variant="h7"
            fontFamily={Fonts.montserrat.medium}
            style={[styles.fieldLabel, styles.categoryLabel]}>
            {t('createScrap.categories')}
          </CustomText>

          {loadingOptions ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator color={Colors.brand} />
              <CustomText
                variant="h7"
                fontFamily={Fonts.montserrat.regular}
                style={styles.loadingText}>
                {t('createScrap.loadingOptions')}
              </CustomText>
            </View>
          ) : categories.length === 0 ? (
            <CustomText
              variant="h7"
              fontFamily={Fonts.montserrat.regular}
              style={styles.emptyCategories}>
              {t('createScrap.noCategories')}
            </CustomText>
          ) : (
            <View style={serviceUi.checkboxGroup}>
              {categories.map(category => {
                const checked = selectedCategoryIds.includes(category.id);
                return (
                  <Pressable
                    key={category.id}
                    style={[
                      serviceUi.checkboxPill,
                      serviceUi.checkboxPillHalf,
                      checked && serviceUi.checkboxPillChecked,
                    ]}
                    onPress={() => toggleCategory(category.id)}>
                    <Ionicons
                      name={checked ? 'checkbox' : 'square-outline'}
                      size={moderateScale(18)}
                      color={checked ? Colors.brand : Colors.muted}
                    />
                    <CustomText
                      variant="h7"
                      fontFamily={Fonts.montserrat.semiBold}
                      numberOfLine={2}
                      style={[
                        serviceUi.checkboxPillText,
                        checked && serviceUi.checkboxPillTextChecked,
                      ]}>
                      {category.name}
                    </CustomText>
                  </Pressable>
                );
              })}
            </View>
          )}

          {formError ? (
            <CustomText
              variant="h7"
              fontFamily={Fonts.montserrat.medium}
              style={styles.errorText}>
              {formError}
            </CustomText>
          ) : null}

          <Pressable
            style={({pressed}) => [
              styles.submitBtn,
              (submitting || loadingOptions) && styles.submitBtnDisabled,
              pressed && !submitting && styles.pressed,
            ]}
            onPress={() => void handleSubmit()}
            disabled={submitting || loadingOptions}>
            {submitting ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <CustomText
                variant="h7"
                fontFamily={Fonts.montserrat.semiBold}
                style={styles.submitText}>
                {isEdit ? t('createScrap.update') : t('createScrap.submit')}
              </CustomText>
            )}
          </Pressable>
        </View>
      </ScrollView>

      <Modal
        visible={vendorModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setVendorModalOpen(false)}>
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setVendorModalOpen(false)}>
          <Pressable style={styles.modalSheet} onPress={e => e.stopPropagation()}>
            <CustomText
              variant="h6"
              fontFamily={Fonts.montserrat.bold}
              style={styles.modalTitle}>
              {isOutletMode ? t('createScrap.selectScrapVendor') : t('createScrap.selectOutlet')}
            </CustomText>
            {vendorsQuery.isLoading ? (
              <ActivityIndicator color={Colors.brand} style={styles.modalLoader} />
            ) : vendors.length === 0 ? (
              <CustomText
                variant="h7"
                fontFamily={Fonts.montserrat.regular}
                style={styles.emptyCategories}>
                {isOutletMode
                  ? t('createScrap.noLinkedScrapVendors')
                  : t('createScrap.noLinkedVendors')}
              </CustomText>
            ) : (
              <FlatList
                data={vendors}
                keyExtractor={vendorKeyExtractor}
                renderItem={renderVendorOption}
                style={styles.modalList}
                contentContainerStyle={styles.modalListContent}
                showsVerticalScrollIndicator
                keyboardShouldPersistTaps="handled"
                nestedScrollEnabled
              />
            )}
          </Pressable>
        </Pressable>
      </Modal>

      {canAssignUsers ? (
        <Modal
          visible={assignModalOpen}
          transparent
          animationType="slide"
          onRequestClose={() => setAssignModalOpen(false)}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setAssignModalOpen(false)}>
            <Pressable style={styles.modalSheet} onPress={e => e.stopPropagation()}>
              <CustomText
                variant="h6"
                fontFamily={Fonts.montserrat.bold}
                style={styles.modalTitle}>
                {t('createScrap.assignSheetTitle')}
              </CustomText>
              {assignUsersQuery.isLoading ? (
                <ActivityIndicator color={Colors.brand} style={styles.modalLoader} />
              ) : (
                <FlatList
                  data={assignOptions}
                  keyExtractor={assignKeyExtractor}
                  renderItem={renderAssignOption}
                  style={styles.modalList}
                  contentContainerStyle={styles.modalListContent}
                  showsVerticalScrollIndicator
                  keyboardShouldPersistTaps="handled"
                  nestedScrollEnabled
                />
              )}
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}
    </Container>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  content: {
    paddingBottom: moderateScaleVertical(88),
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: moderateScale(16),
    borderWidth: 1,
    borderColor: Colors.line,
    padding: moderateScale(16),
    gap: moderateScaleVertical(10),
  },
  fieldLabel: {
    color: Colors.black,
    fontSize: RFValue(11),
  },
  categoryLabel: {
    marginTop: moderateScaleVertical(6),
  },
  vendorField: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: moderateScale(12),
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScaleVertical(12),
    backgroundColor: Colors.white,
    gap: moderateScale(8),
  },
  vendorValue: {
    color: Colors.black,
    flex: 1,
    fontSize: RFValue(12),
  },
  vendorPlaceholder: {
    color: Colors.placeHolderColor,
  },
  loadingWrap: {
    alignItems: 'center',
    paddingVertical: moderateScaleVertical(16),
    gap: moderateScaleVertical(8),
  },
  loadingText: {
    color: Colors.muted,
    fontSize: RFValue(11),
  },
  emptyCategories: {
    color: Colors.muted,
    fontSize: RFValue(11),
    paddingVertical: moderateScaleVertical(8),
  },
  errorText: {
    color: Colors.error,
    fontSize: RFValue(11),
    marginTop: moderateScaleVertical(4),
  },
  submitBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.buttonPrimary,
    borderRadius: moderateScale(12),
    minHeight: moderateScaleVertical(48),
    marginTop: moderateScaleVertical(8),
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitText: {
    color: Colors.white,
    fontSize: RFValue(12),
  },
  pressed: {
    opacity: 0.92,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: moderateScale(20),
    borderTopRightRadius: moderateScale(20),
    paddingHorizontal: moderateScale(20),
    paddingTop: moderateScaleVertical(16),
    paddingBottom: moderateScaleVertical(16),
    maxHeight: '75%',
  },
  modalTitle: {
    color: Colors.black,
    marginBottom: moderateScaleVertical(12),
  },
  modalList: {
    maxHeight: moderateScaleVertical(440),
  },
  modalListContent: {
    paddingBottom: moderateScaleVertical(12),
  },
  modalLoader: {
    marginVertical: moderateScaleVertical(20),
  },
  modalOption: {
    paddingVertical: moderateScaleVertical(14),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.line,
  },
  modalOptionSelected: {
    backgroundColor: Colors.brandSoft,
    borderRadius: moderateScale(8),
    paddingHorizontal: moderateScale(8),
  },
  modalOptionText: {
    color: Colors.black,
    fontSize: RFValue(12),
  },
  modalOptionTextSelected: {
    color: Colors.brand,
    fontSize: RFValue(12),
  },
});
