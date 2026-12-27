const imgInput=()=>el('input',{type:'file',accept:'image/*'});
const need=async i=>{if(!i.files[0])throw Error('Choose a photo first.');return clean0(i.files[0])};
const a4=()=>new jspdf.jsPDF('p','mm','a4');
const out=(name,p)=>save(name,p.output('datauristring'));
function idCard(){const a=imgInput(),b=imgInput();let say;
 say=panel('ID card copy',el('label',{textContent:'Front'}),a,el('label',{textContent:'Back'}),b,action('Make one page',()=>say,async()=>{const p=a4();
  for(const [i,y] of [[a,40],[b,110]])p.addImage((await need(i)).toDataURL('image/jpeg',.9),'JPEG',62,y,85.6,54);await out('id-card.pdf',p)}))}
function photoSheet(){const f=imgInput(),size=el('select'),n=el('select');let say;
 for(const s of ['35x45','40x50','45x55'])size.add(new Option(s+' mm',s));for(const c of [4,8,12])n.add(new Option(c+' copies',c));
 say=panel('Passport photos',f,size,n,action('Make print sheet',()=>say,async()=>{
  const src=await need(f),[w,h]=size.value.split('x').map(Number),c=el('canvas',{width:w*12,height:h*12}),k=Math.max(c.width/src.width,c.height/src.height);
  c.getContext('2d').drawImage(src,(c.width-src.width*k)/2,(c.height-src.height*k)/2,src.width*k,src.height*k);
  const p=a4(),data=c.toDataURL('image/jpeg',.95);for(let i=0;i<+n.value;i++)p.addImage(data,'JPEG',12+(i%4)*(w+3),12+Math.floor(i/4)*(h+3),w,h);await out('photos.pdf',p)}))}
function toText(){const f=imgInput(),box=el('textarea',{rows:12});let say;
 say=panel('Image to text',f,action('Read text',()=>say,async()=>{const c=await need(f),w=await ocr(['eng','ben']);box.value=(await w.recognize(c)).data.text;await w.terminate()}),box,
  el('button',{className:'alt',textContent:'Copy',onclick:()=>{box.select();document.execCommand('copy')}}))}
function qr(){const f=imgInput(),box=el('textarea',{rows:5,readOnly:true});let say;
 say=panel('QR reader',f,action('Read QR',()=>say,async()=>{const c=await need(f),d=c.getContext('2d').getImageData(0,0,c.width,c.height),r=jsQR(d.data,c.width,c.height);if(!r)throw Error('No QR code found.');box.value=r.data}),box)}
function watermark(){const f=pdfInput(),t=el('select');for(const x of ['COPY','DRAFT','CONFIDENTIAL'])t.add(new Option(x,x));let say;
 say=panel('Watermark',f,t,action('Add watermark',()=>say,async()=>{const d=await loadPdf(f),font=await d.embedFont(PDFLib.StandardFonts.HelveticaBold);
  for(const p of d.getPages()){const {width,height}=p.getSize();p.drawText(t.value,{x:width*.15,y:height*.3,size:width/(t.value.length*.75),font,opacity:.18,rotate:PDFLib.degrees(45)})}
  await save('watermarked.pdf',await d.saveAsBase64({dataUri:true}))}))}
function writer(){const t=el('textarea',{rows:10,placeholder:'Write your letter, application or CV'}),size=el('select'),color=el('input',{type:'color',value:'#111111'}),font=el('select'),align=el('select');let say;
 for(const s of [12,14,16,20,26])size.add(new Option(s+' px',s));size.value=14;
 for(const x of ['sans-serif','serif','monospace',"'Hind Siliguri'"])font.add(new Option(x.replace(/'/g,''),x));
 for(const x of ['left','center','justify'])align.add(new Option(x,x));
 say=panel('Create document',t,font,size,align,color,action('Make PDF',()=>say,async()=>{if(!t.value.trim())throw Error('Write something first.');
  const page=el('div',{textContent:t.value});page.style.cssText=`position:fixed;left:-9999px;top:0;width:595px;padding:48px;background:#fff;white-space:pre-wrap;line-height:1.6;font-family:${font.value};font-size:${size.value}px;color:${color.value};text-align:${align.value}`;
  document.body.append(page);const c=await html2canvas(page,{scale:2});page.remove();
  const p=a4(),h=Math.floor(c.width*297/210);for(let y=0;y<c.height;y+=h){const s=el('canvas',{width:c.width,height:h}),g=s.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,s.width,h);g.drawImage(c,0,-y);if(y)p.addPage();p.addImage(s.toDataURL('image/jpeg',.92),'JPEG',0,0,210,297)}
  await out('document.pdf',p)}))}
const clients=()=>{try{return JSON.parse(localStorage.getItem('clients'))||{}}catch(e){return{}}};
function manager(){const name=el('input',{placeholder:'Client name'}),phone=el('input',{placeholder:'Phone',type:'tel'}),fee=el('input',{placeholder:'Total fee',type:'number'}),paid=el('input',{placeholder:'Paid',type:'number'}),status=el('select'),list=el('div'),sum=el('p');
 for(const s of ['New','Documents pending','Processing','Done'])status.add(new Option(s,s));
 const store=c=>{localStorage.setItem('clients',JSON.stringify(c));draw()};
 function draw(){list.innerHTML='';let due=0;for(const [id,c] of Object.entries(clients())){due+=c.fee-c.paid;
   const b=el('div',{className:'card',textContent:`${c.name} · ${c.phone}\n${c.status} · Due: ${c.fee-c.paid}`});b.style.whiteSpace='pre-line';
   b.append(el('button',{className:'alt',textContent:'Edit',onclick:()=>{name.value=c.name;phone.value=c.phone;fee.value=c.fee;paid.value=c.paid;status.value=c.status;name.dataset.id=id;sheetBox.scrollTo(0,0)}}),
    el('button',{className:'alt',textContent:'Delete',onclick:()=>{if(confirm('Delete '+c.name+'?')){const all=clients();delete all[id];store(all)}}}));list.append(b)}
  const soon=Object.entries(people()).filter(([,d])=>{const m=(d['Expiry date']||'').match(/^(\d\d)\/(\d\d)\/(\d{4})$/);return m&&new Date(m[3],m[2]-1,m[1])-Date.now()<183*864e5}).map(([n])=>n);
  sum.textContent='Total due: '+due+(soon.length?'. Passport expiring: '+soon.join(', '):'')}
 let say;say=panel('Clients',sum,name,phone,fee,paid,status,action('Save client',()=>say,async()=>{if(!name.value.trim())throw Error('Enter a name.');
  store({...clients(),[name.dataset.id||Date.now()]:{name:name.value.trim(),phone:phone.value,status:status.value,fee:+fee.value,paid:+paid.value}});for(const i of [name,phone,fee,paid])i.value='';delete name.dataset.id}),list);draw()}
for(const [label,ic,color,run] of [['Clients','home','#0f766e',manager],['ID card','img','#2563eb',idCard],['Passport photo','scan','#c026d3',photoSheet],['Write','add','#ea580c',writer],['Image to text','imp','#16a34a',toText],['QR read','scan','#475569',qr],['Watermark','pdf','#9333ea',watermark]])
 tools.append(el('button',{innerHTML:`<i style="--c:${color}">${icon(P[ic])}</i>${label}`,onclick:run}));
