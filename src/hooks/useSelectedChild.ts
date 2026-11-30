// [NEW FILE] src/hooks/useSelectedChild.ts
// The child the parent portal is showing: the selected child (auth.selectedChildId) from the list
// returned by GET /parent/dashboard, or the first linked child. null until the dashboard has loaded.
import { useAppSelector } from '../store';
import type { ChildSummary } from '../api/services';

export const useSelectedChild = (): ChildSummary | null => {
  const children = useAppSelector((state) => state.dashboard.metrics.children);
  const selectedId = useAppSelector((state) => state.auth.selectedChildId);
  if (!children || children.length === 0) return null;
  return children.find((c) => String(c.numericId) === selectedId) ?? children[0];
};
