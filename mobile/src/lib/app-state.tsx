/**
 * Remembers where the user is in the app's flow:
 * 1. is the user signed in with Google? An account is required to use the app.
 * 2. has this account seen the 3 intro pages? (shown right after signing up)
 */
import type { Session } from '@supabase/supabase-js';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import * as Linking from 'expo-linking';
import Storage from 'expo-sqlite/kv-store';
import * as WebBrowser from 'expo-web-browser';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

WebBrowser.maybeCompleteAuthSession();

// The intro pages are shown once per account, right after the first sign-in
const onboardingKey = (userId: string) => `onboarding-done-${userId}`;
// Then the fox's guided tour of the tabs, also once per account
const tutorialKey = (userId: string) => `tutorial-done-${userId}`;

type AppStateValue = {
  ready: boolean; // false while the saved Google session is being restored
  onboardingDone: boolean;
  signedIn: boolean;
  session: Session | null;
  firstName: string | null;
  completeOnboarding: () => void;
  replayOnboarding: () => void;
  tutorialDone: boolean;
  completeTutorial: () => void;
  replayTutorial: () => void;
  replayFirstLaunch: () => Promise<void>;
  signInWithGoogle: () => Promise<boolean>;
  signInWithApple: () => Promise<boolean>;
  deleteAccount: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AppStateContext = createContext<AppStateValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [seenVersion, setSeenVersion] = useState(0); // bumps when the intro flag changes
  const userId = session?.user.id ?? null;
  const onboardingDone = seenVersion >= 0 && userId !== null && Storage.getItemSync(onboardingKey(userId)) === 'true';
  const tutorialDone = seenVersion >= 0 && userId !== null && Storage.getItemSync(tutorialKey(userId)) === 'true';

  // Restore the saved session, then follow sign-in / sign-out events
  useEffect(() => {
    // If Supabase doesn't answer (no network, project paused), don't stay on a blank screen:
    // after 6 seconds we show the app anyway (the sign-in screen if needed).
    const fallback = setTimeout(() => setReady(true), 6000);
    supabase.auth
      .getSession()
      .then(({ data }) => setSession(data.session))
      .catch((error) => console.warn('[CryptoCoach] Session not restored:', error))
      .finally(() => {
        clearTimeout(fallback);
        setReady(true);
      });
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => setSession(newSession));
    return () => {
      clearTimeout(fallback);
      data.subscription.unsubscribe();
    };
  }, []);

  function completeOnboarding() {
    if (userId) Storage.setItemSync(onboardingKey(userId), 'true');
    setSeenVersion((v) => v + 1);
  }

  function replayOnboarding() {
    if (userId) {
      Storage.removeItemSync(onboardingKey(userId));
      Storage.removeItemSync(tutorialKey(userId)); // the tour follows the intro pages
    }
    setSeenVersion((v) => v + 1);
  }

  function completeTutorial() {
    if (userId) Storage.setItemSync(tutorialKey(userId), 'true');
    setSeenVersion((v) => v + 1);
  }

  function replayTutorial() {
    if (userId) Storage.removeItemSync(tutorialKey(userId));
    setSeenVersion((v) => v + 1);
  }

  /**
   * Google sign-in: open Google in a browser sheet, then Supabase sends us back
   * to the app with a one-time code that we exchange for a session.
   */
  async function signInWithGoogle(): Promise<boolean> {
    const redirectTo = Linking.createURL('auth-callback');
    // Shown in the Expo terminal: this address must match the Redirect URLs allowed in Supabase
    console.log('[CryptoCoach] Google sign-in redirect:', redirectTo);
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo, skipBrowserRedirect: true },
    });
    if (error || !data.url) throw new Error(error?.message ?? 'Connexion impossible');

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    console.log('[CryptoCoach] Google sign-in result:', result.type);
    if (result.type !== 'success') return false; // the user closed the window

    const { queryParams } = Linking.parse(result.url);
    const code = queryParams?.code;
    if (typeof code !== 'string') {
      throw new Error(String(queryParams?.error_description ?? 'Connexion refusée'));
    }
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
    if (exchangeError) throw new Error(exchangeError.message);
    return true;
  }

  /** Back to square one, as if the app had never been opened: signs out and forgets the intros. */
  async function replayFirstLaunch() {
    if (userId) {
      Storage.removeItemSync(onboardingKey(userId)); // the 3 intro pages show again after sign-in
      Storage.removeItemSync(tutorialKey(userId));   // and the guided tour after them
    }
    setSeenVersion((v) => v + 1);
    await supabase.auth.signOut();
  }

  /**
   * Apple sign-in (iPhone only): Apple gives us a signed token, Supabase checks it.
   * The nonce is a one-time random value that proves the token was made for this request.
   */
  async function signInWithApple(): Promise<boolean> {
    const rawNonce = Crypto.randomUUID();
    const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
        nonce: hashedNonce,
      });
      if (!credential.identityToken) throw new Error("Apple n'a pas renvoyé d'identifiant.");
      const { error } = await supabase.auth.signInWithIdToken({
        provider: 'apple',
        token: credential.identityToken,
        nonce: rawNonce,
      });
      if (error) throw new Error(error.message);
      // Apple only gives the name the very first time: we save it on the account
      const name = [credential.fullName?.givenName, credential.fullName?.familyName].filter(Boolean).join(' ');
      if (name) await supabase.auth.updateUser({ data: { full_name: name } });
      return true;
    } catch (error) {
      if ((error as { code?: string }).code === 'ERR_REQUEST_CANCELED') return false; // closed the Apple sheet
      throw error;
    }
  }

  /** Deletes the account and all its data (required by the App Store), then signs out. */
  async function deleteAccount() {
    const { error } = await supabase.rpc('delete_my_account');
    if (error) throw new Error(error.message);
    if (userId) {
      Storage.removeItemSync(onboardingKey(userId));
      Storage.removeItemSync(tutorialKey(userId));
    }
    await supabase.auth.signOut();
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  const meta = session?.user.user_metadata ?? {};
  const fullName: string | undefined = meta.full_name ?? meta.name;
  const firstName = fullName ? fullName.split(' ')[0] : null;

  return (
    <AppStateContext.Provider
      value={{
        ready,
        onboardingDone,
        signedIn: session !== null,
        session,
        firstName,
        completeOnboarding,
        replayOnboarding,
        tutorialDone,
        completeTutorial,
        replayTutorial,
        replayFirstLaunch,
        signInWithGoogle,
        signInWithApple,
        deleteAccount,
        signOut,
      }}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const value = useContext(AppStateContext);
  if (!value) throw new Error('useAppState must be used inside AppStateProvider');
  return value;
}
