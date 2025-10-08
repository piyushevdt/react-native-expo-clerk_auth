import { useClerk } from '@clerk/clerk-expo'
import * as Linking from 'expo-linking'
import { StyleSheet, Text, TouchableOpacity } from 'react-native'

export const SignOutButton = () => {
  // Use `useClerk()` to access the `signOut()` function
  const { signOut } = useClerk()
  const handleSignOut = async () => {
    try {
      await signOut()
      // Redirect to your desired page
      Linking.openURL(Linking.createURL('/(auth)/sign-in'))
    } catch (err) {
      // See https://clerk.com/docs/custom-flows/error-handling
      // for more info on error handling
      console.error(JSON.stringify(err, null, 2))
    }
  }
  return (
    <TouchableOpacity style={styles.buttonLogout} onPress={handleSignOut}>
      <Text style={styles.buttonText} >Sign out</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  buttonLogout: { marginTop: 16, padding: 12, backgroundColor: '#f5f900ff', borderRadius: 8, boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)', elevation: 3 },
  buttonText: { color: '#000', fontWeight: 'bold', textAlign: 'center' },
})