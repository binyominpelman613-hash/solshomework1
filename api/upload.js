const {who, send} = require('./_lib');
const {put} = require('@vercel/blob');
module.exports.config = {api: {bodyParser: false}};
module.exports = async (req, res) => {
  const me = await who(req);
  if (!me || me.status !== 'active' || me.role !== 'student') return send(res, 403, {error: 'Not allowed'});
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > 4 * 1024 * 1024) return send(res, 413, {error: 'File over 4 MB'}); chunks.push(c); }
  const name = String(req.query.name || 'file').replace(/[^\w.-]/g, '_').slice(0, 80);
  const b = await put(`submissions/${me.uid}/${name}`, Buffer.concat(chunks), {access: 'public', addRandomSuffix: true, contentType: req.headers['content-type'] || 'application/octet-stream'});
  send(res, 200, {url: b.url});
};
module.exports.config = {api: {bodyParser: false}};
