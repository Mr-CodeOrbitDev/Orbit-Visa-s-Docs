const el=(t,p={})=>Object.assign(document.createElement(t),p);
const dash=$('dash'),tabs={Home:el('div'),'PDF form':el('div',{className:'card'}),Template:el('div',{className:'card'}),Settings:el('div',{className:'card'})};
let part='Home';
for(const n of [...dash.children]){
 if(n.tagName==='H2')part=n.textContent.startsWith('Fill')?'PDF form':'Template';
 else if(n.id==='out')part='Settings';
 tabs[part].append(n);
}
const nav=el('nav',{id:'nav',hidden:true});
function tab(name){for(const k in tabs)tabs[k].hidden=k!==name;for(const b of nav.children)b.className=b.textContent===name?'on':''}
for(const k in tabs){dash.append(tabs[k]);nav.append(el('button',{textContent:k,onclick:()=>tab(k)}))}
document.body.append(nav);tab('Home');
const show0=show;show=p=>{show0(p);nav.hidden=p!=='dash';scrollTo(0,0)};

// accuracy checks
let scanning=false,notes=new Set();
const set0=set;set=(k,v)=>{const c=inputs[k]?.value;
 if(scanning&&v&&c){if(c.toLowerCase().replace(/\W/g,'')!==String(v).toLowerCase().replace(/\W/g,''))notes.add(`Mismatch in ${k}: "${c}" and "${v}"`);return}
 set0(k,v)};
const digit=s=>[...s].reduce((a,c,i)=>a+(c==='<'?0:parseInt(c,36))*[7,3,1][i%3],0)%10;
const parse0=parse;parse=t=>{parse0(t);
 const m=t.split('\n').map(x=>x.replace(/\s/g,'')).find(x=>/^[A-Z0-9<]{9}\d[A-Z<]{3}\d{6}\d/.test(x));
 if(m)for(const [n,a,b] of [['Passport number',0,9],['Date of birth',13,19],['Expiry date',21,27]])if(digit(m.slice(a,b))!=m[b])notes.add(n+' may be misread (check digit failed)')};
const warn=el('p',{id:'warn'});$('status').after(warn);
function check(){
 const v=inputs['Expiry date']?.value||'',d=v.match(/^(\d\d)\/(\d\d)\/(\d{4})$/),when=d?new Date(d[3],d[2]-1,d[1]):new Date(v);
 const out=[...notes],days=(when-Date.now())/864e5;
 if(days<0)out.push('This document has expired.');else if(days<183)out.push('Expires in less than 6 months.');
 warn.textContent=out.join('\n');
}
const scan0=$('doc').onchange;$('doc').onchange=async e=>{scanning=true;notes=new Set();try{await scan0(e)}finally{scanning=false;check()}};
$('fields').addEventListener('change',check);
const open0=open_;open_=n=>{open0(n);warn.textContent=''};

// PIN lock
const hash=async p=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('ff:'+p)))].join('.');
const lock=el('div',{id:'lock',hidden:!localStorage.getItem('pin')});
const pin=el('input',{type:'password',inputMode:'numeric',placeholder:'PIN'}),lmsg=el('p');
lock.append(el('h1',{textContent:'App locked'}),pin,el('button',{textContent:'Unlock',onclick:async()=>{
 if(await hash(pin.value)===localStorage.getItem('pin')){lock.hidden=true;lmsg.textContent=''}else lmsg.textContent='Wrong PIN';pin.value=''}}),
 el('button',{className:'alt',textContent:'Forgot PIN (erase saved data)',onclick:()=>{if(confirm('Erase saved applicants and templates?')){localStorage.clear();location.reload()}}}),lmsg);
document.body.append(lock);
let away=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)away=Date.now();else if(away&&Date.now()-away>60000&&localStorage.getItem('pin'))lock.hidden=false});

// settings: PIN and backup
const newPin=el('input',{type:'password',inputMode:'numeric',placeholder:'New PIN (4 or more digits)'}),smsg=el('p');
const restore=el('input',{type:'file',accept:'.json,application/json'});
restore.onchange=async()=>{try{const d=JSON.parse(await restore.files[0].text());
 for(const k of ['templates','people'])if(d[k])localStorage.setItem(k,JSON.stringify({...JSON.parse(localStorage.getItem(k)||'{}'),...d[k]}));location.reload()}
 catch(e){smsg.textContent='That is not a valid backup file.'}};
tabs.Settings.prepend(el('h2',{textContent:'Security'}),newPin,
 el('button',{textContent:'Set PIN',onclick:async()=>{if(!/^\d{4,}$/.test(newPin.value))return smsg.textContent='Use at least 4 digits.';localStorage.setItem('pin',await hash(newPin.value));newPin.value='';smsg.textContent='PIN saved.'}}),
 el('h2',{textContent:'Backup'}),
 el('button',{className:'alt',textContent:'Export backup',onclick:()=>{const d={templates:mine,people:people()};save('formfill-backup.json','data:application/json;base64,'+btoa(unescape(encodeURIComponent(JSON.stringify(d)))))}}),
 el('label',{textContent:'Restore from backup'}),restore,smsg);

