// Writes every page. Run: node build.mjs
// Edit text here, styles in styles.css, behaviour in site.js.
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const SITE='https://elevorvia.com/'; // also set in CNAME, robots.txt and sitemap.xml
// Requests go to shayan@elevorvia.com through Web3Forms. Get a free key at https://web3forms.com
// (enter that address and they email the key), paste it here, then run the build.
// While this is empty the form prepares a message to copy or text instead. The key is safe to publish.
const FORM_KEY='dd5a43a1-2aa5-4e29-825e-1fd2ff7a8aa1';
// Service names used in the menu, footer, price sheet and form.
const NAMES={website:'Website Built to Book',fixes:'Website Back on Track',crm:'Follow-up on Autopilot'};
const TAGLINE='Elevating local businesses, one booked job at a time.';
const START_TRADE='roofing'; // which trade the demo opens on
const OUT=process.argv[2]||'.',PREVIEW=!!process.argv[2];
// Changes whenever the file changes, so returning visitors never get an old saved copy.
const ver=f=>f+'?v='+createHash('md5').update(readFileSync(f)).digest('hex').slice(0,8);
const demoJS=readFileSync('site.js','utf8').split('// --- browser')[0];
const D=new Function(demoJS+';return{TRADES,ROUTES,flow,chatHTML,lanesHTML}')();
const E=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
const LINKEDIN='https://www.linkedin.com/in/msk2k1/';
const EMAIL='hello@elevorvia.com';
const TEL='<a class="tel" href="tel:+19452934722">+1 (945) 293-4722</a>';
const logo=(mark,word)=>`<svg viewBox="0 0 1050 230" aria-hidden="true"><path fill="${mark}" d="M0 84L39 45H123L168 0H265L262 10L232 41H184L139 87H49V113H264L219 158H49V184H265L221 228H0Z"/><g fill="${word}" font-family="Manrope,Arial,sans-serif"><text x="310" y="142" textLength="725" lengthAdjust="spacingAndGlyphs" font-size="162" font-weight="800" letter-spacing="-6">Elevorvia</text><text x="322" y="207" textLength="657" lengthAdjust="spacingAndGlyphs" font-size="45" font-weight="700" letter-spacing="22">TECHNOLOGIES</text></g></svg>`;

const nav=(r,cur)=>{const a=(h,t)=>`<li><a href="${h}"${cur===t?' aria-current="page"':''}>${t}</a></li>`;return `<nav class="wrap" aria-label="Main"><a class="brand" href="${r||'./'}" aria-label="Elevorvia Technologies home">${logo('#0a1628','#0a1628')}</a>
<ul id="links">${a(r+'website-development/',NAMES.website)}${a(r+'website-optimization/',NAMES.fixes)}${a(r+'crm-marketing-automation/',NAMES.crm)}${a(r+'#prices','Prices')}${a(r+'about/','About')}</ul>
<a class="btn" href="${r}contact/">Get a quote</a><button class="menu" aria-expanded="false" aria-controls="links">Menu</button></nav>`};
const foot=r=>`<footer class="dark"><div class="wrap foot"><ul>${[['','Home'],['website-development/',NAMES.website],['website-optimization/',NAMES.fixes],['crm-marketing-automation/',NAMES.crm],['about/','About'],['contact/','Contact']].map(([h,t])=>`<li><a href="${r+h||'./'}">${t}</a></li>`).join('')}</ul><p>Elevorvia Technologies: ${TAGLINE}</p></div></footer>`;

const opt=(o,sel)=>Object.entries(o).map(([k,v])=>`<option value="${k}"${k===sel?' selected':''}>${v.name||v}</option>`).join('');
const first=D.flow(START_TRADE,'price');
const demo=`<section class="demo" id="demo" aria-label="Example of a customer request">
<div class="say"><span>A</span><select id="trade" aria-label="Type of business">${opt(D.TRADES,START_TRADE)}</select><span>customer</span><select id="route" aria-label="What the customer does">${opt(D.ROUTES)}</select></div>
<div class="play"><div><h2>What Sarah sees</h2><div class="phone"><header>Your business</header><ol class="chat" tabindex="0" aria-label="Messages">${D.chatHTML(first,2)}</ol></div></div>
<div class="right"><h2>What you see in GoHighLevel</h2><ol class="lanes">${D.lanesHTML(START_TRADE,first[2].lane)}</ol>
<p class="log" aria-live="polite">${first[2].log}</p>
<div class="ctl"><button class="btn plain" id="back">Back</button><button class="btn" id="next">${first[3].go}</button></div></div></div>
<p class="note">Example conversation with made-up customers and prices. Your messages and timing are set up around how you work.</p></section>`;

