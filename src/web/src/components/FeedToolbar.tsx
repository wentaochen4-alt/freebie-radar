import { ActionMenu } from "./ActionMenu.tsx";
import { Info, MoreHorizontal } from "lucide-react";
import { FeedViewSwitch, type FeedView } from "./FeedViewSwitch.tsx";
import { t } from "../lib/i18n.ts";

/** One calm row: what this channel enforces, how many items, how to view them, and the rare actions. */
export function FeedToolbar({ policyLabels, loading, total, view, onView, showSummary, canToggleSummary, onToggleSummary, canMarkRead, onMarkRead, personal, canPersonalize, personalAvailable, onTogglePersonal }: {
  policyLabels: string[];
  loading: boolean;
  total: number;
  view: FeedView;
  onView: (view: FeedView) => void;
  showSummary: boolean;
  canToggleSummary: boolean;
  onToggleSummary: () => void;
  canMarkRead: boolean;
  onMarkRead: () => void;
  personal: boolean;
  canPersonalize: boolean;
  personalAvailable: boolean;
  onTogglePersonal: () => void;
}) {
  const full = policyLabels.length ? policyLabels.map((label) => t(label)).join(" · ") : t("按当前视图浏览");
  return <div className="feed-toolbar">
    <ActionMenu className="feed-rule-note">
      <summary aria-label={t("查看频道条件")} title={full}>
        <Info size={14} aria-hidden="true" />
        <span aria-live="polite">{loading ? t("加载中…") : t("共 {count} 条", { count: total })}</span>
      </summary>
      <p>{full}</p>
    </ActionMenu>
    <div className="ml-auto flex shrink-0 items-center gap-2">
      <FeedViewSwitch value={view} onChange={onView} />
      <ActionMenu>
        <summary aria-label={t("更多操作")} title={t("更多操作")}><MoreHorizontal size={16} aria-hidden="true" /></summary>
        <div className="feed-more-menu">
          {canToggleSummary && <button type="button" aria-pressed={showSummary} onClick={onToggleSummary}>{t("显示摘要")}</button>}
          {canPersonalize && <button type="button" aria-pressed={personal} disabled={!personalAvailable} onClick={onTogglePersonal} title={personalAvailable ? t("按你的收藏、点赞与打开记录微调顺序") : t("个性化排序只在「高分」排序下生效，切到「高分」后可开启")}>{t("个性化排序（实验）")}</button>}
          <button type="button" disabled={!canMarkRead} onClick={onMarkRead}>{t("标已读")}</button>
        </div>
      </ActionMenu>
    </div>
  </div>;
}
