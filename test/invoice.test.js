const test = require('node:test');
const assert = require('node:assert/strict');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const product = (id, name, price, hsn, gstRate, qty = 1) => ({
  id,
  name,
  sku: `SKU-${id}`,
  price,
  qty,
  hsn,
  gstRate
});

const cases = [
  {
    name: 'Invoice matches checkout for order #1001 mixed GST slabs without a coupon',
    order: {
      id: 1001,
      items: [product(1, 'Rice', 1000, '1006', 5), product(2, 'Ghee', 500, '0405', 12, 2)]
    },
    coupon: '',
    invoiceExpected: { subtotal: 2000, discount: 0, tax: 170, cgst: 85, sgst: 85, total: 2170 },
    pricingExpected: { subtotal: 2000, discount: 0, tax: 170, cgst: 85, sgst: 85, total: 2170 }
  },
  {
    name: 'Invoice matches checkout for order #1002 SAVE10',
    order: {
      id: 1002,
      coupon: 'SAVE10',
      items: [product(1, 'Rice', 1000, '1006', 5), product(2, 'Ghee', 500, '0405', 12)]
    },
    coupon: 'SAVE10',
    invoiceExpected: { subtotal: 1500, discount: 150, tax: 99, cgst: 49.5, sgst: 49.5, total: 1449 },
    pricingExpected: { subtotal: 1500, discount: 150, tax: 99, cgst: 49.5, sgst: 49.5, total: 1449 }
  },
  {
    name: 'Invoice matches checkout for order #1004 with the SAVE10 cap',
    order: {
      id: 1004,
      coupon: 'SAVE10',
      items: [product(1, 'Rice', 1240, '1006', 5), product(2, 'Ghee', 1000, '0405', 12)]
    },
    coupon: 'SAVE10',
    invoiceExpected: { subtotal: 2240, discount: 150, tax: 169.81, cgst: 84.91, sgst: 84.9, total: 2259.81 },
    pricingExpected: { subtotal: 2240, discount: 150, tax: 169.81, cgst: 84.91, sgst: 84.9, total: 2259.81 }
  },
  {
    name: 'Invoice matches checkout for order #1008 all 18% slabs without a coupon',
    order: {
      id: 1008,
      items: [product(3, 'Tea', 300, '0902', 18, 2), product(4, 'Coffee', 200, '0901', 18)]
    },
    coupon: '',
    invoiceExpected: { subtotal: 800, discount: 0, tax: 144, cgst: 72, sgst: 72, total: 944 },
    pricingExpected: { subtotal: 800, discount: 0, tax: 144, cgst: 72, sgst: 72, total: 944 }
  }
];

for (const scenario of cases) {
  test(scenario.name, () => {
    const actualInvoice = invoice.computeInvoiceFigures(scenario.order);
    const actualPricing = pricing.computeTotals(scenario.order.items, scenario.coupon);

    assert.deepEqual(
      Object.fromEntries(Object.keys(scenario.invoiceExpected).map(key => [key, actualInvoice[key]])),
      scenario.invoiceExpected
    );
    assert.deepEqual(
      Object.fromEntries(Object.keys(scenario.pricingExpected).map(key => [key, actualPricing[key]])),
      scenario.pricingExpected
    );
    assert.deepEqual(actualInvoice.rows.map(row => [row.hsn, row.gstPercent, row.line, row.lineTax]),
      actualPricing.lines.map(line => [line.hsn, line.gstPercent, line.gross, line.tax]));
  });
}

test('Invoice matches checkout totals with per-line GST and capped SAVE10 discount', () => {
  const order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [product(1, 'Rice', 1240, '1006', 5), product(2, 'Ghee', 1000, '0405', 12)]
  };
  const actualInvoice = invoice.computeInvoiceFigures(order);
  const checkout = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(
    Object.fromEntries(['subtotal', 'discount', 'tax', 'cgst', 'sgst', 'total'].map(key => [key, actualInvoice[key]])),
    Object.fromEntries(['subtotal', 'discount', 'tax', 'cgst', 'sgst', 'total'].map(key => [key, checkout[key]]))
  );
  assert.deepEqual(actualInvoice.rows.map(row => [row.gstPercent, row.lineTax]), [[5, 57.85], [12, 111.96]]);
});
