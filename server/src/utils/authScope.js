const User = require('../models/User.model');

// Admins can act on anyone. Managers can only act on their direct reports.
const canManageEmployee = async (actor, employeeId) => {
  if (!employeeId) return false;
  if (actor.role === 'admin') return true;
  if (actor.role === 'manager') {
    const employee = await User.findById(employeeId).select('managerId');
    return !!employee && !!employee.managerId && employee.managerId.toString() === actor._id.toString();
  }
  return false;
};

// Same as canManageEmployee, but also allows the employee themself (read-scoped checks).
const canViewEmployee = async (actor, employeeId) => {
  if (!employeeId) return false;
  if (actor._id.toString() === employeeId.toString()) return true;
  return canManageEmployee(actor, employeeId);
};

module.exports = { canManageEmployee, canViewEmployee };
