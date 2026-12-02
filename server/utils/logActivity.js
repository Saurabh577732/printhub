const AdminActivityLog = require('../models/AdminActivityLog');
module.exports = (req, action, target, meta) =>
  AdminActivityLog.create({ admin: req.user._id, action, target, meta, ip: req.ip }).catch(() => {});
