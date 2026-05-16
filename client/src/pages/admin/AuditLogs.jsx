import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, ChevronLeft, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AppLayout } from '../../components/layout/AppLayout';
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
    GOAL_UNLOCKED:        'bg-amber-100 text-amber-700',
    GOAL_EDITED_POST_LOCK:'bg-red-100 text-red-700',
    GOAL_APPROVED:        'bg-green-100 text-green-700',
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <AppLayout>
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
            <EmptyState icon="🔍" title="No audit logs found" description="Post-lock goal changes will appear here." />
          ) : (
            <>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="text-left py-3 px-5 text-xs font-semibold text-gray-500 uppercase">Timestamp</th>
                      <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase">Actor</th>
                      <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase">Action</th>
                      <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase">Goal</th>
                      <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase">Change</th>
                      <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase">Reason</th>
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
                          {format(new Date(log.timestamp), 'MMM d, HH:mm')}
                        </td>
                        <td className="py-3 px-3">
                          <p className="font-medium text-gray-800 text-xs">{log.actorId?.name || '—'}</p>
                          <p className="text-xs text-gray-400">{log.actorRole}</p>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full font-mono ${ACTION_COLORS[log.action] || 'bg-gray-100 text-gray-600'}`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-xs text-gray-600 max-w-[160px] truncate">
                          {log.goalId?.title || '—'}
                        </td>
                        <td className="py-3 px-3 font-mono text-xs">
                          {log.fieldChanged && (
                            <span>
                              <span className="text-danger line-through">{String(log.oldValue)}</span>
                              <span className="text-gray-400 mx-1">→</span>
                              <span className="text-success">{String(log.newValue)}</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-xs text-gray-500 max-w-[160px] truncate">{log.reason || '—'}</td>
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
    </AppLayout>
  );
}
