import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { BASE_URL_ADMIN } from "@/environment/environment";
import logo from "@/images/bongoboti_logo.png";
import logoWhite from "@/images/logo-white.png";
import { ROUTES } from "@/Routes";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import Cookies from "js-cookie";
import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa";
import { FiAlertCircle, FiLock, FiUser } from "react-icons/fi";
import { getClientDeviceInfo } from "@/utils/clientDeviceInfo";
import { useLocation, useNavigate } from "react-router-dom";

/* Quatrefoil corner pattern: white circles on a grid, brand colour showing
   through the gaps as four-point stars (mirrors the reference artwork). */
const CirclePattern = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 300 300"
    className={className}
    aria-hidden="true"
    fill="none"
  >
    {[0, 1, 2, 3].flatMap((row) =>
      [0, 1, 2, 3].map((col) => (
        <circle
          key={`${row}-${col}`}
          cx={col * 86}
          cy={row * 86}
          r={60}
          fill="white"
          stroke="#8a1538"
          strokeOpacity={0.18}
          strokeWidth={1.5}
        />
      )),
    )}
  </svg>
);

const LoginPageOverview = () => {
  const { setUserDetails, userDetails }: ContextDataType =
    useContext(DataContext);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [error, setError] = useState("");
  const redirectUrl = searchParams.get("redirect") || "";
  const [showPassword, setShowPassword] = useState<boolean>(false);

  useEffect(() => {
    if (userDetails?.name) {
      navigate(
        userDetails?.role === "collaborator"
          ? ROUTES.AFFILIATE.HOME
          : userDetails?.role === "biller"
            ? ROUTES.ORDERS.HOME
            : ROUTES.HOME,
      );
    }
  }, [userDetails]);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setError("");

    try {
      const deviceInfo = getClientDeviceInfo();
      const isVerified = await axios.post(
        `${BASE_URL_ADMIN}/admin/verify-admin`,
        {
          email: username,
          password: password,
          deviceName: deviceInfo.deviceName,
          browser: deviceInfo.browser,
        },
      );

      if (!isVerified?.data?.token) {
        throw new Error("Invalid username or password");
      }

      Cookies.set("GMK-ADMIN", isVerified.data.token, { expires: 1 });
      setUserDetails(isVerified?.data?.userData);
      queryClient.invalidateQueries();
      navigate(
        redirectUrl
          ? redirectUrl
          : isVerified?.data?.userData === "collaborator"
            ? ROUTES.AFFILIATE.HOME
            : isVerified?.data?.userData === "biller"
              ? ROUTES.ORDERS.HOME
              : ROUTES.HOME,
      );
    } catch (caught: any) {
      // Surface what the server actually said instead of a generic string.
      const message =
        caught?.response?.data?.message ||
        caught?.message ||
        "Invalid username or password";
      setError(message);
      toast.error(message);
      setIsLoggingIn(false);
    }
  };

  const isSubmitDisabled = isLoggingIn || !username.trim() || !password;

  const scriptFont =
    "font-['Great_Vibes','Allura','Snell_Roundhand','Brush_Script_MT',cursive]";

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#8a1538] px-4 py-10 sm:px-8">
      {/* corner patterns */}
      <CirclePattern className="pointer-events-none absolute -top-16 -left-16 w-56 sm:w-72" />
      <CirclePattern className="pointer-events-none absolute -right-16 -bottom-16 w-56 sm:w-72" />

      <div className="relative z-10 grid w-full max-w-6xl overflow-hidden rounded-3xl bg-white shadow-[0_40px_80px_-24px_rgba(45, 22, 28,0.55)] lg:min-h-[620px] lg:grid-cols-2">
        {/* ----------------------------- brand panel ----------------------------- */}
        <div className="relative hidden flex-col items-center overflow-hidden bg-gradient-to-b from-[#3d1922] via-[#6b1030] to-[#e72959] px-10 pt-14 text-center lg:flex">
          {/* sunlit glow */}
          <span className="pointer-events-none absolute top-[38%] left-1/2 size-[26rem] -translate-x-1/2 rounded-full bg-[#f3b6c6]/45 blur-3xl" />
          <span className="pointer-events-none absolute top-[46%] left-1/2 size-40 -translate-x-1/2 rounded-full bg-[#f5d9e0]/70 blur-2xl" />

          <img
            src={logoWhite}
            alt="Bongoboti"
            className="relative h-14 w-auto object-contain"
          />
          <p
            className={`${scriptFont} relative mt-3 text-4xl text-[#f3b6c6]`}
          >
            Bongoboti Dashboard
          </p>
          <p className="relative mt-3 max-w-sm text-sm leading-relaxed text-white/85">
            Manage your sarees, orders and customers — everything your shop needs, in one place.
          </p>

          <div className="relative mt-auto mb-24 flex w-full items-center justify-center">
            <span className="rounded-full border border-white/25 bg-white/10 px-5 py-2 text-xs font-semibold tracking-[0.25em] text-white/90 uppercase">
              Dhakai · Tangail · Benarasi
            </span>
          </div>
        </div>

        {/* ------------------------------- form panel ------------------------------ */}
        <div className="relative flex flex-col items-center justify-center overflow-hidden px-6 pt-14 pb-40 sm:px-12">
          {/* sparkle travelling along a dotted path */}
          <svg
            viewBox="0 0 260 90"
            className="pointer-events-none absolute top-6 right-0 w-48 sm:w-64"
            aria-hidden="true"
          >
            <path
              d="M40 60 C 100 10, 200 0, 260 70"
              fill="none"
              stroke="#8a1538"
              strokeWidth="2"
              strokeDasharray="3 6"
              strokeLinecap="round"
            />
            <path
              d="M30 48 L34 60 L46 64 L34 68 L30 80 L26 68 L14 64 L26 60 Z"
              fill="#8a1538"
            />
            <circle cx="52" cy="46" r="3" fill="#f3b6c6" />
          </svg>

          <img
            src={logo}
            alt="Bongoboti"
            className="mb-6 h-10 w-auto object-contain lg:hidden"
          />

          <h1 className="text-5xl font-extrabold tracking-tight text-[#8a1538] sm:text-6xl">
            Welcome
          </h1>
          <p className="mt-2 text-sm text-gray-500">Login with Username</p>

          <form
            className="mt-10 flex w-full max-w-sm flex-col"
            onSubmit={handleSubmit}
          >
            {/* notched-outline field */}
            <div className="relative rounded-lg border border-[#8a1538]/70 transition focus-within:border-[#8a1538] focus-within:ring-2 focus-within:ring-[#8a1538]/15">
              <label
                htmlFor="username"
                className="absolute -top-2 left-4 bg-white px-1.5 text-[11px] font-semibold text-[#8a1538]"
              >
                Username
              </label>
              <FiUser className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-[#2d161c]" />
              <input
                type="text"
                id="username"
                autoComplete="username"
                placeholder="Enter your username"
                value={username}
                className="w-full rounded-lg border-0 bg-transparent py-4 pr-4 pl-12 text-sm text-gray-800 outline-none placeholder:text-gray-400 focus:ring-0"
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (error) setError("");
                }}
              />
            </div>

            <div className="relative mt-7 rounded-lg border border-[#8a1538]/70 transition focus-within:border-[#8a1538] focus-within:ring-2 focus-within:ring-[#8a1538]/15">
              <label
                htmlFor="password"
                className="absolute -top-2 left-4 bg-white px-1.5 text-[11px] font-semibold text-[#8a1538]"
              >
                Password
              </label>
              <FiLock className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-[#2d161c]" />
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                className="w-full rounded-lg border-0 bg-transparent py-4 pr-12 pl-12 text-sm text-gray-800 outline-none placeholder:text-gray-400 focus:ring-0"
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError("");
                }}
              />
              <button
                type="button"
                className="absolute top-1/2 right-4 flex -translate-y-1/2 cursor-pointer items-center text-gray-400 transition hover:text-[#8a1538]"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <FaRegEyeSlash /> : <FaRegEye />}
              </button>
            </div>

            <a
              href="#"
              className="mt-3 self-end text-xs text-gray-500 transition hover:text-[#8a1538]"
            >
              Forgot your password?
            </a>

            {error ? (
              <p
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 ring-1 ring-rose-200 ring-inset"
              >
                <FiAlertCircle className="mt-px size-3.5 shrink-0" />
                {error}
              </p>
            ) : null}

            <button
              disabled={isSubmitDisabled}
              type="submit"
              className="mt-8 flex min-w-36 cursor-pointer items-center justify-center gap-2 self-center rounded-lg bg-[#8a1538] px-10 py-3.5 text-sm font-semibold tracking-wider text-white uppercase shadow-[0_12px_24px_-8px_rgba(138, 21, 56,0.7)] transition hover:bg-[#850f2c] disabled:cursor-not-allowed disabled:bg-[#d7adb7] disabled:shadow-none"
            >
              {isLoggingIn ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Signing in
                </>
              ) : (
                "Login"
              )}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
};

export default LoginPageOverview;
