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
