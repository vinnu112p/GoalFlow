import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Plus, Edit2, UserCheck, UserX } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AppLayout } from '../../components/layout/AppLayout';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { adminService } from '../../services/admin.service';

const ROLE_COLOR = { employee: 'blue', manager: 'purple', admin: 'amber' };

export default function OrgManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const load = async () => {
    try {
      const res = await adminService.getUsers();
      setUsers(res.data.data);
    } catch (_) {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditUser(null);
    reset({ name: '', email: '', password: '', role: 'employee', department: '', managerId: '' });
    setShowModal(true);
  };

  const openEdit = (user) => {
    setEditUser(user);
    reset({ name: user.name, email: user.email, role: user.role, department: user.department || '', managerId: user.managerId?._id || user.managerId || '' });
    setShowModal(true);
  };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      if (editUser) {
        await adminService.updateUser(editUser._id, data);
        toast.success('User updated');
      } else {
        await adminService.createUser(data);
        toast.success('User created');
      }
      setShowModal(false);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (user) => {
    try {
      await adminService.updateUser(user._id, { isActive: !user.isActive });
      toast.success(user.isActive ? 'User deactivated' : 'User activated');
      await load();
    } catch (_) {
      toast.error('Failed to update user');
    }
  };

  const managers = users.filter((u) => u.role === 'manager');
  const filtered = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.department?.toLowerCase().includes(search.toLowerCase())
  );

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
              <h1 className="page-title">Org Management</h1>
              <p className="text-sm text-gray-500 mt-1">{users.length} users total</p>
            </div>
            <Button onClick={openCreate}><Plus size={16} /> Add User</Button>
          </div>

          {/* Search */}
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or department..."
            className="input-field max-w-sm"
          />

          {filtered.length === 0 ? (
            <EmptyState icon="👥" title="No users found" />
          ) : (
            <div className="card overflow-hidden">
              <table className="w-full text-sm">
                <thead style={{ background: 'var(--color-surface-2)', borderBottom: '1px solid var(--color-border)' }}>
                  <tr>
                    <th className="text-left py-3 px-5 text-xs font-semibold text-gray-500 uppercase">User</th>
                    <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase">Role</th>
                    <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase">Department</th>
                    <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase">Manager</th>
                    <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                    <th className="py-3 px-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u, i) => (
                    <motion.tr
                      key={u._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="transition-colors hover:bg-gray-50/10" style={{ borderTop: '1px solid var(--color-border)' }}
                    >
                      <td className="py-3 px-5">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">
                            {u.name?.[0]}
                          </div>
                          <div>
                            <p className="font-medium" style={{ color: 'var(--color-text-primary)' }}>{u.name}</p>
                            <p className="text-xs text-gray-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <Badge color={ROLE_COLOR[u.role]}>{u.role}</Badge>
                      </td>
                      <td className="py-3 px-3 text-gray-500 text-xs">{u.department || '—'}</td>
                      <td className="py-3 px-3 text-gray-500 text-xs">{u.managerId?.name || '—'}</td>
                      <td className="py-3 px-3">
                        <span className={`text-xs font-medium ${u.isActive ? 'text-success' : 'text-gray-400'}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEdit(u)} className="p-1.5 rounded-lg text-gray-400 hover:text-primary hover:bg-primary-light transition-colors">
                            <Edit2 size={13} />
                          </button>
                          <button onClick={() => toggleActive(u)} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                            {u.isActive ? <UserX size={13} /> : <UserCheck size={13} />}
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </PageWrapper>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editUser ? 'Edit User' : 'Add User'} size="md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Full Name</label>
              <input {...register('name', { required: 'Required' })} className="input-field" placeholder="John Doe" />
              {errors.name && <p className="error-text">{errors.name.message}</p>}
            </div>
            <div>
              <label className="label">Email</label>
              <input {...register('email', { required: 'Required' })} type="email" className="input-field" placeholder="john@company.com" />
              {errors.email && <p className="error-text">{errors.email.message}</p>}
            </div>
          </div>

          {!editUser && (
            <div>
              <label className="label">Password</label>
              <input {...register('password', { required: 'Required' })} type="password" className="input-field" placeholder="Min 8 characters" />
              {errors.password && <p className="error-text">{errors.password.message}</p>}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Role</label>
              <select {...register('role')} className="input-field">
                <option value="employee">Employee</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="label">Department</label>
              <input {...register('department')} className="input-field" placeholder="e.g. Engineering" />
            </div>
          </div>

          <div>
            <label className="label">Manager</label>
            <select {...register('managerId')} className="input-field">
              <option value="">No manager</option>
              {managers.map((m) => (
                <option key={m._id} value={m._id}>{m.name}</option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editUser ? 'Update' : 'Create'} User</Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
