import { Redirect } from 'expo-router';

import AppTabs from '@/components/app-tabs';
import { Tutorial } from '@/components/tutorial';
import { useAppState } from '@/lib/app-state';
import { useOpeningPlaying } from '@/lib/opening';

/** Sign in first, then the 3 intro pages and the fox's guided tour (once per account), then the tabs. */
export default function TabsLayout() {
  const { ready, onboardingDone, signedIn, tutorialDone, completeTutorial } = useAppState();
  const openingPlaying = useOpeningPlaying();
  if (!ready) return null; // wait until the saved Google session is restored
  if (!signedIn) return <Redirect href="/sign-in" />;
  if (!onboardingDone) return <Redirect href="/onboarding" />;
  return (
    <>
      <AppTabs />
      {!tutorialDone && !openingPlaying && <Tutorial onDone={completeTutorial} />}
    </>
  );
}
