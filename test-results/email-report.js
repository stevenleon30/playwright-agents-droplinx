const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

// Find the most recent report file
const reportsDir = path.join(__dirname);
const files = fs.readdirSync(reportsDir)
  .filter(f => f.endsWith('.txt'))
  .sort()
  .reverse();

if (files.length === 0) {
  console.error('No report files found');
  process.exit(1);
}

const latestReport = fs.readFileSync(
  path.join(reportsDir, files[0]), 'utf8'
);

// Email config — uses Gmail
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const mailOptions = {
  from: process.env.EMAIL_USER,
  to: process.env.EMAIL_USER,
  subject: `DropLinx Test Report — ${new Date().toLocaleDateString()}`,
  text: latestReport
};

transporter.sendMail(mailOptions, (error, info) => {
  if (error) {
    console.error('Email failed:', error);
  } else {
    console.log('✅ Report emailed successfully:', info.response);
  }
});
