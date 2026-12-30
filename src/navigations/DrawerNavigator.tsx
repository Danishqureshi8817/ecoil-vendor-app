import { createDrawerNavigator } from '@react-navigation/drawer';
import React from 'react';
import { useWindowDimensions } from 'react-native';
import MainScreen from './MainScreen';
import CustomDrawerContent from './CustomDrawerContent';
import { isTablet } from '@/utils/responsiveSize';
import { StackNav } from './NavigationKeys';
import PaymentDetailsScreen from '@/screens/PaymentDetailsScreen';
import AgreementScreen from '@/screens/AgreementScreen';
import MyCertificatesScreen from '@/screens/MyCertificatesScreen';
import CollectRequestDetailScreen from '@/screens/CollectRequestDetailScreen';
import CollectRequestListScreen from '@/screens/CollectRequestListScreen';
import MyRewardsScreen from '@/screens/MyRewardsScreen';
import MyApplicationsScreen from '@/screens/MyApplicationsScreen';
import HomeScreen from '@/screens/HomeScreen';
import ExternalTabBar from './ExternalTabBar';
import CollectRequestScreen from '@/screens/CollectRequestScreen';
import CounterCollectionListScreen from '@/screens/CounterCollectionListScreen';
import ContactUsScreen from '@/screens/ContactUsScreen';
import PrivacyPolicyScreen from '@/screens/PrivacyPolicyScreen';
import ScrapRequestsScreen from '@/screens/ScrapRequestsScreen';
import CreateScrapRequestScreen from '@/screens/CreateScrapRequestScreen';
import WasteRequestsScreen from '@/screens/WasteRequestsScreen';
import CreateWasteRequestScreen from '@/screens/CreateWasteRequestScreen';

const Drawer = createDrawerNavigator();
function getDrawerWidth(windowWidth: number): number {
  if (isTablet) {
    // Tablets: keep a comfortable sidebar width without exceeding the window.
    return Math.round(Math.min(400, Math.max(340, windowWidth * 0.4), windowWidth * 0.8));
  }
  return Math.min(windowWidth * 0.75, 320);
}

export default function DrawerNavigator() {
  const { width: windowWidth } = useWindowDimensions();
  const drawerWidth = getDrawerWidth(windowWidth);

  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerStyle: {
          width: drawerWidth,
        },
      }}
    >
      <Drawer.Screen name={StackNav.TabNav} component={ExternalTabBar} />
      <Drawer.Screen
        name={StackNav.CollectionRequest}
        component={CollectRequestScreen}
      />
      <Drawer.Screen
        name={StackNav.CollectRequestList}
        component={CollectRequestListScreen}
      />
      <Drawer.Screen
        name={StackNav.CountersCollectionList}
        component={CounterCollectionListScreen}
      />
      <Drawer.Screen
        name={StackNav.ScrapRequests}
        component={ScrapRequestsScreen}
      />
      <Drawer.Screen
        name={StackNav.CreateScrapRequest}
        component={CreateScrapRequestScreen}
      />
      <Drawer.Screen
        name={StackNav.WasteRequests}
        component={WasteRequestsScreen}
      />
      <Drawer.Screen
        name={StackNav.CreateWasteRequest}
        component={CreateWasteRequestScreen}
      />
      <Drawer.Screen
        name={StackNav.MyServiceRequests}
        component={MyApplicationsScreen}
      />
      <Drawer.Screen
        name={StackNav.MyCertificates}
        component={MyCertificatesScreen}
      />
      <Drawer.Screen name={StackNav.MyRewards} component={MyRewardsScreen} />
      <Drawer.Screen
        name={StackNav.PaymentDetails}
        component={PaymentDetailsScreen}
      />
      <Drawer.Screen name={StackNav.Agreement} component={AgreementScreen} />
      <Drawer.Screen name={StackNav.ContactUs} component={ContactUsScreen} />
      <Drawer.Screen name={StackNav.PrivacyPolicy} component={PrivacyPolicyScreen} />
    </Drawer.Navigator>
  );
}