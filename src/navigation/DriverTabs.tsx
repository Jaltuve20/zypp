import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BottomTabBar } from '../components';
import {
  DriverEarningsScreen,
  DriverOrdersScreen,
  DriverProfileScreen,
} from '../screens';
import { DriverTabParamList } from './types';

const Tab = createBottomTabNavigator<DriverTabParamList>();

export function DriverTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <BottomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Pedidos" component={DriverOrdersScreen} />
      <Tab.Screen name="Ganancias" component={DriverEarningsScreen} />
      <Tab.Screen name="Perfil" component={DriverProfileScreen} />
    </Tab.Navigator>
  );
}
