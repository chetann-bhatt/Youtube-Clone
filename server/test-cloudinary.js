import cloudinary from './src/config/cloudinary.js';
import fs from 'fs';
import path from 'path';

console.log('🔍 Testing Cloudinary connection...');
console.log('Cloud name:', process.env.CLOUDINARY_CLOUD_NAME || '(from .env)');

// Quick ping test
try {
  const result = await cloudinary.api.ping();
  console.log('✅ Cloudinary PING success:', result);
} catch (err) {
  console.log('❌ Cloudinary PING failed:', err.message || err);
  if (err.message && err.message.includes('Stale')) {
    const localTime = new Date();
    console.log('\n⏰ Your system time:', localTime.toISOString());
    console.log('   This is WRONG. Please sync your Windows clock:');
    console.log('   Settings → Time & Language → Date & Time → Sync Now');
  }
}
