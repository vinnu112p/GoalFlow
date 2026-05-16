require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../src/models/User.model');
const Cycle = require('../src/models/Cycle.model');

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  // Clear existing seed data
  await User.deleteMany({ email: { $in: ['admin@goalflow.com', 'manager@goalflow.com', 'employee@goalflow.com', 'employee2@goalflow.com'] } });
  await Cycle.deleteMany({ name: 'FY 2025-26' });

  // Create users
  const admin = await User.create({
    name: 'Admin HR',
    email: 'admin@goalflow.com',
    password: 'Admin@123',
    role: 'admin',
    department: 'HR',
  });

  const manager = await User.create({
    name: 'Sarah Manager',
    email: 'manager@goalflow.com',
    password: 'Manager@123',
    role: 'manager',
    department: 'Engineering',
    managerId: admin._id,
  });

  const employee = await User.create({
    name: 'John Employee',
    email: 'employee@goalflow.com',
    password: 'Employee@123',
    role: 'employee',
    department: 'Engineering',
    managerId: manager._id,
  });

  const employee2 = await User.create({
    name: 'Jane Smith',
    email: 'employee2@goalflow.com',
    password: 'Employee@123',
    role: 'employee',
    department: 'Engineering',
    managerId: manager._id,
  });

  // Create active cycle for FY 2025-26
  const cycle = await Cycle.create({
    year: 2025,
    name: 'FY 2025-26',
    goalSettingOpen: new Date('2026-01-01'),
    goalSettingClose: new Date('2026-12-31'),
    quarters: [
      { name: 'Q1', opens: new Date('2026-01-01'), closes: new Date('2026-12-31') },
      { name: 'Q2', opens: new Date('2026-10-01'), closes: new Date('2026-10-31') },
      { name: 'Q3', opens: new Date('2027-01-01'), closes: new Date('2027-01-31') },
      { name: 'Q4', opens: new Date('2027-03-01'), closes: new Date('2027-04-15') },
    ],
    isActive: true,
  });

  console.log('✅ Seed complete!');
  console.log('─────────────────────────────────────');
  console.log('Demo Credentials:');
  console.log('  Admin:    admin@goalflow.com    / Admin@123');
  console.log('  Manager:  manager@goalflow.com  / Manager@123');
  console.log('  Employee: employee@goalflow.com / Employee@123');
  console.log('─────────────────────────────────────');
  console.log(`Cycle: ${cycle.name} (Active)`);

  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
