import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Plus, Edit2 as Edit, UserCheck, UserX, Users, Search, Power } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageWrapper } from '../../components/layout/PageWrapper';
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
    reset({ name: '', email: '', password: '', role: 'employee', department: '', managerId: '', profilePicture: '' });
    setShowModal(true);
  };

  const openEdit = (user) => {
    setEditUser(user);
    reset({ name: user.name, email: user.email, role: user.role, department: user.department || '', managerId: user.managerId?._id || user.managerId || '', profilePicture: user.profilePicture || '' });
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

  return (
    <>
      <PageWrapper>
        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="page-title">Organization Management</h1>
              <p className="text-sm text-gray-500 mt-1">Add users, assign reporting managers, and manage system access.</p>
            </div>
            <Button onClick={openCreate} className="flex items-center gap-2">
              <Users size={16} /> Add New User
            </Button>
          </div>

          <div className="card overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center gap-4 bg-gray-50/50">
              <div className="relative w-72">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, email, department..."
                  className="input-field pl-8 text-sm"
                />
              </div>
            </div>

            {loading ? (
              <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
            ) : filtered.length === 0 ? (
              <EmptyState icon={<Users size={24} />} title="No users found" description="Try refining your search query." />
            ) : (
              <div className="overflow-x-auto">
                <table className="table-modern w-full text-sm">
                  <thead>
                    <tr>
                      <th className="text-left py-3 px-5 text-xs font-semibold text-gray-500 uppercase">Name / Email</th>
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
                            {u.profilePicture ? (
                              <img
                                src={u.profilePicture}
                                alt={u.name}
                                className="w-7 h-7 rounded-full object-cover border border-gray-100 dark:border-gray-800 shadow-sm flex-shrink-0"
                              />
                            ) : (
                              <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold shadow-sm">
                                {u.name?.[0]}
                              </div>
                            )}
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
                          <div className="flex items-center gap-1.5">
                            <button onClick={() => openEdit(u)} className="p-1.5 rounded-lg text-gray-400 hover:text-primary hover:bg-primary-light transition-colors">
                              <Edit size={14} />
                            </button>
                            <button onClick={() => toggleActive(u)} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                              <Power size={14} />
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Manager</label>
              <select {...register('managerId')} className="input-field">
                <option value="">No manager</option>
                {managers.map((m) => (
                  <option key={m._id} value={m._id}>{m.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Profile Picture URL</label>
              <input {...register('profilePicture')} className="input-field" placeholder="https://example.com/avatar.png" />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editUser ? 'Update' : 'Create'} User</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
