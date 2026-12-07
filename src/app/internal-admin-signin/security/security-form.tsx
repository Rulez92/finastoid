"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client"; // adjust to your browser client helper

type Mode = "loading" | "enroll" | "verify" | "done";

export function SecurityForm() {
  const router = useRouter();
  const [supabase] = useState(() => createClient());

  const [mode, setMode] = useState<Mode>("loading");
  const [factorId, setFactorId] = useState("");
  const [qr, setQr] = useState("");
  const [secret, setSecret] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Decide which screen to show from the current session and factors.
  const load = useCallback(async () => {
    const { data: aal } =
      await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    const { data: factors } = await supabase.auth.mfa.listFactors();

    const verified = factors?.totp ?? []; // verified authenticator-app factors only
    if (verified.length === 0) {
      setMode("enroll");
    } else if (aal?.currentLevel !== "aal2") {
      setFactorId(verified[0].id);
      setMode("verify");
    } else {
      setMode("done");
    }
  }, [supabase]);

  useEffect(() => {
    void load();
  }, [load]);

  // Start enrolling a device: remove half-finished factors, then ask for a QR code.
  async function startEnroll() {
    setError(null);
    setBusy(true);
    try {
      const { data: factors } = await supabase.auth.mfa.listFactors();
      for (const f of factors?.all ?? []) {
        if (f.status === "unverified") {
          await supabase.auth.mfa.unenroll({ factorId: f.id });
        }
      }

      const { data, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: `Admin device ${Date.now()}`,
      });
      if (enrollError || !data) {
        setError(enrollError?.message ?? "Could not start setup.");
        return;
      }
      setFactorId(data.id);
      setQr(data.totp.qr_code); // SVG data URL
      setSecret(data.totp.secret); // typed manually if the camera can't scan
      setCode("");
      setMode("enroll");
    } finally {
      setBusy(false);
    }
  }

  // Used both to finish enrolling and to step up at login.
  async function submitCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code from your authenticator app.");
      return;
    }
    setBusy(true);
    try {
      const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify(
        { factorId, code },
      );
      if (verifyError) {
        setError("That code didn't work. Try the newest one.");
        return;
      }
      // Get a fresh token that carries the new aal2 level.
      await supabase.auth.refreshSession();
      router.refresh();

      if (mode === "verify") {
        router.replace("/admin");
        return;
      }
      setQr("");
      setSecret("");
      setCode("");
      setMode("done");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-[#0b0806] px-4 py-10 text-white">
      <div className="w-full max-w-[440px] rounded-[28px] border border-[#e8c06a]/30 bg-[linear-gradient(160deg,#16231a_0%,#0f1511_45%,#120d0a_100%)] px-6 py-10 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.8)] sm:px-10">
        <div className="flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#e8c06a]/40 bg-[#e8c06a]/10 text-[#fbe7a6]">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-5 bg-gradient-to-b from-white via-[#fbe7a6] to-[#e8c06a] bg-clip-text font-display text-[30px] leading-tight text-transparent">
            Two-step verification
          </h1>
        </div>

        {mode === "loading" && (
          <div className="mt-8 flex justify-center" role="status">
            <Loader2 className="h-6 w-6 animate-spin text-[#e8c06a]" />
          </div>
        )}

        {/* No device yet, or adding another one */}
        {mode === "enroll" && !qr && (
          <div className="mt-8 flex flex-col gap-4">
            <p className="font-sans text-[14px] leading-relaxed text-white/70">
              Protect the admin account with a code from an authenticator app
              (Google Authenticator, Microsoft Authenticator or Authy). Set up
              two devices so you can never be locked out.
            </p>
            <button
              type="button"
              onClick={startEnroll}
              disabled={busy}
              className="flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#fbe7a6] via-[#e8c06a] to-[#b8862b] font-sans text-[15px] font-semibold text-[#2a1a08] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Set up this device
            </button>
          </div>
        )}

        {/* QR code step */}
        {mode === "enroll" && qr && (
          <form onSubmit={submitCode} className="mt-8 flex flex-col gap-4">
            <p className="font-sans text-[14px] leading-relaxed text-white/70">
              Scan this code with your authenticator app, then enter the 6-digit
              number it shows.
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element -- SVG data URL from Supabase */}
            <img
              src={qr}
              alt="QR code for your authenticator app"
              className="mx-auto h-44 w-44 rounded-xl bg-white p-2"
            />
            <p className="break-all text-center font-mono text-[12px] text-white/50">
              Can't scan? Type this key: {secret}
            </p>
            <CodeInput value={code} onChange={setCode} />
            <SubmitButton busy={busy}>Confirm and turn on</SubmitButton>
          </form>
        )}

        {/* Password done, code still needed (login step 2) */}
        {mode === "verify" && (
          <form onSubmit={submitCode} className="mt-8 flex flex-col gap-4">
            <p className="font-sans text-[14px] leading-relaxed text-white/70">
              Enter the 6-digit code from your authenticator app to continue.
            </p>
            <CodeInput value={code} onChange={setCode} autoFocus />
            <SubmitButton busy={busy}>Verify and continue</SubmitButton>
          </form>
        )}

        {/* Fully verified: can add a backup device */}
        {mode === "done" && (
          <div className="mt-8 flex flex-col gap-3">
            <p
              role="status"
              className="rounded-xl border border-[#e8c06a]/30 bg-[#e8c06a]/10 px-4 py-3 font-sans text-[14px] text-[#fbe7a6]"
            >
              Two-step verification is on for this account.
            </p>
            <button
              type="button"
              onClick={() => {
                setMode("enroll");
                void startEnroll();
              }}
              className="h-[48px] w-full cursor-pointer rounded-full border border-[#e8c06a]/40 font-sans text-[14px] text-[#fbe7a6] transition-colors hover:bg-[#e8c06a]/10"
            >
              Add a backup device
            </button>
            <button
              type="button"
              onClick={() => router.replace("/admin")}
              className="h-[48px] w-full cursor-pointer rounded-full bg-gradient-to-b from-[#fbe7a6] via-[#e8c06a] to-[#b8862b] font-sans text-[15px] font-semibold text-[#2a1a08]"
            >
              Go to admin
            </button>
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-[#f2a39b]/30 bg-[#b84e45]/15 px-4 py-3 font-sans text-[13px] text-[#ffc9c3]"
          >
            {error}
          </p>
        )}
      </div>
    </main>
  );
}

function CodeInput({
  value,
  onChange,
  autoFocus,
}: {
  value: string;
  onChange: (v: string) => void;
  autoFocus?: boolean;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="font-sans text-[13px] font-medium text-white/85">
        6-digit code
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus={autoFocus}
        maxLength={6}
        placeholder="123456"
        className="h-[52px] w-full rounded-xl border border-white/15 bg-white/[0.05] px-4 text-center font-mono text-[22px] tracking-[0.4em] text-white outline-none transition-all placeholder:tracking-normal placeholder:text-white/30 focus:border-[#e8c06a] focus:ring-4 focus:ring-[#e8c06a]/20"
      />
    </label>
  );
}

function SubmitButton({
  busy,
  children,
}: {
  busy: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#fbe7a6] via-[#e8c06a] to-[#b8862b] font-sans text-[15px] font-semibold text-[#2a1a08] transition-all active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
    >
      {busy && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}