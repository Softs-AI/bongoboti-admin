import { EmptyState, IconButton } from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { useContext, useState } from "react";
import { FiMessageSquare, FiSettings } from "react-icons/fi";
import { useSearchParams } from "react-router-dom";
import AiResultsLine from "./AiResultsLine";
import ConversationList from "./ConversationList";
import ConversationView from "./ConversationView";
import MessengerSettingsDialog from "./MessengerSettingsDialog";
import { useMessengerRefresh } from "./messengerUtils";

/** Messages to the Facebook Page: what the AI answered, and where a person is needed. */
const MessengerInbox = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const [params, setParams] = useSearchParams();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const selected = params.get("conversation") ?? "";
  useMessengerRefresh();

  const open = (id: string) => setParams(id ? { conversation: id } : {});

  return (
    <div className="@container flex h-full min-h-[420px] overflow-hidden rounded-lg border border-line bg-surface shadow-panel">
      <aside
        className={`${selected ? "hidden @3xl:flex" : "flex"} w-full shrink-0 flex-col border-line @3xl:w-80 @3xl:border-r`}
      >
        <header className="flex shrink-0 items-center justify-between gap-2 px-4 pt-3">
          <h1 className="m-0 text-base font-semibold text-gray-900">Messenger</h1>
          {userDetails?.role === "super-admin" ? (
            <IconButton label="Messenger settings" onClick={() => setSettingsOpen(true)}>
              <FiSettings className="size-4" />
            </IconButton>
          ) : null}
        </header>
        <AiResultsLine />
        <ConversationList selected={selected} onSelect={open} />
      </aside>
      <section
        aria-label="Conversation"
        className={`${selected ? "flex" : "hidden @3xl:flex"} min-w-0 flex-1 flex-col bg-canvas`}
      >
        {selected ? (
          <ConversationView key={selected} id={selected} onBack={() => open("")} />
        ) : (
          <EmptyState className="m-auto px-6 py-10" icon={<FiMessageSquare />} title="Choose a conversation" />
        )}
      </section>
      {settingsOpen ? <MessengerSettingsDialog onClose={() => setSettingsOpen(false)} /> : null}
    </div>
  );
};

export default MessengerInbox;
