import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Brand, Font, Radius, Space } from '@/constants/brand';
import { PAIRS, shuffle, STATEMENTS, WORDS } from '@/data/games';
import { vibrate } from '@/lib/haptics';

type GameProps = { onFinish: (won: boolean, detail: string) => void };

/* ───────────────────────── Les paires (memory) ───────────────────────── */

type MemoryCard = { key: string; pair: number; text: string; isTerm: boolean };

/** Flip two cards: a term and its definition stay face up when they match. */
export function MemoryGame({ onFinish }: GameProps) {
  const { width } = useWindowDimensions();
  const cards = useMemo<MemoryCard[]>(() => {
    const chosen = shuffle(PAIRS).slice(0, 6);
    return shuffle(
      chosen.flatMap((p, i) => [
        { key: `t${i}`, pair: i, text: p.term, isTerm: true },
        { key: `d${i}`, pair: i, text: p.definition, isTerm: false },
      ]),
    );
  }, []);
  const [open, setOpen] = useState<number[]>([]);   // cards turned right now (max 2)
  const [found, setFound] = useState<number[]>([]); // pairs already matched
  const [tries, setTries] = useState(0);

  const cardWidth = (width - Space.lg * 2 - Space.sm * 2) / 3;

  function flip(index: number) {
    if (open.length === 2 || open.includes(index) || found.includes(cards[index].pair)) return;
    vibrate.tap();
    const next = [...open, index];
    setOpen(next);
    if (next.length < 2) return;

    setTries(tries + 1);
    const [a, b] = next.map((i) => cards[i]);
    if (a.pair === b.pair) {
      const nowFound = [...found, a.pair];
      setFound(nowFound);
      setOpen([]);
      vibrate.success();
      if (nowFound.length === 6) {
        setTimeout(() => onFinish(true, `Les 6 paires trouvées en ${tries + 1} essais.`), 500);
      }
    } else {
      vibrate.error();
      setTimeout(() => setOpen([]), 900);
    }
  }

  return (
    <ScrollView contentContainerStyle={mem.grid}>
      {cards.map((card, i) => {
        const matched = found.includes(card.pair);
        const visible = matched || open.includes(i);
        return (
          <Pressable
            key={card.key}
            onPress={() => flip(i)}
            style={[
              mem.card,
              { width: cardWidth, height: cardWidth * 1.15 },
              visible ? (card.isTerm ? mem.term : mem.def) : mem.back,
              matched && mem.matched,
            ]}>
            {visible ? (
              <Text style={[card.isTerm ? mem.termText : mem.defText]} numberOfLines={5}>{card.text}</Text>
            ) : (
              <Text style={mem.backText}>?</Text>
            )}
          </Pressable>
        );
      })}
      <Text style={mem.counter}>{found.length}/6 paires · {tries} essai{tries > 1 ? 's' : ''}</Text>
    </ScrollView>
  );
}

const mem = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Space.sm, paddingHorizontal: Space.lg, paddingBottom: Space.xl },
  card: { borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', padding: 8 },
  back: { backgroundColor: Brand.primary, borderBottomWidth: 4, borderBottomColor: Brand.primaryDark },
  term: { backgroundColor: Brand.card, borderWidth: 2, borderColor: Brand.primary },
  def: { backgroundColor: Brand.card, borderWidth: 2, borderColor: Brand.fox },
  matched: { backgroundColor: '#DDF3E7', borderColor: Brand.success, opacity: 0.85 },
  backText: { color: 'rgba(255,255,255,0.85)', fontSize: 30, fontFamily: Font.extrabold },
  termText: { color: Brand.navy, fontSize: 15, fontFamily: Font.bold, textAlign: 'center' },
  defText: { color: Brand.navy, fontSize: 12, fontFamily: Font.medium, textAlign: 'center', lineHeight: 16 },
  counter: { width: '100%', textAlign: 'center', marginTop: Space.md, color: Brand.textSecondary, fontSize: 14, fontFamily: Font.semibold },
});

/* ───────────────────────── Le mot mystère ───────────────────────── */

const KEYBOARD = ['AZERTYUIOP', 'QSDFGHJKLM', 'WXCVBN'];
const MAX_ERRORS = 6;

