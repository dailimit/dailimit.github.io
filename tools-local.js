(()=>{
'use strict';
const by=id=>document.getElementById(id),form=document.querySelector('form'),kind=document.body.dataset.tool;
const {metric,labels:L,locale,invalid,invalidDays,deficit}=JSON.parse(by('tool-data').textContent);
const digits=s=>s.trim().replace(/[٠-٩۰-۹०-९๐-๙０-９]/g,x=>String(x.charCodeAt(0)-(x>='０'?65296:x>='๐'?3664:x>='०'?2406:x>='۰'?1776:1632)));
const fieldName=id=>by(id).parentElement.firstChild.textContent;
let key='',marks=[];
function dateAt(day){
 const field=by('date');
 if(!field.value||!field.validity.valid)throw Error(fieldName('date')+' · '+(field.validationMessage||'YYYY-MM-DD'));
 const d=new Date(field.value+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+day);return d;
}
function challenge(){
 const length=Number(by('length').value),current=by('date').value+'/'+length;
 dateAt(0);
 if(key!==current){
  key=current;marks=Array(length).fill(0);by('grid').replaceChildren();
  marks.forEach((v,i)=>{
   const b=document.createElement('button');b.type='button';
   b.dataset.day=dateAt(i).toLocaleDateString(locale,{month:'short',day:'numeric',timeZone:'UTC'});
   b.onclick=()=>{marks[i]=(marks[i]+1)%3;refresh()};
   by('grid').append(b);
  });
 }
 let total=0,best=0,run=0,spent=0;
 marks.forEach((m,i)=>{
  if(m===1){total++;best=Math.max(best,++run)}else run=0;
  if(m===2)spent++;
  const b=by('grid').children[i];
  b.dataset.state=m;b.textContent=b.dataset.day+'\n'+['·','✓','×'][m];
  b.setAttribute('aria-label',b.dataset.day+', '+L[m]);
 });
 return [metric,total+' / '+length,[[L[3],best],[L[2],spent],[L[0],length-spent-total]]];
}
function calc(){
 if(kind==='challenge')return challenge();
 const fmt=new Intl.NumberFormat(locale,{style:'currency',currency:by('currency').value});
 const places=fmt.resolvedOptions().maximumFractionDigits,scale=10**places;
 const money=n=>fmt.format(n/scale);
 function amount(id,raw=by(id).value){
  const x=digits(raw).replace(/[\s\u066c]/g,'').replace(/[,٫]/g,'.');
  if(!/^\d{1,9}(\.\d{1,3})?$/.test(x)||(x.split('.')[1]||'').length>places)throw Error(fieldName(id)+' — '+invalid+' ('+money(12*scale+(places?scale/2:0))+')');
  return Math.round(Number(x)*scale);
 }
 let days;
 if(by('days')){
  const s=digits(by('days').value);
  if(!/^\d{1,4}$/.test(s)||!(days=Number(s)))throw Error(fieldName('days')+' — '+invalidDays);
 }
 switch(kind){
 case 'split':{
  const pay=amount('pay'),needs=Math.round(pay/2),save=Math.round(pay/5),fixed=amount('fixed'),left=pay-fixed-save;
  return [metric,money(needs),[[L[0],money(pay-needs-save)],[L[1],money(save)],[L[2],money(fixed)],[left<0?deficit:L[3],money(Math.abs(left))]]];
 }
 case 'month':{
  const d=dateAt(0),last=dateAt(0);last.setUTCMonth(d.getUTCMonth()+1,0);
  const length=last.getUTCDate(),remaining=length-d.getUTCDate()+1,net=amount('budget')-amount('used');
  return [net<0?deficit:metric,money(net<0?-net:Math.floor(net/remaining)),[[L[0],remaining],[L[1],money(net)],[L[2]+' ('+length+')',money(Math.floor(amount('budget')/length))]]];
 }
 case 'save':{
  const net=Math.max(0,amount('goal')-amount('saved')),daily=Math.ceil(net/days),left=amount('allow')-daily;
  return [net?metric:L[0],money(daily),[[L[1],money(net)],[L[2],money(Math.min(net,Math.ceil(net*7/days)))],[left<0?deficit:L[3],money(Math.abs(left))]]];
 }
 case 'average':{
  const items=by('items').value.split(/\n/).map(x=>x.trim()).filter(Boolean);
  if(!items.length)throw Error(fieldName('items')+' — '+invalid);
  const total=items.reduce((sum,x)=>sum+amount('items',x),0),diff=amount('target')*days-total;
  return [metric,money(Math.round(total/days)),[[L[0],money(total)],[diff<0?deficit:L[1],money(Math.abs(diff))],[L[2],money(Math.round(total*30/days))]]];
 }
 }
}
function refresh(){
 const message=by('error');message.textContent='';by('detail').replaceChildren();
 try{
  const [label,value,rows]=calc();
  by('metric').textContent=label;by('value').textContent=value;
  for(const [name,n] of rows){
   const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=name;dd.textContent=n;
   by('detail').append(dt,dd);
  }
  return true;
 }catch(e){by('value').textContent='—';message.textContent=e.message;return false}
}
if(by('date')){const today=new Date();today.setMinutes(today.getMinutes()-today.getTimezoneOffset());by('date').value=today.toISOString().slice(0,10)}
if(by('print'))by('print').onclick=()=>window.print();
form.onsubmit=e=>{e.preventDefault();refresh();by('panel').focus({preventScroll:true});if(innerWidth<780)by('panel').scrollIntoView({block:'start'})};
form.addEventListener('input',()=>{if(kind!=='challenge')refresh()});
if(kind==='challenge')form.addEventListener('change',()=>{if(marks.some(Boolean)&&key!==by('date').value+'/'+by('length').value&&!confirm(L[4])){const [date,len]=key.split('/');by('date').value=date;by('length').value=len}refresh()});
refresh();
})();
