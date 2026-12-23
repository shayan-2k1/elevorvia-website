// The demo. build.mjs also runs this first part to print the starting view into the HTML.
const TRADES={
 cleaning:{name:'cleaning',job:'Move-out clean',info:'2-bed apartment, keys back Friday',price:'$240',ask:'Do you do move-out cleans near Maple Grove?',others:['Deep clean','Weekly clean']},
 plumbing:{name:'plumbing',job:'Kitchen leak',info:'Drip under the sink since Monday',price:'$185',ask:'Do you fix kitchen leaks near Maple Grove?',others:['Water heater','Blocked drain']},
 hvac:{name:'HVAC',job:'AC tune-up',info:'One unit, last serviced 2 years ago',price:'$129',ask:'Do you do AC tune-ups near Maple Grove?',others:['Furnace repair','Duct cleaning']},
 landscaping:{name:'landscaping',job:'Lawn mowing',info:'Quarter acre, every two weeks',price:'$55',ask:'Do you mow lawns near Maple Grove?',others:['Hedge trim','Spring cleanup']},
 roofing:{name:'roofing',job:'Roof inspection',info:'Lost shingles in the last storm',price:'$150',ask:'Do you do roof inspections near Maple Grove?',others:['Gutter repair','Reroof quote']}
};
const ROUTES={price:'wants a price',question:'asks a question',booking:'books a time'};
const LANES=['New request','Quote sent','Booked','Done'];
function flow(trade,route){
 const t=TRADES[trade];
 const steps={
  question:[
   {lane:0,chat:[['form','Question from your website',t.ask],['auto','Thanks Sarah, we got your question. Someone will reply shortly.']],log:'Sarah becomes a contact, tagged by service. Your team gets an alert.'},
   {lane:0,go:'Answer Sarah',chat:[['you','Yes, we cover Maple Grove. Would you like a price?'],['her','Yes please.']],log:'You answer her. Because she replied, automatic messages pause and you two can talk.'}],
  price:[{lane:0,chat:[['form','Quote request: '+t.job,t.info],['auto','Thanks Sarah, we got your request and are working on a price.']],log:'Sarah becomes a contact, tagged by service. Your team gets a task to price the job.'}],
  booking:[{lane:2,chat:[['form','Booking: '+t.job,'Friday, 10 AM'],['auto','You’re booked for Friday at 10 AM. Need to change it? Use this link.']],log:'Sarah picks a time without creating an account. She goes straight to Booked and skips every sales reminder.'}]
 }[route];
 if(route!=='booking')steps.push(
  {lane:1,go:'Send the price',chat:[['you',t.job+' is '+t.price+'. Want to go ahead, or any questions?']],log:'You send the price. Her card moves to Quote sent and a reminder is scheduled.'},
  {lane:1,go:'Wait a day',chat:[['auto','Hi Sarah, any questions about your '+t.price+' quote?']],log:'She hasn’t answered, so the reminder goes out by itself. Nobody had to remember.'},
  {lane:2,go:'Sarah says yes',chat:[['her','Let’s do it. Friday morning?'],['auto','You’re booked for Friday at 10 AM. Need to change it? Use this link.']],log:'Quote reminders stop. The confirmation and calendar take over.'});
 steps.push(
  {lane:2,go:'Day before the job',chat:[['auto','Reminder: we’ll see you tomorrow at 10 AM.']],log:'Sarah gets the time and a link to reschedule. Your team sees the job coming up.'},
  {lane:3,go:'Finish the job',chat:[['you','All done today. Thank you, Sarah.']],log:'You mark the job complete. The card closes and no more reminders go out.'});
 return steps;
}
function chatHTML(steps,i){
 const who={auto:'Sent automatically',you:'Sent by your team',her:'Sarah'};
 return steps.slice(0,i+1).flatMap(s=>s.chat).map(([k,a,b])=>k==='form'?`<li class="form"><b>${a}</b>${b}</li>`:`<li class="${k}"><span>${a}</span><small>${who[k]}</small></li>`).join('');
}
function lanesHTML(trade,lane){
 const t=TRADES[trade],o={1:['Priya K.',t.others[0]],2:['Marcus T.',t.others[1]]};
 return LANES.map((l,n)=>`<li${n===lane?' class="on"':''}>${l}<div>${n===lane?`<div class="job sarah"><b>Sarah M.</b>${t.job}</div>`:''}${o[n]?`<div class="job other"><b>${o[n][0]}</b>${o[n][1]}</div>`:''}</div></li>`).join('');
}
// --- browser
{
 const $=(s,r=document)=>r.querySelector(s);
 const nav=$('nav'),menu=$('.menu');
 const toggle=on=>{nav.classList.toggle('show',on);menu.setAttribute('aria-expanded',on)};
 menu.onclick=()=>toggle(!nav.classList.contains('show'));
 $('ul',nav).onclick=()=>toggle(false);
 addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('show')){toggle(false);menu.focus()}});

 const demo=$('.demo');
 if(demo){
  const trade=$('#trade'),route=$('#route'),chat=$('.chat',demo),next=$('#next'),back=$('#back');
  let i=2;
  const draw=()=>{
   const steps=flow(trade.value,route.value),old=$('.sarah',demo)?.getBoundingClientRect();
   chat.innerHTML=chatHTML(steps,i);chat.scrollTop=chat.scrollHeight;
   $('.lanes',demo).innerHTML=lanesHTML(trade.value,steps[i].lane);
   $('.log',demo).textContent=steps[i].log;
   next.textContent=steps[i+1]?.go||'Start again';back.disabled=!i;
   const card=$('.sarah',demo),now=card.getBoundingClientRect(),dy=old?old.top-now.top:0;
   if(dy&&!matchMedia('(prefers-reduced-motion:reduce)').matches)card.animate([{transform:`translateY(${dy}px)`},{transform:'none'}],{duration:420,easing:'cubic-bezier(.3,.8,.3,1)'});
  };
  next.onclick=()=>{i=(i+1)%flow(trade.value,route.value).length;draw()};
  back.onclick=()=>{if(i)i--;draw()};
  trade.onchange=draw;route.onchange=()=>{i=0;draw()};
  draw();
 }

 const form=$('#request');
 if(form){
  const f=form.elements,say=t=>$('[role=status]',form).textContent=t,url=form.dataset.endpoint;
  const pick=k=>{if(k&&[...f.service.options].some(o=>o.dataset.key===k))f.service.value=[...f.service.options].find(o=>o.dataset.key===k).value};
  pick(location.hash.slice(1));
  addEventListener('hashchange',()=>pick(location.hash.slice(1)));
  document.addEventListener('click',e=>pick(e.target.closest('[data-pick]')?.dataset.pick));
  const draft=()=>`Hi Shayan, this is ${f.name.value.trim()}${f.company.value.trim()?' from '+f.company.value.trim():''}. I’m interested in: ${f.service.value}.\n${f.message.value.trim()}\nReply to: ${f.reply.value.trim()}`;
  if(url){$('#send').textContent='Send request';$('#how').textContent='Shayan replies to the phone number or email you give here.'}
  form.onsubmit=async e=>{
   e.preventDefault();
   if(url){
    $('#send').disabled=true;say('Sending…');
    try{
     const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
     if(!r.ok)throw 0;
     form.reset();say('Request sent. Shayan will reply to you directly.');
    }catch{say('That didn’t send. Copy the message and text it to +1 (945) 293-4722.')}
    $('#send').disabled=false;return;
   }
   say('If your messaging app didn’t open, copy the message instead.');
   const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
   location.href='sms:+19452934722'+(ios?'&':'?')+'body='+encodeURIComponent(draft());
  };
  $('#copy').onclick=async()=>{
   if(!form.reportValidity())return;
   try{await navigator.clipboard.writeText(draft());say('Message copied. Paste it into a text or LinkedIn message.')}
   catch{say('Copying is blocked here. Call or text +1 (945) 293-4722.')}
  };
 }
}
