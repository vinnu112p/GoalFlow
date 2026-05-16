import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Share2, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AppLayout } from '../../components/layout/AppLayout';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { UoMSelector } from '../../components/goals/UoMSelector';
import { THRUST_AREAS } from '../../utils/constants';
import { adminService } from '../../services/admin.service';

export default function SharedGoalPush() {
  const [users, setUsers] = useState([]);
  const [selectedRecipients, setSelectedRecipients] = useState([]);
  const [saving, setSaving] = useState(false);
  const [uom, setUom] = useState('');
  const [search, setSearch] = useState('');

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm({
    defaultValues: { thrustArea: '', title: '', description: '', target: '', primaryOwnerId: '', weightage: 10 },
  });

  useEffect(() => {
    adminService.getAllUsers()
      .then((r) => setUsers(r.data.data.filter((u) => u.role === 'employee')))
      .catch(() => {});
  }, []);

  const toggleRecipient = (id) => {
    setSelectedRecipients((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  };

  const onSubmit = async (data) => {
    if (selectedRecipients.length === 0) {
      toast.error('Select at least one recipient');
      return;
    }
    setSaving(true);
    try {
      await adminService.pushSharedGoal({
        ...data,
        uom,
        target: data.target ? Number(data.target) : null,
        recipientIds: selectedRecipients,
        weightage: Number(data.weightage),
      });
      toast.success(`Shared goal pushed to ${selectedRecipients.length} employees`);
      reset();
      setUom('');
      setSelectedRecipients([]);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to push shared goal');
    } finally {
      setSaving(false);
    }
  };

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.department?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout>
      <PageWrapper>
        <div className="p-6 max-w-3xl mx-auto space-y-5">
          <div>
            <h1 className="page-title">Push Shared Goal</h1>
            <p className="text-sm text-gray-500 mt-1">Push a departmental KPI to multiple employees. Title and target will be locked; only weightage is editable.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Card>
              <CardHeader><h2 className="section-title">Goal Details</h2></CardHeader>
              <CardBody className="space-y-4">
                <div>
                  <label className="label">Thrust Area</label>
                  <select {...register('thrustArea', { required: 'Required' })} className="input-field">
                    <option value="">Select thrust area...</option>
                    {THRUST_AREAS.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  {errors.thrustArea && <p className="error-text">{errors.thrustArea.message}</p>}
                </div>

                <div>
                  <label className="label">Goal Title</label>
                  <input {...register('title', { required: 'Required' })} className="input-field" placeholder="e.g. Achieve zero safety incidents" />
                  {errors.title && <p className="error-text">{errors.title.message}</p>}
                </div>

                <div>
                  <label className="label">Description <span className="text-gray-400 font-normal">(optional)</span></label>
                  <textarea {...register('description')} rows={2} className="input-field resize-none" />
                </div>

                <UoMSelector value={uom} onChange={setUom} error={!uom && 'Select UoM'} />

                {uom && uom !== 'zero' && uom !== 'timeline' && (
                  <div>
                    <label className="label">Target Value</label>
                    <input {...register('target')} type="number" className="input-field" placeholder="e.g. 100" />
                  </div>
                )}

                <div>
                  <label className="label">Default Weightage for Recipients (%)</label>
                  <input {...register('weightage')} type="number" min={10} max={100} className="input-field" />
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h2 className="section-title">Recipients</h2>
                  <span className="text-xs text-gray-500">{selectedRecipients.length} selected</span>
                </div>
              </CardHeader>
              <CardBody className="space-y-3">
                <div>
                  <label className="label">Primary Owner (logs achievements)</label>
                  <select {...register('primaryOwnerId', { required: 'Required' })} className="input-field">
                    <option value="">Select primary owner...</option>
                    {users.map((u) => <option key={u._id} value={u._id}>{u.name} — {u.department}</option>)}
                  </select>
                  {errors.primaryOwnerId && <p className="error-text">{errors.primaryOwnerId.message}</p>}
                </div>

                <div>
                  <label className="label">Additional Recipients</label>
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search employees..."
                    className="input-field mb-2"
                  />
                  <div className="max-h-48 overflow-y-auto rounded-lg" style={{ border: '1px solid var(--color-border)', background: 'var(--color-surface-2)' }}>
                    {filteredUsers.map((u) => (
                      <div
                        key={u._id}
                        onClick={() => toggleRecipient(u._id)}
                        className="flex items-center justify-between px-3 py-2.5 cursor-pointer transition-colors" style={{ borderBottom: '1px solid var(--color-border)' }}>
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">
                            {u.name?.[0]}
                          </div>
                          <div>
                            <p className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>{u.name}</p>
                            <p className="text-xs text-gray-400">{u.department}</p>
                          </div>
                        </div>
                        {selectedRecipients.includes(u._id) && <Check size={14} className="text-success" />}
                      </div>
                    ))}
                  </div>
                </div>
              </CardBody>
            </Card>

            <div className="flex justify-end">
              <Button type="submit" loading={saving} size="lg">
                <Share2 size={16} /> Push Shared Goal
              </Button>
            </div>
          </form>
        </div>
      </PageWrapper>
    </AppLayout>
  );
}
