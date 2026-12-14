import { useEffect, useState } from "react";
import { TbLogout } from "react-icons/tb";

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
}: {
  accessToken: string;
  logOut: () => void;
}) => {
  const [remainingTime, setRemainingTime] = useState<string>("");
  const [remainingTimeInSeconds, setRemainingTimeInSeconds] =
    useState<number>();

  useEffect(() => {
    if (!accessToken) return;

    const decoded = decodeJwt(accessToken);
    if (!decoded) return;

    const interval = setInterval(() => {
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

      setRemainingTime(
        `${hours.toString().padStart(2, "0")}:${minutes
          .toString()
          .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`,
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [accessToken, logOut]);

  return (
    <div className="bg-primary absolute bottom-0 w-full left-0 px-2">
      <div
        className={`mt-2 bg-white text-center ${
          remainingTimeInSeconds !== undefined
            ? remainingTimeInSeconds < 600
              ? "blink text-red-500"
              : remainingTimeInSeconds < 3600
                ? "text-orange-600"
                : "text-green-600"
            : ""
        }`}
      >
        {remainingTime && (
          <p className="text-[12px] font-bold">
            Automatic Logout {remainingTime}
          </p>
        )}
      </div>
      <button
        className="mt-4 flex w-full items-center justify-center gap-2 bg-white p-2 text-sm text-black"
        onClick={logOut}
      >
        <TbLogout />
        <span>Log out</span>
      </button>
    </div>
  );
};

export default LogoutSection;
