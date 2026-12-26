const router = require('express').Router();
const { Complaint } = require('../models');
const { auth, wardenOnly } = require('../middleware/auth');

router.use(auth);

router.get('/', async (req, res) => {
  const filter = req.user.role === 'warden' ? {} : { student: req.user.id };
  res.json(await Complaint.find(filter).populate('student', 'name').sort('-createdAt'));
});

router.post('/', async (req, res) => {
  const { category, room, description } = req.body || {};
  const complaint = await Complaint.create({ category, room, description, student: req.user.id });
  res.status(201).json(complaint);
});

router.patch('/:id/status', wardenOnly, async (req, res) => {
  const next = { Open: 'In Progress', 'In Progress': 'Resolved' };
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
  if (!req.body?.status || next[complaint.status] !== req.body.status)
    return res.status(400).json({ message: 'Invalid status change' });
  complaint.status = req.body.status;
  res.json(await complaint.save());
});

module.exports = router;