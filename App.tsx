import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { IdentixiaFaceSdk } from '@identixia/facesdk';

import { colors } from './src/theme';
import OverviewScreen from './src/screens/OverviewScreen';
import PeopleScreen from './src/screens/PeopleScreen';
import IdentifyScreen from './src/screens/IdentifyScreen';
import LabScreen from './src/screens/LabScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Tab = createBottomTabNavigator();

const DEMO_LICENSE = 'PASTE_YOUR_IDENTIXIA_FACE_SDK_LICENSE_HERE';

export default function App() {
  useEffect(() => {
    IdentixiaFaceSdk.initialize(DEMO_LICENSE).catch(() => undefined);
  }, []);

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.canvas },
          headerTintColor: colors.ink,
          tabBarActiveTintColor: colors.brand,
        }}
      >
        <Tab.Screen name="Overview" component={OverviewScreen} />
        <Tab.Screen name="People" component={PeopleScreen} />
        <Tab.Screen name="Identify" component={IdentifyScreen} />
        <Tab.Screen name="Lab" component={LabScreen} />
        <Tab.Screen name="Settings" component={SettingsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}