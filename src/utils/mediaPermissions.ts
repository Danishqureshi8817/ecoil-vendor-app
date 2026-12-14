import {
  Alert,
  Linking,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import {translate} from '@/i18n/useTranslation';
import {useLanguageStore} from '@/states/languageStore';

const tr = (key: string) => translate(useLanguageStore.getState().language, key);

async function requestAndroidPermission(
  permission: string,
  rationale: {title: string; message: string},
): Promise<'granted' | 'denied' | 'blocked'> {
  if (Platform.OS !== 'android') {
    return 'granted';
  }

  const hasPermission = await PermissionsAndroid.check(permission);
  if (hasPermission) {
    return 'granted';
  }

  const result = await PermissionsAndroid.request(permission, {
    title: rationale.title,
    message: rationale.message,
    buttonPositive: tr('perm.allow'),
    buttonNegative: tr('perm.deny'),
    buttonNeutral: tr('perm.askLater'),
  });

  if (result === PermissionsAndroid.RESULTS.GRANTED) {
    return 'granted';
  }
  if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
    return 'blocked';
  }
  return 'denied';
}

/**
 * Required when CAMERA is declared in AndroidManifest (react-native-image-picker docs).
 * Call before launchCamera().
 * @see https://www.npmjs.com/package/react-native-image-picker
 */
export async function requestCameraAccess(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    // iOS: NSCameraUsageDescription triggers native prompt.
    return true;
  }

  const status = await requestAndroidPermission(
    PermissionsAndroid.PERMISSIONS.CAMERA,
    {
      title: tr('perm.cameraTitle'),
      message: tr('perm.cameraMessage'),
    },
  );

  if (status === 'granted') {
    return true;
  }

  Alert.alert(
    tr('perm.cameraRequired'),
    status === 'blocked' ? tr('perm.cameraBlocked') : tr('perm.cameraAllow'),
    [
      {text: tr('common.cancel'), style: 'cancel'},
      ...(status === 'blocked'
        ? [
            {
              text: tr('common.openSettings'),
              onPress: () => {
                void Linking.openSettings();
              },
            },
          ]
        : [
            {
              text: tr('perm.tryAgain'),
              onPress: () => {
                void requestCameraAccess();
              },
            },
          ]),
    ],
  );
  return false;
}
