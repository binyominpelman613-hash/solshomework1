const {admin, db, ph, send} = require('./_lib');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, {error: 'POST only'});
  const {username, pin, newPassword} = req.body || {};
  const bad = () => send(res, 403, {error: 'Invalid username or PIN, or PIN locked. Ask the admin.'});
  if (typeof username !== 'string' || typeof newPassword !== 'string' || newPassword.length < 6) return send(res, 400, {error: 'Bad input'});
  let u; try { u = await admin.auth().getUserByEmail(username.trim().toLowerCase() + '@solshomework.app'); } catch (e) { return bad(); }
  const ref = db.doc('pins/' + u.uid), s = await ref.get();
  if (!s.exists || (s.data().fails || 0) >= 5) return bad();
  if (ph(pin, s.data().salt) !== s.data().hash) { await ref.update({fails: (s.data().fails || 0) + 1}); return bad(); }
  await admin.auth().updateUser(u.uid, {password: newPassword});
  await ref.update({fails: 0});
  send(res, 200, {ok: true});
};
