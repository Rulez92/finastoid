import { Card } from "antd";
import { BadgePercent, Gift, TrendingUp } from "lucide-react";

// Read-only card. The tier is set by the Finasto admin, so the master can
// see it but never change it. No "use client" needed: nothing interactive.

const tileFx =
  "relative isolate overflow-hidden rounded-xl bg-gradient-to-br from-aff-green-950 via-aff-green-900 to-aff-green-800 p-4 " +
  "transition-all duration-300 ease-out cursor-default " +
  "[@media(hover:hover)]:hover:-translate-y-0.5 " +
  "[@media(hover:hover)]:hover:shadow-[0_10px_28px_-8px_rgba(201,162,39,0.5)] " +
  "active:translate-y-0 active:scale-[0.98] " +
  "active:shadow-[0_6px_18px_-8px_rgba(201,162,39,0.45)] " +
  "motion-reduce:transition-none motion-reduce:transform-none";

const labelCls =
  "flex items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-aff-cream-50/65";

const valueCls =
  "mt-2 break-words bg-gradient-to-r from-aff-gold-600 via-aff-gold-300 to-aff-gold-500 bg-clip-text font-display text-[24px] font-semibold leading-tight text-transparent";

// Gold line and glow shared by all three tiles.
function TileDecor() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-aff-gold-300 to-transparent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 -z-10 h-32 w-32 rounded-full bg-aff-gold-400/15 blur-2xl"
      />
    </>
  );
}

export function MasterTierCard({
  tierName,
  joiningBonusUsd,
  overridePercent,
}: {
  tierName: string;
  joiningBonusUsd: number;
  overridePercent: number;
}) {
  return (
    <Card
      className="aff-card aff-antd-card overflow-hidden"
      bordered={false}
      title={
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-aff-gold-300 via-aff-gold-400 to-aff-gold-600 text-aff-green-950">
            <BadgePercent
              className="h-5 w-5"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </span>
          <div className="min-w-0 whitespace-normal leading-tight">
            <div className="font-display text-[18px] font-semibold text-aff-green-900">
              Your Master Program
            </div>
            <div className="mt-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-aff-gold-600">
              Set by Finasto™
            </div>
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className={tileFx}>
          <TileDecor />
          <p className={labelCls}>Master tier</p>
          <p className={valueCls}>{tierName}</p>
        </div>

        <div className={tileFx}>
          <TileDecor />
          <p className={labelCls}>
            <TrendingUp className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
            Override
          </p>
          <p className={valueCls}>{overridePercent}%</p>
        </div>

        <div className={tileFx}>
          <TileDecor />
          <p className={labelCls}>
            <Gift className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
            Joining bonus
          </p>
          <p className={valueCls}>${joiningBonusUsd.toLocaleString("en-US")}</p>
        </div>
      </div>

      <p className="mt-4 font-sans text-[13px] leading-relaxed text-aff-muted">
        You earn an override on eligible sales from your assigned Associates,
        and a one-time joining bonus on an Associate&apos;s first qualifying
        sale. Earnings from a refunded sale are reversed. For information about
        your Master tier, please contact the Finasto™ team.
      </p>
    </Card>
  );
}