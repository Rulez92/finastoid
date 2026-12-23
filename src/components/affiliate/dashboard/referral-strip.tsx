// "use client";

// import { useState } from "react";
// import { message } from "antd";
// import { Check, Copy, Link2, MessageCircle, Send } from "lucide-react";
// import { motion } from "motion/react";
// import type { MyReferralLink } from "@/lib/affiliate/referral-link-queries";

// export function ReferralStrip({ link }: { link: MyReferralLink }) {
//   const [copied, setCopied] = useState(false);

//   async function handleCopy() {
//     try {
//       await navigator.clipboard.writeText(link.url);
//       setCopied(true);
//       setTimeout(() => setCopied(false), 2000);
//     } catch {
//       message.error(
//         "Couldn't copy automatically. Select the link and copy it.",
//       );
//     }
//   }

//     const text = encodeURIComponent(
//     "Premium Bali botanical tea from Finasto. Your discount is applied automatically:",
//   );
//   const url = encodeURIComponent(link.url);
//   const shareTargets = [
//     {
//       label: "WhatsApp",
//       href: `https://wa.me/?text=${text}%20${url}`,
//       icon: <MessageCircle className="h-4 w-4" aria-hidden="true" />,
//     },
//     {
//       label: "Facebook",
//       href: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
//       icon: null,
//     },
//     {
//       label: "X",
//       href: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
//       icon: null,
//     },
//     {
//       label: "Telegram",
//       href: `https://t.me/share/url?url=${url}&text=${text}`,
//       icon: <Send className="h-4 w-4" aria-hidden="true" />,
//     },
//   ];

//   return (
//     <div className="relative isolate flex flex-wrap items-center gap-x-5 gap-y-3 overflow-hidden rounded-2xl border border-aff-border bg-gradient-to-b from-aff-ivory to-white px-4 py-3.5 shadow-[0_6px_16px_-12px_rgba(3,24,7,0.3)] sm:px-5">
//       {/* thin gold line on top, same as the other cards */}
//       <span
//         aria-hidden="true"
//         className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-aff-gold-600 via-aff-gold-300 to-aff-gold-600 opacity-70"
//       />
//       <div className="flex min-w-0 items-center gap-3.5">
//         <span className="relative flex h-10 w-10 shrink-0 items-center justify-center">
          
//           <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-aff-green-900 text-aff-gold-300 ring-1 ring-aff-gold-500/40">
//             <Link2 className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
//           </span>
//         </span>
//         <div className="min-w-0">
//           <p className="font-sans text-[13px] font-semibold text-aff-green-900">
//             Your referral link
//           </p>
//           <p className="mt-0.5 flex items-center gap-2 font-sans text-[12px] text-aff-muted">
//             <span
//               aria-hidden="true"
//               className={`h-2 w-2 shrink-0 rounded-full ${
//                 link.isActive
//                   ? "bg-[#2F9E6B] ring-2 ring-[#2F9E6B]/20"
//                   : "bg-[#C8553D] ring-2 ring-[#C8553D]/20"
//               }`}
//             />
//             {link.isActive
//               ? "Purchases made through your referral link will be tracked and credited to your account."
//               : "Your account is not active, so orders are not credited."}
//           </p>
//         </div>
//       </div>

