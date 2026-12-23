import { IconButton } from "@/Components/ui";
import { assistantUsageQuery } from "@/hooks/useAssistantSettings";
import { useQueryClient } from "@tanstack/react-query";
import { useImperativeHandle, useState, type Ref } from "react";
import { FiSettings } from "react-icons/fi";
import AssistantSettingsDialog, { type SettingsSection } from "./AssistantSettingsDialog";

export interface AssistantSettingsHandle {
  open: (section: SettingsSection) => void;
}

/**
 * The gear and the window it opens. The open state lives here, not in the page:
 * there it would draw every message of the chat again each time.
 */
const AssistantSettingsButton = ({ isSuperAdmin, ref }: { isSuperAdmin: boolean; ref?: Ref<AssistantSettingsHandle> }) => {
  const queryClient = useQueryClient();
  const [section, setSection] = useState<SettingsSection | null>(null);
  useImperativeHandle(ref, () => ({ open: setSection }), []);

  /** The window opens on Usage: with this its figures are usually there already. */
  const preloadUsage = () => {
    if (isSuperAdmin) void queryClient.prefetchQuery({ ...assistantUsageQuery(7), staleTime: 30_000 });
  };

  return (
    <>
      <IconButton
        label="Dalal Chat settings"
        onPointerEnter={preloadUsage}
        onFocus={preloadUsage}
        onClick={() => setSection(isSuperAdmin ? "usage" : "personal")}
      >
        <FiSettings className="size-4" />
      </IconButton>
      {section ? (
        <AssistantSettingsDialog isSuperAdmin={isSuperAdmin} initialSection={section} onClose={() => setSection(null)} />
      ) : null}
    </>
  );
};

export default AssistantSettingsButton;
