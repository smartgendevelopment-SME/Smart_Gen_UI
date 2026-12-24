import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RESEND_COOLDOWN_SECONDS,
  classifyPasswordResetError,
  computeRemainingSeconds,
  createInitialRecoveryState,
  formatCountdown,
  maskEmail,
  normalizeRecoveryEmail,
  passwordRecoveryReducer,
  validateForgotPasswordEmail,
} from './passwordRecovery';

test('validateForgotPasswordEmail validates empty, invalid, and valid email formats', () => {
  assert.equal(validateForgotPasswordEmail(''), 'Email address is required');
  assert.equal(validateForgotPasswordEmail('   '), 'Email address is required');
  assert.equal(validateForgotPasswordEmail('not-an-email'), 'Please enter a valid email address');
  assert.equal(validateForgotPasswordEmail('user@'), 'Please enter a valid email address');
  assert.equal(validateForgotPasswordEmail('alex.perera@smartgen.lk'), undefined);
  assert.equal(validateForgotPasswordEmail('  alex.perera@smartgen.lk  '), undefined);
});

test('maskEmail masks local part while keeping domain readable', () => {
  assert.equal(maskEmail('alex.perera@smartgen.lk'), 'al***@smartgen.lk');
  assert.equal(maskEmail('ab@smartgen.lk'), 'a***@smartgen.lk');
  assert.equal(maskEmail('a@smartgen.lk'), 'a***@smartgen.lk');
  assert.equal(maskEmail('  name@company.com '), 'na***@company.com');
  assert.equal(maskEmail('invalid'), 'invalid');
});

test('formatCountdown and computeRemainingSeconds accurately calculate remaining seconds', () => {
  assert.equal(formatCountdown(45), '0:45');
  assert.equal(formatCountdown(9), '0:09');
  assert.equal(formatCountdown(0), '0:00');
  assert.equal(formatCountdown(-5), '0:00');
  assert.equal(formatCountdown(75), '1:15');

  const now = 1_700_000_000_000;
  const endsAt = now + RESEND_COOLDOWN_SECONDS * 1000;
  assert.equal(computeRemainingSeconds(endsAt, now), 45);
  assert.equal(computeRemainingSeconds(endsAt, now + 15_200), 30);
  assert.equal(computeRemainingSeconds(endsAt, now + 45_000), 0);
  assert.equal(computeRemainingSeconds(endsAt, now + 90_000), 0);
  assert.equal(computeRemainingSeconds(null, now), 0);
});

test('passwordRecoveryReducer transitions cleanly between form and sent states while preserving email and cooldown', () => {
  const initial = createInitialRecoveryState();
  assert.equal(initial.step, 'form');
  assert.equal(initial.email, '');

  const typed = passwordRecoveryReducer(initial, {
    type: 'SET_EMAIL',
    email: 'Alex.Perera@SmartGen.lk',
  });
  assert.equal(typed.email, 'Alex.Perera@SmartGen.lk');

  const submitting = passwordRecoveryReducer(typed, { type: 'SUBMIT_START' });
  assert.equal(submitting.status, 'submitting');

  const cooldownEndsAt = 1_700_000_045_000;
  const sent = passwordRecoveryReducer(submitting, {
    type: 'SUBMIT_SUCCESS',
    email: normalizeRecoveryEmail(typed.email),
    cooldownEndsAt,
  });
  assert.equal(sent.step, 'sent');
  assert.equal(sent.email, 'alex.perera@smartgen.lk');
  assert.equal(sent.cooldownEndsAt, cooldownEndsAt);
  assert.equal(sent.requestCount, 1);

  // Clicking "Change" returns to form while keeping the entered email AND active cooldown
  const changed = passwordRecoveryReducer(sent, { type: 'CHANGE_EMAIL' });
  assert.equal(changed.step, 'form');
  assert.equal(changed.email, 'alex.perera@smartgen.lk');
  assert.equal(changed.cooldownEndsAt, cooldownEndsAt);

  // Hydrating after page refresh restores step, email, and active cooldown
  const hydrated = passwordRecoveryReducer(createInitialRecoveryState(), {
    type: 'HYDRATE',
    payload: {
      step: 'sent',
      email: 'alex.perera@smartgen.lk',
      cooldownEndsAt,
    },
  });
  assert.equal(hydrated.step, 'sent');
  assert.equal(hydrated.email, 'alex.perera@smartgen.lk');
  assert.equal(hydrated.cooldownEndsAt, cooldownEndsAt);
});

test('classifyPasswordResetError prevents account enumeration and handles rate limits', () => {
  const notFound = classifyPasswordResetError({
    status: 404,
    data: { message: 'User not found' },
  });
  assert.equal(notFound.kind, 'sent');

  const unknownAccount = classifyPasswordResetError({
    status: 400,
    data: { message: 'No account exists for that email' },
  });
  assert.equal(unknownAccount.kind, 'sent');

  const rateLimited = classifyPasswordResetError({
    status: 429,
    data: { message: 'Too many requests', retryAfterSeconds: 60 },
  });
  assert.equal(rateLimited.kind, 'rate_limited');
  assert.equal(rateLimited.retryAfterSeconds, 60);
  assert.match(rateLimited.message, /1:00/);

  const genericError = classifyPasswordResetError({
    status: 500,
    data: { message: 'Internal server error' },
  });
  assert.equal(genericError.kind, 'error');
});