const services=[['website',NAMES.website],['fixes',NAMES.fixes],['crm',NAMES.crm+' (GoHighLevel)']];
const contact=(r,h)=>`<section class="dark band" id="contact"><div class="wrap talk"><div><${h}>Tell me where requests get stuck.</${h}><p class="intro">Say what your business does, what you use today and what you want to improve. You’ll talk to me, Shayan, not a sales team.</p>${TEL}<ul class="reach"><li><a href="mailto:${EMAIL}">${EMAIL}</a></li><li><a href="${LINKEDIN}" target="_blank" rel="noopener">Message me on LinkedIn</a></li></ul></div>
<form id="request" data-key="${E(FORM_KEY)}" novalidate>
<label>Your name<input id="f-name" autocomplete="name" required maxlength="60"></label>
<label>Business name<input id="f-company" autocomplete="organization" required maxlength="70"></label>
<label>Email<input id="f-email" type="email" autocomplete="email" required maxlength="90"></label>
<label>Phone (optional)<input id="f-phone" type="tel" autocomplete="tel" maxlength="40"></label>
<label>Current website (optional)<input id="f-site" inputmode="url" maxlength="120" placeholder="yourbusiness.com"></label>
<fieldset><legend>What do you need?</legend>${services.map(([k,t])=>`<label class="chk"><input type="checkbox" value="${t}" data-service="${k}">${t}</label>`).join('')}</fieldset>
<label>Anything else I should know? (optional)<textarea id="f-message" rows="4" maxlength="1000" placeholder="We get quote requests by email and forget to follow up."></textarea></label>
<div class="hp" aria-hidden="true"><label>Leave this empty<input type="checkbox" id="botcheck" tabindex="-1" autocomplete="off"></label></div>
<p class="err" id="err" role="alert"></p>
<button class="btn" id="send">${FORM_KEY?'Send my details':'Prepare my message'}</button>
<div class="out" id="sent" tabindex="-1" hidden><b>Thanks, I’ve got your details.</b><p>I’ll reply by email. Need me sooner? Call or text +1 (945) 293-4722.</p></div>
<div class="out" id="draft" tabindex="-1" hidden><b id="why"></b><pre id="msg"></pre><div class="btns"><button class="btn" type="button" id="copy">Copy message</button><a class="btn plain" id="sms" href="sms:+19452934722">Open as a text</a></div><p id="copied" role="status"></p></div>
<noscript><p>The form needs JavaScript. Please call or text the number on this page.</p></noscript></form></div></section>`;

const row=(name,text,ticks,price,href,link)=>`<li><div><h3>${name}</h3><p>${text}</p></div><ul class="ticks">${ticks.map(t=>`<li>${t}</li>`).join('')}</ul><div class="cost"><small>from</small><span class="price">$${price}</span><a href="${href}">${link}</a></div></li>`;
const rules=`<dl class="rules"><div><dt>A customer replies</dt><dd>Automatic messages pause so a person can take over the conversation.</dd></div><div><dt>They book</dt><dd>Sales reminders end. Appointment details and a reschedule link take their place.</dd></div><div><dt>They opt out</dt><dd>Marketing messages stop.</dd></div><div><dt>The job is finished</dt><dd>Your team marks it complete, and any remaining reminders are cancelled.</dd></div></dl>`;
const q=(a,b)=>`<details><summary>${a}</summary><p>${b}</p></details>`;

