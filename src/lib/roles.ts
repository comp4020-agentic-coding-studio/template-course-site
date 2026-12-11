/** Display labels for the `role` values in `src/content/people/`. An empty
 *  label means the role is not shown. */
export const roleLabels: Record<string, string> = {
  convenor: "Convenor",
  tutor: "Tutor",
  guest: "Guest lecturer",
  other: "",
};

/** Listing order for the people page. */
export const roleOrder: Record<string, number> = {
  convenor: 0,
  tutor: 1,
  guest: 2,
  other: 3,
};
