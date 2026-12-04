const {admin, db, who, send} = require('./_lib');
module.exports = async (req, res) => {
  const me = await who(req);
  if (!me || me.role !== 'admin' || me.status !== 'active') return send(res, 403, {error: 'Admins only'});
  const uid = (req.body || {}).uid;
  if (uid === me.uid) return send(res, 400, {error: "Can't delete yourself"});
  await admin.auth().deleteUser(uid).catch(() => {});
  await db.doc('users/' + uid).delete(); await db.doc('pins/' + uid).delete().catch(() => {});
  send(res, 200, {ok: true});
};