/** Guess the crypto word from its clue, letter by letter. 6 mistakes allowed. */
export function WordGame({ onFinish }: GameProps) {
  const { width } = useWindowDimensions();
  const entry = useMemo(() => WORDS[Math.floor(Math.random() * WORDS.length)], []);
  const [tried, setTried] = useState<string[]>([]);
  const errors = tried.filter((l) => !entry.word.includes(l)).length;
  const keyWidth = (width - Space.lg * 2 - 6 * 9) / 10;
  const boxWidth = Math.min(34, (width - Space.lg * 2 - 6 * (entry.word.length - 1)) / entry.word.length);

  function press(letter: string) {
    if (tried.includes(letter)) return;
    const next = [...tried, letter];
    setTried(next);
    const good = entry.word.includes(letter);
    good ? vibrate.tap() : vibrate.error();

    const nextErrors = next.filter((l) => !entry.word.includes(l)).length;
    const solved = [...entry.word].every((l) => next.includes(l));
    if (solved) setTimeout(() => onFinish(true, `Le mot était bien ${entry.word}, avec ${nextErrors} erreur${nextErrors > 1 ? 's' : ''}.`), 600);
    else if (nextErrors >= MAX_ERRORS) setTimeout(() => onFinish(false, `Le mot était ${entry.word}.`), 600);
  }

  return (
    <View style={word.wrap}>
      <View style={word.clueBox}>
        <Text style={word.clueLabel}>Indice</Text>
        <Text style={word.clue}>{entry.clue}</Text>
      </View>

      <View style={word.letters}>
        {[...entry.word].map((l, i) => (
          <View key={i} style={[word.box, { width: boxWidth }]}>
            <Text style={word.boxText}>{tried.includes(l) ? l : ''}</Text>
          </View>
        ))}
      </View>

      <View style={word.lives}>
        {Array.from({ length: MAX_ERRORS }, (_, i) => (
          <View key={i} style={[word.life, i < errors && word.lifeLost]} />
        ))}
        <Text style={word.livesText}>{MAX_ERRORS - errors} essai{MAX_ERRORS - errors > 1 ? 's' : ''} restant{MAX_ERRORS - errors > 1 ? 's' : ''}</Text>
      </View>

      <View style={word.keyboard}>
        {KEYBOARD.map((row) => (
          <View key={row} style={word.row}>
            {[...row].map((l) => {
              const used = tried.includes(l);
              const good = used && entry.word.includes(l);
              return (
                <Pressable
                  key={l}
                  onPress={() => press(l)}
                  style={[word.key, { width: keyWidth }, used && (good ? word.keyGood : word.keyBad)]}>
                  <Text style={[word.keyText, used && { color: '#FFFFFF' }]}>{l}</Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const word = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: Space.lg, gap: Space.lg },
  clueBox: { backgroundColor: Brand.surface, borderRadius: Radius.md, padding: Space.md, gap: 4 },
  clueLabel: { fontSize: 12, fontFamily: Font.bold, color: Brand.fox, textTransform: 'uppercase', letterSpacing: 1 },
  clue: { fontSize: 16, fontFamily: Font.medium, color: Brand.navy, lineHeight: 22 },
  letters: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  box: { height: 44, borderBottomWidth: 3, borderBottomColor: Brand.primary, alignItems: 'center', justifyContent: 'center' },
  boxText: { fontSize: 22, fontFamily: Font.extrabold, color: Brand.navy },
  lives: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  life: { width: 12, height: 12, borderRadius: 6, backgroundColor: Brand.primary },
  lifeLost: { backgroundColor: Brand.border },
  livesText: { marginLeft: Space.sm, fontSize: 13, fontFamily: Font.semibold, color: Brand.textSecondary },
  keyboard: { marginTop: 'auto', marginBottom: Space.lg, gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  key: { height: 46, borderRadius: 8, backgroundColor: Brand.card, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: Brand.border },
  keyGood: { backgroundColor: Brand.success, borderBottomColor: '#0A7A45' },
  keyBad: { backgroundColor: '#9AA3B5', borderBottomColor: '#7D869A' },
  keyText: { fontSize: 16, fontFamily: Font.bold, color: Brand.navy },
});

/* ───────────────────────── Vrai ou faux chrono ───────────────────────── */

const ROUNDS = 10;
const SECONDS = 60;
const TO_WIN = 8;

/** 10 statements against the clock: at least 8 right answers to win. */
export function TrueFalseGame({ onFinish }: GameProps) {
  const statements = useMemo(() => shuffle(STATEMENTS).slice(0, ROUNDS), []);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState<string[]>([]);
  const [left, setLeft] = useState(SECONDS);
  const [flash, setFlash] = useState<'good' | 'bad' | null>(null);
  const done = useRef(false);
  const timeBar = useRef(new Animated.Value(1)).current;

  function end(finalScore: number, finalMistakes: string[], timeUp: boolean) {
    if (done.current) return;
    done.current = true;
    const won = finalScore >= TO_WIN;
    const recap = finalMistakes.length ? ` À retenir : ${finalMistakes.slice(0, 2).join(' ')}` : '';
    onFinish(won, `${timeUp ? 'Temps écoulé ! ' : ''}${finalScore}/${ROUNDS} bonnes réponses.${recap}`);
  }

  // The clock: one tick per second, and a bar that shrinks smoothly
  useEffect(() => {
    Animated.timing(timeBar, { toValue: 0, duration: SECONDS * 1000, useNativeDriver: false }).start();
    const timer = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [timeBar]);

  useEffect(() => {
    if (left <= 0) end(score, mistakes, true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  function answer(value: boolean) {
    if (done.current) return;
    const s = statements[index];
    const right = s.answer === value;
    const nextScore = score + (right ? 1 : 0);
    const nextMistakes = right ? mistakes : [...mistakes, s.explanation];
    right ? vibrate.tap() : vibrate.error();
    setFlash(right ? 'good' : 'bad');
    setTimeout(() => setFlash(null), 250);
    setScore(nextScore);
    setMistakes(nextMistakes);
    if (index + 1 >= ROUNDS) end(nextScore, nextMistakes, false);
    else setIndex(index + 1);
  }

  const s = statements[index];
  return (
    <View style={tf.wrap}>
      <View style={tf.header}>
        <Text style={tf.count}>{Math.min(index + 1, ROUNDS)}/{ROUNDS}</Text>
        <Text style={[tf.clock, left <= 10 && { color: Brand.danger }]}>{Math.max(left, 0)} s</Text>
      </View>
      <View style={tf.track}>
        <Animated.View
          style={[tf.fill, { width: timeBar.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
        />
      </View>

      <View style={[tf.card, flash === 'good' && tf.cardGood, flash === 'bad' && tf.cardBad]}>
        <Text style={tf.statement}>{s.text}</Text>
      </View>

      <Text style={tf.score}>{score} bonne{score > 1 ? 's' : ''} réponse{score > 1 ? 's' : ''} · objectif {TO_WIN}</Text>

      <View style={tf.buttons}>
        <Pressable onPress={() => answer(false)} style={({ pressed }) => [tf.button, tf.false, pressed && { opacity: 0.8 }]}>
          <Text style={tf.buttonText}>Faux</Text>
        </Pressable>
        <Pressable onPress={() => answer(true)} style={({ pressed }) => [tf.button, tf.true, pressed && { opacity: 0.8 }]}>
          <Text style={tf.buttonText}>Vrai</Text>
        </Pressable>
      </View>
    </View>
  );
}

const tf = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: Space.lg, gap: Space.md },
  header: { flexDirection: 'row', justifyContent: 'space-between' },
  count: { fontSize: 14, fontFamily: Font.semibold, color: Brand.textSecondary },
  clock: { fontSize: 16, fontFamily: Font.extrabold, color: Brand.navy, fontVariant: ['tabular-nums'] },
  track: { height: 8, borderRadius: 4, backgroundColor: Brand.border, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: Brand.primary },
  card: {
    flex: 1, maxHeight: 260, backgroundColor: Brand.card, borderRadius: Radius.lg, padding: Space.lg,
    justifyContent: 'center', borderWidth: 2, borderColor: Brand.border, marginTop: Space.md,
  },
  cardGood: { borderColor: Brand.success, backgroundColor: '#DDF3E7' },
  cardBad: { borderColor: Brand.danger, backgroundColor: '#F9DEDC' },
  statement: { fontSize: 21, fontFamily: Font.bold, color: Brand.navy, textAlign: 'center', lineHeight: 29 },
  score: { textAlign: 'center', fontSize: 14, fontFamily: Font.medium, color: Brand.textSecondary },
  buttons: { flexDirection: 'row', gap: Space.md, marginTop: 'auto', marginBottom: Space.lg },
  button: { flex: 1, borderRadius: Radius.lg, paddingVertical: 22, alignItems: 'center', borderBottomWidth: 4 },
  false: { backgroundColor: Brand.danger, borderBottomColor: '#A9261F' },
  true: { backgroundColor: Brand.success, borderBottomColor: '#0A7A45' },
  buttonText: { color: '#FFFFFF', fontSize: 20, fontFamily: Font.extrabold },
});
