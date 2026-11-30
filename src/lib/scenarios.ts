// Safe to import from both server and client code (no database imports here).

export const SCENARIO_KEYS = ['PERSONAL', 'PROFESSIONAL'] as const;

export type ScenarioKey = (typeof SCENARIO_KEYS)[number];

export const SCENARIO_LABELS: Record<ScenarioKey, string> = {
  PERSONAL: 'Personal',
  PROFESSIONAL: 'Professional',
};

export const isScenarioKey = (value: unknown): value is ScenarioKey =>
  typeof value === 'string' && (SCENARIO_KEYS as readonly string[]).includes(value);