import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Fox } from '@/components/fox';
import { Brand, Font, Radius, Space } from '@/constants/brand';
import { vibrate } from '@/lib/haptics';

type Step = { tab: number | null; route?: '/' | '/trade' | '/coach' | '/learn'; title: string; text: string };

/** The tour, one step per tab. `tab` = which tab the arrow points at (0 = Accueil). */
const STEPS: Step[] = [
  {
    tab: null,
    route: '/',
    title: 'Je te fais visiter ?',
    text: "Ça prend 30 secondes. Je te montre où tout se trouve, et après c'est toi qui joues.",
  },
  {
    tab: 0,
    route: '/',
    title: "L'Accueil",
    text: "Ton point de départ. Touche ton portefeuille pour voir l'état de tes finances, et jette un œil au marché en direct.",
  },
  {
    tab: 1,
    route: '/trade',
    title: 'Trader',
    text: "C'est ici que tu achètes et vends du Bitcoin, de l'Ethereum ou du Solana avec tes 10 000 $ fictifs. Zéro vrai argent en jeu.",
  },
  {
    tab: 2,
    route: '/coach',
    title: 'Le Coach',
    text: "Une question, même bête ? Écris-moi ici. Je t'explique tout avec des mots simples, et je vois ton portefeuille pour t'aider.",
  },
  {
    tab: 3,
    route: '/learn',
    title: 'Apprendre',
    text: 'Des leçons de 3 minutes et des mini-jeux. Chaque victoire te rapporte du cash virtuel à investir.',
  },
  {
    tab: null,
    route: '/',
    title: "C'est parti !",
    text: "Mon conseil pour commencer : fais ta première leçon, puis tente un petit achat. Je serai là à chaque étape.",
  },
];

const TABS = 4;
const TAB_BAR = 64; // approximate height of the tab bar above the safe area

/**
 * Guided tour shown once, right after the 3 intro pages:
 * the fox walks you through each tab, with an arrow pointing at it.
 * "Suivant" at the bottom moves to the next step.
 */
export function Tutorial({ onDone }: { onDone: () => void }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const step = STEPS[index];
  const isLast = index === STEPS.length - 1;
  const bounce = useRef(new Animated.Value(0)).current;
  const enter = useRef(new Animated.Value(0)).current;

  // The arrow bounces up and down
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bounce, { toValue: 1, duration: 450, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(bounce, { toValue: 0, duration: 450, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [bounce]);

  // Each step: show the matching tab behind, and pop the bubble in
  useEffect(() => {
    if (step.route) router.navigate(step.route);
    enter.setValue(0);
    Animated.spring(enter, { toValue: 1, friction: 6, useNativeDriver: true }).start();
  }, [index, step.route, enter]);

  function next() {
    vibrate.tap();
    if (isLast) onDone();
    else setIndex(index + 1);
  }

  const tabX = step.tab !== null ? (width / TABS) * (step.tab + 0.5) : null;
  // The fox looks towards the tab the arrow points at
  const lookX = tabX === null ? 0 : tabX > width * 0.4 ? 1 : -0.3;

  return (
    <Modal transparent animationType="fade" visible>
      <View style={styles.backdrop}>
        {!isLast && (
          <Pressable onPress={onDone} hitSlop={12} style={[styles.skip, { top: insets.top + Space.md }]}>
            <Text style={styles.skipText}>Passer le tuto</Text>
          </Pressable>
        )}

        <View style={[styles.content, { paddingBottom: insets.bottom + TAB_BAR + 40 }]}>
          <Animated.View style={[styles.bubble, { opacity: enter, transform: [{ scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] }]}>
            <Text style={styles.stepCount}>Étape {index + 1} sur {STEPS.length}</Text>
            <Text style={styles.title}>{step.title}</Text>
            <Text style={styles.text}>{step.text}</Text>
            <View style={styles.tail} />
          </Animated.View>

          <View style={styles.foxRow}>
            <Fox size={120} mode={index === 0 || isLast ? 'wave' : 'talk'} pose={{ lookX, lookY: step.tab !== null ? 0.8 : 0 }} />
            <Pressable onPress={next} style={({ pressed }) => [styles.button, pressed && { backgroundColor: Brand.primaryDark }]}>
              <Text style={styles.buttonText}>{isLast ? "C'est parti" : 'Suivant'}</Text>
            </Pressable>
          </View>
        </View>

        {/* Arrow pointing at the tab being explained */}
        {tabX !== null && (
          <Animated.View
            style={[
              styles.arrowWrap,
              { left: tabX - 20, bottom: insets.bottom + TAB_BAR - 4, transform: [{ translateY: bounce.interpolate({ inputRange: [0, 1], outputRange: [0, 8] }) }] },
            ]}>
            <View style={styles.arrowStem} />
            <View style={styles.arrowHead} />
          </Animated.View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(11,16,51,0.78)' },
  skip: { position: 'absolute', right: Space.lg, zIndex: 2 },
  skipText: { color: 'rgba(255,255,255,0.8)', fontSize: 15, fontFamily: Font.semibold },
  content: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: Space.lg, gap: Space.md },
  bubble: { backgroundColor: Brand.card, borderRadius: Radius.lg, padding: Space.lg, gap: 6 },
  stepCount: { fontSize: 12, fontFamily: Font.bold, color: Brand.fox, textTransform: 'uppercase', letterSpacing: 1 },
  title: { fontSize: 22, fontFamily: Font.extrabold, color: Brand.navy, letterSpacing: -0.3 },
  text: { fontSize: 16, fontFamily: Font.regular, color: Brand.textSecondary, lineHeight: 23 },
  tail: {
    position: 'absolute', bottom: -9, left: 50, width: 18, height: 18,
    backgroundColor: Brand.card, transform: [{ rotate: '45deg' }],
  },
  foxRow: { flexDirection: 'row', alignItems: 'flex-end', gap: Space.md },
  button: {
    flex: 1, backgroundColor: Brand.fox, borderRadius: Radius.full, paddingVertical: 16,
    alignItems: 'center', marginBottom: Space.lg,
  },
  buttonText: { color: '#FFFFFF', fontSize: 17, fontFamily: Font.bold },
  arrowWrap: { position: 'absolute', width: 40, alignItems: 'center' },
  arrowStem: { width: 6, height: 22, backgroundColor: Brand.fox, borderRadius: 3 },
  arrowHead: {
    width: 0, height: 0, borderLeftWidth: 14, borderRightWidth: 14, borderTopWidth: 16,
    borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: Brand.fox, marginTop: -2,
  },
});
