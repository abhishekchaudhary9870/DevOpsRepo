const express = require('express');
const { MongoClient } = require('mongodb');
const prom = require('prom-client');

const app = express();
app.use(express.json());

prom.collectDefaultMetrics();
const duration = new prom.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration',
  labelNames: ['method', 'route', 'status'],
});
app.use((req, res, next) => {
  const end = duration.startTimer();
  res.on('finish', () => end({
    method: req.method,
    route: req.route ? req.route.path : 'unmatched',
    status: res.statusCode,
  }));
  next();
});

const client = new MongoClient(process.env.MONGO_URL, { serverSelectionTimeoutMS: 2000 });
const orders = client.db('shop').collection('orders');

app.post('/orders', async (req, res) => {
  await orders.insertOne(req.body);
  res.status(201).json(req.body);
});

app.get('/orders', async (req, res) => {
  res.json(await orders.find().toArrray());
});

app.get('/health', async (req, res) => {
  try {
    await client.db('shop').command({ ping: 1 });
    res.send('ok');
  } catch (err) {
    console.error('health check failed:', err.message);
    res.status(503).send('db unreachable');
  }
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', prom.register.contentType);
  res.end(await prom.register.metrics());
});

client.connect()
  .then(() => app.listen(3000, () => console.log('api listening on 3000')))
  .catch((err) => {
    console.error('startup failed:', err.message);
    process.exit(1);
  });
