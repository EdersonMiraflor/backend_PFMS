const supabase = require('../configure/supabase');

// Signin using Supabase Auth
async function signinUser(email, password) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return { success: false, error: error.message };
    }
    // Data contains user and session objects
    return { success: true, user: data.user, session: data.session };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

module.exports = {
  signinUser,
}; 