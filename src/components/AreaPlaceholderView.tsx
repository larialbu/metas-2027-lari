import { Layers } from "lucide-react";
import type { AreaMeta2027 } from "@/config/areas";
import { AreaIcon } from "./AreaIcon";

interface AreaPlaceholderViewProps {
  area: AreaMeta2027;
}

/** Standard initial placeholder view for each of the 10 thematic 2027 tabs. */
export function AreaPlaceholderView({ area }: AreaPlaceholderViewProps) {
  return (
    <section className="space-y-8">
      <header className="space-y-3 border-b border-[#e4dfd4] pb-6">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#e4dfd4] bg-white text-[#141923]">
            <AreaIcon name={area.icon} className="h-5 w-5" />
          </span>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#141923] sm:text-3xl">
            {area.title}
          </h1>
        </div>
        <p className="max-w-2xl text-sm leading-relaxed text-[#525a69]">{area.summary}</p>
      </header>

      <div
        data-testid="area-placeholder-box"
        className="rounded-2xl border border-dashed border-[#cfc8b9] bg-white/70 p-8 text-center"
      >
        <div className="mx-auto flex max-w-md flex-col items-center space-y-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#f2efe8] text-[#525a69]">
            <Layers className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="text-sm font-medium text-[#141923]">
            Espaço reservado para esta frente
          </h2>
          <p className="text-xs leading-relaxed text-[#525a69]">{area.placeholderHint}</p>
        </div>
      </div>
    </section>
  );
}
