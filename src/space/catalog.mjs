// Local and single-file editions work without an HTTP server or later downloads.
import {lighting} from './lighting.mjs';
import {shadows} from './shadows.mjs';
import middle from './chapters-3-11.mjs';
import last from './chapters-12-17.mjs';
export const chapters={1:lighting,2:shadows,...middle,...last};
export function prepareChapter(){return null}
