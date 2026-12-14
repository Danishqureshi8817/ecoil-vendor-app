import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import type {
  AssignScrapRequestInput,
  CancelScrapRequestInput,
  CompleteScrapRequestInput,
  CreateScrapRequestInput,
  DeleteScrapRequestInput,
  ScrapRequestListFilters,
  UpdateScrapRequestInput,
} from '@/api/scrapApi';
import {translate} from '@/i18n/useTranslation';
import vendorService from '@/services/vendor-service';
import {useAuthStore} from '@/states/authStore';
import {useLanguageStore} from '@/states/languageStore';
import {getApiErrorMessage} from '@/utils/getApiErrorMessage';
import {vendorUserId} from '@/utils/vendorUser';
import {useToastMessage} from '@/utils/useToastMessage';

function tr(key: string) {
  return translate(useLanguageStore.getState().language, key);
}

export default function useScrapRequests(
  enabled = true,
  filters: ScrapRequestListFilters = {},
) {
  const user = useAuthStore(s => s.user);
  const uid = vendorUserId(user);
  const {toastError} = useToastMessage();
  const ready = uid != null && uid !== '' && uid !== 0;
  const assignment = filters.assignment ?? 'all';
  const requestStatus = filters.request_status ?? '';

  return useQuery({
    queryKey: [
      vendorService.queryKeys.scrapRequests,
      uid,
      assignment,
      requestStatus,
    ],
    queryFn: () =>
      vendorService.getAssignedScrapRequests(uid, {
        assignment,
        request_status: requestStatus,
      }),
    enabled: enabled && ready,
    staleTime: 0,
    meta: {
      onError: (error: unknown) => {
        toastError(getApiErrorMessage(error, tr('scrapList.errLoad')));
      },
    },
  });
}

export function useCompleteScrapRequest() {
  const queryClient = useQueryClient();
  const {toastError, toastSuccess} = useToastMessage();

  return useMutation({
    mutationFn: (input: CompleteScrapRequestInput) =>
      vendorService.completeScrapRequest(input),
    onSuccess: () => {
      toastSuccess(tr('scrapList.toastCompleted'));
      void queryClient.invalidateQueries({
        queryKey: [vendorService.queryKeys.scrapRequests],
      });
      void queryClient.invalidateQueries({
        queryKey: [vendorService.queryKeys.vendorDashboard],
      });
    },
    onError: (error: unknown) => {
      toastError(getApiErrorMessage(error, tr('scrapList.errComplete')));
    },
  });
}

export function useLinkedScrapVendors(enabled = true) {
  const {toastError} = useToastMessage();

  return useQuery({
    queryKey: [vendorService.queryKeys.linkedScrapVendors],
    queryFn: () => vendorService.getLinkedScrapVendors(),
    enabled,
    staleTime: 60_000,
    meta: {
      onError: (error: unknown) => {
        toastError(getApiErrorMessage(error, tr('common.couldNotLoadVendors')));
      },
    },
  });
}

/** Oil outlet → linked scrap vendors (for Home card + outlet scrap create). */
export function useOutletLinkedScrapVendors(enabled = true) {
  const {toastError} = useToastMessage();

  return useQuery({
    queryKey: [vendorService.queryKeys.outletLinkedScrapVendors],
    queryFn: () => vendorService.getOutletLinkedScrapVendors(),
    enabled,
    staleTime: 60_000,
    meta: {
      onError: (error: unknown) => {
        toastError(
          getApiErrorMessage(error, tr('common.couldNotLoadLinkedScrapVendors')),
        );
      },
    },
  });
}

export function useLinkedScrapCategories(enabled = true) {
  const {toastError} = useToastMessage();

  return useQuery({
    queryKey: [vendorService.queryKeys.linkedScrapCategories],
    queryFn: () => vendorService.getLinkedScrapCategories(),
    enabled,
    staleTime: 60_000,
    meta: {
      onError: (error: unknown) => {
        toastError(getApiErrorMessage(error, tr('scrapList.errCategories')));
      },
    },
  });
}

