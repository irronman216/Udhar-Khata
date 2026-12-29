import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as LocalAuthentication from 'expo-local-authentication';
import { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
  useWindowDimensions,
} from 'react-native';

import { Colors, Gradients, Palette } from '@/constants/theme';
import { useKhata } from '@/data/khataStore';

export default function AuthScreen() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const { width } = useWindowDimensions();
  const isWide = width >= 820;

  const {
    isAuthenticated,
    userEmail,
    signInWithCredentials,
    unlockMock,
    resetFlowMock,
  } = useKhata();

  const [identifier, setIdentifier] = useState(userEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleBiometricUnlock = async () => {
    if (Platform.OS === 'web') {
      unlockMock();
      return;
    }
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!hasHardware || !enrolled) {
        unlockMock();
        return;
      }
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock Udhaar Khata',
        fallbackLabel: 'Use PIN',
      });
      if (result.success) {
        unlockMock();
      }
    } catch {
      unlockMock();
    }
  };

  const handleSignIn = () => {
    const idTrimmed = identifier.trim();
    if (!idTrimmed) {
      setError('Please enter your email address or phone number.');
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }
    setError('');
    signInWithCredentials(idTrimmed, password);
  };

  if (isAuthenticated) {
    return (
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.centeredScroll}>
        <View
          style={[
            styles.lockCard,
            { backgroundColor: colors.backgroundElement, borderColor: colors.border },
          ]}>
          <LinearGradient colors={Gradients.emerald} style={styles.lockIcon}>
            <Ionicons name="finger-print" size={32} color="#FFFFFF" />
          </LinearGradient>
          <Text style={[styles.formTitle, { color: colors.text }]}>App Locked</Text>
          <Text style={[styles.formSub, { color: colors.textSecondary, textAlign: 'center' }]}>
            Signed in as {userEmail}
          </Text>
          <Pressable style={{ width: '100%', marginTop: 8 }} onPress={handleBiometricUnlock}>
            <LinearGradient
              colors={Gradients.emerald}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.submitBtn}>
              <Ionicons name="lock-open-outline" size={18} color="#FFFFFF" />
              <Text style={styles.submitText}>Unlock Khata</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.centeredScroll}>
      <View
        style={[
          styles.authShell,
          { backgroundColor: colors.backgroundElement, borderColor: colors.border },
          isWide && styles.authShellWide,
        ]}>
        {/* Left Brand Panel */}
        <LinearGradient
          colors={Gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.brandPanel, isWide && styles.brandPanelWide]}>
          <View style={styles.brandRow}>
            <View style={styles.brandBadge}>
              <Ionicons name="book" size={16} color="#FFFFFF" />
            </View>
            <Text style={styles.brandTitle}>Udhaar Khata</Text>
          </View>

          <Text style={styles.panelHeadline}>
            Your private lending ledger, ready anywhere.
          </Text>
          <Text style={styles.panelSub}>
            Sign in with your email or mobile number and password to access your borrowers,
            interest calculations, and reminders.
          </Text>

          <View style={styles.bulletList}>
            {[
              'Whole-paise accuracy with zero rounding errors',
              'Immutable payment, delay & waiver history',
              'Protected by your personal app lock',
            ].map((line) => (
              <View key={line} style={styles.bulletRow}>
                <Ionicons name="checkmark-circle" size={16} color="#34D399" />
                <Text style={styles.bulletText}>{line}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>

        {/* Right Sign-In Form */}
        <View style={[styles.formPanel, isWide && styles.formPanelWide]}>
          <Text style={[styles.formTitle, { color: colors.text }]}>Welcome back</Text>
          <Text style={[styles.formSub, { color: colors.textSecondary }]}>
            Enter your email or phone number and password to continue.
          </Text>

          {!!error && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color="#E11D48" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Email or Phone Number</Text>
            <View
              style={[
                styles.inputWrap,
                { backgroundColor: colors.background, borderColor: colors.border },
              ]}>
              <Ionicons name="person-outline" size={18} color={colors.textSecondary} />
              <TextInput
                value={identifier}
                onChangeText={(v) => {
                  setIdentifier(v);
                  if (error) setError('');
                }}
                autoCapitalize="none"
                placeholder="you@example.com or 98250 11223"
                placeholderTextColor={colors.textSecondary}
                style={[styles.input, { color: colors.text }]}
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Password</Text>
            <View
              style={[
                styles.inputWrap,
                { backgroundColor: colors.background, borderColor: colors.border },
              ]}>
              <Ionicons name="lock-closed-outline" size={18} color={colors.textSecondary} />
              <TextInput
                value={password}
                onChangeText={(v) => {
                  setPassword(v);
                  if (error) setError('');
                }}
                secureTextEntry={!showPassword}
                placeholder="Enter your password"
                placeholderTextColor={colors.textSecondary}
                style={[styles.input, { color: colors.text }]}
              />
              <Pressable onPress={() => setShowPassword((s) => !s)}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color={colors.textSecondary}
                />
              </Pressable>
            </View>
          </View>

          <Pressable onPress={handleSignIn} style={{ marginTop: 4 }}>
            <LinearGradient
              colors={Gradients.cta}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.submitBtn}>
              <Text style={styles.submitText}>Sign In to Account</Text>
              <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
            </LinearGradient>
          </Pressable>

          <Pressable onPress={resetFlowMock} style={styles.backBtn}>
            <Text style={[styles.backText, { color: Palette.primary }]}>
              ← Back to Landing Page
            </Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centeredScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  lockCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 24,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
    gap: 10,
  },
  lockIcon: {
    width: 68,
    height: 68,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  authShell: {
    width: '100%',
    maxWidth: 480,
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
  authShellWide: {
    maxWidth: 920,
    flexDirection: 'row',
  },
  brandPanel: {
    padding: 28,
    gap: 14,
  },
  brandPanelWide: {
    flex: 1,
    justifyContent: 'center',
    padding: 36,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  panelHeadline: { color: '#FFFFFF', fontSize: 26, fontWeight: '800', lineHeight: 32 },
  panelSub: { color: '#FEE2E2', fontSize: 14, lineHeight: 21 },
  bulletList: { gap: 10, marginTop: 8 },
  bulletRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bulletText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  formPanel: {
    padding: 28,
    gap: 14,
  },
  formPanelWide: {
    flex: 1,
    padding: 36,
    justifyContent: 'center',
  },
  formTitle: { fontSize: 24, fontWeight: '800' },
  formSub: { fontSize: 14, lineHeight: 20 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFE4E6',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  errorText: { color: '#E11D48', fontSize: 13, fontWeight: '600', flex: 1 },
  fieldGroup: { gap: 6 },
  label: { fontSize: 13, fontWeight: '700' },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  input: { flex: 1, fontSize: 15 },
  submitBtn: {
    borderRadius: 12,
    paddingVertical: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  submitText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  backBtn: { paddingVertical: 6, alignItems: 'center' },
  backText: { fontSize: 13, fontWeight: '700' },
});
