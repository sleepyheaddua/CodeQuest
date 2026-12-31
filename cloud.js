/* Google login and private sync, through a Firebase project that the owner of this site creates. */
let fb, auth, fs, user = null;
/* Reads the pasted block as text, so a small typing mistake there can never stop the app. */
export async function config() {
  const t = await fetch('js/config.js', { cache: 'no-cache' }).then(r => r.ok ? r.text() : '').catch(() => ''), c = {};
  for (const [, k, v] of t.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/["']?(\w+)["']?\s*:\s*["']([^"'\s]+)["']/g)) c[k] = v;
  return c.apiKey && c.authDomain && c.projectId ? c : null;
}
/* onUser(user or null) runs after the saved login is read, and at each login or logout. */
export async function start(c, onUser) {
  fb = await import('../vendor/firebase.js');
  const app = fb.initializeApp(c);
  auth = fb.initializeAuth(app, { persistence: [fb.indexedDBLocalPersistence, fb.browserLocalPersistence], popupRedirectResolver: fb.browserPopupRedirectResolver });
  fs = fb.getFirestore(app);
  if (c.emulator) { fb.connectAuthEmulator(auth, `http://${c.emulator}:9099`, { disableWarnings: true }); fb.connectFirestoreEmulator(fs, c.emulator, 8080); }
  fb.onAuthStateChanged(auth, u => { user = u; onUser(u && { id: u.uid, name: u.displayName || u.email || '', email: u.email || '' }); });
}
export async function login() { const p = new fb.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); await fb.signInWithPopup(auth, p); }
export const logout = () => fb.signOut(auth);
const SIZE = 250000; // characters; a Firestore document holds 1 MiB and a character takes at most 3 bytes
const part = n => fb.doc(fs, 'users', user.uid, 'codequest', n);
export const remote = () => ({
  kind: 'google',
  read: () => fb.runTransaction(fs, async t => {
    const m = await t.get(part('meta')); if (!m.exists()) return null;
    const xs = await Promise.all(Array.from({ length: m.data().n }, (_, i) => t.get(part('p' + i))));
    return { data: JSON.parse(xs.map(x => x.data().text).join('')) };
  }),
  write: s => { const text = JSON.stringify(s), n = Math.ceil(text.length / SIZE); return fb.runTransaction(fs, async t => { for (let i = 0; i < n; i++) t.set(part('p' + i), { text: text.slice(i * SIZE, (i + 1) * SIZE) }); t.set(part('meta'), { n, updated: s.updated }); }); },
});
