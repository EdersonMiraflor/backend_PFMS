const supabase = require('../configure/supabase');

// Signup using Supabase Auth
// Note: User profile insertion is handled by database trigger (setup_user_profile_trigger.sql)
async function signupUser(email, password) {
  try {
    // Register user with Supabase Auth
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      return { success: false, error: error.message };
    }

    // The database trigger will automatically insert the user into the users table
    // Data contains user and session objects
    return { success: true, user: data.user, session: data.session };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

module.exports = {
  signupUser,
}; 