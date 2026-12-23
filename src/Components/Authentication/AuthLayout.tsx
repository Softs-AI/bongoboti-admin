import logo from "@/images/bongoboti_logo.png";
import logoWhite from "@/images/logo-white.png";
import { ReactNode } from "react";

/* Quatrefoil weave motif, drawn as hairlines on the brand panel. */
const MotifPattern = () => (
  <svg
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 size-full text-white/10"
  >
    <defs>
      <pattern
        id="login-motif"
        width="86"
        height="86"
        patternUnits="userSpaceOnUse"
      >
        <g fill="none" stroke="currentColor">
          <circle cx="0" cy="0" r="60" />
          <circle cx="86" cy="0" r="60" />
          <circle cx="0" cy="86" r="60" />
          <circle cx="86" cy="86" r="60" />
        </g>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#login-motif)" />
  </svg>
);

/** Brand panel beside one narrow form: login and password reset. */
const AuthLayout = ({ children }: { children: ReactNode }) => (
  <main className="grid min-h-dvh w-full bg-white lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
    <section className="relative hidden flex-col justify-between overflow-hidden bg-brand-700 p-12 lg:flex">
      <MotifPattern />
      <img
        src={logoWhite}
        alt="Bongoboti"
        className="relative h-12 w-auto self-start object-contain"
      />
      <p className="relative max-w-xs text-2xl leading-8 font-semibold tracking-tight text-balance text-white">
        Your sarees, orders and customers in one place.
      </p>
    </section>

    <section className="flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-[360px]">
        <img
          src={logo}
          alt="Bongoboti"
          className="mb-10 h-10 w-auto object-contain lg:hidden"
        />

        {children}
      </div>
    </section>
  </main>
);

export default AuthLayout;