const home=`<header class="sky">${nav('','')}<div class="wrap"><div class="open"><h1>Stop losing jobs to slow replies.</h1><div><p>I build websites for local service businesses and connect them to GoHighLevel. Requests get a reply, quotes get followed up, and booked jobs land on your calendar.</p><div class="btns"><a class="btn" href="#contact">Get a quote</a><a class="btn plain" href="#prices">See prices</a></div></div></div></div></header>
<main id="content"><div class="sky"><div class="wrap">${demo}</div></div>
<section class="band wrap" id="prices"><div class="lead"><h2>Three jobs I do, priced up front</h2><p>Take one or combine them. You get the scope and total in writing before any work starts.</p></div>
<ul class="sheet">${row(NAMES.fixes,'Keep the site you have. Remove what stops people calling or asking for a price.',['Test the path to a request on a phone','Repair forms, buttons and slow pages','Titles, links and indexing for search'],149,'website-optimization/','What gets fixed')}${row(NAMES.crm,'GoHighLevel, set up for you. One place to see who needs a reply, which quotes are open and what’s booked.',['Contacts, service tags and pipeline stages','Email and SMS follow-up for each request type','Booking reminders through to a finished job'],299,'crm-marketing-automation/','What gets set up')}${row('Website Built to Book','A new site with service pages that let people ask, get a price or book without an account.',['Mobile-friendly pages for each service','Forms that ask the right questions','A clear way to book a time'],499,'website-development/','What gets built')}</ul>
<div class="both"><div><h3>Want the website and GoHighLevel connected?</h3><p>I link your forms and calendar to the pipeline, then test each route with you. If you already have a site, we can start with the forms on it.</p></div><a class="btn" href="#contact" data-pick="both">Get a combined quote</a></div>
<p class="fine">One-time starting prices in USD. Hosting, domains, GoHighLevel subscriptions and messaging fees are separate.</p></section>
<section class="dark band"><div class="wrap"><div class="lead"><h2>Follow-up that knows when to stop</h2><p>Nobody wants a “just checking in” text after they’ve already booked. Every message has a reason to end.</p></div>${rules}</div></section>
<section class="band wrap"><h2>How we’d work together</h2><ol class="steps"><li><h3>Show me a real request</h3><p>Walk me through a recent one. Where did it arrive, who replied, and how did you know the job was finished?</p></li><li><h3>Agree the scope and price</h3><p>We keep what already works and list what needs to change. You approve the total first.</p></li><li><h3>Test it before handover</h3><p>We send sample requests from your website to your team, including replies and changed appointments.</p></li></ol></section>
<section class="band wrap" style="padding-top:0"><div class="faq"><h2>Before you ask</h2><div>${q('Do I need GoHighLevel already?','No. I can set it up from the start. You pay the subscription and messaging fees to the provider, separate from my setup price.')}${q('Can I keep my current website?','Yes. If it already brings in leads, we can fix the weak spots or connect its existing forms to GoHighLevel.')}${q('Will my customers have to create an account?','No. They can ask a question, request a price or book a time without logging in.')}${q('Can you get me to the top of Google?','I fix technical problems that hold a site back, but nobody can honestly guarantee a ranking.')}${q('Who does the work?','I do. I’m Shayan, a software developer, and I’m the person you’ll talk to throughout.')}</div></div></section>
${contact('','h2')}</main>`;

const phone=(inner)=>`<svg viewBox="0 0 210 380" aria-hidden="true"><rect x="3" y="3" width="204" height="374" rx="26" fill="#fff" stroke="#0a1628" stroke-width="6"/><g font-family="Manrope,Arial,sans-serif" font-weight="700" font-size="13" fill="#0a1628">${inner}</g></svg>`;
const bar=(x,y,w,c='#c9d3de',h=9)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}"/>`;
const key=(y,t,c)=>`<rect x="22" y="${y}" width="166" height="38" rx="5" fill="${c}" stroke="#0a1628" stroke-width="2"/><text x="105" y="${y+24}" text-anchor="middle">${t}</text>`;
const cal=(y,n)=>Array.from({length:n*5},(_,i)=>`<rect x="${22+i%5*34}" y="${y+(i/5|0)*30}" width="29" height="25" rx="3" fill="${i===8?'#ffd60a':'#e6ebf0'}"/>`).join('');
const pics={
 dev:`<div class="pic one"><figure>${phone(`<text x="22" y="48" font-size="17" font-weight="800">Move-out cleaning</text>${bar(22,60,160)}${bar(22,75,120)}${key(102,'Ask a question','#fff')}${key(150,'Get a price','#00c8f0')}${key(198,'Book a time','#ffd60a')}<text x="22" y="268">Areas we cover</text>${bar(22,280,150)}${bar(22,295,130)}${bar(22,310,90)}`)}</figure></div>`,
 fix:`<div class="pic"><figure>${phone(`<text x="22" y="48" font-size="16" font-weight="800">Book a visit</text>${cal(62,10)}`)}<figcaption>Before: the calendar pushes “Call” off the screen</figcaption></figure><figure>${phone(`<text x="22" y="48" font-size="16" font-weight="800">Book a visit</text>${cal(62,5)}${key(232,'Book Friday, 10 AM','#ffd60a')}${key(280,'Call us','#00c8f0')}`)}<figcaption>After: both choices are in reach</figcaption></figure></div>`};
