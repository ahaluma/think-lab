// The secret machines (from the Think Lab): put something in, see what comes out, find the rule.
import { property } from './property.js';
import { gate } from './gate.js';
import { chain } from './chain.js';

/** Every rule family by id. A new family is a new file here. */
export const RULES = { property, gate, chain };
