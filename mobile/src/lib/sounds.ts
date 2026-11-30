/**
 * Opening sounds: a short jingle with the fox's intro, and a coin "ka-ching" when coming back.
 * - They respect the iPhone's silent switch (no sound when the phone is on silent).
 * - They mix with the user's music instead of stopping it.
 * - The user can turn them off in "Mon compte". Like vibrations, they never crash the app.
 */
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import Storage from 'expo-sqlite/kv-store';

const SOUND_KEY = 'opening-sound-on';

const SOURCES = {
  intro: require('../../assets/sounds/intro.wav'),
  welcome: require('../../assets/sounds/welcome.wav'),
};

let modeSet = false;

export function isSoundOn() {
  return Storage.getItemSync(SOUND_KEY) !== 'false'; // on by default
}

export function setSoundOn(on: boolean) {
  Storage.setItemSync(SOUND_KEY, on ? 'true' : 'false');
}

export async function playSound(name: keyof typeof SOURCES) {
  if (!isSoundOn()) return;
  try {
    if (!modeSet) {
      await setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' });
      modeSet = true;
    }
    const player: AudioPlayer = createAudioPlayer(SOURCES[name]);
    player.volume = 0.6;
    player.play();
    // Free the player once the sound is over
    const sub = player.addListener('playbackStatusUpdate', (status) => {
      if (status.didJustFinish) {
        sub.remove();
        player.remove();
      }
    });
  } catch {
    // No sound is never a problem
  }
}
