import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { StatusBar } from 'expo-status-bar'
import EventFeedScreen from './screens/EventFeedScreen'
import MoodPickerScreen from './screens/MoodPickerScreen'

export type RootStackParamList = {
  MoodPicker: undefined
  EventFeed: { mood: string }
}

const Stack = createNativeStackNavigator<RootStackParamList>()

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#0D0D0D' }
        }}
      >
        <Stack.Screen name="MoodPicker" component={MoodPickerScreen} />
        <Stack.Screen name="EventFeed" component={EventFeedScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  )
}
