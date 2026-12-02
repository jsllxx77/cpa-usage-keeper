import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { AuthSessionAPIKeySummary } from '@/lib/types';
import { appPath } from '@/lib/api';
import { useLogout } from '@/hooks/useLogout';
import { Button } from '@/components/ui/Button';
import { InlineNotice } from '@/components/ui/InlineNotice';
import { KEY_VIEWER_PAGE_PATHS, type KeyViewerPage, type KeyViewerPath } from './navigation';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { DashboardToolbar } from '@/components/dashboard/DashboardToolbar';
import { PageShell } from '@/components/dashboard/PageShell';

const KEY_VIEWER_PAGE_LABEL_KEYS: Record<KeyViewerPage, string> = {
  overview: 'usage_stats.tab_overview',
  realtime: 'usage_stats.tab_realtime',
  analysis: 'usage_stats.tab_analysis',
  ranking: 'usage_stats.tab_ranking',
};

export interface KeyViewerPageProps {
  rankingEnabled?: boolean;
  apiKey?: AuthSessionAPIKeySummary;
  onNavigate: (path: KeyViewerPath) => void;
  onAuthRequired?: () => void;
}

interface KeyViewerShellProps extends KeyViewerPageProps {
  activePage: KeyViewerPage;
  loading?: boolean;
  filters?: ReactNode[];
  onRefresh: () => void;
  refreshing?: boolean;
  refreshDisabled?: boolean;
  children: ReactNode;
}

export function KeyViewerShell({
  activePage,
  rankingEnabled = false,
  apiKey,
  loading = false,
  filters,
  onRefresh,
  refreshing,
  refreshDisabled,
  children,
  onNavigate,
  onAuthRequired,
}: KeyViewerShellProps) {
  const { t } = useTranslation();
  const { logout: handleLogout, loggingOut, error: logoutError } = useLogout({ onAuthRequired });
  const identityLabel = apiKey?.display_key || t('key_overview.identity_unknown');

  return (
    <PageShell
      page="key-viewer"
      mode="standalone"
      loading={loading}
      header={<DashboardHeader identity={identityLabel} onLogout={() => void handleLogout()} loggingOut={loggingOut} />}
    >
      {logoutError && (
        <InlineNotice
          variant="danger"
          action={
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={loggingOut}
              aria-busy={loggingOut}
              onClick={() => void handleLogout()}
            >
              {t(loggingOut ? 'common.loading' : 'common.retry')}
            </Button>
          }
        >
          {logoutError}
        </InlineNotice>
      )}
      <DashboardToolbar
        activeId={activePage}
        items={(Object.keys(KEY_VIEWER_PAGE_PATHS) as KeyViewerPage[])
          .filter((page) => page !== 'ranking' || rankingEnabled)
          .map((page) => ({ id: page, label: t(KEY_VIEWER_PAGE_LABEL_KEYS[page]), href: appPath(KEY_VIEWER_PAGE_PATHS[page]) }))}
        onNavigate={(page) => onNavigate(KEY_VIEWER_PAGE_PATHS[page])}
        filters={filters}
        onRefresh={onRefresh}
        refreshing={refreshing}
        refreshDisabled={refreshDisabled}
      />

      {children}
    </PageShell>
  );
}
