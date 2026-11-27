import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  DriverVerificationScreen,
  HomeScreen,
  LoginScreen,
  RegisterScreen,
  VerificationPendingScreen,
} from '../screens';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Inicio" component={HomeScreen} />
        <Stack.Screen name="Registro" component={RegisterScreen} />
        <Stack.Screen
          name="VerificacionRepartidor"
          component={DriverVerificationScreen}
        />
        <Stack.Screen
          name="RevisionPendiente"
          component={VerificationPendingScreen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
