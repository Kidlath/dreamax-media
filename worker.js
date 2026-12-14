export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/auth') return startLogin(url, env);
    if (url.pathname === '/api/callback') return finishLogin(request, url, env);
    return env.ASSETS.fetch(request);
  },
};

function startLogin(url, env) {
  const state = crypto.randomUUID();
  const authUrl = new URL('https://github.com/login/oauth/authorize');
  authUrl.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  authUrl.searchParams.set('redirect_uri', url.origin + '/api/callback');
  authUrl.searchParams.set('scope', 'repo,user');
  authUrl.searchParams.set('state', state);
  return new Response(null, {
    status: 302,
    headers: {
      Location: authUrl.toString(),
      'Set-Cookie': 'oauth_state=' + state + '; HttpOnly; Secure; Path=/api; Max-Age=600; SameSite=Lax',
    },
  });
}

async function finishLogin(request, url, env) {
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookie = request.headers.get('Cookie') || '';
  const saved = (cookie.match(/(?:^|;\s*)oauth_state=([^;]+)/) || [])[1];
  if (!code || !state || state !== saved) {
    return new Response('Invalid login request. Close this window and try again.', { status: 400 });
  }
  const res = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'User-Agent': 'dreamax-media-cms' },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code: code,
      redirect_uri: url.origin + '/api/callback',
    }),
  });
  const data = await res.json();
  const message = data.access_token
    ? 'authorization:github:success:' + JSON.stringify({ token: data.access_token, provider: 'github' })
    : 'authorization:github:error:' + JSON.stringify(data);
  const safe = JSON.stringify(message).replace(/</g, '\\u003c');
  const html =
    '<!doctype html><html><body><script>(function(){' +
    'var msg=' + safe + ';' +
    'function receive(e){if(e.origin!==location.origin)return;' +
    'window.opener.postMessage(msg,location.origin);' +
    'window.removeEventListener("message",receive,false);}' +
    'window.addEventListener("message",receive,false);' +
    'window.opener.postMessage("authorizing:github",location.origin);' +
    '})();</script></body></html>';
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html;charset=UTF-8',
      'Set-Cookie': 'oauth_state=; Max-Age=0; Path=/api; Secure; HttpOnly',
    },
  });
}
