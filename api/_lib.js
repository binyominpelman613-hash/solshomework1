const admin = require('firebase-admin');
if (!admin.apps.length) admin.initializeApp({credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});
const db = admin.firestore();
const crypto = require('crypto');
const ph = (pin, salt) => crypto.pbkdf2Sync(String(pin), salt, 100000, 32, 'sha256').toString('hex');
async function who(req) {
  const t = (req.headers.authorization || '').replace('Bearer ', '');
  try { const d = await admin.auth().verifyIdToken(t); const u = await db.doc('users/' + d.uid).get(); return u.exists ? {uid: d.uid, ...u.data()} : null; } catch (e) { return null; }
}
const send = (res, code, o) => res.status(code).json(o);
module.exports = {admin, db, ph, who, send, crypto};
