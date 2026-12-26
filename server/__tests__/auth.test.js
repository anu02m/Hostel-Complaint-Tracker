const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User, Complaint } = require('../models');
const app = require('../server');

const TEST_MONGO_URI = 'mongodb://127.0.0.1:27017/hostel_test';
const JWT_SECRET = process.env.JWT_SECRET;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI, { dbName: 'hostel_test' });
  await User.init(); // make sure the unique email index exists
}, 20000);

afterAll(async () => {
  await mongoose.disconnect();
});

beforeEach(async () => {
  await User.deleteMany({});
  await Complaint.deleteMany({});
});

const decodeToken = (token) => jwt.verify(token, JWT_SECRET);

describe('Auth API', () => {
  describe('POST /api/auth/signup', () => {
    it('creates a student user and returns a token (201)', async () => {
      const res = await request(app)
        .post('/api/auth/signup')
        .send({ name: 'Alice', email: 'alice@example.com', password: 'password123' });
      expect(res.status).toBe(201);
      expect(res.body.token).toBeDefined();
      expect(res.body.name).toBe('Alice');
      expect(res.body.role).toBe('student');

      const payload = decodeToken(res.body.token);
      expect(payload.role).toBe('student');
    });

    it('returns 409 when email already registered', async () => {
      await request(app)
        .post('/api/auth/signup')
        .send({ name: 'Alice', email: 'dup@example.com', password: 'password123' });
      const res = await request(app)
        .post('/api/auth/signup')
        .send({ name: 'Bob', email: 'dup@example.com', password: 'password123' });
      expect(res.status).toBe(409);
      expect(res.body.message).toBe('Email already registered');
    });

    it('returns 400 when required fields missing', async () => {
      const res = await request(app)
        .post('/api/auth/signup')
        .send({ name: 'NoEmail' });
      expect(res.status).toBe(400);
    });

    it('returns 400 when password shorter than 6 chars', async () => {
      const res = await request(app)
        .post('/api/auth/signup')
        .send({ name: 'Carol', email: 'carol@example.com', password: 'short' });
      expect(res.status).toBe(400);
    });

    it('returns 400 when email is not a string', async () => {
      const res = await request(app)
        .post('/api/auth/signup')
        .send({ name: 'Dave', email: 123, password: 'password123' });
      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/auth/signup')
        .send({ name: 'Alice', email: 'alice@example.com', password: 'password123' });
    });

    it('returns 200 with token, name and role', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'alice@example.com', password: 'password123' });
      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.name).toBe('Alice');
      expect(res.body.role).toBe('student');
    });

    it('returns 401 for wrong password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'alice@example.com', password: 'wrongpassword' });
      expect(res.status).toBe(401);
    });

    it('returns 401 for unknown email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nobody@example.com', password: 'anything' });
      expect(res.status).toBe(401);
    });
  });

  describe('Role-based access to complaint routes', () => {
    let studentToken, studentId, wardenToken;

    beforeEach(async () => {
      const studentRes = await request(app)
        .post('/api/auth/signup')
        .send({ name: 'Student', email: 'student@example.com', password: 'password123' });
      studentToken = studentRes.body.token;
      studentId = decodeToken(studentToken).id;

      const wardenUser = await User.create({
        name: 'Warden',
        email: 'warden@example.com',
        password: await bcrypt.hash('password123', 10),
        role: 'warden',
      });
      wardenToken = jwt.sign(
        { id: wardenUser._id, role: 'warden' },
        JWT_SECRET,
        { expiresIn: '1d' }
      );
    });

    it('GET /api/complaints returns 401 without token', async () => {
      const res = await request(app).get('/api/complaints');
      expect(res.status).toBe(401);
    });

    it('student GET /api/complaints returns only their own complaints', async () => {
      await request(app)
        .post('/api/complaints')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ category: 'Electrical', room: '101', description: 'lights out' });

      const res = await request(app)
        .get('/api/complaints')
        .set('Authorization', `Bearer ${studentToken}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(1);
      expect(res.body[0].student.name).toBe('Student');
    });

    it('student PATCH /api/complaints/:id/status returns 403 (wardens only)', async () => {
      const complaint = await Complaint.create({
        category: 'Plumbing',
        room: '102',
        description: 'leak',
        student: studentId,
      });

      const res = await request(app)
        .patch(`/api/complaints/${complaint._id}/status`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ status: 'Resolved' });
      expect(res.status).toBe(403);
    });

    it('warden PATCH /api/complaints/:id/status returns 200 on valid transition', async () => {
      const complaint = await Complaint.create({
        category: 'Plumbing',
        room: '102',
        description: 'leak',
        student: studentId,
      });

      const res = await request(app)
        .patch(`/api/complaints/${complaint._id}/status`)
        .set('Authorization', `Bearer ${wardenToken}`)
        .send({ status: 'In Progress' });
      expect(res.status).toBe(200);
    });

    it('warden PATCH /api/complaints/:id/status returns 400 on invalid transition', async () => {
      const complaint = await Complaint.create({
        category: 'Plumbing',
        room: '102',
        description: 'leak',
        student: studentId,
      });

      const res = await request(app)
        .patch(`/api/complaints/${complaint._id}/status`)
        .set('Authorization', `Bearer ${wardenToken}`)
        .send({ status: 'Resolved' }); // skips 'In Progress'
      expect(res.status).toBe(400);
    });
  });
});
