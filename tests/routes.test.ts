import jwt from 'jsonwebtoken';
import request from 'supertest';
import app from '../src/app';
import { signJwt } from '../src/common/utils/jwt';
import pool from '../src/db/PgClient';
import { javaClient } from '../src/services/JavaClient';

jest.mock('../src/db/PgClient', () => ({ __esModule: true, default: { query: jest.fn() } }));

const tokenFor = (role: string) =>
  `Bearer ${signJwt({ user_id: 1, email: 'a@example.com', full_name: 'A', roles: [role] })}`;

const adminRoutes: ['get' | 'post' | 'put' | 'delete', string][] = [
  ['get', '/users'], ['post', '/users'], ['get', '/users/2'], ['put', '/users/2'], ['delete', '/users/2'],
  ['get', '/roles'], ['post', '/user-roles'], ['get', '/user-roles/by-user/2'], ['delete', '/user-roles/2/1'],
];

describe('route protection', () => {
  beforeEach(() => (pool.query as jest.Mock).mockReset().mockResolvedValue({ rows: [], rowCount: 0 }));
  afterEach(() => jest.restoreAllMocks());

  it.each(adminRoutes)('%s %s is admin only', async (method, path) => {
    expect((await request(app)[method](`/api/v1${path}`)).status).toBe(401);
    const asUser = await request(app)[method](`/api/v1${path}`).set('Authorization', tokenFor('USER'));
    expect(asUser.status).toBe(403);
    expect(pool.query).not.toHaveBeenCalled();
  });

  it('lets an admin through', async () => {
    const res = await request(app).get('/api/v1/users').set('Authorization', tokenFor('ADMIN'));
    expect(res.status).toBe(200);
  });

  it('rejects forged and unsigned tokens', async () => {
    const claims = { user_id: 1, roles: ['ADMIN'] };
    const forged = jwt.sign(claims, 'change-me');
    const unsigned = jwt.sign(claims, '', { algorithm: 'none' });
    for (const token of [forged, unsigned]) {
      const res = await request(app).get('/api/v1/users').set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(401);
    }
  });

  it('changes only the signed-in user\'s password, whatever id is sent', async () => {
    const post = jest.spyOn(javaClient, 'post').mockResolvedValue(undefined);
    await request(app).post('/api/v1/auth/change-password').set('Authorization', tokenFor('USER'))
      .send({ user_id: 99, old_password: 'old', new_password: 'new-password' }).expect(200);
    expect(post.mock.calls[0][2]).toMatchObject({ userId: 1 });
  });

  it('stops an admin deactivating themselves', async () => {
    const auth = tokenFor('ADMIN');
    expect((await request(app).delete('/api/v1/users/1').set('Authorization', auth)).status).toBe(400);
    expect((await request(app).put('/api/v1/users/1').set('Authorization', auth).send({ is_active: false })).status).toBe(400);
    expect((await request(app).delete('/api/v1/user-roles/1/1').set('Authorization', auth)).status).toBe(400);
  });
});
