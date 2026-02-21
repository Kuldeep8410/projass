const axios = require('axios');
const mongoose = require('mongoose');
const Expert = require('./models/Expert');
require('dotenv').config();

async function test() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/expert_booking');
  const expert = await Expert.findOne();

  if (!expert) return console.log('No experts found');

  const slot = expert.availableSlots[0];
  const payload1 = {
    expertId: expert._id.toString(),
    user: { name: 'User 1', email: 'test@example.com', phone: '123' },
    date: slot.date,
    time: slot.time
  };

  const payload2 = {
    expertId: expert._id.toString(),
    user: { name: 'User 2', email: 'test2@example.com', phone: '456' },
    date: slot.date,
    time: slot.time
  };

  console.log('Sending two concurrent booking requests for the same slot...');

  try {
    const results = await Promise.allSettled([
      axios.post('http://localhost:5000/api/bookings', payload1),
      axios.post('http://localhost:5000/api/bookings', payload2)
    ]);

    console.log('Result 1:', results[0].status === 'fulfilled' ? 'Success' : `Failed: ${results[0].reason?.response?.data?.message}`);
    console.log('Result 2:', results[1].status === 'fulfilled' ? 'Success' : `Failed: ${results[1].reason?.response?.data?.message}`);
  } catch (err) {
    console.error(err);
  }
  process.exit();
}
test();
