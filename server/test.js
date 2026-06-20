import 'dotenv/config';
import User from './models/User.js';
import { db } from './config/firebase.js';

async function run() {
  try {
    const user = new User({
      username: 'testuser',
      email: 'test@test.com',
      password: 'password',
      name: 'Test User'
    });
    await user.save();
    console.log('User created:', user);
  } catch(e) {
    console.error('ERROR OCCURRED:');
    console.error(e);
  }
  process.exit(0);
}
setTimeout(run, 1000);
