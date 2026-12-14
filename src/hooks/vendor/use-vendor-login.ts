import {useMutation} from '@tanstack/react-query';
import {translate} from '@/i18n/useTranslation';
import vendorService from '@/services/vendor-service';
import {useLanguageStore} from '@/states/languageStore';
import {getApiErrorMessage} from '@/utils/getApiErrorMessage';
import {useToastMessage} from '@/utils/useToastMessage';

function tr(key: string) {
  return translate(useLanguageStore.getState().language, key);
}

export default function useVendorLogin() {
  const {toastError} = useToastMessage();

  return useMutation({
    mutationFn: ({mobile, password}: {mobile: string; password: string}) =>
      vendorService.validateLogin(mobile, password),
    onError: (error: unknown) => {
      toastError(getApiErrorMessage(error, tr('login.failed')));
    },
  });
}
