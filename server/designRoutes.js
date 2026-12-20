const { randomUUID } = require('crypto');
const { rateLimit } = require('express-rate-limit');
const statuses = ['pending','approved','revision_requested'];
const fail = (status,message) => Object.assign(new Error(message),{status});
const object = v => v && typeof v === 'object' && !Array.isArray(v);
const parse = v => typeof v === 'string' ? JSON.parse(v) : v;
function image(v) {
  if(typeof v !== 'string' || v.length > 2000000) throw fail(400,'Image exceeds limit or is invalid.');
  const m = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(v);
  if(!m || m[2].length % 4) throw fail(400,'Use PNG, JPEG or WebP images. SVG saving is not supported yet.');
  const b = Buffer.from(m[2],'base64');
  const valid = m[1]==='png' ? b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])) : m[1]==='jpeg' ? b[0]===255 && b[1]===216 && b[2]===255 : b.toString('ascii',0,4)==='RIFF' && b.toString('ascii',8,12)==='WEBP';
  if(!valid) throw fail(400,'Invalid image signature.');
  return v;
}
async function validate(db,body) {
  if(!object(body)) throw fail(400,'Design object required.');
  const {productId,title,previewDataUrl=null}=body;
  if(typeof productId!=='string'||!productId.trim()||productId.length>150||typeof title!=='string'||!title.trim()||title.length>150) throw fail(400,'Invalid product or title.');
  const [rows]=await db.execute('SELECT p.product_id,p.name,p.sport_slug,p.garment_type,p.price,p.product_data FROM catalog_products p JOIN catalog_sports s ON s.sport_slug=p.sport_slug WHERE p.product_id=? AND p.is_active=1 AND s.is_active=1',[productId]);
  if(!rows.length) throw fail(400,'Product unavailable.');
  const p=rows[0];
  const fields=['customerCategory','fit','sleeveStyle','collarStyle','fabric','size','quantity','colours','patternId','text','logos','captainBar','reversibleSide','teamRoster'];
  const d=Object.fromEntries(fields.map(k=>[k,body[k]]));
  for(const k of ['fit','sleeveStyle','collarStyle','fabric','size','patternId']) if(typeof d[k]!=='string'||!d[k]||d[k].length>100) throw fail(400,'Invalid '+k);
  if(!['men','women','kids'].includes(d.customerCategory)||!['primary','secondary'].includes(d.reversibleSide)||typeof d.captainBar!=='boolean'||!Number.isInteger(d.quantity)||d.quantity<1||d.quantity>10000) throw fail(400,'Invalid design options.');
  if(!object(d.colours)||!object(d.text)||!Array.isArray(d.logos)||d.logos.length>20||!Array.isArray(d.teamRoster)||d.teamRoster.length>500) throw fail(400,'Invalid design configuration.');
  for(const c of Object.values(d.colours)) if(typeof c!=='string'||!/^#[0-9a-f]{6}$/i.test(c)) throw fail(400,'Invalid colour.');
  for(const l of d.logos){if(!object(l)) throw fail(400,'Invalid logo.');image(l.dataUrl);}
  for(const r of d.teamRoster) if(!object(r)||['id','name','number','size'].some(k=>typeof r[k]!=='string'||r[k].length>150)) throw fail(400,'Invalid roster entry.');
  const meta=parse(p.product_data)||{};
  Object.assign(d,{title:title.trim(),productId:p.product_id,productName:p.name,sportSlug:p.sport_slug,sportName:meta.sportName||p.sport_slug,garmentType:p.garment_type,basePrice:Number(p.price),backendProductId:meta.backendProductId});
  const json=JSON.stringify(d);
  if(Buffer.byteLength(json)>4000000) throw fail(413,'Design exceeds storage limit.');
  return {d,json,preview:previewDataUrl===null?null:image(previewDataUrl)};
}
function serialize(r){return {...parse(r.design_data),designId:r.design_id,title:r.title,productId:r.product_id,previewDataUrl:r.preview_data,reviewStatus:r.review_status,reviewVersion:r.review_version,reviewNotes:r.review_notes,submittedAt:r.submitted_at,reviewedAt:r.reviewed_at,savedAt:r.updated_at,createdAt:r.created_at};}
function registerDesignRoutes(app,db,requireAuth,requireAdmin){
  const limiter=rateLimit({windowMs:60000,max:30});
  const customer=(req,res,next)=>req.user?.role==='customer'?next():res.status(403).json({message:'Customer account required.'});
  const wrap=fn=>async(req,res)=>{try{res.set('Cache-Control','no-store');await fn(req,res);}catch(e){if(!e.status) console.error('Design API error:',e.code||'UNKNOWN');res.status(e.status||500).json({message:e.status?e.message:'Design operation failed.'});}};
  const tx=async fn=>{const c=await db.getConnection();try{await c.beginTransaction();const result=await fn(c);await c.commit();return result;}catch(e){await c.rollback();throw e;}finally{c.release();}};
  const owned=async(c,req)=>{const [r]=await c.execute('SELECT * FROM custom_designs WHERE design_id=? AND user_id=? FOR UPDATE',[req.params.id,req.user.id]);if(!r.length)throw fail(404,'Design not found.');return r[0];};
  const read=async(c,id)=>{const [r]=await c.execute('SELECT * FROM custom_designs WHERE design_id=?',[id]);return serialize(r[0]);};
  const log=async(c,id,admin,old,next,note)=>c.execute('INSERT INTO design_review_logs (id,design_id,admin_user_id,previous_status,new_status,notes) VALUES (?,?,?,?,?,?)',[randomUUID(),id,admin,old,next,note]);
  app.get('/api/designs',requireAuth,customer,wrap(async(req,res)=>{const [r]=await db.execute('SELECT * FROM custom_designs WHERE user_id=? ORDER BY updated_at DESC,design_id DESC LIMIT 20',[req.user.id]);res.json({designs:r.map(serialize)});}));
  app.post('/api/designs',requireAuth,customer,limiter,wrap(async(req,res)=>{const v=await validate(db,req.body);const id=randomUUID();const design=await tx(async c=>{await c.execute('SELECT id FROM users WHERE id=? FOR UPDATE',[req.user.id]);const [[n]]=await c.execute('SELECT COUNT(*) AS n FROM custom_designs WHERE user_id=?',[req.user.id]);if(n.n>=20)throw fail(409,'Design library limit reached (20).');await c.execute('INSERT INTO custom_designs (design_id,user_id,product_id,title,design_data,preview_data) VALUES (?,?,?,?,?,?)',[id,req.user.id,v.d.productId,v.d.title,v.json,v.preview]);return read(c,id);});res.status(201).json({design});}));
  app.put('/api/designs/:id',requireAuth,customer,limiter,wrap(async(req,res)=>{const v=await validate(db,req.body);const design=await tx(async c=>{const r=await owned(c,req);await c.execute("UPDATE custom_designs SET product_id=?,title=?,design_data=?,preview_data=?,review_status='draft',review_notes=NULL,reviewed_by=NULL,submitted_at=NULL,reviewed_at=NULL WHERE design_id=?",[v.d.productId,v.d.title,v.json,v.preview,r.design_id]);if(r.review_status!=='draft')await log(c,r.design_id,null,r.review_status,'draft',null);return read(c,r.design_id);});res.json({design});}));
  app.delete('/api/designs/:id',requireAuth,customer,limiter,wrap(async(req,res)=>{await tx(async c=>{const r=await owned(c,req);await c.execute('DELETE FROM design_review_logs WHERE design_id=?',[r.design_id]);await c.execute('DELETE FROM custom_designs WHERE design_id=?',[r.design_id]);});res.json({ok:true});}));
  app.post('/api/designs/:id/duplicate',requireAuth,customer,limiter,wrap(async(req,res)=>{const design=await tx(async c=>{await c.execute('SELECT id FROM users WHERE id=? FOR UPDATE',[req.user.id]);const r=await owned(c,req);const [[n]]=await c.execute('SELECT COUNT(*) AS n FROM custom_designs WHERE user_id=?',[req.user.id]);if(n.n>=20)throw fail(409,'Design library limit reached (20).');const id=randomUUID();const title=r.title.slice(0,143)+' (copy)';await c.execute('INSERT INTO custom_designs (design_id,user_id,product_id,title,design_data,preview_data) VALUES (?,?,?,?,?,?)',[id,req.user.id,r.product_id,title,JSON.stringify({...parse(r.design_data),title}),r.preview_data]);return read(c,id);});res.status(201).json({design});}));
  app.post('/api/designs/:id/submit',requireAuth,customer,limiter,wrap(async(req,res)=>{const design=await tx(async c=>{const r=await owned(c,req);if(!['draft','revision_requested'].includes(r.review_status))throw fail(409,'Design cannot be submitted in its current status.');await validate(c,serialize(r));await c.execute("UPDATE custom_designs SET review_status='pending',review_version=review_version+1,submitted_at=NOW(),review_notes=NULL,reviewed_at=NULL,reviewed_by=NULL WHERE design_id=?",[r.design_id]);await log(c,r.design_id,null,r.review_status,'pending',null);return read(c,r.design_id);});res.json({design});}));
  app.get('/api/admin/designs',requireAuth,requireAdmin,wrap(async(req,res)=>{const status=req.query.status;if(status&&!statuses.includes(status))throw fail(400,'Invalid status.');const [r]=await db.execute("SELECT d.*,u.name AS author_name FROM custom_designs d JOIN users u ON u.id=d.user_id WHERE d.review_status <> 'draft'"+(status?' AND d.review_status=?':'')+' ORDER BY d.submitted_at DESC,d.design_id DESC LIMIT 20',status?[status]:[]);res.json({designs:r.map(x=>({...serialize(x),authorName:x.author_name}))});}));
  app.patch('/api/admin/designs/:id/review',requireAuth,requireAdmin,limiter,wrap(async(req,res)=>{const {status,notes='',reviewVersion}=req.body||{};if(!Number.isInteger(reviewVersion)||reviewVersion<0)throw fail(400,'Review version required.');if(!['approved','revision_requested'].includes(status)||typeof notes!=='string'||notes.length>1000||(status==='revision_requested'&&!notes.trim()))throw fail(400,'Invalid moderation decision or notes.');const design=await tx(async c=>{const [rows]=await c.execute("SELECT * FROM custom_designs WHERE design_id=? AND review_status<>'draft' FOR UPDATE",[req.params.id]);if(!rows.length)throw fail(404,'Submitted design not found.');const r=rows[0];if(r.review_status!=='pending')throw fail(409,'Design is no longer pending.');if(r.review_version!==reviewVersion)throw fail(409,'Design has changed. Refresh before reviewing.');await c.execute('UPDATE custom_designs SET review_status=?,review_notes=?,reviewed_by=?,reviewed_at=NOW() WHERE design_id=?',[status,notes.trim(),req.user.id,r.design_id]);await log(c,r.design_id,req.user.id,r.review_status,status,notes.trim());return read(c,r.design_id);});res.json({design});}));
}
module.exports={registerDesignRoutes};
