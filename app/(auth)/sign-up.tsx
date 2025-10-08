import * as React from 'react'
import { Text, TextInput, TouchableOpacity, View, StyleSheet } from 'react-native'
import { useSignUp } from '@clerk/clerk-expo'
import { Link, useRouter } from 'expo-router'
import Toast from 'react-native-toast-message'

// Define types for Clerk errors
type ClerkError = {
  code: string;
  message: string;
  longMessage?: string;
  meta?: any;
};

type ClerkErrors = {
  errors: ClerkError[];
};

export default function SignUpScreen() {
  const { isLoaded, signUp, setActive } = useSignUp()
  const router = useRouter()

  const [emailAddress, setEmailAddress] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [pendingVerification, setPendingVerification] = React.useState(false)
  const [code, setCode] = React.useState('')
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

  // Handle submission of sign-up form
  const onSignUpPress = async () => {
    if (!isLoaded) return
    setIsLoading(true)

    // Start sign-up process using email and password provided
    try {
      await signUp.create({
        emailAddress,
        password,
      })

      // Send user an email with verification code
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' })

      // Set 'pendingVerification' to true to display second form
      // and capture OTP code
      setPendingVerification(true)
      showSuccessToast('Verification code sent to your email!')
    } catch (err) {
      // Properly type the error
      const clerkError = err as ClerkErrors;

      // See https://clerk.com/docs/custom-flows/error-handling
      // for more info on error handling
      if (clerkError.errors) {
        const passwordError = clerkError.errors.find((e: ClerkError) => e.code === 'form_password_size_invalid');
        const complexityError = clerkError.errors.find((e: ClerkError) => e.code === 'form_password_pwned');
        const emailError = clerkError.errors.find((e: ClerkError) => e.code === 'form_identifier_exists');

        if (passwordError) {
          showErrorToast('Password must be at least 8 characters long.');
        } else if (complexityError) {
          showErrorToast('Password is too common. Please choose a stronger password.');
        } else if (emailError) {
          showErrorToast('An account with this email already exists.');
        } else {
          // Check for other common Clerk error codes
          const firstError = clerkError.errors[0];
          showErrorToast(firstError?.message || 'An unexpected error occurred. Please try again.');
        }
      } else {
        showErrorToast('An error occurred during sign-up. Please try again.');
      }
      console.error(JSON.stringify(err, null, 2))
    } finally {
      setIsLoading(false)
    }
  }

  // Handle submission of verification form
  const onVerifyPress = async () => {
    if (!isLoaded) return
    setIsLoading(true)

    try {
      // Use the code the user provided to attempt verification
      const signUpAttempt = await signUp.attemptEmailAddressVerification({
        code,
      })

      // If verification was completed, set the session to active
      // and redirect the user
      if (signUpAttempt.status === 'complete') {
        await setActive({ session: signUpAttempt.createdSessionId })
        showSuccessToast('Account verified successfully!')
        router.push('/(auth)/sign-in')
      } else {
        // If the status is not complete, check why. User may need to
        // complete further steps.
        showErrorToast('Verification not completed. Please try again.')
        console.error(JSON.stringify(signUpAttempt, null, 2))
      }
    } catch (err) {
      // Properly type the error
      const clerkError = err as ClerkErrors;

      // See https://clerk.com/docs/custom-flows/error-handling
      // for more info on error handling
      if (clerkError.errors) {
        const firstError = clerkError.errors[0];
        showErrorToast(firstError?.message || 'Invalid verification code. Please try again.');
      } else {
        showErrorToast('An error occurred during verification. Please try again.');
      }
      console.error(JSON.stringify(err, null, 2))
    } finally {
      setIsLoading(false)
    }
  }

  if (pendingVerification) {
    return (
      <View style={styles.verificationContainer}>
        <View style={styles.verificationCard}>
          <Text style={styles.verificationTitle}>Verify Your Email 📧</Text>
          <Text style={styles.verificationSubtitle}>
            We've sent a verification code to your email address
          </Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Verification Code</Text>
            <TextInput
              value={code}
              placeholder="Enter the 6-digit code"
              placeholderTextColor="#9ca3af"
              onChangeText={(code) => setCode(code)}
              style={styles.input}
              keyboardType="number-pad"
              maxLength={6}
            />
          </View>

          <TouchableOpacity 
            onPress={onVerifyPress} 
            style={[styles.primaryButton, isLoading && styles.disabledButton]}
            disabled={isLoading}
          >
            <Text style={styles.primaryButtonText}>
              {isLoading ? 'Verifying...' : 'Verify Email'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => setPendingVerification(false)}
            style={styles.tertiaryButton}
          >
            <Text style={styles.tertiaryButtonText}>← Back to Sign Up</Text>
          </TouchableOpacity>
        </View>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Header Section */}
        <View style={styles.header}>
          <Text style={styles.title}>Join Us Today! 🚀</Text>
          <Text style={styles.subtitle}>Create your account to get started</Text>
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
              onChangeText={(email) => setEmailAddress(email)}
              style={styles.input}
              keyboardType="email-address"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              value={password}
              placeholder="Create a strong password"
              placeholderTextColor="#9ca3af"
              secureTextEntry={true}
              onChangeText={(password) => setPassword(password)}
              style={styles.input}
            />
            <Text style={styles.passwordHint}>
              Must be at least 8 characters long
            </Text>
          </View>

          <TouchableOpacity 
            onPress={onSignUpPress} 
            style={[styles.primaryButton, isLoading && styles.disabledButton]}
            disabled={isLoading}
          >
            <Text style={styles.primaryButtonText}>
              {isLoading ? 'Creating Account...' : 'Create Account'}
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
            <Text style={styles.promptText}>Already have an account?</Text>
            <TouchableOpacity 
              onPress={() => router.push('/(auth)/sign-in')} 
              style={styles.secondaryButton}
            >
              <Text style={styles.secondaryButtonText}>Sign In</Text>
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
  verificationContainer: {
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
  verificationCard: {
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
    borderColor: '#f1f5f9',
    alignItems: 'center'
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
  verificationTitle: {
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
  verificationSubtitle: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22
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
  passwordHint: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
    marginTop: 4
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