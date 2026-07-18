import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Sparkles, ChevronRight, Award, Plus, CheckCircle2, Target } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/ui/Button';
import { Card, CardBody } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Modal } from '../../components/ui/Modal';
import { templateService } from '../../services/template.service';
import { UOM_OPTIONS } from '../../utils/constants';
import toast from 'react-hot-toast';

export default function TemplateLibrary() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [applyLoading, setApplyLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    templateService.getTemplates()
      .then(res => {
        if (res.data?.success) setTemplates(res.data.data);
      })
      .catch(() => toast.error('Failed to load templates.'))
      .finally(() => setLoading(false));
  }, []);

  const handleApplyTemplate = async () => {
    if (!selectedTemplate) return;
    setApplyLoading(true);
    try {
      const response = await templateService.applyTemplate(selectedTemplate._id);
      if (response.data?.success) {
        toast.success(`Applied template "${selectedTemplate.name}"!`);
        setSelectedTemplate(null);
        navigate('/employee/goals');
      } else {
        toast.error(response.data?.message || 'Failed to apply template.');
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Error applying template.');
    } finally {
      setApplyLoading(false);
    }
  };

  const getUoMIcon = (uom) => {
    const Icon = UOM_OPTIONS.find(o => o.value === uom)?.icon || Target;
    return <Icon size={12} className="inline -mt-px" />;
  };

  if (loading) return (
    <>
      <div className="flex items-center justify-center h-full"><LoadingSpinner size="lg" /></div>
    </>
  );

  return (
    <>
      <PageWrapper>
        <div className="p-6 space-y-6">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div>
              <h1 className="page-title">OKR Template Library</h1>
              <p className="text-sm text-gray-500 mt-1">Browse pre-defined goal templates for your department and role.</p>
            </div>
            <Button size="sm" onClick={() => navigate('/employee/goals')}>
              Back to My Goals
            </Button>
          </div>

          {templates.length === 0 ? (
            <EmptyState
              icon={<BookOpen size={24} />}
              title="No templates found"
              description="No templates have been configured for your department yet. You can create your goals manually."
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {templates.map((template, idx) => (
                <motion.div
                  key={template._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                >
                  <Card className="h-full border border-gray-150 dark:border-gray-800 hover:shadow-lg transition-shadow duration-300 flex flex-col">
                    <CardBody className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-3">
                        {/* Title & Metadata */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">{template.name}</h3>
                            <div className="flex gap-2 items-center flex-wrap">
                              {template.department && (
                                <span className="text-[10px] px-2 py-0.5 rounded bg-violet-100 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 font-semibold uppercase tracking-wider">
                                  {template.department}
                                </span>
                              )}
                              {template.role && (
                                <span className="text-[10px] px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 capitalize">
                                  {template.role}
                                </span>
                              )}
                              <span className="text-[10px] text-gray-400 font-medium">Used {template.usageCount} times</span>
                            </div>
                          </div>
                          <BookOpen className="text-violet-500/80 flex-shrink-0" size={18} />
                        </div>

                        {/* Goals list */}
                        <div className="space-y-2">
                          <p className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Goals Included ({template.goals?.length})</p>
                          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                            {template.goals.map((g, gIdx) => (
                              <div key={gIdx} className="p-2 rounded-lg bg-gray-50 dark:bg-gray-900/30 border border-gray-100 dark:border-gray-900 text-xs">
                                <div className="flex justify-between items-start gap-3">
                                  <span className="font-semibold text-gray-800 dark:text-gray-250 truncate">{g.title}</span>
                                  <span className="text-violet-500 font-bold shrink-0">{g.weightage}%</span>
                                </div>
                                <div className="flex items-center gap-2 mt-1 text-[10px] text-gray-450">
                                  <span>{getUoMIcon(g.uom)} {g.uom.replace('numeric_', '').replace('_', ' ')}</span>
                                  {g.target != null && <span>Target: {g.target}</span>}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Apply button */}
                      <div className="pt-3 border-t border-gray-100 dark:border-gray-900 flex justify-end">
                        <Button
                          size="sm"
                          className="flex items-center gap-1 hover:scale-102 transition-transform"
                          onClick={() => setSelectedTemplate(template)}
                        >
                          Apply Template <ChevronRight size={13} />
                        </Button>
                      </div>
                    </CardBody>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </PageWrapper>

      {/* Confirm Modal */}
      <Modal
        isOpen={!!selectedTemplate}
        onClose={() => setSelectedTemplate(null)}
        title="Apply Goal Template?"
        size="sm"
      >
        {selectedTemplate && (
          <div className="space-y-4">
            <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
              Applying the template <strong className="text-gray-800 dark:text-gray-200">"{selectedTemplate.name}"</strong> will overwrite all draft goals in your current active goal sheet.
            </p>
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-400 rounded-lg text-xs leading-normal">
              <strong>Warning: </strong>Any unsaved draft goals you have created in this cycle will be lost. This action cannot be undone.
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" size="sm" onClick={() => setSelectedTemplate(null)} disabled={applyLoading}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleApplyTemplate} loading={applyLoading}>
                Confirm Overwrite
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
