const SignupModel = require('../model/Signup_Model');
const axios = require('axios');

// Sign up a new user using Supabase Auth
async function signupUser(req, res) {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ error: 'Email and Password are required' });

  // Email existence check using AbstractAPI
  const apiKey = process.env.ABSTRACTAPI_EMAIL_VERIFICATION_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Email verification API key not set' });
  }
try {
  const verifyUrl = `https://emailreputation.abstractapi.com/v1/?api_key=${apiKey}&email=${encodeURIComponent(email)}`;
  const verifyRes = await axios.get(verifyUrl);
  console.log("API Response:", verifyRes.data); // Log the full response
  
  const isDeliverable = verifyRes.data?.email_deliverability?.status === 'deliverable';
  if (!isDeliverable) {
    return res.status(400).json({ error: 'The email address does not exist or cannot receive mail.' });
  }
} catch (err) {
  console.error("Email verification error:", err.message); // Log the actual error
  if (err.response) {
    console.error("API Error Status:", err.response.status);
    console.error("API Error Data:", err.response.data);
  }
  return res.status(500).json({ error: 'Failed to verify email existence. Please try again later.' });
}

  try {
    const result = await SignupModel.signupUser(email, password);
    if (!result.success) {
      return res.status(500).json({ error: result.error });
    }
    // Return Supabase user and session (token)
    return res.status(201).json({ user: result.user, session: result.session });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  signupUser,
};