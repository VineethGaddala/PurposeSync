const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // 1) Create a transporter
  // For production, use a real service like SendGrid, Mailgun, etc.
  // For this example, we'll use a development service like Mailtrap.
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  // 2) Define the email options
  const mailOptions = {
    from: 'PurposeSync Support <support@purposesync.com>',
    to: options.email,
    subject: options.subject,
    text: options.message,
    // html: // You can also send HTML content
  };

  // 3) Actually send the email
  await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;