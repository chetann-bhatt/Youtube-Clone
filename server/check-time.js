import https from 'https';

const req = https.get('https://worldtimeapi.org/api/timezone/UTC', (res) => {
  let data = '';
  res.on('data', chunk => { data += chunk; });
  res.on('end', () => {
    try {
      const json = JSON.parse(data);
      const serverTime = new Date(json.utc_datetime);
      const localTime = new Date();
      const diffSeconds = Math.round((serverTime - localTime) / 1000);
      console.log('Server UTC :', serverTime.toISOString());
      console.log('Local time :', localTime.toISOString());
      console.log('Difference :', diffSeconds, 'seconds');
      if (Math.abs(diffSeconds) > 60) {
        console.log('⚠️  WARNING: Clock is off by', diffSeconds, 'seconds!');
        console.log('   Cloudinary will REJECT uploads until clock is synced.');
        console.log('   Fix: Settings > Date & Time > Sync Now');
      } else {
        console.log('✅ Clock is synced! Cloudinary uploads should work.');
      }
    } catch (e) {
      console.log('Parse error:', e.message);
    }
  });
});
req.on('error', (e) => console.log('Network error:', e.message));
req.setTimeout(5000, () => { req.destroy(); console.log('Timeout'); });