//       <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-aff-gold-500/40 bg-aff-ivory p-1.5 transition-all focus-within:border-aff-gold-600 focus-within:ring-4 focus-within:ring-aff-gold-500/20">
//         <input
//           readOnly
//           value={link.url}
//           onFocus={(e) => e.target.select()}
//           onClick={(e) => e.currentTarget.select()}
//           aria-label="Your referral link"
//           className="min-w-0 flex-1 truncate bg-transparent px-3 font-sans text-[13px] font-medium text-aff-green-900 outline-none"
//         />
//         <motion.button
//           type="button"
//           onClick={handleCopy}
//           whileTap={{ scale: 0.95 }}
//           className={`inline-flex h-11 min-w-[96px] shrink-0 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-lg px-5 font-sans text-[13px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aff-gold-600 ${
//             copied
//               ? "bg-aff-gold-300 text-aff-green-950 ring-1 ring-aff-gold-600/40"
//               : "bg-aff-green-900 text-aff-cream-50 ring-1 ring-aff-gold-500/40 active:bg-aff-green-800 [@media(hover:hover)]:hover:bg-aff-green-800"
//           }`}
//         >
//           <motion.span
//             key={copied ? "copied" : "copy"}
//             initial={{ scale: 0.4, opacity: 0 }}
//             animate={{ scale: 1, opacity: 1 }}
//             transition={{ type: "spring", stiffness: 400, damping: 18 }}
//             className="flex"
//           >
//             {copied ? (
//               <Check className="h-4 w-4" aria-hidden="true" />
//             ) : (
//               <Copy className="h-4 w-4" aria-hidden="true" />
//             )}
//           </motion.span>
//           <span>{copied ? "Copied" : "Copy"}</span>
//           <span className="sr-only" role="status" aria-live="polite">
//             {copied ? "Referral link copied to clipboard" : ""}
//           </span>
//         </motion.button>
//       </div>

//       {link.isActive && (
//         <div className="flex w-full flex-wrap items-center gap-2">
//           <span className="font-sans text-[12px] text-aff-muted">Share on</span>
//           {shareTargets.map((t) => (
//             <a
//               key={t.label}
//               href={t.href}
//               target="_blank"
//               rel="noopener noreferrer"
//               className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-aff-gold-500/40 bg-aff-ivory px-3 font-sans text-[13px] font-medium text-aff-green-900 transition-colors hover:border-aff-gold-600 hover:bg-white"
//             >
//               {t.icon}
//               {t.label}
//             </a>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }
"use client";

import { useState } from "react";
import { message } from "antd";
import { Camera, Check, Copy, Link2, Music2 } from "lucide-react";
import { motion } from "motion/react";
import type { MyReferralLink } from "@/lib/affiliate/referral-link-queries";

/* ---------------------------- brand icons ---------------------------- */

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.026 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971h-1.513c-1.491 0-1.956.931-1.956 1.886v2.264h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

/* ------------------------------ component ----------------------------- */

type Props = {
  link: MyReferralLink;
  // Optional: the discount your customers get through this link, in percent.
  // When given, the strip and the share message show the real number.
  // When missing, the message uses general wording (the preview card that
  // apps build from the link still shows the real discount by itself).
  discountPercent?: number | null;
};

