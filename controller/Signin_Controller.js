const SigninModel = require('../model/Signin_Model');

// Sign in a user using Supabase Auth
async function signinUser(req, res) {
  const { email, password } = req.body;

  try {
    const result = await SigninModel.signinUser(email, password);
    if (!result.success) {
      return res.status(401).json({ error: result.error });
    }
    // Return Supabase user and session (has JWT)
    return res.status(200).json({
      message: "Signin successful",
      user: result.user,
      session: result.session
    });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error occurred' });
  }
}

module.exports = {
  signinUser,
}; 