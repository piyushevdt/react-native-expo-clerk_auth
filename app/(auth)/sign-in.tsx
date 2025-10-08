import { useSignIn } from '@clerk/clerk-expo'
import { Link, useRouter } from 'expo-router'
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React from 'react'
import Toast from 'react-native-toast-message'

// Define types for Clerk errors (same as in sign-up)
type ClerkError = {
  code: string;
  message: string;
  longMessage?: string;
  meta?: any;
};

type ClerkErrors = {
  errors: ClerkError[];
};

export default function Page() {
  const { signIn, setActive, isLoaded } = useSignIn()
  const router = useRouter()

  const [emailAddress, setEmailAddress] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [isLoading, setIsLoading] = React.useState(false)

  const showErrorToast = (message: string) => {
    Toast.show({
      type: 'error',
      text1: 'Error',
      text2: message,
      position: 'top',
      visibilityTime: 4000,
      autoHide: true,
    })
  }

  const showSuccessToast = (message: string) => {
    Toast.show({
      type: 'success',
      text1: 'Success',
      text2: message,
      position: 'top',
      visibilityTime: 3000,
      autoHide: true,
    })
  }

  // Handle the submission of the sign-in form
  const onSignInPress = async () => {
    if (!isLoaded) return
    setIsLoading(true)

    // Start the sign-in process using the email and password provided
    try {
      const signInAttempt = await signIn.create({
        identifier: emailAddress,
        password,
      })

      // If sign-in process is complete, set the created session as active
      // and redirect the user
      if (signInAttempt.status === 'complete') {
        await setActive({ session: signInAttempt.createdSessionId })
        showSuccessToast('Welcome back! Signed in successfully.')
        router.replace('/')
      } else {
        showErrorToast('Sign-in not completed. Please try again.')
        console.error(JSON.stringify(signInAttempt, null, 2))
      }
    } catch (err) {
      // Properly type the error using TypeScript type assertion
      const clerkError = err as ClerkErrors;
      
      // See https://clerk.com/docs/custom-flows/error-handling
      // for more info on error handling
      if (clerkError.errors) {
        const passwordError = clerkError.errors.find((e: ClerkError) => e.code === 'form_password_size_invalid');
        const identifierError = clerkError.errors.find((e: ClerkError) => e.code === 'form_identifier_invalid');
        const invalidCredentials = clerkError.errors.find((e: ClerkError) => e.code === 'form_identifier_not_found' || e.code === 'form_password_incorrect');
        
        if (passwordError) {
          showErrorToast('Password must be at least 8 characters long.');
        } else if (identifierError) {
          showErrorToast('Email address is not valid. Please check and try again.');
        } else if (invalidCredentials) {
          showErrorToast('Invalid email or password. Please try again.');
        } else {
          // Check for other common Clerk error codes
          const firstError = clerkError.errors[0];
          showErrorToast(firstError?.message || 'Invalid email or password. Please try again.');
        }
      } else {
        showErrorToast('An error occurred during sign-in. Please try again.');
      }
      console.error(JSON.stringify(err, null, 2))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Header Section */}
        <View style={styles.header}>
          <Text style={styles.title}>Welcome Back! 👋</Text>
          <Text style={styles.subtitle}>Sign in to your account to continue</Text>
        </View>

        {/* Form Section */}
        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              autoCapitalize="none"
              value={emailAddress}
              placeholder="Enter your email"
              placeholderTextColor="#9ca3af"
              onChangeText={(emailAddress) => setEmailAddress(emailAddress)}
              style={styles.input}
              keyboardType="email-address"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              value={password}
              placeholder="Enter your password"
              placeholderTextColor="#9ca3af"
              secureTextEntry={true}
              onChangeText={(password) => setPassword(password)}
              style={styles.input}
            />
          </View>

          <TouchableOpacity 
            onPress={onSignInPress}
            style={[styles.primaryButton, isLoading && styles.disabledButton]}
            disabled={isLoading}
          >
            <Text style={styles.primaryButtonText}>
              {isLoading ? 'Signing In...' : 'Sign In'}
            </Text>
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Alternative Actions */}
          <View style={styles.alternativeActions}>
            <Text style={styles.promptText}>Don't have an account?</Text>
            <TouchableOpacity 
              onPress={() => router.push('/(auth)/sign-up')}
              style={styles.secondaryButton}
            >
              <Text style={styles.secondaryButtonText}>Create Account</Text>
            </TouchableOpacity>
          </View>

          {/* Quick Navigation */}
          <View style={styles.quickNav}>
            <TouchableOpacity 
              onPress={() => router.push('/')}
              style={styles.tertiaryButton}
            >
              <Text style={styles.tertiaryButtonText}>← Back to Home</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 32,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.1,
    shadowRadius: 30,
    elevation: 10,
    borderWidth: 1,
    borderColor: '#f1f5f9'
  },
  header: {
    alignItems: 'center',
    marginBottom: 32
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1e293b',
    textAlign: 'center',
    marginBottom: 8
  },
  subtitle: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center'
  },
  form: {
    gap: 20
  },
  inputContainer: {
    gap: 8
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginLeft: 4
  },
  input: {
    borderWidth: 2,
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    fontSize: 16,
    color: '#1f2937',
    fontWeight: '500'
  },
  primaryButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4
  },
  disabledButton: {
    backgroundColor: '#9ca3af',
    shadowColor: '#9ca3af',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700'
  },
  secondaryButton: {
    backgroundColor: '#10b981',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#10b981'
  },
  secondaryButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600'
  },
  tertiaryButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  tertiaryButtonText: {
    color: '#6b7280',
    fontSize: 14,
    fontWeight: '500'
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 8
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e5e7eb'
  },
  dividerText: {
    color: '#9ca3af',
    fontSize: 14,
    fontWeight: '500'
  },
  alternativeActions: {
    alignItems: 'center',
    gap: 12
  },
  promptText: {
    color: '#6b7280',
    fontSize: 14,
    fontWeight: '500'
  },
  quickNav: {
    alignItems: 'center',
    marginTop: 8
  }
})