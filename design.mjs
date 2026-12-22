// After hours: the home page layout for this design.
const a=(q,h,p,price,href,link)=>`<p class="q">${q}</p><div class="an"><div><h3>${h}</h3><p>${p}</p></div><div><small>from</small><span class="price">$${price}</span></div><a href="${href}">${link}</a></div>`;
export default {start:0,theme:'#35123F',headline:'You’re off the clock. Your website isn’t.',look:'Plum evening colours with peach, laid out like a text conversation.',
home:({nav,demo,rules,faq,contact})=>`<header class="sky">${nav}<div class="wrap open"><h1>You’re off the clock. Your website isn’t.</h1><p>I build websites for local service businesses and connect them to GoHighLevel. Requests that arrive at night get a reply, and you pick them up in the morning.</p><div class="btns"><a class="btn" href="#contact">Get a quote</a><a class="btn plain" href="#prices">See prices</a></div></div></header>
<main id="content"><div class="sky"><div class="wrap">${demo}</div></div>
<section class="band" id="prices"><div class="wrap thread"><h2>Which one sounds like you?</h2>
${a('People visit my site, but nobody calls.','I’ll fix the website you have','I repair the forms, buttons, slow pages and search basics that get in the way.',149,'website-optimization/','What gets fixed')}
${a('I forget to follow up on quotes.','I’ll set up GoHighLevel','You get contacts, pipeline stages, email and SMS follow-up, and booking reminders.',299,'crm-marketing-automation/','What gets set up')}
${a('I don’t really have a website.','I’ll build you one','Mobile-friendly service pages where people can ask, get a price or book without an account.',499,'website-development/','What gets built')}
<p class="q">All of it, honestly.</p><div class="an all"><div><h3>Then I’ll quote it together</h3><p>I link your forms and calendar to the pipeline and test each route with you.</p></div><a class="btn" style="background:var(--ink);color:#fff;border-color:var(--ink)" href="#contact" data-pick="both">Get a combined quote</a></div>
<p class="fine">One-time starting prices in USD. You approve the scope and total first. Hosting, domains, GoHighLevel subscriptions and messaging fees are separate.</p></div></section>
<section class="lamp band"><div class="wrap stops"><div><h2>It also knows when to be quiet</h2></div>${rules}</div></section>
<section class="band wrap stops"><h2>How we’d work together</h2><ol class="steps"><li><h3>Show me a real request</h3><p>Where did it arrive, who replied, and how did you know the job was finished?</p></li><li><h3>Agree the scope and price</h3><p>We keep what already works and list what needs to change. You approve the total first.</p></li><li><h3>Test it before handover</h3><p>We send sample requests through, including replies and changed appointments.</p></li></ol></section>
<section class="band wrap" style="padding-top:0"><div class="asks"><h2>Before you ask</h2>${faq}</div></section>
${contact}</main>`};
