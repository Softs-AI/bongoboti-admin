import { Button, Drawer, EmptyState, formatDayTime, IconButton, SelectField, Switch, TextAreaField } from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import {
  addMessengerNote,
  deleteMessengerNote,
  getInboxTeam,
  MESSENGER_KEY,
  updateMessengerHandling,
} from "@/services/messengerServices";
import { MessengerConversation } from "@/Types/messengerTypes";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useContext, useState } from "react";
import toast from "react-hot-toast";
import { FiTrash2 } from "react-icons/fi";
import { errorText } from "../Assistant/settings/errorText";
import { customerName } from "./messengerUtils";

const MAX_NOTE = 1000;

/** Who looks after a customer, how urgent it is, and what staff noted. */
const Handling = ({ conversation }: { conversation: MessengerConversation }) => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const { _id: id, assignedTo, notes = [] } = conversation;

  const team = useQuery({ queryKey: ["messenger-team"], queryFn: getInboxTeam, staleTime: 5 * 60_000 });
  const people = (team.data ?? []).map((person) => ({ value: person.id, label: person.name }));
  // Somebody who left the team still shows, as the customer is still theirs.
  if (assignedTo && !people.some((person) => person.value === assignedTo.id)) people.push({ value: assignedTo.id, label: assignedTo.name });

  const options = {
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [MESSENGER_KEY] }),
    onError: (cause: unknown) => void toast.error(errorText(cause)),
  };
  const save = useMutation({ mutationFn: updateMessengerHandling, ...options });
  const add = useMutation({
    mutationFn: addMessengerNote,
    ...options,
    onSuccess: () => {
      setText("");
      return options.onSuccess();
    },
  });
  const remove = useMutation({ mutationFn: deleteMessengerNote, ...options });

  return (
    <div className="space-y-6">
      <div className="space-y-5">
        <SelectField
          label="Looks after this customer"
          value={assignedTo?.id ?? ""}
          options={[{ value: "", label: "Nobody" }, ...people]}
          error={team.isError ? "The team could not be loaded." : undefined}
          disabled={save.isLoading || team.isLoading}
          onChange={(event) => save.mutate({ id, assignedTo: event.target.value || null })}
        />
        <Switch
          label="Urgent"
          description="Stays on top of the list."
          checked={Boolean(conversation.urgent)}
          disabled={save.isLoading}
          onChange={(urgent) => save.mutate({ id, urgent })}
        />
        <Switch
          label="No automatic follow-ups"
          description="Automation rules send no marketing messages here. Order updates still go out."
          checked={Boolean(conversation.noFollowUps)}
          disabled={save.isLoading}
          onChange={(noFollowUps) => save.mutate({ id, noFollowUps })}
        />
      </div>

      <section className="border-t border-line pt-5">
        <TextAreaField
          label="Notes for the team"
          helper="The customer and the AI do not see these."
          rows={3}
          maxLength={MAX_NOTE}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <div className="mt-2 flex justify-end">
          <Button variant="primary" disabled={!text.trim()} loading={add.isLoading} onClick={() => add.mutate({ id, text: text.trim() })}>
            Add note
          </Button>
        </div>
        {notes.length ? (
          <ul className="m-0 mt-4 list-none divide-y divide-line p-0">
            {[...notes].reverse().map((note) => (
              <li key={note._id} className="m-0 flex items-start gap-2 py-3">
                <div className="min-w-0 flex-1">
                  <p className="m-0 text-ui wrap-anywhere whitespace-pre-line text-gray-900">{note.text}</p>
                  <p className="m-0 mt-1 text-xs text-gray-500">
                    {note.by}, {formatDayTime(note.at)}
                  </p>
                </div>
                {userDetails?.role === "super-admin" || note.byId === userDetails?._id ? (
                  <IconButton
                    label="Delete note"
                    disabled={remove.isLoading}
                    onClick={() => remove.mutate({ id, noteId: note._id })}
                  >
                    <FiTrash2 aria-hidden className="size-4" />
                  </IconButton>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No notes yet" />
        )}
      </section>
    </div>
  );
};

const ConversationHandling = ({
  conversation,
  open,
  onClose,
}: {
  conversation: MessengerConversation;
  open: boolean;
  onClose: () => void;
}) => (
  <Drawer open={open} onClose={onClose} title="Person and notes" description={customerName(conversation)}>
    <Handling key={conversation._id} conversation={conversation} />
  </Drawer>
);

export default ConversationHandling;
