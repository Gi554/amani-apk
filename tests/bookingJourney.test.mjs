import test from 'node:test';
import assert from 'node:assert/strict';
import { createApi } from '../src/api/http.ts';
import { createPatientLogin } from '../src/services/patientLogin.ts';
import { createPatientSession } from '../src/services/patientSession.ts';
import { createAvailability } from '../src/services/availability.ts';
import { createBooking } from '../src/services/booking.ts';
import { createConsultations, canJoin } from '../src/services/consultations.ts';

const email = 'patient@example.invalid';
const slots = '/api/availability-slots/?professional=demo&status=AVAILABLE';
const agenda = '/api/consultations/';
const slot = { id: 8, professional: 2, status: 'AVAILABLE',
  starts_at: '2099-01-01T10:00:00Z', ends_at: '2099-01-01T10:30:00Z' };
const payload = { professional: 2, availability_slot: 8, mode: 'VIDEO' };

async function journey(t, steps) {
  const calls = [];
  const origin = 'https://demo.invalid';
  const api = createApi(origin, async (url, init) => {
    calls.push([init.method, url, init.headers.Authorization, init.body && JSON.parse(init.body)]);
    const [, , , , status, data] = steps[calls.length - 1];
    if (!status) throw new Error('network interrupted');
    return Response.json(data, { status });
  });
  t.after(() => assert.deepEqual(calls, steps.map(([method, path, token, body]) =>
    [method, origin + path, token && 'Bearer ' + token, body])));
  let pair;
  const session = createPatientSession({
    read: async () => pair, write: async value => { pair = value; }, clear: async () => { pair = null; }
  }, api.post);
  const login = createPatientLogin(api.post);
  const challenge = await login.start(email, 'fiction');
  await session.login(await login.verify(challenge, '123456'));
  const read = path => session.read(token => api.get(path, { token }));
  const book = createBooking((path, body) => session.write(token => api.post(path, body, { token })));
  const list = () => createAvailability(read)('demo');
  const [selected] = await list();
  return { submit: () => book(selected, 'VIDEO'), list, visits: createConsultations(read), session };
}

const start = [
  ['POST', '/api/patients/login/', undefined, { email, password: 'fiction' }, 200, { email, '2fa_required': true }],
  ['POST', '/api/verify-otp/', undefined, { email, purpose: 'LOGIN_2FA', code: '123456' }, 200,
    { access: 'first', refresh: 'renew' }],
  ['GET', slots, 'first', undefined, 200, { results: [slot] }],
];

test('a new appointment on page two survives session renewal without repeating booking',async t=>{
  const visit={...payload,id:26,status:'CONFIRMED',scheduled_for:slot.starts_at,duration_minutes:30};
  const {submit,visits}=await journey(t,[...start,
    ['POST',agenda,'first',payload,201,visit],
    ['GET',agenda,'first',undefined,200,{count:2,results:[{...visit,id:19}],next:'more'}],
    ['GET',agenda+'?page=2','first',undefined,401,{}],
    ['POST','/api/pro/token/refresh/',undefined,{refresh:'renew'},200,{access:'next'}],
    ['GET',agenda+'?page=2','next',undefined,200,{count:2,results:[visit]}],
  ]);
  const saved=await submit();
  assert.equal((await visits.list())[1].id,saved.id);
});

test('OTP to agenda: refresh a read without repeating the appointment request', async t => {
  const visit = { ...payload, id: 26, status: 'REQUESTED', scheduled_for: slot.starts_at,
    duration_minutes: 30, payment_required: false, connection_detail: { professional_detail: { user_id: 55 } } };
  const { submit, visits } = await journey(t, [...start,
    ['POST', agenda, 'first', payload, 201, visit],
    ['GET', agenda, 'first', undefined, 401, {}],
    ['POST', '/api/pro/token/refresh/', undefined, { refresh: 'renew' }, 200, { access: 'next' }],
    ['GET', agenda, 'next', undefined, 200, { results: [visit] }],
    ['GET', agenda + '26/', 'next', undefined, 200, { ...visit, status: 'CONFIRMED' }],
  ]);
  const saved = await submit();
  assert.equal(saved.confirmed, false);
  const [item] = await visits.list();
  assert.equal(item.id, saved.id);
  const now = Date.parse(slot.starts_at);
  assert.equal(canJoin(item, now), false);
  assert.equal(canJoin(await visits.detail(item.id), now), true);
});

for (const error of ['This slot is not available.', 'This slot is in the past.']) {
  test('reload availability after rejection: ' + error, async t => {
    const { submit, list } = await journey(t, [...start,
      ['POST', agenda, 'first', payload, 400, { error }],
      ['GET', slots, 'first', undefined, 200, []],
    ]);
    await assert.rejects(submit(), /slot-conflict/);
    assert.deepEqual(await list(), []);
  });
}

for (const [status, data, reason] of [[400, { error: 'Invalid mode' }, /booking-failed/],
  [0, null, /offline/]]) {
  test('never replay a booking after failure ' + status, async t => {
    const { submit, session } = await journey(t, [...start, ['POST', agenda, 'first', payload, status, data]]);
    await assert.rejects(submit(), reason);
    await session.logout();
    await assert.rejects(submit(), /session-ended/);
  });
}

test('a missing booking reply is followed only by a read of the agenda',async t=>{
  const visit={...payload,id:26,status:'CONFIRMED',scheduled_for:slot.starts_at};
  const {submit,visits}=await journey(t,[...start,
    ['POST',agenda,'first',payload,502,{}],
    ['GET',agenda,'first',undefined,200,[visit]],
  ]);
  await assert.rejects(submit(),/check-agenda/);
  const [saved]=await visits.list();
  assert.equal(saved.slotId,slot.id);
  assert.equal(saved.status,'CONFIRMED');
});

test('a 401 renews the session for a manual retry without resubmitting the appointment', async t => {
  const { submit, visits } = await journey(t, [...start,
    ['POST', agenda, 'first', payload, 401, {}],
    ['POST', '/api/pro/token/refresh/', undefined, { refresh: 'renew' }, 200, { access: 'next' }],
    ['GET', agenda, 'next', undefined, 200, []],
  ]);
  await assert.rejects(submit(), /booking-failed/);
  assert.deepEqual(await visits.list(), []);
});

test('revocation during booking prevents any subsequent agenda access', async t => {
  const { submit, visits, session } = await journey(t, [...start,
    ['POST', agenda, 'first', payload, 401, {}],
    ['POST', '/api/pro/token/refresh/', undefined, { refresh: 'renew' }, 401, {}],
  ]);
  await assert.rejects(submit(), /session-ended/);
  assert.equal(await session.available(), false);
  await assert.rejects(visits.list(), /session-ended/);
});
