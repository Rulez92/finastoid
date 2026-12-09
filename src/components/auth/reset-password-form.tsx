// "use client";

// import { useState } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import { useForm } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { z } from "zod";
// import { Loader2, ArrowLeft } from "lucide-react";
// import { updatePasswordAction } from "@/lib/auth/password-actions";

// const schema = z
//   .object({
//     password: z.string().min(8, "At least 8 characters").max(72),
//     confirm: z.string().min(1, "Confirm your password"),
//   })
//   .refine((v) => v.password === v.confirm, {
//     path: ["confirm"],
//     message: "Passwords don't match",
//   });
// type Values = z.infer<typeof schema>;

// const inputClass =
//   "h-12 rounded-lg border border-border-strong bg-white px-4 font-sans text-[15px] text-espresso outline-none transition-all placeholder:text-warm-gray/60 focus:border-copper focus:ring-2 focus:ring-copper/25 aria-[invalid=true]:border-red";

// export function ResetPasswordForm() {
//   const [serverError, setServerError] = useState<string | null>(null);
//   const {
//     register,
//     handleSubmit,
//     formState: { errors, isSubmitting },
//   } = useForm<Values>({ resolver: zodResolver(schema) });

//   async function onSubmit(values: Values) {
//     setServerError(null);
//     const result = await updatePasswordAction({ password: values.password });
//     if (result?.error) setServerError(result.error);
//   }

//   return (
//     <div className="grid w-full max-w-[420px] overflow-hidden rounded-2xl border border-border-strong bg-cream-soft shadow-2xl lg:max-w-[880px] lg:grid-cols-[1.05fr_1fr]">
//       {/* Left: form */}
//       <div className="p-8 sm:p-10 lg:py-12">
//         <div className="flex flex-col items-center text-center">
//           <Link href="/">
//             <Image
//               src="/brand/finasto-logo.png"
//               alt="Finasto"
//               width={120}
//               height={90}
//               priority
//               className="h-17 w-auto"
//             />
//           </Link>
//           <h1 className="mt-4 font-display text-[30px] leading-tight text-green-deep">
//             Reset password
//           </h1>
//           <p className="mt-1.5 font-sans text-[13px] text-espresso/70">
//             Choose a new password for your account
//           </p>
//         </div>

//         <form
//           onSubmit={handleSubmit(onSubmit)}
//           noValidate
//           className="mt-7 flex flex-col gap-4"
//         >
//           {serverError && (
//             <p
//               role="alert"
//               className="rounded-lg border border-red/30 bg-red/5 px-4 py-3 font-sans text-[13px] text-red"
//             >
//               {serverError}
//             </p>
//           )}

//           <label className="flex flex-col gap-1.5">
//             <span className="font-sans text-[13px] font-medium text-espresso">
//               New password
//             </span>
//             <input
//               type="password"
//               autoComplete="new-password"
//               autoFocus
//               aria-invalid={!!errors.password}
//               className={inputClass}
//               {...register("password")}
//             />
//             {errors.password && (
//               <span role="alert" className="font-sans text-[12px] text-red">
//                 {errors.password.message}
//               </span>
//             )}
//           </label>

//           <label className="flex flex-col gap-1.5">
//             <span className="font-sans text-[13px] font-medium text-espresso">
//               Confirm password
//             </span>
//             <input
//               type="password"
//               autoComplete="new-password"
//               aria-invalid={!!errors.confirm}
//               className={inputClass}
//               {...register("confirm")}
//             />
//             {errors.confirm && (
//               <span role="alert" className="font-sans text-[12px] text-red">
//                 {errors.confirm.message}
//               </span>
//             )}
//           </label>

//           <button
//             type="submit"
//             disabled={isSubmitting}
//             className="mt-1 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-green-deep font-sans text-[15px] font-medium text-cream-soft transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
//           >
//             {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
//             Update password
//           </button>
//         </form>

