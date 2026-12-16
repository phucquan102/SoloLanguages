/**
 * One sound at a time. Whoever starts a sound claims the bus; the previous owner's stop function runs, so the lecture
 * stops when an example button is pressed and the other way round.
 */
let currentStop: (() => void) | undefined;

/** Stop the current sample or lecture without granting playback to another owner. */
export function stopCurrentSound(): void {
  const stop = currentStop;
  currentStop = undefined;
  stop?.();
}

/** Stops the current sound owner and becomes the owner. Returns a release function (no-op once replaced). */
export function claimSound(stop: () => void): () => void {
  const previous = currentStop;
  currentStop = stop;
  previous?.();
  return () => { if (currentStop === stop) currentStop = undefined; };
}
