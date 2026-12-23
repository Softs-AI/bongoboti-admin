import {
  fieldLabelClass,
  getFieldClass,
} from "@/Components/ReusableComponents/formFieldStyles";
import { Button, IconButton } from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { BASE_URL_ADMIN } from "@/environment/environment";
import { ROUTES } from "@/Routes";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import Cookies from "js-cookie";
import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiAlertCircle, FiEye, FiEyeOff } from "react-icons/fi";
import { getClientDeviceInfo } from "@/utils/clientDeviceInfo";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../AuthLayout";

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
          : isVerified?.data?.userData?.role === "collaborator"
            ? ROUTES.AFFILIATE.HOME
            : isVerified?.data?.userData?.role === "biller"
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

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
        Log in to the admin panel
      </h1>
      <p className="mt-1 text-sm text-gray-500">
        Use the username and password you were given.
      </p>

      <form className="mt-8 flex flex-col gap-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="username" className={fieldLabelClass}>
            Username
          </label>
          <input
            type="text"
            id="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Enter your username"
            value={username}
            aria-describedby={error ? "login-error" : undefined}
            className={getFieldClass(
              false,
              "not-[textarea]:h-10 px-3 max-sm:text-base",
            )}
            onChange={(e) => {
              setUsername(e.target.value);
              if (error) setError("");
            }}
          />
        </div>

        <div>
          <label htmlFor="password" className={fieldLabelClass}>
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              aria-describedby={error ? "login-error" : undefined}
              className={getFieldClass(
                false,
                "not-[textarea]:h-10 pr-11 pl-3 max-sm:text-base",
              )}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError("");
              }}
            />
            <IconButton
              label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute top-1 right-1"
            >
              {showPassword ? (
                <FiEyeOff aria-hidden className="size-4" />
              ) : (
                <FiEye aria-hidden className="size-4" />
              )}
            </IconButton>
          </div>
        </div>

        {error ? (
          <p
            id="login-error"
            role="alert"
            className="flex items-start gap-2 text-sm text-red-700"
          >
            <FiAlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
            {error}
          </p>
        ) : null}

        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitDisabled}
          loading={isLoggingIn}
          className="mt-2 h-10 w-full"
        >
          {isLoggingIn ? "Logging in…" : "Log in"}
        </Button>

        <Link
          to={ROUTES.FORGOT_PASSWORD}
          className="self-center rounded text-xs text-gray-500 hover:text-gray-900"
        >
          Forgot your password?
        </Link>
      </form>
    </AuthLayout>
  );
};

export default LoginPageOverview;