// home screen
const icon=d=>`<svg class="ic" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const P={scan:'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10',imp:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4',pdf:'M7 3h7l5 5v13H7zM14 3v5h5M10 14h6',add:'M12 5v14M5 12h14',merge:'M6 4v4c0 4 6 4 6 8v4M18 4v4c0 4-6 4-6 8',img:'M4 4h16v16H4zM8 9h.1M5 19l7-7 7 7',home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',set:'M4 7h10M18 7h2M4 17h2M10 17h10M14 5v4M8 15v4'};
[...nav.children].forEach((b,i)=>b.innerHTML=icon(P[['home','pdf','add','set'][i]])+b.textContent);
const first=()=>open_(Object.keys(T)[0]);
const fab=el('button',{id:'fab',innerHTML:icon(P.scan),ariaLabel:'Scan',onclick:()=>{first();$('cam').click()}});
nav.insertBefore(fab,nav.children[2]);
const picker=(accept,run)=>{const i=el('input',{type:'file',accept,multiple:true,hidden:true});i.onchange=async()=>{try{if(i.files.length)await run([...i.files])}catch(e){alert('Could not finish: '+e.message)}i.value=''};document.body.append(i);return()=>i.click()};
const images=picker('image/*',async files=>{const p=new jspdf.jsPDF('p','mm','a4');
 for(const [n,f] of files.entries()){const c=await clean0(f),k=Math.min(210/c.width,297/c.height);if(n)p.addPage();p.addImage(c.toDataURL('image/jpeg',.85),'JPEG',0,0,c.width*k,c.height*k)}
 await save('images.pdf',p.output('datauristring'))});
async function clean0(f){const b=await createImageBitmap(f),k=Math.min(1,2000/Math.max(b.width,b.height)),c=el('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c}
const merge=picker('application/pdf',async files=>{if(files.length<2)return alert('Choose two or more PDFs.');
 const out=await PDFLib.PDFDocument.create();
 for(const f of files){const d=await PDFLib.PDFDocument.load(await f.arrayBuffer());(await out.copyPages(d,d.getPageIndices())).forEach(x=>out.addPage(x))}
 await save('merged.pdf',await out.saveAsBase64({dataUri:true}))});
const tools=el('div',{className:'tools'});
for(const [name,ic,color,run] of [['Smart scan','scan','#2563eb',()=>{first();$('cam').click()}],['Import','imp','#16a34a',()=>{first();$('doc').click()}],['Fill PDF','pdf','#db2777',()=>tab('PDF form')],['New form','add','#d97706',()=>tab('Template')],['Image to PDF','img','#7c3aed',images],['Merge PDF','merge','#0891b2',merge]])
 tools.append(el('button',{innerHTML:`<i style="--c:${color}">${icon(P[ic])}</i>${name}`,onclick:run}));
const recent=el('div');
const recentList=()=>{try{return JSON.parse(localStorage.getItem('recent'))||[]}catch(e){return[]}};
function drawRecent(){recent.innerHTML='';const h=recentList();
 if(!h.length)recent.append(el('p',{textContent:'No files yet. Scan or import to start.'}));
 for(const r of h){const b=el('button',{className:'doc',innerHTML:icon(P.pdf)}),t=el('span',{textContent:r.name});t.append(el('small',{textContent:r.date}));b.append(t);
  b.onclick=async()=>{try{await window.Capacitor.Plugins.Share.share({files:[r.uri]})}catch(e){alert('This file is no longer available.')}};recent.append(b)}}
save=async(name,url)=>{const S=window.Capacitor?.Plugins;
 if(!S?.Filesystem){el('a',{href:url,download:name}).click();return}
 const file=Date.now()+'-'+name,f=await S.Filesystem.writeFile({path:file,data:url.split(',')[1],directory:'CACHE'});
 if(!name.endsWith('.json')){localStorage.setItem('recent',JSON.stringify([{name,uri:f.uri,date:new Date().toLocaleString()},...recentList()].slice(0,10)));drawRecent()}
 await S.Share.share({files:[f.uri]})};
const search=el('input',{type:'search',placeholder:'Search templates and files',oninput:()=>{const q=search.value.toLowerCase();for(const b of [...$('list').children,...recent.children])b.hidden=!b.textContent.toLowerCase().includes(q)}});
const title=tabs.Home.querySelector('h1');title.replaceWith(el('h2',{textContent:'Templates'}));
tabs.Home.prepend(el('div',{className:'hero',innerHTML:'<h1>FormFill</h1><p>Scan once, fill in seconds</p>'}),search,tools);
tabs.Home.append(el('h2',{textContent:'Recent files'}),recent);drawRecent();
