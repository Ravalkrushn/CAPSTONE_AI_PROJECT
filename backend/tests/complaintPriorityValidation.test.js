import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { Complaint } from '../models/complaintModel.js';

describe('Complaint Schema & Controller Priority Normalization Suite', () => {
  it('normalizes uppercase HIGH to High without throwing ValidationError', async () => {
    const doc = new Complaint({
      user: new mongoose.Types.ObjectId(),
      title: 'Waterlogging on SG Highway',
      category: 'Drainage / Sewerage',
      description: 'Heavy flood underpass',
      location: 'SG Highway Underpass',
      priority: 'HIGH'
    });

    await doc.validate();
    assert.equal(doc.priority, 'High', 'Priority should be normalized to TitleCase High');
  });

  it('normalizes uppercase CRITICAL to Critical', async () => {
    const doc = new Complaint({
      user: new mongoose.Types.ObjectId(),
      title: 'Power line down',
      category: 'Safety',
      description: 'Live wire in water puddle',
      location: 'Maninagar',
      priority: 'CRITICAL'
    });

    await doc.validate();
    assert.equal(doc.priority, 'Critical');
  });

  it('normalizes lowercase high, low, medium, critical to TitleCase', async () => {
    const priorities = [
      { input: 'high', expected: 'High' },
      { input: 'low', expected: 'Low' },
      { input: 'medium', expected: 'Medium' },
      { input: 'critical', expected: 'Critical' }
    ];

    for (const { input, expected } of priorities) {
      const doc = new Complaint({
        user: new mongoose.Types.ObjectId(),
        title: 'Test issue',
        category: 'Road',
        description: 'Test description',
        location: 'Navrangpura',
        priority: input
      });

      await doc.validate();
      assert.equal(doc.priority, expected);
    }
  });

  it('falls back to Medium for unrecognized or empty priority values', async () => {
    const doc = new Complaint({
      user: new mongoose.Types.ObjectId(),
      title: 'Test issue',
      category: 'Road',
      description: 'Test description',
      location: 'Navrangpura',
      priority: 'URGENT_EMERGENCY'
    });

    await doc.validate();
    assert.equal(doc.priority, 'Medium');
  });

  it('normalizes status casing and handles IN_PROGRESS', async () => {
    const doc = new Complaint({
      user: new mongoose.Types.ObjectId(),
      title: 'Test issue',
      category: 'Road',
      description: 'Test description',
      location: 'Navrangpura',
      status: 'IN_PROGRESS'
    });

    await doc.validate();
    assert.equal(doc.status, 'In Progress');
  });
});
