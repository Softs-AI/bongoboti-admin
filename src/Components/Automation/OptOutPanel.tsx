import { Button, EmptyState, ErrorState, formatDayTime, IconButton, Panel, Skeleton, TextField } from "@/Components/ui";
import { addOptOut, AUTOMATION_KEY, listOptOuts, removeOptOut } from "@/services/automationServices";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiTrash2 } from "react-icons/fi";
import { errorText } from "../Assistant/settings/errorText";

const KEY = [AUTOMATION_KEY, "opt-outs"];

/** Phone numbers that get no reminders. */
const OptOutPanel = () => {
  const queryClient = useQueryClient();
  const [phone, setPhone] = useState("");
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: KEY, queryFn: listOptOuts });
  const refresh = () => queryClient.invalidateQueries({ queryKey: KEY });
  const onError = (cause: unknown) => void toast.error(errorText(cause));
  const add = useMutation({
    mutationFn: addOptOut,
    onSuccess: () => {
      setPhone("");
      return refresh();
    },
    onError,
  });
  const remove = useMutation({ mutationFn: removeOptOut, onSuccess: refresh, onError });

  return (
    <Panel
      title="Customers who want no reminders"
      description="They get no messages about unfinished orders, quiet chats or stock, and none a day or more after an order, such as a review request. News of their own orders still goes out."
    >
      <form
        className="flex max-w-md items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (phone.trim()) add.mutate(phone.trim());
        }}
      >
        <TextField
          className="min-w-0 flex-1"
          label="Mobile number"
          type="tel"
          placeholder="01712345678"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
        />
        <Button type="submit" disabled={!phone.trim()} loading={add.isLoading}>
          Add number
        </Button>
      </form>
      {isLoading ? (
        <Skeleton className="mt-4 h-16 w-full" />
      ) : isError ? (
        <ErrorState message="The numbers could not be loaded." onRetry={() => void refetch()} />
      ) : data?.length ? (
        <ul className="m-0 mt-4 max-h-80 list-none divide-y divide-line overflow-y-auto p-0">
          {data.map((entry) => (
            <li key={entry._id} className="m-0 flex items-center gap-3 py-2">
              <span className="text-ui font-medium text-gray-900 tabular-nums">{entry.phone}</span>
              <span className="min-w-0 flex-1 truncate text-xs text-gray-500">
                {entry.by}, {formatDayTime(entry.createdAt)}
              </span>
              <IconButton label={`Remove ${entry.phone}`} disabled={remove.isLoading} onClick={() => remove.mutate(entry._id)}>
                <FiTrash2 aria-hidden className="size-4" />
              </IconButton>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="Nobody yet" />
      )}
    </Panel>
  );
};

export default OptOutPanel;
