/* photos.js: face photos for the family tree (the admin adds them in Edit) */
(function(){
var st=document.createElement('style');
st.textContent='.p{display:flex;align-items:center;gap:8px}.av{width:40px;height:40px;border-radius:50%;object-fit:cover;flex:none;background:var(--line)}.avi{display:flex;align-items:center;justify-content:center;font-weight:bold;color:var(--mute);font-size:1.05rem}';
document.head.appendChild(st);
var NEXT=null,_up=upsert,_show=show,_edit=edit;
function av(p){return p.photo?'<img class="av" src="'+esc(p.photo)+'" alt="">':'<span class="av avi">'+esc((p.name||'?').trim().charAt(0).toUpperCase())+'</span>'}
card=function(p){return '<button class="p '+(p.gender||'')+'" data-id="'+p.id+'">'+av(p)+'<span>'+esc(p.name)+'<small>'+esc(years(p)||p.place||'')+'</small></span></button>'};
upsert=function(a,p){if(NEXT&&p.id===NEXT.id)p.photo=NEXT.url;return _up(a,p)};
show=function(id){_show(id);var p=get(id),h=dlg.querySelector('h2');
 if(p&&p.photo&&h)h.insertAdjacentHTML('beforebegin','<div style="text-align:center;margin-bottom:8px"><img src="'+esc(p.photo)+'" alt="" style="width:120px;height:120px;border-radius:50%;object-fit:cover"></div>')};
function shrink(file){return new Promise(function(res,rej){
 var img=new Image(),url=URL.createObjectURL(file);
 img.onload=function(){var s=Math.min(img.width,img.height),c=document.createElement('canvas');c.width=c.height=320;
  c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,320,320);URL.revokeObjectURL(url);
  res(c.toDataURL('image/jpeg',.82).split(',')[1])};
 img.onerror=function(){rej(new Error('That picture could not be read.'))};
 img.src=url})}
async function putPhoto(pid,b64){
 var u='https://api.github.com/repos/'+OWN+'/'+REPO+'/contents/photos/'+pid+'.jpg',sha;
 var r=await fetch(u+'?ref='+BR+'&t='+Date.now(),{headers:GH()});if(r.ok)sha=(await r.json()).sha;
 var b={message:'Photo for '+pid,content:b64,branch:BR};if(sha)b.sha=sha;
 var w=await fetch(u,{method:'PUT',headers:GH(),body:JSON.stringify(b)});
 if(!w.ok)throw new Error('GitHub could not save the photo ('+w.status+').');
 return 'photos/'+pid+'.jpg?v='+Date.now()}
edit=function(id,pre){
 _edit(id,pre);
 if(!TOKEN)return;
 var p=id?get(id):null,er=$('#er');if(!er)return;
 er.insertAdjacentHTML('beforebegin','<label>Photo of the face</label><input id="ph" type="file" accept="image/*">'+(p&&p.photo?'<label style="display:flex;gap:8px;align-items:center"><input id="phx" type="checkbox" style="width:auto"> Remove current photo</label>':''));
 var ok=$('#ok'),orig=ok.onclick,pid=id||uid();
 ok.onclick=async function(){
  var f=$('#ph').files[0],rm=$('#phx')&&$('#phx').checked,b=this;
  NEXT=null;
  if(f||rm){
   if(!$('#n').value.trim()){$('#n').focus();return}
   try{
    if(f){b.disabled=true;b.textContent='Uploading photo…';NEXT={id:pid,url:await putPhoto(pid,await shrink(f))}}
    else NEXT={id:pid,url:''};
   }catch(e){b.disabled=false;b.textContent='Save';$('#er').textContent=e.message;return}
   b.disabled=false;b.textContent='Save';
  }
  var su=uid;uid=function(){return pid};
  try{return await orig.call(this)}finally{uid=su;NEXT=null}
 }};
if(P.length)render();
})();
