const REQUIRED_VARS = [
  'MONGODB_URI',
  'JWT_SECRET',
  'JWT_REFRESH_SECRET',
  'PORT',
  'CLIENT_URL',
  'SMTP_USER',
  'SMTP_PASS',
  'GROQ_API_KEY',
];

function validateEnv() {
  const missing = REQUIRED_VARS.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error('\n❌ STARTUP FAILED — Missing environment variables:');
    missing.forEach((key) => console.error(`   • ${key}`));
    console.error('\nCheck your .env file and try again.\n');
    process.exit(1);
  }

  if (process.env.JWT_SECRET.length < 32) {
    console.error('❌ JWT_SECRET must be at least 32 characters long.');
    process.exit(1);
  }

  if (process.env.JWT_REFRESH_SECRET.length < 32) {
    console.error('❌ JWT_REFRESH_SECRET must be at least 32 characters long.');
    process.exit(1);
  }

  console.log('✅ Environment validated successfully.');
}

module.exports = { validateEnv };
