import { useEffect, useState } from "react";
import { FiClock, FiLogOut } from "react-icons/fi";

const decodeJwt = (token: string): { exp: number } | null => {
  try {
    const payloadBase64 = token.split(".")[1];
    const payloadJson = atob(payloadBase64);
    const payload = JSON.parse(payloadJson);
    return { exp: payload.exp };
  } catch (error) {
    console.error("Invalid token:", error);
    return null;
  }
};

const LogoutSection = ({
  accessToken,
  logOut,
  collapsed = false,
}: {
  accessToken: string;
  logOut: () => void;
  collapsed?: boolean;
}) => {
  const [remainingTime, setRemainingTime] = useState<string>("");
  const [remainingTimeInSeconds, setRemainingTimeInSeconds] =
    useState<number>();

  useEffect(() => {
    if (!accessToken) return;

    const decoded = decodeJwt(accessToken);
    if (!decoded) return;

    const tick = () => {
      const now = Math.floor(Date.now() / 1000);
      const remainingSeconds = decoded.exp - now;

      if (remainingSeconds <= 0) {
        setRemainingTime("Expired");
        clearInterval(interval);
        logOut();
        return;
      }

      setRemainingTimeInSeconds(remainingSeconds);
      const hours = Math.floor(remainingSeconds / 3600);
      const minutes = Math.floor((remainingSeconds % 3600) / 60);
      const seconds = remainingSeconds % 60;

      const pad = (value: number) => value.toString().padStart(2, "0");
      setRemainingTime(
        hours > 0 ? `${hours}h ${pad(minutes)}m` : `${minutes}:${pad(seconds)}`,
      );
    };
    const interval = setInterval(tick, 1000);
    // Now as well, so the time does not pop in a second after the page.
    if (decoded.exp > Date.now() / 1000) tick();

    return () => clearInterval(interval);
  }, [accessToken, logOut]);

  const isUrgent =
    remainingTimeInSeconds !== undefined && remainingTimeInSeconds < 600;
  const isSoon =
    remainingTimeInSeconds !== undefined && remainingTimeInSeconds < 3600;
  const tone = isUrgent
    ? "bg-red-600 text-white"
    : isSoon
      ? "bg-amber-300 text-amber-950"
      : "text-white/65";
  const session =
    remainingTime === "Expired"
      ? "Session expired"
      : `Session ${remainingTime}`;

  if (collapsed) {
    return (
      <div className="flex shrink-0 flex-col items-center gap-1 border-t border-white/10 py-2">
        {remainingTime ? (
          <span
            title={`${session} left, then you are logged out automatically`}
            className={`rounded px-1 text-2xs whitespace-nowrap tabular-nums ${tone}`}
          >
            {remainingTime}
          </span>
        ) : null}
        <button
          type="button"
          onClick={logOut}
          aria-label="Log out"
          title="Log out"
          className="inline-flex size-10 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:-outline-offset-2 focus-visible:outline-white"
        >
          <FiLogOut aria-hidden className="size-4.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="relative shrink-0 px-3 pt-1 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="flex h-11 items-center justify-between gap-2 rounded-lg bg-brand-900/35 pr-1 pl-2 ring-1 ring-white/12 ring-inset">
        <span
          title="Time left before you are logged out automatically"
          className={`inline-flex min-w-0 items-center gap-2 rounded-md px-1.5 py-1 text-xs whitespace-nowrap tabular-nums ${tone}`}
        >
          {remainingTime ? (
            <>
              <FiClock aria-hidden className="size-3.5 shrink-0" />
              {session}
            </>
          ) : null}
        </span>
        <button
          type="button"
          onClick={logOut}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:-outline-offset-2 focus-visible:outline-white"
        >
          <FiLogOut aria-hidden className="size-3.5" />
          Log out
        </button>
      </div>
    </div>
  );
};

export default LogoutSection;
