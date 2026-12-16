import assert from 'node:assert/strict';
import test from 'node:test';
import { createConsultations } from '../src/services/consultations.ts';
import { photoUrl } from '../src/services/photoUrl.ts';

const origin = 'https://example.org';
const photo = (source) => photoUrl(source, origin);
const row = (avatar_url) => ({
  id: 1,
  mode: 'VIDEO',
  status: 'CONFIRMED',
  connection_detail: { professional_detail: { display_name: 'Personne Exemple', avatar_url } },
});

test('Seule une photo servie par notre serveur est retenue', () => {
  assert.equal(photoUrl('/media/photo.jpg', origin), `${origin}/media/photo.jpg`);
  assert.equal(photoUrl(`${origin}/media/photo.jpg`, origin), `${origin}/media/photo.jpg`);
  for (const source of [
    null, undefined, 12, '', ' ', 'http://example.org/a.jpg', 'https://other.example/a.jpg',
    '//user@example.org/a.jpg', 'file:///a.jpg',
  ]) {
    assert.equal(photoUrl(source, origin), null, String(source));
  }
});

test('Un avatar par défaut du site n’est pas une photo', () => {
  assert.equal(photoUrl('/avatars/professional_female_1.svg', origin), null);
  assert.equal(photoUrl('/media/dessin.SVG', origin), null);
});

test('La séance porte la photo du spécialiste, dans la liste et le détail', async () => {
  const read = (avatar) => async (path) => ({
    status: 200,
    data: path.endsWith('/1/') ? row(avatar) : [row(avatar)],
  });
  const service = createConsultations(read('/media/photo.jpg'), photo);
  assert.equal((await service.list())[0].photoUrl, `${origin}/media/photo.jpg`);
  assert.equal((await service.detail(1)).photoUrl, `${origin}/media/photo.jpg`);
  assert.equal((await createConsultations(read('/avatars/x.svg'), photo).detail(1)).photoUrl, null);
  assert.equal((await createConsultations(read('/media/photo.jpg')).detail(1)).photoUrl, null);
});
