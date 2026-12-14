import {useQuery} from '@tanstack/react-query';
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

export default function useCollectionRequests(enabled = true) {
  const user = useAuthStore(s => s.user);
  const uid = vendorUserId(user);
  const {toastError} = useToastMessage();

  return useQuery({
    queryKey: [vendorService.queryKeys.collectionRequests, uid],
    queryFn: () =>
      uid && uid !== 0
        ? vendorService.getCollectionRequestsByVendor(uid)
        : vendorService.getAllCollectionRequests(),
    enabled,
    meta: {
      onError: (error: unknown) => {
        toastError(getApiErrorMessage(error, tr('collectList.errLoad')));
      },
    },
  });
}
