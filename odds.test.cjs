const test = require('node:test');
const assert = require('node:assert/strict');
const calc = require('./calculator/odds.js');
test('Равновесная линия', () => {
  const x = calc([2,2],10000);
  assert.deepEqual(x.stakes,[5000,5000]);
  assert.equal(x.net,0);
  assert.equal(x.margin,0);
});
test('Вилка и округление',()=>{
  const x=calc([1.80,3.75],10000);
  assert.deepEqual(x.stakes,[6757,3243]);
  assert.equal(x.min,12161.25);
  assert.equal(calc([2.01,2.01],3).net,-0.99);
});
test('Маржа на трёх исходах',()=>{
  const x = calc([2,3,4], 1300);
  assert.deepEqual(x.stakes,[600,400,300]);
  assert.equal(x.min,1200);
  assert.ok(Math.abs(x.margin - 100/12)<1e-10);
});
test('Недопустимые значения',()=>{
  for (const p of [[2],[1,2],[-1,3],[NaN,4],[Infinity,2],[1.9999,3],[2,2,2,2]]) assert.throws(()=>calc(p,200));
  for (const n of [0,-5,1.5,1e9,NaN,1]) assert.throws(()=>calc([2,2],n));
});
test('Суммы сходятся, распределение максимизирует меньшую выплату',()=>{
  for(const prices of [[1.45,3.7],[2.1,2.05],[2.53,3.13,3.11],[3.3,1.21,6.54]]){
    for(let n=17;n<54;n++){
      const r=calc(prices,n);
      assert.equal(r.stakes.reduce((a,b)=>a+b),n);
      assert.ok(Math.abs(r.weights.reduce((a,b)=>a+b)-1)<1e-12);
      for(let a=1;a<n;a++) for(let b=1;b<=n-a;b++){
        if(prices.length===2 && a+b!==n)continue;
        const best=Math.min(...prices.map((p,i)=>p*[a,b,n-a-b][i]));
        assert.ok(best-r.min<.010001);
      }
    }
  }
});
