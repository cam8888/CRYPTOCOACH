import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Celebration } from '@/components/celebration';
import { FoxTip } from '@/components/fox';
import { MemoryGame, TrueFalseGame, WordGame } from '@/components/games';
import { Brand, Font, Radius, Space } from '@/constants/brand';
import { gameDayId, GameId, GAMES } from '@/data/games';
import { formatUsd } from '@/lib/format';
import { usePortfolio } from '@/lib/portfolio';
import { useProgress } from '@/lib/progress';

/** One mini-game, full screen. Winning it pays a cash bonus (once a day). */
export default function GameScreen() {
  const { id } = useLocalSearchParams<{ id: GameId }>();
  const game = GAMES.find((g) => g.id === id) ?? GAMES[0];
  const { saveResult, completed } = useProgress();
  const { addReward, isRemote, reload } = usePortfolio();
  const [round, setRound] = useState(0); // bumping it restarts the game
  const [result, setResult] = useState<{ won: boolean; detail: string } | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const [bonusAlreadyTaken, setBonusAlreadyTaken] = useState(false);
  const alreadyPaid = gameDayId(game.id) in completed;

  async function finish(won: boolean, detail: string) {
    setResult({ won, detail });
    setBonusAlreadyTaken(won && alreadyPaid);
    if (!won || alreadyPaid) return;
    try {
      const firstTime = await saveResult(gameDayId(game.id), 1, 10, game.reward);
      if (firstTime) {
        if (isRemote) await reload(); // the server already added the bonus
        else addReward(game.reward);
        setCelebrate(true);
      }
    } catch {
      Alert.alert('Oups', "Ta victoire n'a pas pu être enregistrée. Vérifie ta connexion.");
    }
  }

  function replay() {
    setResult(null);
    setRound(round + 1);
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Text style={styles.close}>✕</Text>
        </Pressable>
        <Text style={styles.title}>{game.title}</Text>
        <Text style={styles.reward}>{alreadyPaid ? 'Prime touchée' : `+${formatUsd(game.reward)}`}</Text>
      </View>

      {result ? (
        <View style={styles.result}>
          <FoxTip
            tone={result.won ? 'good' : 'bad'}
            title={result.won ? 'Gagné, bravo !' : 'Pas cette fois…'}
            text={
              result.detail +
              (result.won
                ? bonusAlreadyTaken
                  ? ' Tu as déjà touché ta prime pour ce jeu aujourd’hui : reviens demain pour la regagner.'
                  : ''
                : ' Retente ta chance, tu vas y arriver.')
            }
          />
          <Pressable onPress={replay} style={({ pressed }) => [styles.button, pressed && { backgroundColor: Brand.primaryDark }]}>
            <Text style={styles.buttonText}>Rejouer</Text>
          </Pressable>
          <Pressable onPress={() => router.back()} style={styles.secondary}>
            <Text style={styles.secondaryText}>Retour aux jeux</Text>
          </Pressable>
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          <Text style={styles.rule}>{game.rule}</Text>
          {game.id === 'memory' && <MemoryGame key={round} onFinish={finish} />}
          {game.id === 'word' && <WordGame key={round} onFinish={finish} />}
          {game.id === 'truefalse' && <TrueFalseGame key={round} onFinish={finish} />}
        </View>
      )}

      <Celebration
        visible={celebrate}
        title="Partie gagnée !"
        amount={`+${formatUsd(game.reward)}`}
        message="Ton cash virtuel augmente. Reviens demain, une nouvelle prime t'attend !"
        onClose={() => setCelebrate(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.background },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: Space.md, paddingHorizontal: Space.lg, paddingVertical: Space.md },
  close: { fontSize: 22, fontFamily: Font.bold, color: Brand.textSecondary },
  title: { flex: 1, fontSize: 18, fontFamily: Font.bold, color: Brand.navy },
  reward: {
    fontSize: 13, fontFamily: Font.bold, color: Brand.xp, backgroundColor: '#FCEBD2',
    borderRadius: Radius.full, paddingVertical: 4, paddingHorizontal: 10, overflow: 'hidden',
  },
  rule: { fontSize: 14, fontFamily: Font.regular, color: Brand.textSecondary, lineHeight: 20, paddingHorizontal: Space.lg, marginBottom: Space.md },
  result: { flex: 1, padding: Space.lg, justifyContent: 'center', gap: Space.md },
  button: { backgroundColor: Brand.primary, borderRadius: Radius.full, paddingVertical: 16, alignItems: 'center', marginTop: Space.lg },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontFamily: Font.bold },
  secondary: { alignItems: 'center', padding: Space.sm },
  secondaryText: { color: Brand.textSecondary, fontSize: 15, fontFamily: Font.semibold },
});
