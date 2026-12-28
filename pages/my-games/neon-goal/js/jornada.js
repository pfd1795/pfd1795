import { simulate } from './liga.js';

self.addEventListener('message', ({ data }) => data.forEach((pair) => self.postMessage(simulate(pair))));
