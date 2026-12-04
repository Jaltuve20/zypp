import React from 'react';
import { View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  ClientHomeScreen,
  DriverDeliveryScreen,
  DriverOrderDetailScreen,
  DriverVerificationScreen,
  LoginScreen,
  OffersScreen,
  OrderTrackingScreen,
  RegisterScreen,
  VerificationPendingScreen,
  ChatPedidoScreen,
} from '../screens';
import { NoticeBanner } from '../components';
import { ClientTabs } from './ClientTabs';
import { DriverTabs } from './DriverTabs';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <View style={{ flex: 1 }}>
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Registro" component={RegisterScreen} />
        <Stack.Screen
          name="VerificacionRepartidor"
          component={DriverVerificationScreen}
        />
        <Stack.Screen
          name="RevisionPendiente"
          component={VerificationPendingScreen}
        />

        {/* Flujo Cliente */}
        <Stack.Screen name="ClientTabs" component={ClientTabs} />
        <Stack.Screen name="NuevoPedido" component={ClientHomeScreen} />
        <Stack.Screen name="Ofertas" component={OffersScreen} />
        <Stack.Screen name="SeguimientoPedido" component={OrderTrackingScreen} />

        {/* Flujo Repartidor */}
        <Stack.Screen name="DriverTabs" component={DriverTabs} />
        <Stack.Screen
          name="DetallePedidoRepartidor"
          component={DriverOrderDetailScreen}
        />
        <Stack.Screen
          name="EntregaRepartidor"
          component={DriverDeliveryScreen}
        />
        <Stack.Screen name="ChatPedido" component={ChatPedidoScreen} />
      </Stack.Navigator>
    </NavigationContainer>
    <NoticeBanner />
    </View>
  );
}
