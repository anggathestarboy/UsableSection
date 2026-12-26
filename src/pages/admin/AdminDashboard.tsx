import { useEffect, useState } from 'react';
import { Plus, ArrowRight } from 'lucide-react';
import type { DashboardSummary } from '../../shared/types.ts';
import { authFetch } from '../../lib/firebase.ts';
import { formatShortDate } from '../../lib/router.ts';

interface AdminDashboardProps {
  navigate: (to: string) => void;
}

export function AdminDashboard({ navigate }: AdminDashboardProps) {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await authFetch('/api/admin/dashboard');
        if (!res.ok) throw new Error('Failed to load dashboard overview.');
        const data = (await res.json()) as DashboardSummary;
        if (active) setSummary(data);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to fetch summary.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-xl border border-slate-200 bg-white animate-pulse" />
          ))}
        </div>
        <div className="h-64 rounded-xl border border-slate-200 bg-white animate-pulse" />
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 paragraph-14 text-red-700">
        {error ?? 'Dashboard data is unavailable.'}
      </div>
    );
  }

  const metrics = [
    { label: 'Total Categories', value: summary.totalCategories },
    { label: 'Total Sections', value: summary.totalSections },
    { label: 'Published Sections', value: summary.publishedSections },
    { label: 'Draft Sections', value: summary.draftSections },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <p className="text-xs text-slate-500">{metric.label}</p>
            <p className="heading-32-semibold text-primary-3 mt-2 tabular-nums">
              {metric.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Latest Sections */}
        <div className="xl:col-span-2 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <h2 className="heading-18-semibold text-primary-3">Latest Sections</h2>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/admin-panel/sections/new')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-inalum-blue-1 hover:text-inalum-blue-2 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Section
              </button>
            </div>
          </div>

          {summary.latestSections.length === 0 ? (
            <div className="p-8 text-center paragraph-14 text-slate-600">
              No sections created yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 font-medium">
                    <th className="px-5 py-3">Name</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Format</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 paragraph-14">
                  {summary.latestSections.map((sec) => (
                    <tr
                      key={sec.id}
                      onClick={() => navigate(`/admin-panel/sections/${sec.id}/edit`)}
                      className="hover:bg-slate-50 cursor-pointer"
                    >
                      <td className="px-5 py-3 font-medium text-primary-3">
                        {sec.name}
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {sec.categoryName ?? '-'}
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {sec.hasAntlers ? 'HTML + Antlers' : 'HTML'}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={
                            sec.status === 'published'
                              ? 'text-inalum-green-3 font-medium'
                              : 'text-slate-500'
                          }
                        >
                          {sec.status === 'published' ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {formatShortDate(sec.updatedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50">
            <button
              type="button"
              onClick={() => navigate('/admin-panel/sections')}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary-3 hover:text-inalum-blue-1 cursor-pointer"
            >
              Manage all sections
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="heading-18-semibold text-primary-3">Recent Activities</h2>
          </div>
          {summary.recentActivities.length === 0 ? (
            <div className="p-8 text-center paragraph-14 text-slate-500">
              No recent activity recorded yet.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 flex-1">
              {summary.recentActivities.map((act) => (
                <li key={act.id} className="px-5 py-3.5">
                  <p className="paragraph-14 text-slate-800">
                    <span className="capitalize font-medium text-primary-3">
                      {act.action}
                    </span>{' '}
                    {act.entityType} <span className="font-medium">{act.entityName}</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    {act.userEmail} · {formatShortDate(act.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
