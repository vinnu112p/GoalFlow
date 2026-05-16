import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AppLayout } from '../../components/layout/AppLayout';
import { GoalForm } from '../../components/goals/GoalForm';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import useGoals from '../../hooks/useGoals';

export default function CreateGoal() {
  const navigate = useNavigate();
  const { fetchMyGoals, createGoal, totalWeightage } = useGoals();

  useEffect(() => { fetchMyGoals(); }, [fetchMyGoals]);

  const handleSubmit = async (data) => {
    try {
      await createGoal(data);
      navigate('/employee/goals');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create goal');
    }
  };

  return (
    <AppLayout>
      <PageWrapper>
        <div className="p-6 max-w-2xl mx-auto">
          <h1 className="page-title mb-6">Add New Goal</h1>
          <Card>
            <CardBody>
              <GoalForm
                onSubmit={handleSubmit}
                onCancel={() => navigate('/employee/goals')}
                remainingWeightage={100 - totalWeightage}
              />
            </CardBody>
          </Card>
        </div>
      </PageWrapper>
    </AppLayout>
  );
}
