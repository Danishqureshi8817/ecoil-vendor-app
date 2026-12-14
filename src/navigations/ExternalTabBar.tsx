import { VendorTabBar } from '@/navigations/VendorTabBar';
import { TabNav } from '@/navigations/NavigationKeys';
import { moderateScaleVertical } from '@/utils/responsiveSize';
import { hasScrapVendorAccess, isParentCounter } from '@/utils/vendorUser';
import { useAuthStore } from '@/states/authStore';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { StyleSheet } from 'react-native';
import HomeScreen from '@/screens/HomeScreen';
import ServiceManagementScreen from '@/screens/ServiceManagementScreen';
import CollectRequestListScreen from '@/screens/CollectRequestListScreen';
import CounterCollectionListScreen from '@/screens/CounterCollectionListScreen';
import ProfileScreen from '@/screens/Profile';
import type { MainTabParamList } from '@/navigations/NavigationKeys';
import { useTranslation } from '@/i18n/useTranslation';

const Tab = createBottomTabNavigator<MainTabParamList>();

type Props = { onTabChange?: (name: string) => void };

export default function ExternalTabBar({ onTabChange }: Props) {
  const { t } = useTranslation();
  const user = useAuthStore(s => s.user);
  const parentCounter = isParentCounter(user);
  const scrapVendor = hasScrapVendorAccess(user);

  return (
    <Tab.Navigator
      tabBar={props => <VendorTabBar {...props} />}
      screenListeners={{
        state: e => {
          const idx = e.data.state?.index ?? 0;
          const name = e.data.state?.routes[idx]?.name;
          if (name) {
            onTabChange?.(name);
          }
        },
      }}
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
      }}>
      <Tab.Screen
        name={TabNav.Home}
        component={HomeScreen}
        options={{ tabBarLabel: t('tab.home') }}
      />
      {!scrapVendor ? (
        <Tab.Screen
          name={TabNav.Services}
          component={ServiceManagementScreen}
          options={{ tabBarLabel: t('tab.services') }}
        />
      ) : null}
      {!scrapVendor ? (
        parentCounter ? (
          <Tab.Screen
            name={TabNav.CountersCollection}
            component={CounterCollectionListScreen}
            options={{ tabBarLabel: t('tab.counters') }}
          />
        ) : (
          <Tab.Screen
            name={TabNav.Requests}
            component={CollectRequestListScreen}
            options={{ tabBarLabel: t('tab.requests') }}
          />
        )
      ) : null}
      <Tab.Screen
        name={TabNav.Profile}
        component={ProfileScreen}
        options={{ tabBarLabel: t('tab.profile') }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    elevation: 0,
    borderTopWidth: 0,
    height: moderateScaleVertical(56),
    backgroundColor: 'transparent',
  },
});
