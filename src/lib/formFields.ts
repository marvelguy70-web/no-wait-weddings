// The named field map on a submitted form is not described by the DOM typings, so read it
// through one cast here and hand back a plain name -> { value } map.
export const readFields = (event: Event): Record<string, { value: string }> =>
  (event.target as unknown as { elements: Record<string, { value: string }> }).elements;
