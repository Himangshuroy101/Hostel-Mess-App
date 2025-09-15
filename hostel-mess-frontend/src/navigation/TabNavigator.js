import React, { useContext } from 'react'; // Import useContext
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { AuthContext } from '../context/AuthContext'; // Import AuthContext

import DashboardScreen from '../screens/DashboardScreen';
import BoarderListScreen from '../screens/BoarderListScreen';
import SetMenuScreen from '../screens/SetMenuScreen'; // Import the new screen
import MealCalendarScreen from '../screens/MealCalenderScreen';

const Tab = createBottomTabNavigator();

const TabNavigator = () => {
  const { userInfo } = useContext(AuthContext); // Get userInfo from context

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#6200ee',
      }}
    >
      {/* Screens visible to everyone */}
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ tabBarIcon: ({ color, size }) => ( <MaterialCommunityIcons name="view-dashboard" color={color} size={size} /> ), }} />
      <Tab.Screen name="Boarders" component={BoarderListScreen} options={{ tabBarIcon: ({ color, size }) => ( <MaterialCommunityIcons name="account-group" color={color} size={size} /> ), headerTitle: "Boarder List" }} />
      {/* <Tab.Screen name='Meal Calendar' component={MealCalendarScreen} options={{ tabBarIcon: ({ color, size }) => ( <MaterialCommunityIcons name="calendar" color={color} size={size} /> ), }} /> */}

      {/* Screens visible ONLY to Managers and Admins */}
      {userInfo && (userInfo.role === 'Manager' || userInfo.role === 'Admin') && (
        <Tab.Screen
          name="Set Menu"
          component={SetMenuScreen}
          options={{
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons name="silverware-fork-knife" color={color} size={size} />
            ),
          }}
        />
      )}
    </Tab.Navigator>
  );
};

export default TabNavigator;