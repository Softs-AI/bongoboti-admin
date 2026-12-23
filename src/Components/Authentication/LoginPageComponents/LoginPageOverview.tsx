import { Alert, Button, PasswordField, TextField } from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { BASE_URL_ADMIN } from "@/environment/environment";
import { ROUTES } from "@/Routes";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import Cookies from "js-cookie";
import { FormEvent, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@/utils/apiError";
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
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `navigate` changes on every route
  }, [userDetails]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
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
    } catch (caught) {
      // Surface what the server actually said instead of a generic string.
      const message = getApiErrorMessage(
        caught,
        (caught as Error)?.message || "Invalid username or password",
      );
      setError(message);
      toast.error(message);
      setIsLoggingIn(false);
    }
  };

  const isSubmitDisabled = isLoggingIn || !username.trim() || !password;

  return (
    <AuthLayout>
      <h1 className="text-title font-semibold text-gray-900">
        Log in to the admin panel
      </h1>
      <p className="mt-1 text-sm text-gray-500">
        Use the username and password you were given.
      </p>

      <form className="mt-8 flex flex-col gap-5" onSubmit={handleSubmit}>
        <TextField
          label="Username"
          size="lg"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="Enter your username"
          value={username}
          onChange={(event) => {
            setUsername(event.target.value);
            if (error) setError("");
          }}
        />
        <PasswordField
          label="Password"
          size="lg"
          placeholder="Enter your password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (error) setError("");
          }}
        />

        {error ? <Alert tone="danger">{error}</Alert> : null}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={isSubmitDisabled}
          loading={isLoggingIn}
          className="w-full"
        >
          {isLoggingIn ? "Logging in…" : "Log in"}
        </Button>

        <Link
          to={ROUTES.FORGOT_PASSWORD}
          className="self-center rounded-sm text-ui text-gray-500 transition-colors duration-150 hover:text-gray-900"
        >
          Forgot your password?
        </Link>
      </form>
    </AuthLayout>
  );
};

export default LoginPageOverview;
