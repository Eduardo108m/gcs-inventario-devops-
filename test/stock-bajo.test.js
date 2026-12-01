const request = require('supertest');
const { createApp } = require('../src/app');

test('RF-03: umbral por defecto incluye <= 5 y umbral=3 filtra <= 3', async () => {
  const app = createApp();
  for (const stock of [0, 3, 5, 6]) {
    await request(app).post('/productos').send({ nombre: `Equipo ${stock}`, stock }).expect(201);
  }
  const porDefecto = await request(app).get('/productos/stock-bajo').expect(200);
  expect(porDefecto.body.map((p) => p.stock)).toEqual([0, 3, 5]);

  const umbral3 = await request(app).get('/productos/stock-bajo?umbral=3').expect(200);
  expect(umbral3.body.map((p) => p.stock)).toEqual([0, 3]);
});

test.each(['-1', '1.5', '05', 'abc'])('RF-03: rechaza umbral inválido %s', async (val) => {
  const res = await request(createApp()).get(`/productos/stock-bajo?umbral=${val}`).expect(400);
  expect(res.body.error.codigo).toBe('VALIDACION');
});

test('RF-03: rechaza umbral repetido o parámetro extra', async () => {
  const app = createApp();
  await request(app).get('/productos/stock-bajo?umbral=1&umbral=2').expect(400);
  await request(app).get('/productos/stock-bajo?otro=1').expect(400);
});

test('RF-01: rechaza datos inválidos con 400 y contenido no JSON con 415', async () => {
  const app = createApp();
  await request(app).post('/productos').send({ nombre: '   ', stock: 1 }).expect(400);
  await request(app).post('/productos').send({ nombre: 'Router', stock: -1 }).expect(400);
  await request(app).post('/productos').send({ nombre: 'Router', stock: '2' }).expect(400);
  await request(app)
    .post('/productos')
    .set('Content-Type', 'text/plain')
    .send('nombre=Router')
    .expect(415);
  await request(app)
    .post('/productos')
    .set('Content-Type', 'application/json')
    .send('{mal_json')
    .expect(400);
});

test('RF-01/RF-02: envía Cache-Control no-store, rechaza array/nombre no-string y 413 >16 KiB', async () => {
  const app = createApp();
  const lista = await request(app).get('/productos').expect(200);
  expect(lista.headers['cache-control']).toBe('no-store');

  await request(app).post('/productos').send([]).expect(400);
  await request(app).post('/productos').send({ nombre: 123, stock: 2 }).expect(400);

  const enorme = 'a'.repeat(17 * 1024);
  const res413 = await request(app)
    .post('/productos')
    .set('Content-Type', 'application/json')
    .send(JSON.stringify({ nombre: enorme, stock: 1 }))
    .expect(413);
  expect(res413.body.error.codigo).toBe('CUERPO_EXCESIVO');
});
