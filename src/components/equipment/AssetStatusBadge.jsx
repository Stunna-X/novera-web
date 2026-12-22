import { cn } from "../../utils/cn";
import { humanizeAssetValue } from "../../utils/asset-utils";

const styles = {
  available: "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
  in_use: "border-sky-400/20 bg-sky-400/10 text-sky-200",
  maintenance: "border-amber-400/20 bg-amber-400/10 text-amber-200",
};

export default function AssetStatusBadge({ status, className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold",
        styles[status] || "border-slate-700 bg-slate-800/60 text-slate-400",
        className,
      )}
    >
      {humanizeAssetValue(status, "Unknown")}
    </span>
  );
}
