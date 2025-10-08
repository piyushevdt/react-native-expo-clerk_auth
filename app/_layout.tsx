import { ClerkProvider } from '@clerk/clerk-expo'
import { tokenCache } from '@clerk/clerk-expo/token-cache'
import { Slot } from 'expo-router'
import Toast from 'react-native-toast-message'

export default function RootLayout() {
  return (
    <ClerkProvider tokenCache={tokenCache}>
      <Slot screenOptions={{
        headerShown: false
      }} />
      <Toast 
        position="top"
        topOffset={60} 
        visibilityTime={4000}
        autoHide={true}
      />
    </ClerkProvider>
  )
}