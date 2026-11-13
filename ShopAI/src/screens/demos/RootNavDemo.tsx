// src/screens/demos/RootNavDemo.tsx
import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

type HomeStackParamList = {
  Home: undefined;
  Detail: { id: string };
};

const Stack = createNativeStackNavigator<HomeStackParamList>();
const Tab = createBottomTabNavigator();

function HomeScreen({ navigation }: any) {
  return (
    <View style={styles.centerContainer}>
      <Text>Trang chủ</Text>
      <Button
        title="Xem chi tiết SP 001"
        onPress={() => navigation.navigate('Detail', { id: '001' })}
      />
    </View>
  );
}

function DetailScreen({ route }: any) {
  const { id } = route.params;
  return (
    <View style={styles.centerContainer}>
      <Text>Chi tiết sản phẩm: {id}</Text>
    </View>
  );
}

function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Detail" component={DetailScreen} />
    </Stack.Navigator>
  );
}

function CartScreen() {
  return (
    <View style={styles.centerContainer}>
      <Text>Giỏ hàng</Text>
    </View>
  );
}

export default function RootNavDemo() {
  return (
    <NavigationContainer>
      <Tab.Navigator>
        <Tab.Screen name="HomeTab" component={HomeStack} options={{ title: 'Trang chủ' }} />
        <Tab.Screen name="Cart" component={CartScreen} options={{ title: 'Giỏ hàng' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
