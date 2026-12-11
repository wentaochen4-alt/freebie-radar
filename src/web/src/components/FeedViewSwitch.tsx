import { useRef, useSyncExternalStore, type CSSProperties, type PointerEvent } from "react";
import { AlignJustify, LayoutGrid } from "lucide-react";
import { t } from "../lib/i18n.ts";

export type FeedView = "compact" | "grid2" | "grid3";
const VIEWS = [
  { value: "compact" as const, text: "列表", label: "紧凑列表", icon: AlignJustify },
  { value: "grid2" as const, text: "2列", label: "双列卡片", icon: LayoutGrid },
  { value: "grid3" as const, text: "3列", label: "三列卡片", icon: LayoutGrid },
];

// Match the md:grid-cols-2 and xl:grid-cols-3 breakpoints of the feed itself.
const twoColumns = "(min-width: 48rem)";
const threeColumns = "(min-width: 80rem)";
function columnCapacity() {
  if (window.matchMedia(threeColumns).matches) return 3;
  return window.matchMedia(twoColumns).matches ? 2 : 1;
}
function subscribeWidth(notify: () => void) {
  const queries = [twoColumns, threeColumns].map(query => window.matchMedia(query));
  queries.forEach(query => query.addEventListener("change", notify));
  return () => queries.forEach(query => query.removeEventListener("change", notify));
}

export function FeedViewSwitch({ value, onChange }: { value: FeedView; onChange: (value: FeedView) => void }) {
  const columns = useSyncExternalStore(subscribeWidth, columnCapacity, () => 3);
  const views = columns === 3 ? VIEWS : VIEWS.slice(0, 2);
  const activeIndex = Math.min(VIEWS.findIndex(view => view.value === value), views.length - 1);
  const gesture = useRef<{ id: number; startX: number; startY: number; startIndex: number; width: number; dragging: boolean } | null>(null);
  const suppressClick = useRef(false);

  function onMove(event: PointerEvent<HTMLDivElement>) {
    const state = gesture.current;
    if (!state || state.id !== event.pointerId) return;
    const dx = event.clientX - state.startX;
    if (!state.dragging) {
      const dy = event.clientY - state.startY;
      if (Math.abs(dy) > 6 && Math.abs(dy) > Math.abs(dx)) { gesture.current = null; return; }
      if (Math.abs(dx) < 5) return;
      state.dragging = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.dragging = "";
    }
    const offset = Math.max(0, Math.min((views.length - 1) * state.width, state.startIndex * state.width + dx));
    event.currentTarget.style.setProperty("--drag-x", offset + "px");
  }

  function finish(event: PointerEvent<HTMLDivElement>, commit: boolean) {
    const state = gesture.current;
    if (!state || state.id !== event.pointerId) return;
    gesture.current = null;
    const group = event.currentTarget;
    delete group.dataset.dragging;
    group.style.removeProperty("--drag-x");
    if (!state.dragging) return;
    suppressClick.current = true;
    if (commit) {
      const index = Math.max(0, Math.min(views.length - 1, state.startIndex + Math.round((event.clientX - state.startX) / state.width)));
      onChange(views[index]!.value);
      group.querySelectorAll("button")[index]?.focus({ preventScroll: true });
    }
  }

  return <div className="feed-view-switch" role="group" aria-label={t("资源视图")}
    style={{ "--active-index": activeIndex, "--segments": views.length } as CSSProperties}
    onPointerDown={(event) => {
      if (!event.isPrimary || event.button !== 0) return;
      const button = (event.target as Element).closest("button");
      if (!button?.offsetWidth) return;
      const index = views.findIndex(view => view.value === button.dataset.view);
      if (index < 0) return;
      suppressClick.current = false;
      gesture.current = { id: event.pointerId, startX: event.clientX, startY: event.clientY, startIndex: index, width: button.offsetWidth, dragging: false };
    }}
    onPointerMove={onMove}
    onPointerLeave={(event) => {
      if (gesture.current?.id === event.pointerId && !gesture.current.dragging) gesture.current = null;
    }}
    onPointerUp={(event) => finish(event, true)}
    onPointerCancel={(event) => finish(event, false)}
    onLostPointerCapture={(event) => {
      if (event.target === event.currentTarget) finish(event, false);
    }}
    onClickCapture={(event) => {
      if (!suppressClick.current || event.detail === 0) return;
      suppressClick.current = false;
      event.stopPropagation();
    }}
    onKeyDown={(event) => {
      const focused = Array.from(event.currentTarget.querySelectorAll("button")).indexOf(event.target as HTMLButtonElement);
      if (focused < 0) return;
      const next = event.key === "ArrowRight" ? (focused + 1) % views.length :
        event.key === "ArrowLeft" ? (focused + views.length - 1) % views.length :
        event.key === "Home" ? 0 : event.key === "End" ? views.length - 1 : null;
      if (next === null) return;
      event.preventDefault();
      onChange(views[next]!.value);
      event.currentTarget.querySelectorAll("button")[next]?.focus();
    }}>
    {views.map((view, index) => {
      const label = t(view.value === "grid2" && columns === 1 ? "卡片" : view.label);
      return <button key={view.value} type="button" data-view={view.value} aria-label={label} aria-pressed={activeIndex === index}
        onClick={() => onChange(view.value)} title={label}>
        <view.icon size={13} />
        <span>{t(view.value === "grid2" && columns === 1 ? "卡片" : view.text)}</span>
      </button>;
    })}
  </div>;
}
