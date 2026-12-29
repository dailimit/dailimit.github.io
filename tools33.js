(()=>{
'use strict';
const by=id=>document.getElementById(id),form=document.querySelector('form'),kind=document.body.dataset.tool;
const cents=x=>Math.round(Number(x)*100),num=id=>cents(by(id).value);
const states=['Unmarked','No spend','Spent'],symbols=['·','✓','×'];
let marks=[],key='';
function dateAt(day){
 const d=new Date(by('date').value+'T12:00:00Z');
 d.setUTCDate(d.getUTCDate()+day);
 return d;
}
function challenge(){
 const length=Number(by('length').value),current=by('date').value+'/'+length;
 if(key!==current){
  key=current;marks=Array(length).fill(0);by('grid').replaceChildren();
  marks.forEach((v,i)=>{
   const b=document.createElement('button');b.type='button';
   b.dataset.day=dateAt(i).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
   b.onclick=()=>{marks[i]=(marks[i]+1)%3;refresh()};
   by('grid').append(b);
  });
 }
 let total=0,best=0,run=0,spent=0;
 marks.forEach((m,i)=>{
  if(m===1){total++;best=Math.max(best,++run)}else run=0;
  if(m===2)spent++;
  const b=by('grid').children[i];
  b.dataset.state=m;b.textContent=b.dataset.day+'\n'+symbols[m];
  b.setAttribute('aria-label',b.dataset.day+', '+states[m]);
 });
 return ['No-spend days',total+' / '+length,[['Longest streak',best+' days'],['Spending days',spent],['Unmarked',length-spent-total]]];
}
function calc(){
 if(kind==='challenge')return challenge();
 const fmt=new Intl.NumberFormat('en-US',{style:'currency',currency:by('currency').value});
 const money=n=>fmt.format(n/100),days=Number(by('days')?.value);
 switch(kind){
 case 'split':{
  const pay=num('pay'),needs=Math.round(pay/2),save=Math.round(pay/5),fixed=num('fixed'),left=pay-fixed-save;
  return ['Monthly needs · 50%',money(needs),[['Wants · 30%',money(pay-needs-save)],['Savings & extra debt · 20%',money(save)],['Your needs',money(fixed)],[left<0?'Shortfall with savings goal':'Available for wants',money(Math.abs(left))]]];
 }
 case 'month':{
  const d=dateAt(0),last=dateAt(0);last.setUTCMonth(d.getUTCMonth()+1,0);
  const length=last.getUTCDate(),remaining=length-d.getUTCDate()+1,net=num('budget')-num('used');
  return [net<0?'Over monthly budget':'Per day from this date',money(net<0?-net:Math.floor(net/remaining)),[['Days remaining',remaining],['Budget left',money(net)],['Full month ('+length+' days) · per day',money(Math.floor(num('budget')/length))]]];
 }
 case 'save':{
  const net=Math.max(0,num('goal')-num('saved')),daily=Math.ceil(net/days),left=num('allow')-daily;
  return [net?'Save each day':'Goal reached',money(daily),[['Still to save',money(net)],['Seven-day target',money(Math.min(net,Math.ceil(net*7/days)))],[left<0?'Daily shortfall':'Left to spend daily',money(Math.abs(left))]]];
 }
 case 'average':{
  const items=by('items').value.split(/\n/).map(x=>x.trim()).filter(Boolean);
  if(!items.length||items.some(x=>!/^\d{1,9}([.,]\d{1,2})?$/.test(x)))throw Error('Use one non-negative amount per line, for example 12.50.');
  const total=items.reduce((sum,x)=>sum+cents(x.replace(',','.')),0),diff=num('target')*days-total;
  return ['Average spent per day',money(Math.round(total/days)),[['Total spent',money(total)],[diff<0?'Over target for period':'Left for period',money(Math.abs(diff))],['At this pace · 30 days',money(Math.round(total*30/days))]]];
 }
 }
}
function refresh(){
 const message=by('error');message.textContent='';by('detail').replaceChildren();
 try{
  for(const field of form.querySelectorAll('input,textarea'))if(!field.validity.valid)throw Error(field.parentElement.firstChild.textContent+' — '+field.validationMessage);
  const [label,value,rows]=calc();
  by('metric').textContent=label;by('value').textContent=value;
  for(const [name,n] of rows){
   const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=name;dd.textContent=n;
   by('detail').append(dt,dd);
  }
  return true;
 }catch(e){by('value').textContent='—';message.textContent=e.message;return false}
}
if(by('date')){const today=new Date();today.setMinutes(today.getMinutes()-today.getTimezoneOffset());by('date').value=today.toISOString().slice(0,10);by('date').min='1900-01-01';by('date').max='9998-12-31'}
if(by('print'))by('print').onclick=()=>window.print();
form.onsubmit=e=>{e.preventDefault();if(refresh()){by('panel').focus({preventScroll:true});if(innerWidth<780)by('panel').scrollIntoView({block:'start'})}else form.reportValidity()};
form.addEventListener('input',()=>{if(kind!=='challenge')refresh()});
if(kind==='challenge')form.addEventListener('change',()=>{if(marks.some(Boolean)&&key!==by('date').value+'/'+by('length').value&&!confirm('Reset your marked days for the new challenge?')){const [date,len]=key.split('/');by('date').value=date;by('length').value=len}refresh()});
refresh();
})();
