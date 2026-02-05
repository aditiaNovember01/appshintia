import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';

// AUTH
import LoginScreen from './LoginScreen';
import RegisterScreen from './RegisterScreen';

// MAIN SCREEN
import HomeScreen from './src/HomeScreen';
import ActivityScreen from './src/ActivityScreen';


import UserScreen from './src/UserScreen';
import CreateOrderScreen from './src/CreateOrderScreen';
import PaymentScreen from './src/PaymentScreen';
import NotificationScreen from './src/NotificationScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

/* ======================
   BOTTOM TAB (MAIN APP)
====================== */
type MainTabsProps = {
  onLogout: () => void;
};

function MainTabs({ onLogout }: MainTabsProps) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: '#313647', height: 60 },
        tabBarActiveTintColor: '#FFF8D4',
        tabBarInactiveTintColor: '#D0D0D0',
        tabBarIcon: ({ color }) => {
          let iconName = 'home';

          switch (route.name) {
            case 'Home':
              iconName = 'home';
              break;
            case 'Activity':
              iconName = 'reader';
              break;

            case 'User':
              iconName = 'person';
              break;
          }

          return <Icon name={iconName} size={26} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Activity" component={ActivityScreen} />
      <Tab.Screen name="User">
        {props => <UserScreen {...props} onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

/* ======================
   ROOT APP
====================== */
export default function App() {
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);

  const checkLogin = async () => {
    const userToken = await AsyncStorage.getItem('userToken');
    setToken(userToken);
    setLoading(false);
  };

  useEffect(() => {
    checkLogin();
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#313647" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {token ? (
          <Stack.Screen name="MainApp">
            {props => (
              <MainTabs
                {...props}
                onLogout={async () => {
                  await AsyncStorage.removeItem('userToken');
                  await AsyncStorage.removeItem('userData');
                  await AsyncStorage.removeItem('notifications'); // Clear notifications on logout
                  await AsyncStorage.removeItem('lastNotifiedOrder');
                  setToken(null);
                }}
              />
            )}
          </Stack.Screen>
        ) : (
          <>
            <Stack.Screen name="Login">
              {props => (
                <LoginScreen
                  {...props}
                  onLoginSuccess={(userToken: string) => setToken(userToken)}
                />
              )}
            </Stack.Screen>
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
        <Stack.Screen name="CreateOrder" component={CreateOrderScreen} />
        <Stack.Screen name="Payment" component={PaymentScreen} />
        <Stack.Screen name="Notification" component={NotificationScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