//         <div className="mt-6 flex justify-center">
//           <Link
//             href="/login"
//             className="inline-flex items-center gap-1.5 font-sans text-[13px] text-espresso/70 underline-offset-4 transition-colors hover:text-green-deep hover:underline"
//           >
//             <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
//             Back to sign in
//           </Link>
//         </div>
//       </div>

//       {/* Right: brand panel */}
//       <div className="relative hidden overflow-hidden rounded-l-[190px] bg-gradient-to-br from-green-deep via-[#1b3d22] to-espresso-deep lg:flex lg:flex-col lg:justify-center lg:pl-16 lg:pr-10">
//         <svg
//           aria-hidden="true"
//           viewBox="0 0 300 500"
//           preserveAspectRatio="xMidYMid slice"
//           className="pointer-events-none absolute inset-0 h-full w-full"
//         >
//           <path d="M300 40 C220 90 200 190 230 300 C290 260 310 140 300 40Z" fill="#0f2f1a" opacity="0.55" />
//           <path d="M300 220 C230 270 215 370 245 480 C300 440 315 330 300 220Z" fill="#0c2615" opacity="0.5" />
//           <path d="M120 0 C90 70 110 150 170 210 C190 130 170 50 120 0Z" fill="#2f6a3a" opacity="0.35" />
//           <path d="M60 330 C90 390 150 420 210 430 C190 370 130 330 60 330Z" fill="#2f6a3a" opacity="0.3" />
//         </svg>
//         <div className="relative">
//           <p className="font-display text-[28px] leading-snug text-cream-soft">
//             Secure
//             <br />
//             Renew
//             <br />
//             Continue
//           </p>
//           <span className="mt-3 block h-[2px] w-10 bg-copper" />
//         </div>
//       </div>
//     </div>
//   );
// }
"use client";

import { forwardRef, useState, type InputHTMLAttributes } from "react";
import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { updatePasswordAction } from "@/lib/auth/password-actions";

const schema = z
  .object({
    password: z.string().min(8, "At least 8 characters").max(72),
    confirm: z.string().min(1, "Confirm your password"),
  })  
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    message: "Passwords don't match",
  });
type Values = z.infer<typeof schema>;

const inputClass =
  "h-12 w-full rounded-lg border border-border-strong bg-white pl-4 pr-12 font-sans text-[15px] text-espresso outline-none transition-all placeholder:text-warm-gray/60 focus:border-copper focus:ring-2 focus:ring-copper/25 aria-[invalid=true]:border-red";

/* ---------- Password input with show/hide toggle ---------- */
type PasswordInputProps = InputHTMLAttributes<HTMLInputElement>;

const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput(props, ref) {
    const [visible, setVisible] = useState(false);
    return (
      <div className="relative">
        <input
          ref={ref}
          type={visible ? "text" : "password"}
          className={inputClass}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-warm-gray transition-colors hover:text-green-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-copper/40"
        >
          {visible ? (
            <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
          ) : (
            <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
          )}
        </button>
      </div>
    );
  }
);

/* ---------- Strength meter (UI only) ---------- */
function getStrength(pw: string) {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  return score; // 0–4
}

const strengthMeta = [
  { label: "", color: "bg-border" },
  { label: "Weak", color: "bg-red" },
  { label: "Fair", color: "bg-copper" },
  { label: "Good", color: "bg-[#2f6a3a]" },
  { label: "Strong", color: "bg-green-deep" },
];

