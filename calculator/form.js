'use strict';
const byId = id => document.getElementById(id);
const form = byId('inputs');
const fields = [...form.querySelectorAll('input[inputmode=decimal]')];
const format = (n, decimals) => n.toLocaleString('ru-RU',{maximumFractionDigits:decimals});
const percent = n => (Math.abs(n)<1e-10 ? '0' : Math.abs(n)<0.005 ? (n<0?'−':'')+'<0,005' : format(n,2))+'%';
const money = n => format(n,2)+' ₽';
function parsePrice(value) {
  const cleaned = value.trim().replace(',','.');
  return /^\d+(\.\d{1,3})?$/.test(cleaned) ? Number(cleaned) : NaN;
}
function render(){
  const count = Number(form.elements.count.value);
  fields[2].parentElement.hidden = count===2;
  const amount = byId('sum').value.replace(/\s/g,'');
  try{
    const cal = calculate(fields.slice(0,count).map(f=>parsePrice(f.value)), /^\d+$/.test(amount)?Number(amount):NaN);
    byId('error').textContent = '';
    byId('data').hidden = false;
    byId('status').textContent = cal.net>0 ? 'Есть расчётная вилка' :
      cal.margin < -1e-10 ? 'Округление убрало вилку' : 'Вилки нет';
    byId('margin').textContent=percent(cal.margin);
    byId('roi').textContent=percent(cal.roi);
    byId('rows').replaceChildren(...cal.stakes.map((stake,i)=>{
      const row=document.createElement('tr');
      for(const value of [i+1,percent(100*cal.weights[i]),money(stake),money(cal.payouts[i])])
        row.insertCell().textContent=value;
      return row;
    }));
    byId('payout').textContent=money(cal.min);
    byId('net').textContent=(cal.net>0?'+':'')+money(cal.net);
  }catch(error){
    byId('data').hidden=true;
    byId('error').textContent=error.message;
  }
}
form.addEventListener('input',render);
form.addEventListener('reset',()=>requestAnimationFrame(render));
form.addEventListener('submit',e=>e.preventDefault());
render();
