import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { format } from 'date-fns';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { reportService } from '../../services/report.service';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ startDate: '', endDate: '', action: '' });
  const LIMIT = 20;

  const load = async (p = 1) => {
    setLoading(true);
    try {
      const params = { page: p, limit: LIMIT, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) };
      const res = await reportService.getAuditLogs(params);
      setLogs(res.data.data.logs);
      setTotal(res.data.data.total);
    } catch (_) {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(page); }, [page]);

  const ACTION_COLORS = {
    GOAL_CREATED:         'bg-blue-50 text-blue-700 border border-blue-100 dark:bg-blue-900/20 dark:text-blue-400',
    GOAL_UPDATED:         'bg-sky-50 text-sky-700 border border-sky-100 dark:bg-sky-900/20 dark:text-sky-400',
    GOAL_DELETED:         'bg-rose-50 text-rose-700 border border-rose-100 dark:bg-rose-900/20 dark:text-rose-400',
    GOAL_SUBMITTED:       'bg-purple-50 text-purple-700 border border-purple-100 dark:bg-purple-900/20 dark:text-purple-400',
    GOAL_APPROVED:        'bg-emerald-50 text-emerald-700 border border-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400',
    GOAL_RETURNED:        'bg-orange-50 text-orange-700 border border-orange-100 dark:bg-orange-900/20 dark:text-orange-400',
    GOAL_UNLOCKED:        'bg-amber-50 text-amber-700 border border-amber-100 dark:bg-amber-900/20 dark:text-amber-400',
    CHECKIN_LOGGED:       'bg-teal-50 text-teal-700 border border-teal-100 dark:bg-teal-900/20 dark:text-teal-400',
    BLOCKER_FLAGGED:      'bg-red-50 text-red-700 border border-red-100 dark:bg-red-900/20 dark:text-red-400',
    COMMENT_ADDED:        'bg-indigo-50 text-indigo-700 border border-indigo-100 dark:bg-indigo-900/20 dark:text-indigo-400',
    GOALS_CLONED:         'bg-violet-50 text-violet-700 border border-violet-100 dark:bg-violet-900/20 dark:text-violet-400',
  };

  const renderLogDetails = (log) => {
    const meta = log.metadata;
    if (!meta) return '—';
    if (meta.fieldChanged) {
      return (
        <div className="font-mono text-xs">
          <span className="font-semibold text-gray-700 dark:text-gray-300">{meta.fieldChanged}</span>:{' '}
          <span className="text-red-500 line-through">{String(meta.oldValue)}</span>
          <span className="text-gray-400 mx-1">→</span>
          <span className="text-green-600 font-semibold">{String(meta.newValue)}</span>
          {meta.reason && <span className="text-gray-500 block text-[10px] mt-0.5">({meta.reason})</span>}
        </div>
      );
    }
    if (meta.oldValues && meta.newValues) {
      const changedFields = Object.keys(meta.newValues).filter(
        (key) => String(meta.newValues[key]) !== String(meta.oldValues[key])
      );
      if (changedFields.length === 0) return 'No field updates';
      return (
        <div className="flex flex-col gap-0.5 font-mono text-[10px]">
          {changedFields.map((field) => (
            <div key={field} className="truncate max-w-[240px]">
              <span className="font-semibold text-gray-700 dark:text-gray-300">{field}</span>:{' '}
              <span className="text-red-500 line-through">{String(meta.oldValues[field] ?? '')}</span>
              <span className="text-gray-400 mx-0.5">→</span>
              <span className="text-green-600 font-semibold">{String(meta.newValues[field] ?? '')}</span>
            </div>
          ))}
        </div>
      );
    }
    if (meta.comment) return <span className="italic text-gray-500 text-xs">"{meta.comment}"</span>;
    if (meta.reason) return <span className="text-gray-600 text-xs">Reason: {meta.reason}</span>;
    if (meta.blockerReason) return <span className="text-red-600 text-xs font-semibold">Blocker: {meta.blockerReason}</span>;
    return '—';
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <>
      <PageWrapper>
        <div className="p-6 space-y-5">
          <div className="flex items-center gap-3">
            <Shield size={22} className="text-primary" />
            <div>
              <h1 className="page-title">Audit Logs</h1>
              <p className="text-sm text-gray-500 mt-0.5">{total} total entries</p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex gap-3 flex-wrap">
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value }))}
              className="input-field w-auto"
              placeholder="Start date"
            />
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value }))}
              className="input-field w-auto"
            />
            <input
              value={filters.action}
              onChange={(e) => setFilters((f) => ({ ...f, action: e.target.value }))}
              placeholder="Filter by action..."
              className="input-field w-48"
            />
            <Button size="sm" onClick={() => { setPage(1); load(1); }}>Apply</Button>
            <Button size="sm" variant="secondary" onClick={() => { setFilters({ startDate: '', endDate: '', action: '' }); setPage(1); load(1); }}>Clear</Button>
          </div>

          {loading ? (
            <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
          ) : logs.length === 0 ? (
            <EmptyState icon={<Search size={24} />} title="No audit logs found" description="System action changes will appear here." />
          ) : (
            <>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="text-left py-3 px-5 text-xs font-semibold text-gray-500 uppercase">Timestamp</th>
                      <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase">Actor</th>
                      <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase">Action</th>
                      <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase">Target</th>
                      <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase">Details / Changes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log, i) => (
                      <motion.tr
                        key={log._id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.02 }}
                        className="border-t border-gray-50 hover:bg-gray-50/50"
                      >
                        <td className="py-3 px-5 font-mono text-xs text-gray-500">
                          {format(new Date(log.createdAt || log.timestamp), 'MMM d, HH:mm')}
                        </td>
                        <td className="py-3 px-3">
                          <p className="font-medium text-gray-800 text-xs">{log.actor?.name || '—'}</p>
                          <p className="text-[10px] text-gray-400 capitalize">{log.actor?.role}</p>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full font-mono uppercase ${ACTION_COLORS[log.action] || 'bg-gray-100 text-gray-600'}`}>
                            {log.action?.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-xs text-gray-600 max-w-[160px] truncate">
                          {log.target ? (
                            <span className="flex flex-col gap-0.5">
                              <span className="text-[9px] text-gray-400 uppercase font-semibold">{log.target.type}</span>
                              <span className="font-medium text-gray-700 truncate max-w-[150px]">{log.target.label || '—'}</span>
                            </span>
                          ) : '—'}
                        </td>
                        <td className="py-3 px-3">
                          {renderLogDetails(log)}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
                  <div className="flex gap-2">
                    <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
                      <ChevronLeft size={14} />
                    </Button>
                    <Button variant="secondary" size="sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>
                      <ChevronRight size={14} />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </PageWrapper>
    </>
  );
}
