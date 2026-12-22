Vue.createApp({
 mounted(){
 const choice=new URLSearchParams(location.search).get('service');
 if(['1','2','3'].includes(choice))this.pick(Number(choice));
 },
 data(){return {menu:false,jobs:{"Cleaning":"a move-out clean","Plumbing":"a kitchen leak repair","HVAC":"an AC tune-up","Landscaping":"a lawn mowing service","Roofing":"a roof inspection"},industry:'Cleaning',flows:{"Inquiry":[["A question arrives","Sarah asks whether you offer JOB in her area. She submits the website form without creating an account.","Send inquiry"],["New inquiry","GoHighLevel updates Sarah’s contact, tags the inquiry by service and alerts your team to answer her question.","Answer Sarah"],["Ready for a quote","Sarah replies and asks for pricing. The inquiry reminders stop. Your team sends a quote and moves her to Quote sent.","Accept quote"]],"Quote request":[["A customer wants a price","Sarah requests a quote for JOB and shares the details your team needs to price the work.","Submit request"],["Estimate needed","GoHighLevel tags Sarah as a quote prospect, confirms receipt and assigns the estimate to your team.","Send estimate"],["Quote sent","The quote is still open. Sarah receives a reminder with a link to accept or ask a question.","Accept quote"]],"Booking":[["A customer picks a time","Sarah selects Friday at 10 AM for JOB on your website. She can book without creating an account.","Book appointment"],["Booking confirmed","GoHighLevel records Sarah as booked, confirms the time and skips inquiry and quote follow-ups.","View reminder"]]},route:'Inquiry',index:0,person:'',company:'',offerings:['Website + GoHighLevel CRM','New website','Existing website optimization','GoHighLevel CRM & Marketing Automation'],service:'Website + GoHighLevel CRM',message:'',status:'',manual:false}},
 computed:{
 steps(){
 const sequence=[...this.flows[this.route]];
 if(this.route!=='Booking')sequence.push(['Quote accepted','Sarah picks Friday at 10 AM. GoHighLevel updates her stage to Booked and replaces quote follow-ups with an appointment confirmation.','View reminder']);
 return [...sequence,['Appointment reminder','Sarah receives the time and a rescheduling link. Your team sees the upcoming job in GoHighLevel.','Start job'],['Work in progress','Your team begins JOB. Sales messages stay off while the job is open.','Mark service complete'],['Service completed','Your team marks the job complete in GoHighLevel. The workflow closes the opportunity and ends the remaining reminders.','Restart demo']]
 },
 draft(){return 'Hi Elevorvia, this is '+this.person+(this.company?' from '+this.company:'')+'. I’m interested in '+this.service+'.\n'+this.message}},
 methods:{
 pick(i){this.service=this.offerings[i];this.status='';this.manual=false},
 choose(job){this.industry=job;this.index=0},
 goDemo(){location.hash='demo';document.getElementById('demo').focus({preventScroll:true})},
 valid(){if(!this.person||!this.message){this.status='Please enter your name and message.';return false}return true},
 compose(){if(!this.valid())return;this.status='If your app didn’t open, copy the message or call us.';
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 location.href='sms:+19452934722'+(ios?'&':'?')+'body='+encodeURIComponent(this.draft)},
 async copy(){if(!this.valid())return;try{await navigator.clipboard.writeText(this.draft);this.status='Copied. Paste your message into LinkedIn or Messages.'}catch{this.manual=true;this.status='Select and copy the draft below.'}}
 }
}).mount('#app')
