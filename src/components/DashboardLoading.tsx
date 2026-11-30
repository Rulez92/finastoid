// import { Loader2 } from "lucide-react";

// export function DashboardLoading({
//   title = "Loading your dashboard…",
// }: {
//   title?: string;
// }) {
//   return (
//     <div
//       role="status"
//       aria-live="polite"
//       className="flex min-h-[70vh] animate-[fadeIn_0.3s_ease-out_0.2s_both] flex-col items-center justify-center gap-4 bg-cream px-5 text-center"
//     >
//       <Loader2
//         className="h-10 w-10 animate-spin text-copper"
//         strokeWidth={1.5}
//         aria-hidden="true"
//       />
//       <p className="font-display text-[26px] text-green-deep">{title}</p>
//       <p className="font-sans text-[14px] text-espresso/70">
//         This only takes a moment.
//       </p>
//     </div>
//   );
// }
import { FlowerSpinner } from "@/components/FlowerSpinner";

export function DashboardLoading({
  title = "This only takes a moment...",
}: {
  title?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[70vh] animate-[fadeIn_0.3s_ease-out_0.2s_both] flex-col items-center justify-center gap-4 px-5 text-center"
    >
      <FlowerSpinner className="h-[96px] w-[96px] sm:h-[120px] sm:w-[120px]" />
      <p className="font-display text-[24px] text-green-deep sm:text-[26px]">
        {title}
      </p>
     
    </div>
  );
}