function StrengthMeter({ password }: { password: string }) {
  const score = getStrength(password);
  if (!password) return null;
  return (
    <div className="mt-1" aria-live="polite">
      <div className="flex gap-1.5">
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${
              i <= score ? strengthMeta[score].color : "bg-border"
            }`}
          />
        ))}
      </div>
      <p className="mt-1 font-sans text-[12px] text-espresso/70">
        Password strength: <span className="font-medium">{strengthMeta[score].label}</span>
      </p>
    </div>
  );
}

/* ---------- Form ---------- */
export function ResetPasswordForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const passwordValue = watch("password") ?? "";

  async function onSubmit(values: Values) {
    setServerError(null);
    const result = await updatePasswordAction({ password: values.password });
    if (result?.error) setServerError(result.error);
  }

  return (
    <div className="grid w-full max-w-[420px] overflow-hidden rounded-2xl border border-border-strong bg-pattern shadow-2xl lg:max-w-[880px] lg:grid-cols-[1.05fr_1fr]">
      {/* Left: form */}
      <div className="p-8 sm:p-10 lg:py-12">
        <div className="flex flex-col items-center text-center">
          <Link href="/">
            <Image
              src="/brand/finasto-logo.png"
              alt="Finasto"
              width={120}
              height={90}
              priority
              className="h-17 w-auto"
            />
          </Link>
          <h1 className="mt-4 font-display text-[30px] leading-tight text-green-deep">
            Set new password
          </h1>
          <p className="mt-1.5 font-sans text-[13px] text-espresso/70">
            Choose a strong password you don&apos;t use elsewhere
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="mt-7 flex flex-col gap-4"
        >
          {serverError && (
            <p
              role="alert"
              className="rounded-lg border border-red/30 bg-red/5 px-4 py-3 font-sans text-[13px] text-red"
            >
              {serverError}
            </p>
          )}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="password"
              className="font-sans text-[13px] font-medium text-espresso"
            >
              New password
            </label>
            <PasswordInput
              id="password"
              autoComplete="new-password"
              autoFocus
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            {errors.password ? (
              <span role="alert" className="font-sans text-[12px] text-red">
                {errors.password.message}
              </span>
            ) : (
              <StrengthMeter password={passwordValue} />
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="confirm"
              className="font-sans text-[13px] font-medium text-espresso"
            >
              Confirm password
            </label>
            <PasswordInput
              id="confirm"
              autoComplete="new-password"
              aria-invalid={!!errors.confirm}
              {...register("confirm")}
            />
            {errors.confirm && (
              <span role="alert" className="font-sans text-[12px] text-red">
                {errors.confirm.message}
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-1 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-green-deep font-sans text-[15px] font-medium text-cream-soft transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isSubmitting ? "Updating…" : "Update password"}
          </button>
        </form>

        <div className="mt-6 flex justify-center">
          <Link
            href="/sign-in"
            className="inline-flex items-center gap-1.5 font-sans text-[13px] text-espresso/70 underline-offset-4 transition-colors hover:text-green-deep hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to sign In
          </Link>
        </div>
      </div>

      {/* Right: brand panel */}
      <div className="relative hidden overflow-hidden rounded-l-[190px] bg-gradient-to-br from-green-deep via-[#1b3d22] to-espresso-deep lg:flex lg:flex-col lg:justify-center lg:pl-16 lg:pr-10">
        <svg
          aria-hidden="true"
          viewBox="0 0 300 500"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <path d="M300 40 C220 90 200 190 230 300 C290 260 310 140 300 40Z" fill="#0f2f1a" opacity="0.55" />
          <path d="M300 220 C230 270 215 370 245 480 C300 440 315 330 300 220Z" fill="#0c2615" opacity="0.5" />
          <path d="M120 0 C90 70 110 150 170 210 C190 130 170 50 120 0Z" fill="#2f6a3a" opacity="0.35" />
          <path d="M60 330 C90 390 150 420 210 430 C190 370 130 330 60 330Z" fill="#2f6a3a" opacity="0.3" />
        </svg>
        <div className="relative">
          <p className="font-display text-[28px] leading-snug text-cream-soft">
            Secure
            <br />
            Renew
            <br />
            Continue
          </p>
          <span className="mt-3 block h-[2px] w-10 bg-copper" />
        </div>
      </div>
    </div>
  );
}