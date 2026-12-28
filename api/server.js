const express = require('express');
const { MongoClient } = require('mongodb');

const app = express();
app.use(express.json());

const client = new MongoClient(process.env.MONGO_URL, { serverSelectionTimeoutMS: 2000 });
const orders = client.db('shop').collection('orders');

app.post('/orders', async (req, res) => {
  await orders.insertOne(req.body);
  res.status(201).json(req.body);
});

app.get('/orders', async (req, res) => {
  res.json(await orders.find().toArray());
});

app.get('/health', async (req, res) => {
  try {
    await client.db('shop').command({ ping: 1 });
    res.send('ok');
  }    catch (err) {
    console.error('health check failed:', err.message);
    res.status(503).send('db unreachable');
  }
});

client.connect()
  .then(() => app.listen(3000, () => console.log('api listening on 3000')))
  .catch((err) => {
    console.error('startup failed:', err.message);
    process.exit(1);
  });const broken = ;
