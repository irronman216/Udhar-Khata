import { Ionicons } from '@expo/vector-icons';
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
  useWindowDimensions,
} from 'react-native';

import { Colors, Palette } from '@/constants/theme';
import { useKhata } from '@/data/khataStore';

export default function AuthScreen() {
  const colors = Colors.light;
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
      setError('Enter your email address or 10-digit mobile number.');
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
          <View style={styles.lockIcon}>
            <Ionicons name="finger-print" size={28} color="#FFFFFF" />
          </View>
          <Text style={[styles.formTitle, { color: colors.text }]}>Ledger Locked</Text>
          <Text style={[styles.formSub, { color: colors.textSecondary, textAlign: 'center' }]}>
            Signed in as {userEmail}
          </Text>
          <Pressable style={[styles.submitBtn, { width: '100%', marginTop: 8 }]} onPress={handleBiometricUnlock}>
            <Ionicons name="lock-open-outline" size={18} color="#FFFFFF" />
            <Text style={styles.submitText}>Unlock</Text>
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
        {/* Left Warm Brand Panel */}
        <View style={[styles.brandPanel, { backgroundColor: colors.backgroundSelected, borderRightColor: colors.border }, isWide && styles.brandPanelWide]}>
          <View style={styles.brandRow}>
            <View style={styles.brandBadge}>
              <Text style={styles.brandGlyph}>₹</Text>
            </View>
            <Text style={[styles.brandTitle, { color: colors.text }]}>Udhaar Khata</Text>
          </View>

          <Text style={[styles.panelHeadline, { color: colors.text }]}>
            Keep every rupee accounted for.
          </Text>
          <Text style={[styles.panelSub, { color: colors.textSecondary }]}>
            Sign in with your email or phone number and password to open your personal
            lending ledger.
          </Text>

          <View style={styles.bulletList}>
            {[
              'Whole-paise simple interest & part-payments',
              'Immutable history of payments, delays & waivers',
              'Protected with on-device biometric / PIN lock',
            ].map((line) => (
              <View key={line} style={styles.bulletRow}>
                <Ionicons name="checkmark-circle" size={16} color={Palette.emerald} />
                <Text style={[styles.bulletText, { color: colors.text }]}>{line}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Right Sign-In Form */}
        <View style={[styles.formPanel, isWide && styles.formPanelWide]}>
          <Text style={[styles.formTitle, { color: colors.text }]}>Sign in</Text>
          <Text style={[styles.formSub, { color: colors.textSecondary }]}>
            Use your email or mobile number and password.
          </Text>

          {!!error && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color={Palette.primary} />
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
              <Ionicons name="person-outline" size={17} color={colors.textSecondary} />
              <TextInput
                value={identifier}
                onChangeText={(v) => {
                  setIdentifier(v);
                  if (error) setError('');
                }}
                autoCapitalize="none"
                placeholder="you@example.com or 9825011223"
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
              <Ionicons name="lock-closed-outline" size={17} color={colors.textSecondary} />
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
                  size={17}
                  color={colors.textSecondary}
                />
              </Pressable>
            </View>
          </View>

          <Pressable onPress={handleSignIn} style={[styles.submitBtn, { marginTop: 4 }]}>
            <Text style={styles.submitText}>Sign in to Ledger</Text>
            <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
          </Pressable>

          <Pressable onPress={resetFlowMock} style={styles.backBtn}>
            <Text style={[styles.backText, { color: colors.textSecondary }]}>
              ← Back to overview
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
    maxWidth: 400,
    borderRadius: 18,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
    gap: 10,
  },
  lockIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: Palette.charcoal,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  authShell: {
    width: '100%',
    maxWidth: 460,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#1C1917',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  authShellWide: {
    maxWidth: 900,
    flexDirection: 'row',
  },
  brandPanel: {
    padding: 28,
    gap: 14,
  },
  brandPanelWide: {
    flex: 1,
    justifyContent: 'center',
    padding: 38,
    borderRightWidth: 1,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandBadge: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: Palette.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandGlyph: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  brandTitle: { fontSize: 17, fontWeight: '800' },
  panelHeadline: {
    fontSize: 26,
    fontWeight: '800',
    lineHeight: 32,
    letterSpacing: -0.5,
  },
  panelSub: { fontSize: 14, lineHeight: 21 },
  bulletList: { gap: 10, marginTop: 8 },
  bulletRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bulletText: { fontSize: 13, fontWeight: '600' },
  formPanel: {
    padding: 28,
    gap: 14,
  },
  formPanelWide: {
    flex: 1,
    padding: 38,
    justifyContent: 'center',
  },
  formTitle: { fontSize: 24, fontWeight: '800', letterSpacing: -0.4 },
  formSub: { fontSize: 14, lineHeight: 20 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  errorText: { color: Palette.primary, fontSize: 13, fontWeight: '600', flex: 1 },
  fieldGroup: { gap: 6 },
  label: { fontSize: 13, fontWeight: '700' },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  input: { flex: 1, fontSize: 15 },
  submitBtn: {
    backgroundColor: Palette.primary,
    borderRadius: 10,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  submitText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  backBtn: { paddingVertical: 6, alignItems: 'center' },
  backText: { fontSize: 13, fontWeight: '600' },
});
