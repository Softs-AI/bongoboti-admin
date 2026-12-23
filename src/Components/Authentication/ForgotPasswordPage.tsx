import {
  Alert,
  Button,
  OtpField,
  PasswordField,
  TextField,
} from "@/Components/ui";
import { BASE_URL_ADMIN } from "@/environment/environment";
import { ROUTES } from "@/Routes";
import { getApiErrorMessage } from "@/utils/apiError";
import axios from "axios";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "./AuthLayout";

const MIN_PASSWORD_LENGTH = 8;

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<"account" | "code">("account");
  const [login, setLogin] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (work: () => Promise<void>, fallback: string) => {
    setError("");
    setIsSubmitting(true);
    try {
      await work();
    } catch (caught) {
      setError(getApiErrorMessage(caught, fallback));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendCode = (event: FormEvent) => {
    event.preventDefault();
    submit(async () => {
      await axios.post(`${BASE_URL_ADMIN}/admin/forgot-password/send-otp`, {
        login: login.trim(),
      });
      setStep("code");
    }, "The code could not be sent. Try again.");
  };

  const handleReset = (event: FormEvent) => {
    event.preventDefault();
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirmPassword) {
      setError("The two passwords do not match.");
      return;
    }
    submit(async () => {
      await axios.post(`${BASE_URL_ADMIN}/admin/forgot-password/reset`, {
        login: login.trim(),
        otp,
        newPassword: password,
      });
      toast.success("Password changed. Log in with the new one.");
      navigate(ROUTES.LOG_IN);
    }, "The password could not be changed. Try again.");
  };

  const isCodeStep = step === "code";

  return (
    <AuthLayout>
      <h1 className="text-title font-semibold text-gray-900">
        Reset your password
      </h1>
      <p className="mt-1 text-sm text-gray-500">
        {isCodeStep
          ? "If the account exists, a 6-digit code was sent to its phone number. It works for 10 minutes."
          : "We send a code to the phone number saved on your admin account."}
      </p>

      <form
        className="mt-8 flex flex-col gap-5"
        onSubmit={isCodeStep ? handleReset : handleSendCode}
      >
        {isCodeStep ? (
          <>
            <OtpField label="Code" value={otp} onChange={setOtp} autoFocus />
            <PasswordField
              label="New password"
              size="lg"
              autoComplete="new-password"
              helper={`At least ${MIN_PASSWORD_LENGTH} characters.`}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <PasswordField
              label="Repeat new password"
              size="lg"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </>
        ) : (
          <TextField
            label="Username, email or phone number"
            size="lg"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={login}
            onChange={(event) => setLogin(event.target.value)}
          />
        )}

        {error ? <Alert tone="danger">{error}</Alert> : null}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={isSubmitting}
          disabled={
            isSubmitting ||
            (isCodeStep
              ? otp.length !== 6 || !password || !confirmPassword
              : !login.trim())
          }
          className="w-full"
        >
          {isCodeStep ? "Change password" : "Send code"}
        </Button>

        {isCodeStep ? (
          <Button
            variant="ghost"
            size="sm"
            className="self-center"
            onClick={() => {
              setStep("account");
              setOtp("");
              setError("");
            }}
          >
            Didn’t get a code? Start again
          </Button>
        ) : null}
        <Link
          to={ROUTES.LOG_IN}
          className="self-center rounded-sm text-ui text-gray-500 transition-colors duration-150 hover:text-gray-900"
        >
          Back to log in
        </Link>
      </form>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
