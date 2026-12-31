import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.0';

const SUPABASE_URL = 'https://dnvejrnahzemfkzpbioj.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_u23aCTGWnSygd-tCf_fzJw_sfGEXCbp';
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const $ = (id) => document.getElementById(id);
let mode = 'login';

function message(text, type = '') {
  const node = $('auth-message');
  node.textContent = text;
  node.className = 'auth-message' + (type ? ' ' + type : '');
}
function setMode(next) {
  mode = next;
  const signup = mode === 'signup';
  $('auth-title').textContent = signup ? 'Create Account' : 'Login';
  $('auth-submit').textContent = signup ? 'Sign up' : 'Sign in';
  $('signup-name-wrap').hidden = !signup;
  $('signup-name').required = signup;
  $('auth-password').autocomplete = signup ? 'new-password' : 'current-password';
  $('switch-copy').textContent = signup ? 'Already have an account?' : 'New here?';
  $('switch-mode').textContent = signup ? 'Sign in' : 'Create an account';
  message('');
}
function showApp(user) {
  $('auth-screen').hidden = true;
  $('app-content').hidden = false;
  const name = user?.user_metadata?.username || user?.email?.split('@')[0] || 'Member';
  const greeting = $('member-name');
  if (greeting) greeting.textContent = name;
}
function showLogin() {
  $('app-content').hidden = true;
  $('auth-screen').hidden = false;
}
$('switch-mode').addEventListener('click', () => setMode(mode === 'login' ? 'signup' : 'login'));
$('auth-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = $('auth-email').value.trim();
  const password = $('auth-password').value;
  const username = $('signup-name').value.trim();
  $('auth-submit').disabled = true;
  message(mode === 'signup' ? 'Creating your account…' : 'Signing in…');
  try {
    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email, password,
        options: { data: { username }, emailRedirectTo: window.location.href.split('#')[0] }
      });
      if (error) throw error;
      if (data.session) showApp(data.user);
      else message('Account created. Please check your email and confirm your account, then sign in.', 'success');
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      showApp(data.user);
    }
  } catch (error) {
    message(error.message || 'Unable to complete sign-in. Please try again.', 'error');
  } finally {
    $('auth-submit').disabled = false;
  }
});
$('forgot-password').addEventListener('click', async () => {
  const email = $('auth-email').value.trim();
  if (!email) return message('Enter your email address first, then tap Password Lost.', 'error');
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.href.split('#')[0]
    });
    if (error) throw error;
    message('If the email is registered, a password reset link has been sent.', 'success');
  } catch (error) {
    message(error.message || 'Could not send the reset link.', 'error');
  }
});
$('logout-btn').addEventListener('click', async () => {
  await supabase.auth.signOut();
  showLogin();
});
$('whatsapp-help').addEventListener('click', () => message('WhatsApp support number has not been added yet.'));
supabase.auth.getSession().then(({ data: { session } }) => {
  if (session) showApp(session.user);
  else showLogin();
});
supabase.auth.onAuthStateChange((_event, session) => {
  if (session) showApp(session.user);
});
setMode('login');