export function ReferralStrip({ link, discountPercent }: Props) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(link.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      message.error(
        "Couldn't copy automatically. Select the link and copy it.",
      );
    }
  }

  const percent =
    discountPercent != null && discountPercent > 0
      ? Number(discountPercent.toFixed(2))
      : null;

    const shareNote = [
    "Discover the Art of Premium Botanical Tea",
    "Experience the finest botanical tea selection at FINASTO™.",
    "✨ Enjoy an exclusive referral discount, automatically applied at checkout.",
    "FINASTO™ — Signature of Nature.",
  ].join("\n\n");

  const encodedNote = encodeURIComponent(shareNote);
  const encodedUrl = encodeURIComponent(link.url);
  const encodedBoth = encodeURIComponent(`${shareNote}\n\n${link.url}`);

  // Instagram and TikTok: copy the message so it can be pasted there
  function copyForPaste(app: string) {
    navigator.clipboard
      .writeText(`${shareNote}\n\n${link.url}`)
      .then(() => message.success(`Message copied. Paste it in ${app}.`))
      .catch(() => message.error("Couldn't copy the message automatically."));
  }

  const shareTargets = [
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodedBoth}`,
      icon: <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />,
    },
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      icon: <FacebookIcon className="h-4 w-4 text-[#1877F2]" />,
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/",
      icon: <Camera className="h-4 w-4 text-[#E1306C]" aria-hidden="true" />,
      copyFirst: true,
    },
    {
      label: "TikTok",
      href: "https://www.tiktok.com/",
      icon: <Music2 className="h-4 w-4 text-black" aria-hidden="true" />,
      copyFirst: true,
    },
    {
      label: "Twitter",
      href: `https://twitter.com/intent/tweet?text=${encodedNote}&url=${encodedUrl}`,
      icon: <XIcon className="h-3.5 w-3.5 text-black" />,
    },
  ];

  return (
    <div className="relative isolate flex flex-wrap items-center gap-x-5 gap-y-3 overflow-hidden rounded-2xl border border-aff-border bg-gradient-to-b from-aff-ivory to-white px-4 py-3.5 shadow-[0_6px_16px_-12px_rgba(3,24,7,0.3)] sm:px-5">
      {/* thin gold line on top, same as the other cards */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-aff-gold-600 via-aff-gold-300 to-aff-gold-600 opacity-70"
      />

      <div className="flex min-w-0 items-center gap-3.5">
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-aff-green-900 text-aff-gold-300 ring-1 ring-aff-gold-500/40">
          <Link2 className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 font-sans text-[13px] font-semibold text-aff-green-900">
            Your referral link
            {percent && link.isActive && (
              <span className="rounded-full bg-aff-gold-300 px-2.5 py-0.5 font-sans text-[11px] font-semibold text-aff-green-950 ring-1 ring-aff-gold-600/40">
                Customers get {percent}% off
              </span>
            )}
          </p>
          <p className="mt-0.5 flex items-center gap-2 font-sans text-[12px] text-aff-muted">
            <span
              aria-hidden="true"
              className={`h-2 w-2 shrink-0 rounded-full ${
                link.isActive
                  ? "bg-[#2F9E6B] ring-2 ring-[#2F9E6B]/20"
                  : "bg-[#C8553D] ring-2 ring-[#C8553D]/20"
              }`}
            />
            {link.isActive
              ? "Purchases made through your referral link will be tracked and credited to your account."
              : "Your account is not active, so orders are not credited."}
          </p>
        </div>
      </div>

      <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-aff-gold-500/40 bg-aff-ivory p-1.5 transition-all focus-within:border-aff-gold-600 focus-within:ring-4 focus-within:ring-aff-gold-500/20">
        <input
          readOnly
          value={link.url}
          onFocus={(e) => e.target.select()}
          onClick={(e) => e.currentTarget.select()}
          aria-label="Your referral link"
          className="min-w-0 flex-1 truncate bg-transparent px-3 font-sans text-[13px] font-medium text-aff-green-900 outline-none"
        />
        <motion.button
          type="button"
          onClick={handleCopy}
          whileTap={{ scale: 0.95 }}
          className={`inline-flex h-11 min-w-[96px] shrink-0 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-lg px-5 font-sans text-[13px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aff-gold-600 ${
            copied
              ? "bg-aff-gold-300 text-aff-green-950 ring-1 ring-aff-gold-600/40"
              : "bg-aff-green-900 text-aff-cream-50 ring-1 ring-aff-gold-500/40 active:bg-aff-green-800 [@media(hover:hover)]:hover:bg-aff-green-800"
          }`}
        >
          <motion.span
            key={copied ? "copied" : "copy"}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 18 }}
            className="flex"
          >
            {copied ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
          </motion.span>
          <span>{copied ? "Copied" : "Copy"}</span>
          <span className="sr-only" role="status" aria-live="polite">
            {copied ? "Referral link copied to clipboard" : ""}
          </span>
        </motion.button>
      </div>

      {link.isActive && (
        <div className="w-full border-t border-aff-border pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-sans text-[12px] font-medium text-aff-muted">
              Share on
            </span>
            {shareTargets.map((t) => (
              <a
                key={t.label}
                href={t.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Share your referral link on ${t.label}`}
                                onClick={t.copyFirst ? () => copyForPaste(t.label) : undefined}
                className="inline-flex h-10 touch-manipulation items-center gap-2 rounded-lg border border-aff-gold-500/40 bg-aff-ivory px-3.5 font-sans text-[13px] font-medium text-aff-green-900 transition-colors hover:border-aff-gold-600 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aff-gold-600"
              >
                {t.icon}
                {t.label}
              </a>
            ))}
          </div>
          <p className="mt-2 font-sans text-[11px] leading-relaxed text-aff-muted">
            When you share, supported apps build a preview card from your link.
            Some apps keep an older preview for a few hours.
          </p>
        </div>
      )}
    </div>
  );
}