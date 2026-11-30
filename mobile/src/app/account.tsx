import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { FoxAvatar } from '@/components/fox';
import { Brand, Font, Radius, Space } from '@/constants/brand';
import { LEGAL_INFO, LegalDocId } from '@/data/legal';
import { useAppState } from '@/lib/app-state';
import { isSoundOn, playSound, setSoundOn } from '@/lib/sounds';
import { usePortfolio } from '@/lib/portfolio';

/**
 * "Mon compte": who is signed in, customer service, legal information,
 * replays of the intro, sign out and account deletion.
 */
export default function AccountScreen() {
  const { session, firstName, signOut, deleteAccount, replayOnboarding, replayTutorial } = useAppState();
  const portfolio = usePortfolio();
  const [deleting, setDeleting] = useState(false);
  const [soundOn, setSoundOnState] = useState(isSoundOn());

  function toggleSound() {
    setSoundOn(!soundOn);
    setSoundOnState(!soundOn);
    if (!soundOn) playSound('welcome'); // a little preview when turning it back on
  }

  const provider = session?.user.app_metadata.provider === 'apple' ? 'Apple' : 'Google';
  const email = session?.user.email ?? '';

  function contact(subject: string) {
    const url = `mailto:${LEGAL_INFO.supportEmail}?subject=${encodeURIComponent(`[CryptoCoach] ${subject}`)}`;
    Linking.openURL(url).catch(() =>
      Alert.alert('Écris-nous', `Envoie un email à ${LEGAL_INFO.supportEmail}`),
    );
  }

  const openDoc = (doc: LegalDocId) => router.push({ pathname: '/legal', params: { doc } });

  function confirmReset() {
    Alert.alert('Tout recommencer ?', 'Tu repars avec 10 000 $ et zéro crypto. Ton historique sera effacé.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Recommencer', style: 'destructive', onPress: () => { portfolio.reset().catch((e) => Alert.alert('Oups', e.message)); } },
    ]);
  }

  function back(action: () => void) {
    router.back();
    action();
  }

  function confirmDelete() {
    Alert.alert(
      'Supprimer définitivement ton compte ?',
      'Ton compte, ton portefeuille, tes trades et ta progression seront effacés tout de suite. Impossible de revenir en arrière.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await deleteAccount();
              router.replace('/sign-in');
              Alert.alert('Compte supprimé', 'Toutes tes données ont été effacées. À bientôt peut-être !');
            } catch (e) {
              Alert.alert('Oups', (e as Error).message);
            } finally {
              setDeleting(false);
            }
          },
        },
      ],
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Mon compte</Text>

      {/* Who is signed in */}
      <View style={styles.profile}>
        <FoxAvatar size={52} />
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{firstName ?? 'Ton compte'}</Text>
          <Text style={styles.email} numberOfLines={1}>{email}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Connecté·e avec {provider}</Text>
          </View>
        </View>
      </View>

      <Section title="Service client">
        <Row label="Contacter le service client" detail={LEGAL_INFO.supportEmail} onPress={() => contact('Question')} />
        <Row label="Signaler un bug" onPress={() => contact('Bug')} />
        <Row label="Proposer une idée" onPress={() => contact('Idée')} last />
      </Section>
      <Text style={styles.hint}>On te répond {LEGAL_INFO.responseTime}.</Text>

      <Section title="Informations légales">
        <Row label="Mentions légales" onPress={() => openDoc('mentions')} />
        <Row label="Conditions d'utilisation" onPress={() => openDoc('cgu')} />
        <Row label="Politique de confidentialité" onPress={() => openDoc('privacy')} />
        <Row label="Suppression du compte et des données" onPress={() => openDoc('deletion')} last />
      </Section>

      <Section title="L'application">
        <Row label="Revoir l'introduction" onPress={() => back(replayOnboarding)} />
        <Row label="Revoir le tuto du renard" onPress={() => back(replayTutorial)} />
        <Row label="Son à l'ouverture" detail={soundOn ? 'Activé' : 'Désactivé'} onPress={toggleSound} />
        <Row label="Recommencer mon portefeuille à zéro" onPress={confirmReset} last />
      </Section>

      <Section title="Session">
        <Row label="Se déconnecter" onPress={() => back(() => { signOut(); })} last />
      </Section>

      {/* Account deletion, as required by the App Store and the GDPR */}
      <View style={styles.danger}>
        <Text style={styles.dangerTitle}>Supprimer mon compte</Text>
        <Text style={styles.dangerText}>
          Ton compte et toutes tes données (portefeuille, trades, progression) sont effacés immédiatement et définitivement.
        </Text>
        <Pressable onPress={() => openDoc('deletion')} hitSlop={8}>
          <Text style={styles.dangerLink}>En savoir plus sur la suppression</Text>
        </Pressable>
        <Pressable
          onPress={confirmDelete}
          disabled={deleting}
          style={({ pressed }) => [styles.dangerButton, pressed && { opacity: 0.8 }]}>
          {deleting ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.dangerButtonText}>Supprimer mon compte</Text>}
        </Pressable>
      </View>

      <Text style={styles.footer}>
        {LEGAL_INFO.appName} · {LEGAL_INFO.editor}{'\n'}Argent 100 % fictif · Pas un conseil en investissement
      </Text>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function Row({ label, detail, onPress, last }: { label: string; detail?: string; onPress: () => void; last?: boolean }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, !last && styles.rowBorder, pressed && { opacity: 0.6 }]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        {detail && <Text style={styles.rowDetail}>{detail}</Text>}
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.background },
  content: { padding: Space.lg, paddingTop: Space.sm, paddingBottom: 80, gap: Space.md },
  title: { fontSize: 30, fontFamily: Font.extrabold, color: Brand.navy, letterSpacing: -0.5 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: Space.md, backgroundColor: Brand.surface, borderRadius: Radius.lg, padding: Space.md },
  name: { fontSize: 18, fontFamily: Font.bold, color: Brand.navy },
  email: { fontSize: 13, fontFamily: Font.regular, color: Brand.textSecondary, marginTop: 2 },
  badge: { alignSelf: 'flex-start', backgroundColor: Brand.primarySoft, borderRadius: Radius.full, paddingVertical: 3, paddingHorizontal: 10, marginTop: 6 },
  badgeText: { fontSize: 12, fontFamily: Font.semibold, color: Brand.primary },
  sectionTitle: { fontSize: 12, fontFamily: Font.bold, color: Brand.textSecondary, textTransform: 'uppercase', letterSpacing: 1, marginBottom: Space.sm, marginTop: Space.xs },
  card: { backgroundColor: Brand.surface, borderRadius: Radius.md, paddingHorizontal: Space.md },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  rowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Brand.border },
  rowLabel: { fontSize: 15, fontFamily: Font.medium, color: Brand.navy },
  rowDetail: { fontSize: 12, fontFamily: Font.regular, color: Brand.textSecondary, marginTop: 2 },
  chevron: { fontSize: 22, fontFamily: Font.regular, color: Brand.textSecondary },
  hint: { fontSize: 12, fontFamily: Font.regular, color: Brand.textSecondary, marginTop: -Space.sm },
  danger: { borderWidth: 1.5, borderColor: '#F2B8B3', backgroundColor: '#FBECEA', borderRadius: Radius.md, padding: Space.md, gap: Space.sm, marginTop: Space.sm },
  dangerTitle: { fontSize: 16, fontFamily: Font.bold, color: Brand.danger },
  dangerText: { fontSize: 13, fontFamily: Font.regular, color: Brand.navy, lineHeight: 19 },
  dangerLink: { fontSize: 13, fontFamily: Font.semibold, color: Brand.danger, textDecorationLine: 'underline' },
  dangerButton: { backgroundColor: Brand.danger, borderRadius: Radius.full, paddingVertical: 14, alignItems: 'center', marginTop: Space.xs },
  dangerButtonText: { color: '#FFFFFF', fontSize: 15, fontFamily: Font.bold },
  footer: { fontSize: 12, fontFamily: Font.regular, color: Brand.textSecondary, textAlign: 'center', lineHeight: 18, marginTop: Space.md },
});
