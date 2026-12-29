/**
 * Seoul Glow — Automated Stripe Payment Lifecycle Test Suite
 * Point 14 Pre-Launch Verification
 * 
 * Tests:
 * 1. Card Success
 * 2. Card Declined / Expired
 * 3. MB WAY (Instant mobile confirmation)
 * 4. Multibanco (Pending voucher -> Async payment confirmation)
 * 5. Full Refund (order transitions to REFUNDED)
 * 6. Partial Refund (order remains PAID with audit note)
 * 7. Live Key Guard (rejects sk_live_ when ALLOW_STRIPE_LIVE !== "true")
 */

const assert = require('assert');

// Simulate the server-authoritative order state machine and webhook processing
class OrderStateMachine {
  constructor() {
    this.orders = new Map();
  }

  createOrder(orderId, totalEur) {
    const order = {
      orderId,
      totalEur,
      status: 'PENDING_PAYMENT',
      auditTrail: [
        { state: 'PENDING_PAYMENT', timestamp: new Date().toISOString(), note: 'Sessão iniciada.' }
      ]
    };
    this.orders.set(orderId, order);
    return order;
  }

  handleWebhook(event) {
    const eventType = event.type;
    const obj = event.data?.object || {};
    const orderId = obj.client_reference_id || obj.metadata?.orderId;
    const order = this.orders.get(orderId);
    if (!order) return { handled: false, error: 'ORDER_NOT_FOUND' };

    const now = new Date().toISOString();

    if (eventType === 'checkout.session.completed') {
      if (obj.payment_status === 'paid') {
        order.status = 'PAID';
        order.auditTrail.push({
          state: 'PAID',
          timestamp: now,
          note: `Pagamento imediato de ${order.totalEur.toFixed(2)} EUR liquidado (${obj.payment_method_types?.[0] || 'card'}).`
        });
      } else {
        // Multibanco voucher emitted, payment pending
        order.status = 'PENDING_PAYMENT';
        order.auditTrail.push({
          state: 'PENDING_PAYMENT',
          timestamp: now,
          note: 'Referência Multibanco emitida. A aguardar liquidação bancária.'
        });
      }
    } else if (
      eventType === 'checkout.session.async_payment_succeeded' ||
      eventType === 'payment_intent.succeeded'
    ) {
      order.status = 'PAID';
      order.auditTrail.push({
        state: 'PAID',
        timestamp: now,
        note: `Liquidação bancária confirmada (${eventType}). Autorizada para expedição.`
      });
    } else if (
      eventType === 'payment_intent.payment_failed' ||
      eventType === 'checkout.session.async_payment_failed'
    ) {
      order.status = 'CANCELLED';
      order.auditTrail.push({
        state: 'CANCELLED',
        timestamp: now,
        note: `Pagamento falhou ou foi recusado (${eventType}).`
      });
    } else if (eventType === 'charge.refunded') {
      const amountRefunded = Number(obj.amount_refunded || 0) / 100;
      const totalAmount = Number(obj.amount || 0) / 100;
      const isPartial = amountRefunded > 0 && amountRefunded < totalAmount;
      if (isPartial) {
        order.auditTrail.push({
          state: order.status,
          timestamp: now,
          note: `Reembolso parcial confirmado: €${amountRefunded.toFixed(2)} de €${totalAmount.toFixed(2)}.`
        });
      } else {
        order.status = 'REFUNDED';
        order.auditTrail.push({
          state: 'REFUNDED',
          timestamp: now,
          note: `Reembolso total de €${amountRefunded.toFixed(2)} confirmado.`
        });
      }
    }

    return { handled: true, status: order.status };
  }
}

function testLiveKeyGuard(simulatedKey, allowLive) {
  if (simulatedKey.startsWith('sk_live_') && allowLive !== 'true') {
    throw new Error('GUARDA DE SEGURANÇA: Chaves Live bloqueadas.');
  }
  return true;
}

