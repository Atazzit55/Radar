/** Les deux analystes de démonstration : pas de mot de passe, une session chacun. */
export const DEMO_USERS = ["Alice", "Bob"] as const;

export type DemoUser = (typeof DEMO_USERS)[number];

export const isDemoUser = (name: unknown): name is DemoUser =>
  typeof name === "string" && (DEMO_USERS as readonly string[]).includes(name);
