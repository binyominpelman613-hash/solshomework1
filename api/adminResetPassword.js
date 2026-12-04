const {admin, db, who, send, crypto} = require('./_lib');
module.exports = async (req, res) => {
  const me = await who(req);
  if (!me || me.role !== 'admin' || me.status !== 'active') return send(res, 403, {error: 'Admins only'});
  const uid = (req.body || {}).uid, temp = crypto.randomBytes(5).toString('hex');
  await admin.auth().updateUser(uid, {password: temp});
  await db.doc('pins/' + uid).update({fails: 0}).catch(() => {});
  send(res, 200, {temp});
};
