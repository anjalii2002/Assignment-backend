

const nodemailer = require("nodemailer");
require("dotenv").config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER || 'anjalichaturvedi0002@gmail.com',
    pass: process.env.EMAIL_PASS || "tcnlidxussnychof",
  },
});

const sendEmail = async (to, subject, html) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER || 'anjalichaturvedi0002@gmail.com',
      to,
      subject,
      html,
    });
    console.log(` Email sent to: ${to}, Message ID: ${info.messageId}`);
  } catch (error) {
    console.error(`Failed to send email to: ${to}`, error);
  }
};

module.exports = sendEmail;
