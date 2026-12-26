// @vitest-environment node
// Node's native Request preserves the Origin header; happy-dom strips it per the
// Fetch spec's forbidden-request-header rule, so we run this file in `node`.

const { sendMock, incrMock, expireMock } = vi.hoisted(() => ({
  sendMock: vi.fn().mockResolvedValue({ data: { id: 'test-id' }, error: null }),
  incrMock: vi.fn(),
  expireMock: vi.fn().mockResolvedValue(1),
}));

vi.mock('resend', () => ({
  Resend: class {
    emails = { send: sendMock };
  },
}));

// Mock @upstash/redis so we never open a real network connection in tests.
// When UPSTASH_REDIS_REST_* env vars are unset (the default for most tests
// in this file), lib/rate-limit.ts never constructs this class and the
// in-memory fallback runs instead.
vi.mock('@upstash/redis', () => ({
  Redis: class {
    pipeline() {
      // Mirror Upstash's chainable pipeline shape: each command pushes onto
      // an internal list, and exec() resolves to an array of results in
      // command order. We only need incr + expire.
      return {
        incr: () => {
          incrMock();
          return this;
        },
        expire: () => {
          expireMock();
          return this;
        },
        exec: async () => {
          const countResult = await incrMock.mock.results.at(-1)?.value;
          const expireResult = await expireMock.mock.results.at(-1)?.value;
          return [countResult, expireResult];
        },
      };
    }
  },
}));

vi.stubEnv('RESEND_API_KEY', 'test_key');

import type { APIContext } from 'astro';
import { POST as route } from '@/pages/api/contact';
import { __resetRateLimitForTests } from '@/lib/rate-limit';

const POST = async (request: Request) => route({ request } as APIContext);

function makeRequest(body: Record<string, unknown>, headers?: HeadersInit) {
  return new Request('http://localhost/api/contact', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'http://localhost:3000',
      ...headers,
    } as HeadersInit,
    body: JSON.stringify(body),
  });
}

// Unique IPs per test avoid cross-test rate-limit interference (the route's
// in-memory Map persists across tests in this module).
let testIpCounter = 10;
function nextTestIp(): string {
  testIpCounter += 1;
  return `10.0.0.${testIpCounter}`;
}

