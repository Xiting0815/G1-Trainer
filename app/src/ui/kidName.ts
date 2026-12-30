import { kidLabel } from '../logic/plan';
import { state } from '../state/store';
import type { Kid } from '../state/types';

/** Kurzer Name für die Oberfläche, bei gleichen Vornamen unterscheidbar */
export const kidName = (k: Kid) => kidLabel(k, state.value.kids);
