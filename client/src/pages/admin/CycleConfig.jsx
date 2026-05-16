import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Plus, Calendar, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AppLayout } from '../../components/layout/AppLayout';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { adminService } from '../../services/admin.service';
import { format } from 'date-fns';

const DEFAULT_QUARTERS = [
  { name: 'Q1', opens: '', closes: '' },
  { name: 'Q2', opens: '', closes: '' },
  { name: 'Q3', opens: '', closes: '' },
  { name: 'Q4', opens: '', closes: '' },
];

export default function CycleConfig() {
  const [cycles, setCycles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      year: new Date().getFullYear(),
      name: '',
      goalSettingOpen: '',
      goalSettingClose: '',
      quarters: DEFAULT_QUARTERS,
    },
  });

  const QUARTER_NAMES = ['Q1', 'Q2', 'Q3', 'Q4'];

  const load = async () => {
    try {
      const res = await adminService.getCycles();
      setCycles(res.data.data);
    } catch (_) {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      await adminService.createCycle(data);
      toast.success('Cycle created and set as active');
      setShowForm(false);
      reset();
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create cycle');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <AppLayout>
      <div className="flex items-center justify-center h-full"><LoadingSpinner size="lg" /></div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <PageWrapper>
        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="page-title">Cycle Configuration</h1>
              <p className="text-sm text-gray-500 mt-1">Manage annual goal cycles and check-in windows</p>
            </div>
            <Button onClick={() => setShowForm(!showForm)}>
              <Plus size={16} /> New Cycle
            </Button>
          </div>

          {/* Create form */}
          {showForm && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
              <Card>
                <CardHeader>
                  <h2 className="section-title">Create New Cycle</h2>
                </CardHeader>
                <CardBody>
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="label">Year</label>
                        <input {...register('year', { required: true })} type="number" className="input-field" />
                      </div>
                      <div>
                        <label className="label">Cycle Name</label>
                        <input {...register('name')} placeholder="e.g. FY 2025-26" className="input-field" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="label">Goal Setting Opens</label>
                        <input {...register('goalSettingOpen', { required: true })} type="date" className="input-field" />
                      </div>
                      <div>
                        <label className="label">Goal Setting Closes</label>
                        <input {...register('goalSettingClose', { required: true })} type="date" className="input-field" />
                      </div>
                    </div>

                    <div>
                      <label className="label mb-3 block">Quarterly Check-in Windows</label>
                      <div className="space-y-3">
                        {QUARTER_NAMES.map((qName, i) => (
                          <div key={qName} className="grid grid-cols-3 gap-3 items-center">
                            <span className="text-sm font-semibold px-3 py-2 rounded-lg text-center" style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-primary)' }}>
                              {qName}
                            </span>
                            <div>
                              <input
                                {...register(`quarters.${i}.opens`, { required: true })}
                                type="date"
                                placeholder="Opens"
                                className="input-field"
                              />
                            </div>
                            <div>
                              <input
                                {...register(`quarters.${i}.closes`, { required: true })}
                                type="date"
                                placeholder="Closes"
                                className="input-field"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-end gap-3">
                      <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
                      <Button type="submit" loading={saving}>Create Cycle</Button>
                    </div>
                  </form>
                </CardBody>
              </Card>
            </motion.div>
          )}

          {/* Existing cycles */}
          {cycles.length === 0 ? (
            <EmptyState icon="📅" title="No cycles yet" description="Create your first annual cycle to get started." />
          ) : (
            <div className="space-y-3">
              {cycles.map((c, i) => (
                <motion.div
                  key={c._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="card p-5"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-900">{c.name || `FY ${c.year}`}</h3>
                        {c.isActive && (
                          <span className="flex items-center gap-1 text-xs text-success bg-green-50 px-2 py-0.5 rounded-full">
                            <CheckCircle size={10} /> Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500">
                        Goal Setting: {format(new Date(c.goalSettingOpen), 'MMM d')} – {format(new Date(c.goalSettingClose), 'MMM d, yyyy')}
                      </p>
                    </div>
                    <Calendar size={18} className="text-gray-300" />
                  </div>

                  <div className="grid grid-cols-4 gap-2 mt-4">
                    {c.quarters?.map((q) => (
                      <div key={q.name} className="rounded-lg p-2.5 text-center" style={{ background: 'var(--color-surface-2)' }}>
                        <p className="text-xs font-bold text-primary">{q.name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {format(new Date(q.opens), 'MMM d')} – {format(new Date(q.closes), 'MMM d')}
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </PageWrapper>
    </AppLayout>
  );
}
