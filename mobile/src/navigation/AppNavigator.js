import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import RoleTabs from "./RoleTabs";

import ManageProfileScreen from "../screens/client/profile/ManageProfileScreen";
import PasswordSecurityScreen from "../screens/client/profile/PasswordSecurityScreen";
import AboutUsScreen from "../screens/client/profile/AboutScreen";
import MechanicDetailsScreen from "../screens/client/profile/MechanicDetailsScreen";
import ViewMechanicScreen from "../screens/client/ViewMechanicScreen";
import ViewLearnMoreScreen from "../screens/client/ViewLearnMoreScreen";
import GetAppointmentScreen from "../screens/client/GetAppointmentScreen";
import AppointmentDetailsScreen from "../screens/client/AppointmentDetailsScreen";
import MessageMechanicScreen from "../screens/client/MessageMechanicScreen";
import LoginScreen from "../screens/auth/LoginScreen";
import RegisterScreen from "../screens/auth/RegisterScreen";
import ForgotPasswordScreen from "../screens/auth/ForgotPasswordScreen";
import RequestDetailsScreen from "../screens/mechanic/RequestDetailsScreen";
import EventDetailsScreen from "../screens/mechanic/EventDetailsScreen";
import HistoryDetails from "../screens/client/HistoryDetails";
import ClientLocation from "../screens/mechanic/ClientLocation.web";
import BookingSuccessScreen from "../screens/client/BookingSuccessScreen";
import ChatScreen from "../screens/client/chat/ChatScreen";
import MechanicChatScreen from "../screens/mechanic/chat/MechanicChatScreen";
import GetLocationScreen from "../screens/client/components/GetLocationScreen";
const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />

      <Stack.Screen name="MainTabs" component={RoleTabs} />

      <Stack.Screen name="ManageProfile" component={ManageProfileScreen} />
      <Stack.Screen name="ManagePassword" component={PasswordSecurityScreen} />
      <Stack.Screen name="AboutUs" component={AboutUsScreen} />
      <Stack.Screen name="MechanicDetails" component={MechanicDetailsScreen} />
      <Stack.Screen name="ViewAllMechanic" component={ViewMechanicScreen} />
      <Stack.Screen name="ViewLearnMore" component={ViewLearnMoreScreen} />
      <Stack.Screen name="GetAppointment" component={GetAppointmentScreen} />
      <Stack.Screen name="AppointmentDetails" component={AppointmentDetailsScreen} />
      <Stack.Screen name="MessageMechanic" component={MessageMechanicScreen} />
      <Stack.Screen name="RequestDetails" component={RequestDetailsScreen} />
      <Stack.Screen name="EventDetails" component={EventDetailsScreen} />
      <Stack.Screen name="MechanicChat" component={MechanicChatScreen} />
      <Stack.Screen
        name="HistoryDetails"
        component={HistoryDetails}
      />
      <Stack.Screen
        name="ClientLocation"
        component={ClientLocation}
      />
      <Stack.Screen
      name="BookingSuccess"
      component={BookingSuccessScreen}
      options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Chat"
        component={ChatScreen}
      />
      <Stack.Screen
        name="GetLocation"
        component={GetLocationScreen}
      />
    </Stack.Navigator>
  );
}
