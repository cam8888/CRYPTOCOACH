import { createContext, useContext } from 'react';

/** True while an opening animation (lamppost or "Coucou toi") covers the screen. */
export const OpeningContext = createContext(false);

export const useOpeningPlaying = () => useContext(OpeningContext);
