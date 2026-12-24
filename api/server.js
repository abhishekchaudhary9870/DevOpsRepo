const http = require('http');

http.createServer((req, res) => {
  res.end('Hello V5\n');
}).listen(3000);