import { cn } from "@utils/helpers";
import MusubiSplash from "@/components/MusubiSplash";

type Props = {
  fullScreen?: boolean;
  // label, when set, renders under the loader so callers can spell out
  // which step of a multi-stage flow is in progress.
  label?: string;
};

export default function FullScreenLoading({ fullScreen = true, label }: Props) {
  if (fullScreen) {
    return (
      <MusubiSplash
        statusLabel={label ? "SYNCING" : "BOOTING"}
        microLabel={label ? label.toUpperCase() : "FUTAGO · SOVEREIGN WIREGUARD MESH"}
      />
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-3 w-full py-12",
      )}
    >
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden
          className="inline-block w-1 h-5 rounded-full bg-netbird shadow-[0_0_10px_rgba(230,0,54,0.55)]"
        />
        <span
          lang="ja"
          className="text-base font-black tracking-[0.14em] text-netbird"
        >
          ムスビ
        </span>
      </div>
      <div className="relative w-44 h-[2px] overflow-hidden rounded-full bg-nb-gray-800">
        <span className="ms-splash-rail-fill" />
      </div>
      {label && (
        <div className="font-mono text-xs tracking-wider uppercase text-nb-gray-400">
          {label}
        </div>
      )}
    </div>
  );
}
