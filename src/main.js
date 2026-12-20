import './style.css';

import { $ } from './lib/dom.js';
import { mountHero } from './levels/hero.js';
import { mountGuess } from './levels/guess.js';
import { mountEyes } from './levels/eyes.js';
import { mountSpare } from './levels/spare.js';
import { mountTradeoff } from './levels/tradeoff.js';
import { mountSandbox } from './levels/sandbox.js';

mountHero($('#hero'));
mountGuess($('#toy-guess'));
mountEyes($('#toy-eyes'));
mountSpare($('#toy-spare'));
mountTradeoff($('#toy-tradeoff'));
mountSandbox($('#toy-sandbox'));
