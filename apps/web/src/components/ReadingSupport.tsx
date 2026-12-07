import { createContext, useContext } from 'react';
import type { ReadingAidResolver } from './ReadingAid.tsx';

/** Optional language-owned aid, shared by lesson text and assessment prompts. */
export const ReadingSupport = createContext<ReadingAidResolver | undefined>(undefined);
export const useReadingAid = () => useContext(ReadingSupport);
