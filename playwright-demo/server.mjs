import http from 'node:http';

const loginPage = `<!doctype html><html><body><main><h1>Sign in</h1><form id="login"><label>Username <input data-testid="username-input" name="username"></label><p data-testid="username-validation"></p><label>Password <input data-testid="password-input" name="password" type="password"></label><p data-testid="password-validation"></p><p data-testid="login-error" role="alert"></p><button data-testid="login-submit">Sign in</button></form><script>document.querySelector('#login').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),u=f.get('username'),p=f.get('password');document.querySelector('[data-testid=username-validation]').textContent=u?'':'Username is required';document.querySelector('[data-testid=password-validation]').textContent=p?'':'Password is required';if(!u||!p)return;const r=await fetch('/api/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({username:u,password:p})});if(r.ok){location='/dashboard'}else document.querySelector('[data-testid=login-error]').textContent=(await r.json()).error}</script></main></body></html>`;

function login({ username, password }) {
  const validUser = process.env.LOGIN_VALID_USERNAME ?? 'qa.user';
  const lockedUser = process.env.LOGIN_LOCKED_USERNAME ?? 'locked.user';
  const validPassword = process.env.LOGIN_VALID_PASSWORD ?? 'ValidPassword1!';
  if (username === lockedUser && password === validPassword) return [423, { error: 'This account is locked' }];
  if (username === validUser && password === validPassword) return [200, { accessToken: 'demo-token' }];
  return [401, { error: 'Invalid username or password' }];
}

http.createServer(async (req, res) => {
  if (req.url === '/login') return res.end(loginPage);
  if (req.url === '/dashboard') return res.end('<h1 data-testid="welcome-message">Welcome, qa.user</h1>');
  if (req.url === '/api/login' && req.method === 'POST') {
    let body = ''; for await (const chunk of req) body += chunk;
    const [status, payload] = login(JSON.parse(body || '{}'));
    res.writeHead(status, { 'content-type': 'application/json' }); return res.end(JSON.stringify(payload));
  }
  res.writeHead(404); res.end();
}).listen(3000, '127.0.0.1');
