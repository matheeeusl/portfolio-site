/**
 * The hover transition every moving piece of her paper shares (#75): 0.3s on
 * its lift, tilt and shadow, with her paper easing. Only with motion allowed.
 */
export const paperTransition =
  "motion-safe:transition-[translate,rotate,box-shadow] motion-safe:duration-300 motion-safe:ease-mel-paper";

/** Pauses a wrapper's sway while it is hovered, so the hover motion takes over. */
export const pauseSwayOnHover =
  "motion-safe:hover:[animation-play-state:paused]";
