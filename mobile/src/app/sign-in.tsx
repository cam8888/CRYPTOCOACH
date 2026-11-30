import { router } from 'expo-router';
import * as AppleAuthentication from 'expo-apple-authentication';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Brand, Radius, Space, Font } from '@/constants/brand';
import { useAppState } from '@/lib/app-state';

/**
 * Sign-in screen. An account is required to use the app:
 * the portfolio and progress are saved online, on every phone.
 */
export default function SignInScreen() {
  const { signInWithGoogle, signInWithApple } = useAppState();
  const [loading, setLoading] = useState(false);
  const [appleAvailable, setAppleAvailable] = useState(false);

  // "Se connecter avec Apple" only exists on iPhone
  useEffect(() => {
    if (Platform.OS === 'ios') AppleAuthentication.isAvailableAsync().then(setAppleAvailable).catch(() => {});
  }, []);

  async function apple() {
    try {
      if (await signInWithApple()) router.replace('/');
    } catch (error) {
      Alert.alert('Connexion impossible', (error as Error).message);
    }
  }

  async function google() {
    setLoading(true);
    try {
      if (await signInWithGoogle()) router.replace('/');
    } catch (error) {
      Alert.alert('Connexion impossible', (error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.hero}>
        <Text style={styles.logo}>CryptoCoach</Text>
        <Text style={styles.title}>Prêt·e à te lancer ?</Text>
        <Text style={styles.text}>Crée ton compte en un clic pour recevoir tes 10 000 $ fictifs et garder ta progression sur tous tes appareils.</Text>
      </View>

      <View style={styles.actions}>
        {appleAvailable && (
          <AppleAuthentication.AppleAuthenticationButton
            buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
            buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
            cornerRadius={Radius.full}
            style={styles.apple}
            onPress={apple}
          />
        )}
        <Pressable
          onPress={google}
          disabled={loading}
          style={({ pressed }) => [styles.google, pressed && { opacity: 0.8 }]}>
          {loading ? <ActivityIndicator color={Brand.primary} /> : <Text style={styles.googleG}>G</Text>}
          <Text style={styles.googleText}>Continuer avec Google</Text>
        </Pressable>
        <Text style={styles.legal}>
          En continuant, tu acceptes les{' '}
          <Text style={styles.link} onPress={() => router.push({ pathname: '/legal', params: { doc: 'cgu' } })}>conditions d'utilisation</Text>
          {' '}et la{' '}
          <Text style={styles.link} onPress={() => router.push({ pathname: '/legal', params: { doc: 'privacy' } })}>politique de confidentialité</Text>.
          {'\n'}Réservé aux 15 ans et plus. Argent 100 % fictif, aucun vrai achat.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.background, padding: Space.lg, justifyContent: 'space-between' },
  hero: { flex: 1, justifyContent: 'center', gap: Space.md },
  logo: { color: Brand.primary, fontSize: 18, fontFamily: Font.extrabold },
  title: { fontSize: 34, letterSpacing: -0.5, fontFamily: Font.bold, color: Brand.navy, lineHeight: 40 },
  text: { fontSize: 17, fontFamily: Font.regular, color: Brand.textSecondary, lineHeight: 25 },
  actions: { gap: Space.md, paddingBottom: Space.md },
  apple: { height: 54, width: '100%' },
  google: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Space.sm,
    borderWidth: 2, borderColor: Brand.border, borderRadius: Radius.full, paddingVertical: 15, backgroundColor: Brand.card,
  },
  googleG: { fontSize: 18, fontFamily: Font.extrabold, color: Brand.primary },
  googleText: { fontSize: 17, fontFamily: Font.bold, color: Brand.navy },
  link: { color: Brand.primary, fontFamily: Font.semibold, textDecorationLine: 'underline' },
  legal: { color: Brand.textSecondary, fontSize: 13, fontFamily: Font.regular, textAlign: 'center', lineHeight: 18 },
});
