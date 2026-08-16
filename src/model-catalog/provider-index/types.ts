// Provider-index types describe install hints, auth choices, and preview catalogs for discoverable providers.
import type { ModelCatalogProvider } from "@goodclaw/model-catalog-core/model-catalog-types";

// Normalized provider-index schema. It describes providers discoverable before
// plugin install, including install hints, auth choices, and preview catalogs.
export type GoodClawProviderIndexPluginInstall = {
  clawhubSpec?: string;
  npmSpec?: string;
  defaultChoice?: "clawhub" | "npm";
  minHostVersion?: string;
  expectedIntegrity?: string;
};

export type GoodClawProviderIndexPlugin = {
  id: string;
  package?: string;
  source?: string;
  install?: GoodClawProviderIndexPluginInstall;
};

export type GoodClawProviderIndexProviderAuthChoice = {
  method: string;
  choiceId: string;
  choiceLabel: string;
  choiceHint?: string;
  assistantPriority?: number;
  assistantVisibility?: "visible" | "manual-only";
  groupId?: string;
  groupLabel?: string;
  groupHint?: string;
  optionKey?: string;
  cliFlag?: string;
  cliOption?: string;
  cliDescription?: string;
  onboardingScopes?: readonly ("text-inference" | "image-generation" | "music-generation")[];
};

export type GoodClawProviderIndexProvider = {
  id: string;
  name: string;
  plugin: GoodClawProviderIndexPlugin;
  docs?: string;
  categories?: readonly string[];
  authChoices?: readonly GoodClawProviderIndexProviderAuthChoice[];
  previewCatalog?: ModelCatalogProvider;
};

export type GoodClawProviderIndex = {
  version: number;
  providers: Readonly<Record<string, GoodClawProviderIndexProvider>>;
};
