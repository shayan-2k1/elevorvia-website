// The demo. build.mjs also runs this first part to print the starting view into the HTML.
const TRADES={
 cleaning:{name:'cleaning',job:'Move-out clean',info:'2-bed apartment, keys back Friday',price:'$240',ask:'Do you do move-out cleans near Maple Grove?'},
 plumbing:{name:'plumbing',job:'Kitchen leak',info:'Drip under the sink since Monday',price:'$185',ask:'Do you fix kitchen leaks near Maple Grove?'},
 hvac:{name:'HVAC',job:'AC tune-up',info:'One unit, last serviced 2 years ago',price:'$129',ask:'Do you do AC tune-ups near Maple Grove?'},
 landscaping:{name:'landscaping',job:'Lawn mowing',info:'Quarter acre, every two weeks',price:'$55',ask:'Do you mow lawns near Maple Grove?'},
 roofing:{name:'roofing',job:'Roof inspection',info:'Lost shingles in the last storm',price:'$150',ask:'Do you do roof inspections near Maple Grove?'}
};
const ROUTES={price:'wants a price',question:'asks a question',booking:'books a time'};
// lane: 0 new, 1 quoted, 2 booked, 3 done. auto: what the system does. you: what a person does.
function flow(trade,route){
 const t=TRADES[trade],yes='You’re booked for Friday at 10 AM. Need to change it? Use this link.';
 const steps={
  question:[
   {lane:0,day:0,when:'Monday, 9:42 PM',chat:[['form','Question from your website',t.ask],['auto','Thanks Sarah, we got your question. Someone will reply shortly.']],auto:['Saves Sarah as a contact','Replies so she knows you got it'],log:'Sarah becomes a contact, tagged by service. Your team gets an alert.'},
   {lane:0,day:1,when:'Tuesday, 7:55 AM',go:'Answer Sarah',chat:[['you','Yes, we cover Maple Grove. Would you like a price?'],['her','Yes please.']],auto:['Pauses messages when she replies'],you:['Answer her question'],log:'You answer her. Because she replied, automatic messages pause and you two can talk.'}],
  price:[{lane:0,day:0,when:'Monday, 9:42 PM',chat:[['form','Quote request: '+t.job,t.info],['auto','Thanks Sarah, we got your request and are working on a price.']],auto:['Saves Sarah as a contact','Replies so she knows you got it'],log:'Sarah becomes a contact, tagged by service. Your team gets a task to price the job.'}],
  booking:[{lane:2,day:0,when:'Monday, 9:42 PM',chat:[['form','Booking: '+t.job,'Friday, 10 AM'],['auto',yes]],auto:['Saves Sarah as a contact','Confirms the time she picked','Skips every sales reminder'],log:'Sarah picks a time without creating an account. She goes straight to Booked and skips every sales reminder.'}]
 }[route];
 if(route!=='booking')steps.push(
  {lane:1,day:1,when:'Tuesday, 8:05 AM',go:'Send the price',chat:[['you',t.job+' is '+t.price+'. Want to go ahead, or any questions?']],auto:['Schedules a reminder'],you:['Send the price'],log:'You send the price. A reminder is scheduled in case she goes quiet.'},
  {lane:1,day:2,when:'Wednesday, 8:05 AM',go:'Wait a day',chat:[['auto','Hi Sarah, any questions about your '+t.price+' quote?']],auto:['Sends the reminder'],log:'She hasn’t answered, so the reminder goes out by itself. Nobody had to remember.'},
  {lane:2,day:2,when:'Wednesday, 8:31 AM',go:'Sarah says yes',chat:[['her','Let’s do it. Friday morning?'],['auto',yes]],auto:['Stops quote reminders','Confirms the booking'],log:'Quote reminders stop. The confirmation and calendar take over.'});
 steps.push(
  {lane:2,day:3,when:'Thursday, 10:00 AM',go:'Day before the job',chat:[['auto','Reminder: we’ll see you tomorrow at 10 AM.']],auto:['Reminds her about tomorrow'],log:'Sarah gets the time and a link to reschedule. Your team sees the job coming up.'},
  {lane:3,day:4,when:'Friday, 1:00 PM',go:'Finish the job',chat:[['you','All done today. Thank you, Sarah.']],auto:['Closes the card, ends reminders'],you:['Do the job, mark it complete'],log:'You mark the job complete. The card closes and no more reminders go out.'});
 return steps;
}
const WHO={form:'Website form',auto:'Sent automatically',you:'Sent by your team',her:'Sarah'};
function view(trade,route,i){
 const t=TRADES[trade],steps=flow(trade,route),s=steps[i],seen=steps.slice(0,i+1);
 const priced=seen.some(x=>x.lane===1),booked=s.lane>1;
 const lines=seen.flatMap(x=>x.chat.map(c=>[x.when.split(',')[0].slice(0,3),...c])).slice(-4);
 const box=(l,on)=>`<li${on?' class="on"':''}>${l}</li>`;
 return `<div class="ticket"><div class="thead"><b>Work order</b><span>No. 0417</span></div>
<dl><div><dt>Customer</dt><dd>Sarah M.</dd></div><div><dt>Job</dt><dd>${t.job}</dd></div><div><dt>Price</dt><dd>${priced?t.price:route==='booking'?'On site':''}</dd></div><div><dt>Appointment</dt><dd>${booked?'Fri, 10 AM':''}</dd></div></dl>
<ul class="boxes" aria-label="Stage">${box('New',1)}${box('Quoted',priced)}${box('Booked',booked)}${box('Done',s.lane>2)}</ul>
<ol class="lines" aria-label="Latest messages">${lines.map(([d,k,a,b])=>`<li><span>${d}</span><p>${b||a}<small>${WHO[k]}</small></p></li>`).join('')}</ol>${booked?`<i class="stamp" aria-hidden="true">${s.lane>2?'Done':'Booked'}</i>`:''}</div>`;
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
  const trade=$('#trade'),route=$('#route'),next=$('#next'),back=$('#back');
  let i=+demo.dataset.start;
  const draw=()=>{
   const steps=flow(trade.value,route.value),chat=()=>$('.chat',demo);
   $('#stage').innerHTML=view(trade.value,route.value,i);
   if(chat())chat().scrollTop=chat().scrollHeight;
   $('.log',demo).textContent=steps[i].log;
   next.textContent=steps[i+1]?.go||'Start again';back.disabled=!i;
  };
  next.onclick=()=>{i=(i+1)%flow(trade.value,route.value).length;draw()};
  back.onclick=()=>{if(i)i--;draw()};
  trade.onchange=draw;route.onchange=()=>{i=0;draw()};
  draw();
 }

 const est=document.querySelector('#estimate');
 if(est){
  const box=[...est.querySelectorAll('input')],by=k=>box.find(b=>b.value===k),cta=est.querySelector('.total a');
  const sum=()=>{const on=box.filter(b=>b.checked);
   est.querySelector('output').textContent='$'+on.reduce((n,b)=>n+ +b.dataset.price,0);
   cta.dataset.pick=on.length>1?'both':on[0]?.value||'both'};
  est.onchange=e=>{if(e.target.checked&&e.target.value==='website')by('fixes').checked=false;if(e.target.checked&&e.target.value==='fixes')by('website').checked=false;sum()};
  sum();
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
