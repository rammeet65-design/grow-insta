const $ = (id) => document.getElementById(id);

function showApp(email) {
  $('auth-screen').hidden = true;
  $('app-content').hidden = false;
  const name = email.split('@')[0] || 'Member';
  const greeting = $('member-name');
  if (greeting) greeting.textContent = name;
}
function showLogin() {
  $('app-content').hidden = true;
  $('auth-screen').hidden = false;
}
const savedEmail = sessionStorage.getItem('insta-grow-demo-email');
if (savedEmail) showApp(savedEmail);
else showLogin();

$('auth-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const email = $('auth-email').value.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    $('auth-message').textContent = 'Please enter a valid email address.';
    $('auth-message').className = 'auth-message error';
    return;
  }
  sessionStorage.setItem('insta-grow-demo-email', email);
  showApp(email);
});
$('logout-btn').addEventListener('click', () => {
  sessionStorage.removeItem('insta-grow-demo-email');
  $('auth-email').value = '';
  showLogin();
});
$('whatsapp-help').addEventListener('click', () => {
  $('auth-message').textContent = 'WhatsApp support number has not been added yet.';
  $('auth-message').className = 'auth-message';
});
