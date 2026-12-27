import { getAssistantModels, getAssistantOverview, getAssistantPersonal, getAssistantSettings, getAssistantUsage } from "@/services/assistantServices";
import { useQuery } from "@tanstack/react-query";

export const ASSISTANT_SETTINGS_KEY = ["assistant-settings"];

/** Super admin only: the server refuses everyone else. */
export const useAssistantSettings = (enabled: boolean) =>
  useQuery({
    queryKey: ASSISTANT_SETTINGS_KEY,
    queryFn: getAssistantSettings,
    enabled,
    refetchOnWindowFocus: false,
  });

/** Shared with the gear button, which loads it before the window opens. */
export const assistantUsageQuery = (days: number) => ({
  queryKey: ["assistant-usage", days],
  queryFn: () => getAssistantUsage(days),
});

export const assistantModelsKey = (keyEnding: string | undefined) => ["assistant-models", keyEnding];

/** `keyEnding` is in the query key: another API key can have other models. */
export const useAssistantModels = (keyEnding: string | undefined) =>
  useQuery({
    queryKey: assistantModelsKey(keyEnding),
    queryFn: () => getAssistantModels(),
    enabled: Boolean(keyEnding),
    staleTime: 5 * 60_000,
    retry: false,
    refetchOnWindowFocus: false,
  });

/** The shop's figures on an empty chat; read again each time one opens. */
export const useAssistantOverview = () =>
  useQuery({
    queryKey: ["assistant-overview"],
    queryFn: getAssistantOverview,
    staleTime: 30_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });

export const ASSISTANT_PERSONAL_KEY = ["assistant-personal"];

/** The signed-in admin's own preferences and what Advance AI noted about them. */
export const useAssistantPersonal = () =>
  useQuery({
    queryKey: ASSISTANT_PERSONAL_KEY,
    queryFn: getAssistantPersonal,
    refetchOnWindowFocus: false,
  });
