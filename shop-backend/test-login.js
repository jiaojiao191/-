const http = require('http');

const postData = JSON.stringify({
  username: 'admin',
  password: 'admin123'
});

const options = {
  hostname: 'localhost',
  port: 8360,
  path: '/admin/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    console.log('Login response:');
    console.log(JSON.parse(data));
    
    const loginResult = JSON.parse(data);
    if (loginResult.errno === 0 && loginResult.data.token) {
      // Now test getting admin info
      const token = loginResult.data.token;
      const options2 = {
        hostname: 'localhost',
        port: 8360,
        path: '/admin/admin',
        method: 'GET',
        headers: { 'jwt': token }
      };
      const req2 = http.request(options2, (res2) => {
        let data2 = '';
        res2.on('data', (chunk) => { data2 += chunk; });
        res2.on('end', () => {
          console.log('Get admin info response:');
          console.log(JSON.parse(data2));
        });
      });
      req2.on('error', (e) => console.error('Error:', e.message));
      req2.end();
    }
  });
});

req.on('error', (e) => console.error('Error:', e.message));
req.write(postData);
req.end();