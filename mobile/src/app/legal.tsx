import { useLocalSearchParams } from 'expo-router';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Brand, Font, Radius, Space } from '@/constants/brand';
import { LEGAL_DOCS, LEGAL_INFO, LegalDocId } from '@/data/legal';

/** One legal document (mentions légales, CGU, confidentialité, suppression du compte). */
export default function LegalScreen() {
  const { doc } = useLocalSearchParams<{ doc: LegalDocId }>();
  const content = LEGAL_DOCS[doc] ?? LEGAL_DOCS.mentions;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{content.title}</Text>
      {content.intro && <Text style={styles.intro}>{content.intro}</Text>}
      {content.sections.map((section) => (
        <View key={section.title} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          <Text style={styles.body}>{section.body}</Text>
        </View>
      ))}
      <Text style={styles.contact} onPress={() => Linking.openURL(`mailto:${LEGAL_INFO.supportEmail}`)}>
        Une question ? {LEGAL_INFO.supportEmail}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.background },
  content: { padding: Space.lg, paddingTop: Space.sm, paddingBottom: 80, gap: Space.md },
  title: { fontSize: 28, fontFamily: Font.extrabold, color: Brand.navy, letterSpacing: -0.5 },
  intro: { fontSize: 15, fontFamily: Font.regular, color: Brand.textSecondary, lineHeight: 22 },
  section: { backgroundColor: Brand.surface, borderRadius: Radius.md, padding: Space.md, gap: 6 },
  sectionTitle: { fontSize: 16, fontFamily: Font.bold, color: Brand.navy },
  body: { fontSize: 14, fontFamily: Font.regular, color: Brand.textSecondary, lineHeight: 21 },
  contact: { fontSize: 14, fontFamily: Font.semibold, color: Brand.primary, textAlign: 'center', marginTop: Space.md },
});
