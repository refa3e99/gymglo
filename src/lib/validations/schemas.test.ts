import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addressSchema,
  cartAddLineSchema,
  loginSchema,
  newsletterSchema,
  registerSchema,
} from './schemas';

test('newsletterSchema rejects invalid email and accepts valid trimmed email', () => {
  const invalid = newsletterSchema.safeParse({ email: 'not-an-email' });
  assert.equal(invalid.success, false);

  const valid = newsletterSchema.safeParse({ email: '  athlete@gymglo.fit  ' });
  assert.equal(valid.success, true);
  if (valid.success) {
    assert.equal(valid.data.email, 'athlete@gymglo.fit');
  }
});

test('cartAddLineSchema validates merchandiseId and quantity bounds', () => {
  assert.equal(cartAddLineSchema.safeParse({ merchandiseId: '', quantity: 1 }).success, false);
  assert.equal(cartAddLineSchema.safeParse({ merchandiseId: 'gid://shopify/ProductVariant/1', quantity: 0 }).success, false);
  assert.equal(cartAddLineSchema.safeParse({ merchandiseId: 'gid://shopify/ProductVariant/1', quantity: 2 }).success, true);
});

test('loginSchema and registerSchema enforce password lengths', () => {
  assert.equal(loginSchema.safeParse({ email: 'a@b.com', password: '123' }).success, false);
  assert.equal(loginSchema.safeParse({ email: 'a@b.com', password: 'Password1' }).success, true);

  assert.equal(
    registerSchema.safeParse({
      firstName: 'Alex',
      lastName: 'Mercer',
      email: 'alex@gymglo.fit',
      password: 'short',
    }).success,
    false
  );
  assert.equal(
    registerSchema.safeParse({
      firstName: 'Alex',
      lastName: 'Mercer',
      email: 'alex@gymglo.fit',
      password: 'LongPassword123',
    }).success,
    true
  );
});

test('addressSchema requires essential shipping address fields', () => {
  assert.equal(
    addressSchema.safeParse({
      firstName: 'Alex',
      lastName: 'Mercer',
      address1: '742 Concrete Ave',
      city: 'Portland',
      province: 'OR',
      zip: '97209',
      country: 'United States',
    }).success,
    true
  );
});
