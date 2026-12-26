const { Schema, model } = require('mongoose');

const User = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'warden'], default: 'student' },
}));

const Complaint = model('Complaint', new Schema({
  student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String, enum: ['Electrical', 'Plumbing', 'Internet', 'Cleaning', 'Other'], required: true },
  room: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true, maxlength: 500 },
  status: { type: String, enum: ['Open', 'In Progress', 'Resolved'], default: 'Open' },
}, { timestamps: true }));

module.exports = { User, Complaint };