describe('POST /api/contact', () => {
  beforeEach(() => {
    sendMock.mockClear();
  });

  it('returns 400 when name is missing', async () => {
    const res = await POST(makeRequest({ email: 'a@b.com', message: 'hi' }));
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toMatch(/required/i);
  });

  it('returns 400 when email is missing', async () => {
    const res = await POST(makeRequest({ name: 'Frodo', message: 'hi' }));
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toMatch(/required/i);
  });

  it('returns 400 when message is missing', async () => {
    const res = await POST(makeRequest({ name: 'Frodo', email: 'a@b.com' }));
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toMatch(/required/i);
  });

  it('returns 400 for invalid email format', async () => {
    const res = await POST(makeRequest({ name: 'Frodo', email: 'not-an-email', message: 'hi' }));
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toMatch(/email/i);
  });

  it('returns 400 for invalid JSON body', async () => {
    const req = new Request('http://localhost/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:3000' },
      body: 'not json',
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it('returns 200 on valid input', async () => {
    const res = await POST(
      makeRequest({ name: 'Frodo', email: 'frodo@shire.me', message: 'Hello!' }),
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
  });

  it('returns 400 when fields are only whitespace', async () => {
    const res = await POST(makeRequest({ name: '  ', email: 'a@b.com', message: 'hi' }));
    expect(res.status).toBe(400);
  });

  it('returns 400 when input exceeds max length', async () => {
    const res = await POST(
      makeRequest({ name: 'Frodo', email: 'a@b.com', message: 'x'.repeat(6000) }),
    );
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toMatch(/length/i);
  });

  it('returns 500 when Resend returns an error object', async () => {
    sendMock.mockResolvedValueOnce({ data: null, error: { message: 'API key invalid' } });
    const res = await POST(
      makeRequest({ name: 'Frodo', email: 'frodo@shire.me', message: 'Hello!' }),
    );
    expect(res.status).toBe(500);
    const json = await res.json();
    expect(json.error).toMatch(/failed/i);
  });

  it('returns 500 when Resend throws', async () => {
    sendMock.mockRejectedValueOnce(new Error('Network error'));
    const res = await POST(
      makeRequest({ name: 'Frodo', email: 'frodo@shire.me', message: 'Hello!' }),
    );
    expect(res.status).toBe(500);
  });

  it('returns 429 when rate limit exceeded', async () => {
    const clientHeader = { 'x-forwarded-for': '192.168.1.100' };
    const validBody = { name: 'Frodo', email: 'frodo@shire.me', message: 'Hello!' };
    for (let i = 0; i < 5; i++) {
      const res = await POST(makeRequest(validBody, clientHeader));
      expect(res.status).toBe(200);
    }
    const res = await POST(makeRequest(validBody, clientHeader));
    expect(res.status).toBe(429);
    const json = await res.json();
    expect(json.error).toMatch(/too many/i);
  });

  describe('Origin enforcement (CSRF)', () => {
    const validBody = { name: 'Frodo', email: 'frodo@shire.me', message: 'Hello!' };

    it('returns 403 when Origin header is missing', async () => {
      const req = new Request('http://localhost/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': nextTestIp() },
        body: JSON.stringify(validBody),
      });
      const res = await POST(req);
      expect(res.status).toBe(403);
    });

    it('returns 403 for a cross-origin request', async () => {
      const res = await POST(
        makeRequest(validBody, { Origin: 'https://evil.example', 'x-forwarded-for': nextTestIp() }),
      );
      expect(res.status).toBe(403);
    });

    it('returns 200 for the production origin', async () => {
      const res = await POST(
        makeRequest(validBody, {
          Origin: 'https://zachlamb.io',
          'x-forwarded-for': nextTestIp(),
        }),
      );
      expect(res.status).toBe(200);
    });

    it('allows the Vercel preview deploy named by VERCEL_BRANCH_URL', async () => {
      vi.stubEnv('VERCEL_BRANCH_URL', 'zachlamb-git-pr-123.vercel.app');
      try {
        const res = await POST(
          makeRequest(validBody, {
            Origin: 'https://zachlamb-git-pr-123.vercel.app',
            'x-forwarded-for': nextTestIp(),
          }),
        );
        expect(res.status).toBe(200);
      } finally {
        vi.unstubAllEnvs();
        vi.stubEnv('RESEND_API_KEY', 'test_key');
      }
    });

    // Regression: the origin check used to accept any *.vercel.app host whose
    // name merely contained "zachlamb". Vercel project names are globally
    // claimable, so a third party could deploy "zachlamb-evil" and satisfy the
    // CSRF gate. Only exact matches against Vercel's own env vars count now.
    it('rejects a third-party vercel.app host that merely contains the project name', async () => {
      vi.stubEnv('VERCEL_BRANCH_URL', 'zachlamb-git-pr-123.vercel.app');
      try {
        const res = await POST(
          makeRequest(validBody, {
            Origin: 'https://zachlamb-evil.vercel.app',
            'x-forwarded-for': nextTestIp(),
          }),
        );
        expect(res.status).toBe(403);
      } finally {
        vi.unstubAllEnvs();
        vi.stubEnv('RESEND_API_KEY', 'test_key');
      }
    });

    it('rejects a non-https Origin that spoofs the vercel.app suffix', async () => {
      const res = await POST(
        makeRequest(validBody, {
          Origin: 'http://zachlamb.vercel.app.evil.example',
          'x-forwarded-for': nextTestIp(),
        }),
      );
      expect(res.status).toBe(403);
    });

    it('rejects a plaintext localhost Origin in production', async () => {
      vi.stubEnv('PROD', true);
      try {
        const res = await POST(
          makeRequest(validBody, {
            Origin: 'http://localhost:3000',
            'x-forwarded-for': nextTestIp(),
          }),
        );
        expect(res.status).toBe(403);
      } finally {
        vi.unstubAllEnvs();
        vi.stubEnv('RESEND_API_KEY', 'test_key');
      }
    });
  });

  describe('Body type validation', () => {
    const ip = () => ({ 'x-forwarded-for': nextTestIp() });

    it.each([
      ['number', 42],
      ['object', { toString: 'x' }],
      ['array', ['Frodo']],
      ['boolean', true],
      ['null', null],
    ])('returns 400 (not 500) when name is a %s', async (_label, value) => {
      const res = await POST(
        makeRequest({ name: value, email: 'frodo@shire.me', message: 'Hello!' }, ip()),
      );
      expect(res.status).toBe(400);
    });

    it('returns 400 when email is a non-string that would coerce past the regex', async () => {
      const res = await POST(
        makeRequest({ name: 'Frodo', email: ['frodo@shire.me'], message: 'Hello!' }, ip()),
      );
      expect(res.status).toBe(400);
      expect(sendMock).not.toHaveBeenCalled();
    });

    it('returns 400 when the JSON body is an array', async () => {
      const req = new Request('http://localhost/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://localhost:3000',
          ...ip(),
        } as HeadersInit,
        body: JSON.stringify([{ name: 'Frodo' }]),
      });
      expect((await POST(req)).status).toBe(400);
    });

    it('returns 400 when the JSON body is a bare string', async () => {
      const req = new Request('http://localhost/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://localhost:3000',
          ...ip(),
        } as HeadersInit,
        body: JSON.stringify('nope'),
      });
      expect((await POST(req)).status).toBe(400);
    });

    it('trims surrounding whitespace rather than rejecting the message', async () => {
      const res = await POST(
        makeRequest(
          { name: 'Frodo', email: 'frodo@shire.me', message: `${' '.repeat(10)}hello` },
          ip(),
        ),
      );
      expect(res.status).toBe(200);
      const text = sendMock.mock.calls.at(-1)?.[0]?.text as string;
      expect(text).toContain('hello');
    });
  });

  describe('Header injection defense', () => {
    it('strips CR/LF from the subject line before calling Resend', async () => {
      const res = await POST(
        makeRequest(
          {
            name: 'Evil\r\nBcc: attacker@example.com',
            email: 'frodo@shire.me',
            message: 'Hello!',
          },
          { 'x-forwarded-for': nextTestIp() },
        ),
      );
      expect(res.status).toBe(200);
      expect(sendMock).toHaveBeenCalled();
      const subject = sendMock.mock.calls.at(-1)?.[0]?.subject as string;
      expect(subject).toBeDefined();
      expect(subject).not.toMatch(/[\r\n]/);
    });
  });

  describe('RESEND_FROM_EMAIL hygiene', () => {
    it('falls back to onboarding@resend.dev outside production (test env)', async () => {
      const res = await POST(
        makeRequest(
          { name: 'Frodo', email: 'frodo@shire.me', message: 'Hello!' },
          { 'x-forwarded-for': nextTestIp() },
        ),
      );
      expect(res.status).toBe(200);
      const from = sendMock.mock.calls.at(-1)?.[0]?.from as string;
      expect(from).toContain('onboarding@resend.dev');
    });

    it('fails closed in production when RESEND_FROM_EMAIL is unset', async () => {
      vi.stubEnv('PROD', true);
      try {
        const res = await POST(
          makeRequest(
            { name: 'Frodo', email: 'frodo@shire.me', message: 'Hello!' },
            // Must be a production-valid Origin: localhost is only trusted
            // outside production now.
            { Origin: 'https://zachlamb.io', 'x-forwarded-for': nextTestIp() },
          ),
        );
        expect(res.status).toBe(500);
        const json = await res.json();
        expect(json.error).toMatch(/not configured/i);
      } finally {
        vi.unstubAllEnvs();
        vi.stubEnv('RESEND_API_KEY', 'test_key');
      }
    });
  });

  // Exercise the Upstash-backed path. UPSTASH_REDIS_REST_* env vars are
  // stubbed so lib/rate-limit.ts constructs the mocked Redis class above,
  // and we control what INCR returns to drive the allowed/denied branch.
  describe('Upstash-backed rate limit', () => {
    beforeAll(() => {
      vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://test.upstash.io');
      vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'test-token');
      // Drop any cached in-memory Redis client from earlier tests so the new
      // env vars take effect.
      __resetRateLimitForTests();
    });
    afterAll(() => {
      vi.unstubAllEnvs();
      vi.stubEnv('RESEND_API_KEY', 'test_key');
      __resetRateLimitForTests();
    });
    beforeEach(() => {
      incrMock.mockReset();
      expireMock.mockReset();
      expireMock.mockResolvedValue(1);
    });

    it('returns 429 when Upstash INCR returns > max', async () => {
      incrMock.mockResolvedValueOnce(6);
      const res = await POST(
        makeRequest(
          { name: 'Frodo', email: 'frodo@shire.me', message: 'Hello!' },
          { 'x-forwarded-for': nextTestIp() },
        ),
      );
      expect(res.status).toBe(429);
      const json = await res.json();
      expect(json.error).toMatch(/too many/i);
      expect(incrMock).toHaveBeenCalledTimes(1);
    });

    it('returns 200 when Upstash INCR returns <= max', async () => {
      incrMock.mockResolvedValueOnce(3);
      const res = await POST(
        makeRequest(
          { name: 'Frodo', email: 'frodo@shire.me', message: 'Hello!' },
          { 'x-forwarded-for': nextTestIp() },
        ),
      );
      expect(res.status).toBe(200);
      expect(incrMock).toHaveBeenCalledTimes(1);
    });

    it('fails open without logging the visitor when Upstash throws', async () => {
      const ip = nextTestIp();
      // Upstash repeats the command, and so the visitor's address, in its errors.
      incrMock.mockRejectedValueOnce(new Error(`upstash down, command was: rl:contact:${ip}`));
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      try {
        const res = await POST(
          makeRequest(
            { name: 'Frodo', email: 'frodo@shire.me', message: 'Hello!' },
            { 'x-forwarded-for': ip },
          ),
        );
        expect(res.status).toBe(200);
        const logged = errorSpy.mock.calls.flat().map(String).join(' ');
        expect(logged).toContain('[rate-limit]');
        expect(logged).not.toContain(ip);
      } finally {
        errorSpy.mockRestore();
      }
    });
  });

  describe('logging when sending fails', () => {
    it.each([
      [
        'Resend refuses',
        () => sendMock.mockResolvedValueOnce({ data: null, error: { message: 'API key invalid' } }),
        'API key invalid',
      ],
      [
        'the network fails',
        () => sendMock.mockRejectedValueOnce(new Error('Network error')),
        'Network error',
      ],
    ])('logs the reason but nothing personal when %s', async (_, fail, reason) => {
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      try {
        fail();
        const res = await POST(
          makeRequest(
            { name: 'Frodo', email: 'frodo@shire.me', message: 'Hello world body' },
            { 'x-forwarded-for': nextTestIp() },
          ),
        );
        expect(res.status).toBe(500);
        const logged = errorSpy.mock.calls.flat().map(String).join(' ');
        expect(logged).toContain(reason);
        expect(logged).not.toMatch(/Frodo|frodo@shire\.me|Hello world body/);
      } finally {
        errorSpy.mockRestore();
      }
    });
  });
});
