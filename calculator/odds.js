'use strict';
// Odds are decimal prices with up to three digits after the decimal point.
function calculate(prices, bank) {
  if (!Number.isInteger(bank) || bank < 1 || bank > 1e8)
    throw new RangeError('Укажите целую сумму от 1 до 100 000 000 ₽.');
  if (![2, 3].includes(prices.length) || !prices.every(k => Number.isFinite(k) &&
      k > 1 && k <= 1000 && Math.abs(k*1000 - Math.round(k*1000)) < 1e-7))
    throw new RangeError('Введите коэффициенты больше 1 и до 1000. После запятой допустимы три знака.');
  const scaled = prices.map(k => Math.round(k * 1000));
  const sum = prices.reduce((s,k) => s + 1/k, 0);
  const weights = prices.map(k => (1/k)/sum);
  if (bank < prices.length) throw new RangeError('Увеличьте сумму, чтобы на каждый исход приходился хотя бы рубль.');
  // Find the highest attainable minimum payout in thousandths of a ruble.
  // The number of rubles needed for a payout is monotone, even for long odds.
  let low = 0, high = bank * Math.min(...scaled) + 1;
  while (low + 1 < high) {
    const mid = Math.floor((high + low)/2);
    const needed = scaled.reduce((total,k) => total + Math.ceil(mid/k), 0);
    if (needed <= bank) low = mid;
    else high = mid;
  }
  const stakes = scaled.map(k => Math.ceil(low/k));
  for (let r = bank - stakes.reduce((s,a) => s+a, 0); r>0; --r) {
    const wins = stakes.map((s,i) => s*scaled[i]);
    stakes[wins.indexOf(Math.min(...wins))]++;
  }
  const payouts = stakes.map((s,i) => Math.floor(s*scaled[i]/10)/100);
  const min = Math.min(...payouts);
  const net = Math.round((min-bank)*100)/100;
  return { margin: (sum-1)*100, weights, stakes, payouts, min, net, roi: net/bank*100 };
}
if (typeof module !== 'undefined') module.exports = calculate;