export function useScrapAssignUsers(enabled = true) {
  const {toastError} = useToastMessage();

  return useQuery({
    queryKey: [vendorService.queryKeys.scrapAssignUsers],
    queryFn: () => vendorService.getScrapAssignUsers(),
    enabled,
    staleTime: 60_000,
    meta: {
      onError: (error: unknown) => {
        toastError(
          getApiErrorMessage(error, tr('common.couldNotLoadAssignUsers')),
        );
      },
    },
  });
}

function invalidateScrapLists(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({
    queryKey: [vendorService.queryKeys.scrapRequests],
  });
  void queryClient.invalidateQueries({
    queryKey: [vendorService.queryKeys.vendorDashboard],
  });
}

export function useCreateScrapRequest() {
  const queryClient = useQueryClient();
  const user = useAuthStore(s => s.user);
  const uid = vendorUserId(user);
  const {toastError, toastSuccess} = useToastMessage();

  return useMutation({
    mutationFn: (input: Omit<CreateScrapRequestInput, 'vendorUserId'>) =>
      vendorService.createScrapRequest({
        ...input,
        vendorUserId: uid,
      }),
    onSuccess: () => {
      toastSuccess(tr('scrapList.toastCreated'));
      invalidateScrapLists(queryClient);
    },
    onError: (error: unknown) => {
      toastError(getApiErrorMessage(error, tr('scrapList.errCreate')));
    },
  });
}

export function useUpdateScrapRequest() {
  const queryClient = useQueryClient();
  const user = useAuthStore(s => s.user);
  const uid = vendorUserId(user);
  const {toastError, toastSuccess} = useToastMessage();

  return useMutation({
    mutationFn: (input: Omit<UpdateScrapRequestInput, 'vendorUserId'>) =>
      vendorService.updateScrapRequest({
        ...input,
        vendorUserId: uid,
      }),
    onSuccess: () => {
      toastSuccess(tr('scrapList.toastUpdated'));
      invalidateScrapLists(queryClient);
    },
    onError: (error: unknown) => {
      toastError(getApiErrorMessage(error, tr('scrapList.errUpdate')));
    },
  });
}

export function useAssignScrapRequest() {
  const queryClient = useQueryClient();
  const {toastError, toastSuccess} = useToastMessage();

  return useMutation({
    mutationFn: (input: AssignScrapRequestInput) =>
      vendorService.assignScrapRequest(input),
    onSuccess: () => {
      toastSuccess(tr('common.requestAssigned'));
      invalidateScrapLists(queryClient);
    },
    onError: (error: unknown) => {
      toastError(getApiErrorMessage(error, tr('scrapList.errReassign')));
    },
  });
}

export function useDeleteScrapRequest() {
  const queryClient = useQueryClient();
  const user = useAuthStore(s => s.user);
  const uid = vendorUserId(user);
  const {toastError, toastSuccess} = useToastMessage();

  return useMutation({
    mutationFn: (
      input: Omit<DeleteScrapRequestInput, 'vendorUserId'>,
    ) =>
      vendorService.deleteScrapRequest({
        ...input,
        vendorUserId: uid,
      }),
    onSuccess: () => {
      toastSuccess(tr('scrapList.toastDeleted'));
      invalidateScrapLists(queryClient);
    },
    onError: (error: unknown) => {
      toastError(getApiErrorMessage(error, tr('scrapList.errDelete')));
    },
  });
}

export function useCancelScrapRequest() {
  const queryClient = useQueryClient();
  const {toastError, toastSuccess} = useToastMessage();

  return useMutation({
    mutationFn: (input: CancelScrapRequestInput) =>
      vendorService.cancelScrapRequest(input),
    onSuccess: () => {
      toastSuccess(tr('scrapList.toastCancelled'));
      invalidateScrapLists(queryClient);
    },
    onError: (error: unknown) => {
      toastError(getApiErrorMessage(error, tr('scrapList.errCancel')));
    },
  });
}
