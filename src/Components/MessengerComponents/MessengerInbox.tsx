import { Button, EmptyState, IconButton } from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { ROUTES } from "@/Routes";
import { useContext, useState } from "react";
import { FiBarChart2, FiMessageSquare, FiSettings } from "react-icons/fi";
import { useNavigate, useSearchParams } from "react-router-dom";
import AiResultsLine from "./AiResultsLine";
import ConversationList from "./ConversationList";
import ConversationView from "./ConversationView";
import MessengerSettingsDialog from "./MessengerSettingsDialog";
import { useMessengerRefresh } from "./messengerUtils";

/** Messages to the Facebook Page: what the AI answered, and where a person is needed. */
const MessengerInbox = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const selected = params.get("conversation") ?? "";
  // Keep in step with REPORT_ROLES in the backend's AdminMessengerController.
  const canSeeReport = ["super-admin", "admin"].includes(userDetails?.role ?? "");
  useMessengerRefresh();

  const open = (id: string) => setParams(id ? { conversation: id } : {});

  return (
    // On a phone it fills the page area edge to edge, like a chat app.
    <div className="@container flex h-full min-h-[420px] overflow-hidden rounded-lg border border-line bg-canvas shadow-panel max-sm:absolute max-sm:inset-0 max-sm:min-h-0 max-sm:rounded-none max-sm:border-0">
      <aside
        aria-label="Conversations"
        className={`${selected ? "hidden @3xl:flex" : "flex"} w-full shrink-0 flex-col border-line bg-surface @3xl:w-80 @3xl:border-r`}
      >
        <header className="flex shrink-0 items-center justify-between gap-2 px-3 pt-3">
          <h1 className="m-0 text-base font-semibold text-gray-900">Messenger</h1>
          <div className="flex items-center gap-1">
            {canSeeReport ? (
              <Button
                size="sm"
                icon={<FiBarChart2 aria-hidden className="size-3.5" />}
                onClick={() => navigate(ROUTES.MESSENGER_REPORT)}
              >
                Report
              </Button>
            ) : null}
            {userDetails?.role === "super-admin" ? (
              <IconButton label="Messenger settings" onClick={() => setSettingsOpen(true)}>
                <FiSettings className="size-4" />
              </IconButton>
            ) : null}
          </div>
        </header>
        <AiResultsLine />
        <ConversationList selected={selected} onSelect={open} />
      </aside>
      <section
        aria-label="Conversation"
        className={`${selected ? "flex" : "hidden @3xl:flex"} min-w-0 flex-1 flex-col`}
      >
        {selected ? (
          <ConversationView key={selected} id={selected} onBack={() => open("")} />
        ) : (
          <EmptyState
            className="m-auto px-6 py-10"
            icon={<FiMessageSquare />}
            title="Choose a conversation"
            message="Pick a customer from the list to read the messages and reply."
          />
        )}
      </section>
      {settingsOpen ? <MessengerSettingsDialog onClose={() => setSettingsOpen(false)} /> : null}
    </div>
  );
};

export default MessengerInbox;