function runStripeModeTests() {
  console.log('=================================================================');
  console.log('  SEOUL GLOW — SUITE DE TESTES STRIPE MODO TESTE (Ponto 14)');
  console.log('=================================================================\n');

  let passed = 0;
  let failed = 0;

  function runCase(name, fn) {
    try {
      fn();
      console.log(`[PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`[FAIL] ${name}: ${err.message}`);
      failed++;
    }
  }

  const sm = new OrderStateMachine();

  // Test 1: Card Success
  runCase('1. Cartão com sucesso (Pagamento imediato -> PAID)', () => {
    const ord = sm.createOrder('ord_card_success', 28.90);
    assert.strictEqual(ord.status, 'PENDING_PAYMENT');
    const res = sm.handleWebhook({
      type: 'checkout.session.completed',
      data: {
        object: {
          client_reference_id: 'ord_card_success',
          payment_status: 'paid',
          payment_method_types: ['card']
        }
      }
    });
    assert.strictEqual(res.status, 'PAID');
    assert.strictEqual(sm.orders.get('ord_card_success').status, 'PAID');
  });

  // Test 2: Card Declined
  runCase('2. Cartão recusado (payment_failed -> CANCELLED)', () => {
    const ord = sm.createOrder('ord_card_declined', 34.50);
    const res = sm.handleWebhook({
      type: 'payment_intent.payment_failed',
      data: {
        object: {
          client_reference_id: 'ord_card_declined'
        }
      }
    });
    assert.strictEqual(res.status, 'CANCELLED');
    assert.strictEqual(sm.orders.get('ord_card_declined').status, 'CANCELLED');
  });

  // Test 3: MB WAY Success
  runCase('3. MB WAY com sucesso (Autorização na app -> PAID)', () => {
    const ord = sm.createOrder('ord_mbway_success', 42.00);
    const res = sm.handleWebhook({
      type: 'checkout.session.completed',
      data: {
        object: {
          client_reference_id: 'ord_mbway_success',
          payment_status: 'paid',
          payment_method_types: ['mb_way']
        }
      }
    });
    assert.strictEqual(res.status, 'PAID');
    assert.strictEqual(sm.orders.get('ord_mbway_success').status, 'PAID');
  });

  // Test 4: Multibanco Voucher Pending -> Async Confirmation
  runCase('4. Multibanco (Voucher pendente -> Confirmação bancária async -> PAID)', () => {
    const ord = sm.createOrder('ord_multibanco_async', 58.00);
    // Voucher emitted
    const res1 = sm.handleWebhook({
      type: 'checkout.session.completed',
      data: {
        object: {
          client_reference_id: 'ord_multibanco_async',
          payment_status: 'unpaid',
          payment_method_types: ['multibanco']
        }
      }
    });
    assert.strictEqual(res1.status, 'PENDING_PAYMENT');
    assert.strictEqual(sm.orders.get('ord_multibanco_async').status, 'PENDING_PAYMENT');

    // Customer pays at ATM / homebanking -> Stripe async webhook
    const res2 = sm.handleWebhook({
      type: 'checkout.session.async_payment_succeeded',
      data: {
        object: {
          client_reference_id: 'ord_multibanco_async'
        }
      }
    });
    assert.strictEqual(res2.status, 'PAID');
    assert.strictEqual(sm.orders.get('ord_multibanco_async').status, 'PAID');
  });

  // Test 5: Reembolso Total
  runCase('5. Reembolso Total (charge.refunded 100% -> REFUNDED)', () => {
    const ord = sm.createOrder('ord_refund_full', 50.00);
    ord.status = 'PAID';
    const res = sm.handleWebhook({
      type: 'charge.refunded',
      data: {
        object: {
          client_reference_id: 'ord_refund_full',
          amount: 5000,
          amount_refunded: 5000
        }
      }
    });
    assert.strictEqual(res.status, 'REFUNDED');
    assert.strictEqual(sm.orders.get('ord_refund_full').status, 'REFUNDED');
  });

  // Test 6: Reembolso Parcial
  runCase('6. Reembolso Parcial (charge.refunded 50% -> permanece PAID com audit note)', () => {
    const ord = sm.createOrder('ord_refund_partial', 60.00);
    ord.status = 'PAID';
    const res = sm.handleWebhook({
      type: 'charge.refunded',
      data: {
        object: {
          client_reference_id: 'ord_refund_partial',
          amount: 6000,
          amount_refunded: 2000
        }
      }
    });
    assert.strictEqual(res.status, 'PAID');
    const audit = sm.orders.get('ord_refund_partial').auditTrail;
    const hasPartialNote = audit.some(a => a.note.includes('Reembolso parcial'));
    assert.strictEqual(hasPartialNote, true);
  });

  // Test 7: Live Key Guard Protection
  runCase('7. Guarda de Chave Live (Bloqueia sk_live_ sem autorização expressa)', () => {
    let blocked = false;
    try {
      testLiveKeyGuard('sk_live_51Pxxxxxxxxxxxx', 'false');
    } catch (e) {
      blocked = true;
    }
    assert.strictEqual(blocked, true, 'Deveria bloquear chave live quando ALLOW_STRIPE_LIVE="false"');

    // Test key should pass freely
    const testKeyAllowed = testLiveKeyGuard('sk_test_51Pxxxxxxxxxxxx', 'false');
    assert.strictEqual(testKeyAllowed, true);
  });

  console.log(`\nResultados: ${passed} passaram, ${failed} falharam.`);
  if (failed > 0) process.exit(1);
}

runStripeModeTests();
