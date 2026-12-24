// The Wonders: large painted structures, each built around a structural trick of its own (see the
// comment at the top of each file).

import { plinthUnder } from '../towerFile';
import type { TowerDef } from '../towers';
import { beanstalk } from './beanstalk';
import { bonsai } from './bonsai';
import { cake } from './cake';
import { checkmate } from './checkmate';
import { coaster } from './coaster';
import { domes } from './domes';
import { dragon } from './dragon';
import { irontower } from './irontower';
import { kraken } from './kraken';
import { pagoda } from './pagoda';
import { rocket } from './rocket';
import { saturn } from './saturn';
import { greatspan } from './span';
import { temple } from './temple';

/** In the order the game climbs them: the sturdiest first, the meanest last. */
const ALL: TowerDef[] = [dragon, cake, rocket, bonsai, coaster, irontower, kraken, saturn, checkmate, pagoda, greatspan, temple, domes, beanstalk];

export const WONDERS = ALL.map((def) => ({
  ...def,
  build(...args: Parameters<TowerDef['build']>) {
    def.build(...args);
    // rocks, waves and smoke are plinths too, so tell each block which one it really stands on
    const [b] = args;
    for (const k of b.blocks) k.baseY = plinthUnder(b.plinths, k.x, k.z);
  },
}));
