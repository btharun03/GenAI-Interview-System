const nodemailer = require('nodemailer');

// Gmail SMTP configuration - exact setup for App Password authentication
const createTransporter = () => {
  return nodemailer.createTransporter({
    service: 'gmail', // Use Gmail service for better compatibility
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS // App Password, not regular password
    },
    // Additional security options
    secure: false, // Use STARTTLS
    requireTLS: true,
    tls: {
      rejectUnauthorized: false
    }
  });
};

// Send report - exact Python email format
const sendReport = async (email, scores, selList, codingOutline, feedback) => {
  console.log('Preparing email report for:', email);
  
  // Python: key_map = {m['q']: m['true'] for m in sel_list}
  // Python: usr_map = {m['q']: m['sel']  for m in sel_list}
  const keyMap = {};
  const usrMap = {};
  
  selList.forEach(item => {
    keyMap[item.q] = item.true;
    usrMap[item.q] = item.sel;
  });
  
  // Exact Python email body format
  const body = `
Date: ${new Date().toLocaleString()}
Scores: ${JSON.stringify(scores)}

MCQ Answer Key:
${JSON.stringify(keyMap, null, 2)}

Your MCQ Choices:
${JSON.stringify(usrMap, null, 2)}

Coding Outline:
${codingOutline || 'Not available'}

Behavioural Feedback:
${feedback || 'Not evaluated'}
`;

  const mailOptions = {
    from: process.env.SMTP_USER, // Use authenticated user as sender
    to: email,
    subject: 'Interview Practice Report', // Exact Python subject
    text: body
  };

  try {
    console.log('Attempting Gmail SMTP connection...');
    console.log('SMTP User:', process.env.SMTP_USER);
    console.log('SMTP Pass configured:', !!process.env.SMTP_PASS);
    
    const transporter = createTransporter();
    
    // Verify connection first
    await transporter.verify();
    console.log('Gmail SMTP connection verified successfully');
    
    const result = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully via Gmail SMTP:', result.messageId);
    
    return { 
      success: true, 
      message: `✅ Email sent via Gmail SMTP!` // Exact Python success message
    };
  } catch (error) {
    console.error('Gmail SMTP error details:', {
      code: error.code,
      command: error.command,
      response: error.response,
      responseCode: error.responseCode
    });
    
    // Provide specific error guidance
    let errorMessage = `❌ SMTP error: ${error.message}`;
    
    if (error.code === 'EAUTH' || error.responseCode === 535) {
      errorMessage += '\n\nTroubleshooting:\n' +
        '1. Ensure 2-Factor Authentication is enabled on Gmail\n' +
        '2. Generate an App Password (not your regular password)\n' +
        '3. Use the 16-character App Password in SMTP_PASS\n' +
        '4. Check that SMTP_USER matches your Gmail address';
    }
    
    throw new Error(errorMessage);
  }
};

module.exports = { sendReport };