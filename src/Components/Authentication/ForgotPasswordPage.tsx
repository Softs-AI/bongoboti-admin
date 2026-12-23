import {
  fieldHelperClass,
  fieldLabelClass,
  getFieldClass,
} from "@/Components/ReusableComponents/formFieldStyles";
import { Button } from "@/Components/ui";
import { BASE_URL_ADMIN } from "@/environment/environment";
import { ROUTES } from "@/Routes";
import { getApiErrorMessage } from "@/utils/apiError";
import axios from "axios";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { FiAlertCircle } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "./AuthLayout";

const MIN_PASSWORD_LENGTH = 8;
const inputClass = getFieldClass(
  false,
  "not-[textarea]:h-10 px-3 max-sm:text-base",
);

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
      <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
        Reset your password
      </h1>
      <p className="mt-1 text-sm text-gray-500">
        {isCodeStep
          ? "If the account exists, a 6-digit code was sent to its phone number. It works for 10 minutes."
          : "We send a code to the phone number saved on your admin account."}
      </p>

      <form
        className="mt-8 flex flex-col gap-4"
        onSubmit={isCodeStep ? handleReset : handleSendCode}
      >
        {isCodeStep ? (
          <>
            <div>
              <label htmlFor="otp" className={fieldLabelClass}>
                Code
              </label>
              <input
                id="otp"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={otp}
                className={inputClass}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              />
            </div>
            <div>
              <label htmlFor="new-password" className={fieldLabelClass}>
                New password
              </label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                aria-describedby="new-password-hint"
                value={password}
                className={inputClass}
                onChange={(e) => setPassword(e.target.value)}
              />
              <p id="new-password-hint" className={fieldHelperClass}>
                At least {MIN_PASSWORD_LENGTH} characters.
              </p>
            </div>
            <div>
              <label htmlFor="confirm-password" className={fieldLabelClass}>
                Repeat new password
              </label>
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                className={inputClass}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </>
        ) : (
          <div>
            <label htmlFor="login" className={fieldLabelClass}>
              Username, email or phone number
            </label>
            <input
              id="login"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              value={login}
              className={inputClass}
              onChange={(e) => setLogin(e.target.value)}
            />
          </div>
        )}

        {error ? (
          <p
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
          loading={isSubmitting}
          disabled={
            isSubmitting ||
            (isCodeStep
              ? otp.length !== 6 || !password || !confirmPassword
              : !login.trim())
          }
          className="mt-2 h-10 w-full"
        >
          {isCodeStep ? "Change password" : "Send code"}
        </Button>

        {isCodeStep ? (
          <button
            type="button"
            onClick={() => {
              setStep("account");
              setOtp("");
              setError("");
            }}
            className="self-center rounded text-xs text-gray-500 hover:text-gray-900"
          >
            Didn’t get a code? Start again
          </button>
        ) : null}
        <Link
          to={ROUTES.LOG_IN}
          className="self-center rounded text-xs text-gray-500 hover:text-gray-900"
        >
          Back to log in
        </Link>
      </form>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
