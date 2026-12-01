const request = require('supertest');
const { createApp } = require('../src/app');

test('Interfaz web disponible en / con controles de CHG-001', async () => {
  const res = await request(createApp()).get('/').expect(200);
  expect(res.headers['content-type']).toMatch(/text\/html/);
  expect(res.text).toContain('Solo stock bajo');
  expect(res.text).toContain('Consultar');
  expect(res.text).toContain('umbral');
});

test('Rutas inexistentes responden 404 estructurado', async () => {
  const res = await request(createApp()).get('/ruta-inexistente').expect(404);
  expect(res.body.error.codigo).toBe('RUTA_NO_ENCONTRADA');
});
