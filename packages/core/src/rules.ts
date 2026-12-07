/** Product rules that do not depend on a language. See docs/product-notes.md. */

/** Default Daily Test threshold; a test's own `passRatio` wins when it is valid. [Unverified product assumption] */
export const DEFAULT_PASS_RATIO = 0.85;

/** XP for passing a Daily Test for the first time. The content schema has no XP field for tests. */
export const DAILY_TEST_XP = 20;

/** Minutes assumed for one Daily Test when estimating study time (tests carry no duration of their own). */
export const DAILY_TEST_MINUTES = 5;
