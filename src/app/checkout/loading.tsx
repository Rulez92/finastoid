import { Lock } from "lucide-react";

export default function CheckoutLoading() {
  return (
    <main className="fixed inset-0 z-40 flex items-center justify-center bg-cream-soft bg-pattern px-6">
      <div
        role="status"
        className="flex flex-col items-center gap-6 text-center"
      >
        <div
          aria-hidden="true"
          className="relative flex h-16 w-16 items-center justify-center rounded-full bg-green-deep/5"
        >
          <span className="absolute inset-0 rounded-full border-2 border-green-deep/15" />
          <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-copper motion-reduce:animate-none" />
          <Lock size={20} className="text-green-deep" />
        </div>

        <div>
          <p className="font-display text-[22px] leading-tight text-espresso">
            Setting up your order
          </p>
          <p className="mt-1 font-sans text-[13px] text-warm-gray">
            Please keep this page open
          </p>
        </div>

        <p className="font-sans text-[12px] text-warm-gray/80">
          Your details are handled securely
        </p>
      </div>
    </main>
  );
}