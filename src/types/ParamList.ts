import { NavigatorScreenParams } from '@react-navigation/native';

export type MainTabParamList = {
  Home: { selectedDate?: string } | undefined;
  Calendar: undefined;
  Reminders: undefined;
  Settings: undefined;
};

export type AppStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList>;
};
