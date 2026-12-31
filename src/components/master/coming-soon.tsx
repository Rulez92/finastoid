export function ComingSoon({ title, text }: { title: string; text: string }) {
  return (
    <div className="relative mx-auto w-full max-w-xl overflow-hidden rounded-2xl border border-aff-border bg-white p-8 text-center shadow-[0_8px_24px_-12px_rgba(10,33,12,0.18)]">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-aff-gold-600 via-aff-gold-300 to-aff-gold-600"
      />
      <h2 className="font-display text-[22px] font-semibold leading-tight text-aff-green-900">
        {title}
      </h2>
      <p className="mt-3 font-sans text-[14px] leading-relaxed text-aff-muted">
        {text}
      </p>
    </div>
  );
}