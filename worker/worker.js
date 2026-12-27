export default {async fetch(req,env){
 const h={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization,Content-Type'};
 const out=(d,status=200)=>new Response(JSON.stringify(d),{status,headers:{...h,'Content-Type':'application/json'}});
 if(req.method==='OPTIONS')return new Response(null,{headers:h});
 if(req.method!=='POST')return out({},405);
 const idToken=(req.headers.get('Authorization')||'').slice(7);
 const u=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+env.FIREBASE_API_KEY,{method:'POST',body:JSON.stringify({idToken})});
 if(!u.ok||!(await u.json()).users?.[0]?.emailVerified)return out({},401);
 const {image,fields}=await req.json();
 if(!image||image.length>4e6||!Array.isArray(fields)||fields.length>60)return out({},400);
 const text='Read this identity document or form. Return a JSON object using exactly these keys: '+JSON.stringify(fields)+'. Use only what is visible; use "" if missing. Never guess.';
 const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${env.MODEL||'gemini-3.8-flash'}:generateContent`,{method:'POST',
  headers:{'x-goog-api-key':env.GEMINI_API_KEY,'Content-Type':'application/json'},
  body:JSON.stringify({contents:[{parts:[{inlineData:{mimeType:'image/jpeg',data:image}},{text}]}],generationConfig:{responseMimeType:'application/json'}})});
 if(!r.ok)return out({},502);
 try{return out(JSON.parse((await r.json()).candidates[0].content.parts[0].text))}catch{return out({},502)}
}}