const inner=(cur,h1,p,cta,key,pic)=>`<header class="sky">${nav('../',cur)}<div class="wrap top${pic?'':' solo'}"><div><h1>${h1}</h1><p>${p}</p><a class="btn" href="../contact/${key?'#'+key:''}">${cta}</a></div>${pic||''}</div></header>`;
const points=a=>`<section class="band wrap"><div class="points">${a.map(([h,p])=>`<div><h2>${h}</h2><p>${p}</p></div>`).join('')}</div></section>`;
const ask=(price,h,p,key,cta)=>`<section class="sky band"><div class="wrap ask"><div><small>from</small><span class="price">$${price}</span></div><div><h2>${h}</h2><p>${p}</p></div><a class="btn" href="../contact/#${key}">${cta}</a></div></section>`;

const pages=[
{path:'',title:'Websites & GoHighLevel for Local Service Businesses | Elevorvia',desc:'Websites connected to GoHighLevel for cleaning, plumbing, HVAC, landscaping and roofing companies. Reply faster and follow up every quote. From $149.',body:home},
{path:'website-development/',title:'Website Development for Local Services | Elevorvia',desc:'Get a mobile-friendly service website with inquiry forms, quote requests and appointment booking. New websites start at $499 USD.',service:['Website development',499],
 body:inner(NAMES.website,'A website that asks for the job','Visitors can ask a question, get a price or book a time. No account, no hunting for your number.','Start a website','website',pics.dev)+`<main id="content">${points([['Do you serve my area?','Services, coverage and availability are laid out around the questions people ask before they call. From a phone, they can call you directly or pick a form.'],['How much for my job?','Each form asks for what you need to price the work. A move-out clean can ask for property size and date. A returning customer can go straight to the calendar.'],['What happens next?','After sending a request, people see who will respond and when. With GoHighLevel connected, it also reaches the right pipeline and team member.']])}${ask(499,'What to bring','Your service list, photos, coverage area and the questions you usually ask customers. We agree on pages, forms and booking before I quote.','website','Start a website')}</main>`},
{path:'website-optimization/',title:'Website Optimization & Technical SEO | Elevorvia',desc:'Improve an existing local service website with mobile usability, speed, indexing and quote form fixes. Website optimization starts at $149 USD.',service:['Website optimization',149],
 body:inner(NAMES.fixes,'Keep your website. Fix what costs you calls.','I check what gets in the way when someone tries to find a service, call you or ask for a price, then repair it.','Get my site checked','fixes',pics.fix)+`<main id="content">${points([['Try it on a phone','I follow the path from a service page to a sent request, looking for hard-to-tap buttons, confusing fields, broken links and missing confirmations.'],['Check speed and search','I look at heavy files, jumping layouts, page titles, internal links and indexing. With Search Console access, I can also see how Google reads your pages.'],['Fix, then test again','The biggest problems come first. After each fix I run the same call, quote and booking steps again on a phone.']])}${ask(149,'What to send','Your website address and the one thing you want more visitors to do. I confirm the fixes and cost before touching your site. Search rankings are never guaranteed.','fixes','Get my site checked')}</main>`},
{path:'crm-marketing-automation/',title:'GoHighLevel CRM Setup & Marketing Automation | Elevorvia',desc:'Connect forms and calendars to GoHighLevel CRM. Route inquiries, follow up on estimates and track bookings to completion. Setup starts at $299 USD.',service:['GoHighLevel CRM setup',299],
 body:inner(NAMES.crm,'See who needs a reply before they call someone else','I set up GoHighLevel around the way your team works, from the first question to the finished job.','Plan my setup','crm')+`<main id="content"><div class="sky"><div class="wrap">${demo}</div></div>${points([['Questions','The form updates a contact, tags the service and alerts the person who should reply.'],['Quote requests','Your team gets a task to price the job. After the quote goes out, reminders follow the schedule we agreed until the customer responds.'],['Bookings','Booked customers skip sales reminders and get appointment details with a way to reschedule.']])}<section class="dark band"><div class="wrap"><div class="lead"><h2>When messages stop</h2></div>${rules}</div></section>${ask(299,'What we agree first','Pipeline stages, channels and who takes over when. Then we test with sample contacts. GoHighLevel subscriptions and messaging charges are separate.','crm','Plan my setup')}</main>`},
{path:'about/',title:'About Shayan & Elevorvia Technologies | Websites & CRM',desc:'Meet Shayan and learn how Elevorvia connects local service websites, customer inquiries and GoHighLevel workflows.',type:'AboutPage',
 body:inner('About','I’m Shayan. I build it, and I answer your messages.','I’m a software developer. Elevorvia is how I help local service businesses handle everything between a first question and a finished job.','Tell me about your business','')+`<main id="content">${points([['I start with a real request','Walk me through a recent one. Where did it arrive, who replied, and how did you know the job was finished? That shows us what to improve.'],['I keep what works','If your website already brings in leads, we can leave it alone and work on forms and follow-up. If you need a new one, each button is planned with its place in the CRM.'],['I test before handover','We follow sample requests from your website to your team, including what happens when a customer replies or changes an appointment.']])}</main>`},
{path:'contact/',title:'Contact Shayan | Elevorvia Technologies',desc:'Discuss a local service website, improvements to an existing site or GoHighLevel CRM setup with Shayan. Call, text, email or connect on LinkedIn.',type:'ContactPage',
 body:`<header class="sky">${nav('../','')}</header><main id="content">${contact('../','h1')}</main>`},
{path:'404',title:'Page not found | Elevorvia',desc:'Page not found.',
 body:`<header class="sky">${nav(SITE,'')}<div class="wrap top solo"><div><h1>That page isn’t here.</h1><p>The link may be old. Everything is reachable from the home page.</p><a class="btn" href="${SITE}">Go to the home page</a></div></div></header><main id="content"></main>`}
];
for(const p of pages){
 const lost=p.path==='404',r=lost?SITE:p.path?'../':'',url=SITE+p.path,org={'@id':SITE+'#organization'};
 const graph=[{'@type':'Organization',...org,name:'Elevorvia Technologies',url:SITE,logo:SITE+'logo.png',telephone:'+19452934722',email:EMAIL,founder:{'@type':'Person',name:'Muhammad Shayan Khan',url:LINKEDIN}},{'@type':'WebSite','@id':SITE+'#website',url:SITE,name:'Elevorvia Technologies',publisher:org},
 {'@type':p.type||'WebPage',url,name:p.title,description:p.desc,isPartOf:{'@id':SITE+'#website'},...(p.service&&{mainEntity:{'@type':'Service',name:p.service[0],provider:org,offers:{'@type':'Offer',priceSpecification:{'@type':'PriceSpecification',minPrice:p.service[1],priceCurrency:'USD'}}}})}];
 let html=`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${E(p.title)}</title>
<meta name="description" content="${E(p.desc)}">
<meta name="theme-color" content="#00C8F0">
<script>document.documentElement.className='js'</script>
<link rel="icon" href="${r}logo.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${r}logo.png">
<link rel="preload" as="font" type="font/woff2" href="${r}barlow.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="${r}manrope.woff2" crossorigin>
<link rel="stylesheet" href="${r}${ver('styles.css')}">
${lost?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Elevorvia Technologies">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${E(p.title)}">
<meta property="og:description" content="${E(p.desc)}">
<meta property="og:image" content="${SITE}share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Elevorvia Technologies: Stop losing jobs to slow replies">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph})}</script>`}
</head>
<body><a class="skip" href="#content">Skip to content</a>
${p.body}
${foot(r)}
<script defer src="${r}${ver('site.js')}"></script>
</body></html>
`;
 // Preview hosts don't open folder links, so point them at the files.
 if(PREVIEW)html=html.replace(/href="((?:\.\.?\/)?(?:[a-z-]+\/)?)(#[a-z]*)?"/g,(m,a,b='')=>a?`href="${a}index.html${b}"`:m).replace('</title>','</title>\n<meta name="claude:search" content="Marketing website for Elevorvia Technologies: websites and GoHighLevel setup for local service businesses. Visitors play a demo of a customer request, compare prices and send a message. Bright cyan, navy and yellow.">');
 const file=lost?'404.html':p.path+'index.html';
 if(!lost)mkdirSync(`${OUT}/${p.path}`,{recursive:true});
 writeFileSync(`${OUT}/${file}`,html);
}
