const $=id=>document.getElementById(id);const DBKEY='university_id_mobile_students_v1';let students=load(),photoData='',deferredPrompt=null;const frontImg=new Image(),backImg=new Image();frontImg.src='assets/front_template.png';backImg.src='assets/back_template.png';
function load(){try{return JSON.parse(localStorage.getItem(DBKEY)||'[]')}catch{return []}}function persist(){localStorage.setItem(DBKEY,JSON.stringify(students));renderList();stats()}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2300)}
function stats(){$('total').textContent=students.length;$('ready').textContent=students.filter(x=>x.name&&x.student_id).length}
function tab(name){document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x.dataset.tab===name));document.querySelectorAll('.panel').forEach(x=>x.classList.toggle('active',x.id===name))}
document.querySelectorAll('.tab').forEach(x=>x.onclick=()=>tab(x.dataset.tab));
function renderList(){const q=$('search').value.trim().toLowerCase(),list=$('studentList');list.innerHTML='';let rows=students.filter(s=>[s.name,s.student_id,s.faculty,s.year].join(' ').toLowerCase().includes(q));$('empty').style.display=rows.length?'none':'block';rows.forEach(s=>{let el=document.createElement('div');el.className='student';let info=document.createElement('div');let b=document.createElement('b');b.textContent=s.name;let sm=document.createElement('small');sm.textContent=`${s.student_id} · ${s.faculty||'—'} · ${s.year||'—'}`;info.append(b,sm);let actions=document.createElement('div');actions.className='mini';let edit=document.createElement('button');edit.textContent='فتح';edit.onclick=()=>editStudent(s.id);let del=document.createElement('button');del.textContent='حذف';del.className='outline';del.onclick=()=>{if(confirm('حذف سجل الطالب؟')){students=students.filter(x=>x.id!==s.id);persist();toast('تم حذف الطالب')}};actions.append(edit,del);el.append(info,actions);list.append(el)});stats()}
$('search').oninput=renderList;
function formData(){return {id:$('recordId').value||crypto.randomUUID(),student_id:$('sid').value.trim(),name:$('name').value.trim(),faculty:$('faculty').value.trim(),year:$('year').value.trim(),photo:photoData}}
function clearForm(){ $('studentForm').reset();$('recordId').value='';photoData='';drawCards() }
$('newBtn').onclick=()=>{clearForm();tab('card')};$('clearBtn').onclick=clearForm;
$('photo').onchange=e=>{let f=e.target.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{photoData=r.result;drawCards()};r.readAsDataURL(f)};
$('studentForm').onsubmit=e=>{e.preventDefault();let s=formData();if(!s.student_id||!s.name)return;let idx=students.findIndex(x=>x.id===s.id||x.student_id===s.student_id);if(idx>=0){s.id=students[idx].id;students[idx]=s}else students.push(s);$('recordId').value=s.id;persist();drawCards();toast('تم حفظ بيانات الطالب')};
function editStudent(id){let s=students.find(x=>x.id===id);if(!s)return;$('recordId').value=s.id;$('sid').value=s.student_id;$('name').value=s.name;$('faculty').value=s.faculty||'';$('year').value=s.year||'';photoData=s.photo||'';$('photo').value='';drawCards();tab('card')}
const CODE128_PATTERNS=["BaBbBb","BbBaBb","BbBbBa","AbAbBc","AbAcBb","AcAbBb","AbBbAc","AbBcAb","AcBbAb","BbAbAc","BbAcAb","BcAbAb","AaBbCb","AbBaCb","AbBbCa","AaCbBb","AbCaBb","AbCbBa","BbCbAa","BbAaCb","BbAbCa","BaCbAb","BbCaAb","CaBaCa","CaAbBb","CbAaBb","CbAbBa","CaBbAb","CbBaAb","CbBbAa","BaBaBc","BaBcBa","BcBaBa","AaAcBc","AcAaBc","AcAcBa","AaBcAc","AcBaAc","AcBcAa","BaAcAc","BcAaAc","BcAcAa","AaBaCc","AaBcCa","AcBaCa","AaCaBc","AaCcBa","AcCaBa","CaCaBa","BaAcCa","BcAaCa","BaCaAc","BaCcAa","BaCaCa","CaAaBc","CaAcBa","CcAaBa","CaBaAc","CaBcAa","CcBaAa","CaDaAa","BbAdAa","DcAaAa","AaAbBd","AaAdBb","AbAaBd","AbAdBa","AdAaBb","AdAbBa","AaBbAd","AaBdAb","AbBaAd","AbBdAa","AdBaAb","AdBbAa","BdAbAa","BbAaAd","DaCaAa","BdAaAb","AcDaAa","AaAbDb","AbAaDb","AbAbDa","AaDbAb","AbDaAb","AbDbAa","DaAbAb","DbAaAb","DbAbAa","BaBaDa","BaDaBa","DaBaBa","AaAaDc","AaAcDa","AcAaDa","AaDaAc","AaDcAa","DaAaAc","DaAcAa","AaCaDa","AaDaCa","CaAaDa","DaAaCa","BaAdAb","BaAbAd","BaAbCb","BcCaAaB"];
function code128Values(value){
  const text=String(value||'');
  if(!text || !/^[\x20-\x7E]+$/.test(text)) return null;
  const values=[104]; let checksum=104;
  for(let i=0;i<text.length;i++){const v=text.charCodeAt(i)-32;values.push(v);checksum+=v*(i+1)}
  values.push(checksum%103,106);return values;
}
function drawBarcode(ctx,value,x,y,maxWidth,height){
  const values=code128Values(value); if(!values)return false;
  const sequence=values.map(v=>CODE128_PATTERNS[v]).join('');
  const units=[...sequence].reduce((n,c)=>n+(c.toLowerCase().charCodeAt(0)-96),0);
  const quiet=10, module=Math.min(4.2,maxWidth/(units+quiet*2));
  const total=(units+quiet*2)*module;let cursor=x+(maxWidth-total)/2+quiet*module;
  ctx.save();ctx.fillStyle='#fff';ctx.fillRect(x,y-2,maxWidth,height+17);
  ctx.fillStyle='#07150c';
  for(const ch of sequence){const w=(ch.toLowerCase().charCodeAt(0)-96)*module;if(ch===ch.toUpperCase())ctx.fillRect(cursor,y,w,height);cursor+=w}
  ctx.font='bold 18px Arial';ctx.textAlign='center';ctx.textBaseline='top';ctx.direction='ltr';ctx.fillText(String(value),x+maxWidth/2,y+height+2);
  ctx.restore();return true;
}
function drawCover(ctx,img,x,y,w,h,r=0){
  if(!img||!img.width||!img.height)return;
  ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.clip();
  const scale=Math.max(w/img.width,h/img.height),sw=w/scale,sh=h/scale;
  const sx=(img.width-sw)/2,sy=(img.height-sh)/2;
  ctx.drawImage(img,sx,sy,sw,sh,x,y,w,h);ctx.restore();
}
function drawCards(){
  if(!frontImg.complete||!backImg.complete||!frontImg.naturalWidth||!backImg.naturalWidth)return;
  const s=formData(),fc=$('frontCanvas'),bc=$('backCanvas'),f=fc.getContext('2d'),b=bc.getContext('2d');
  f.clearRect(0,0,fc.width,fc.height);b.clearRect(0,0,bc.width,bc.height);
  f.drawImage(frontImg,0,0,fc.width,fc.height);b.drawImage(backImg,0,0,bc.width,bc.height);
  const pale='#ebe2be';
  [[560,248,412,78],[560,344,412,76],[560,438,412,77],[560,532,412,77]].forEach(([x,y,w,h])=>{f.fillStyle=pale;roundRect(f,x,y,w,h,22);f.fill()});
  f.fillStyle='#002711';f.textBaseline='middle';f.textAlign='right';f.direction='rtl';f.font='bold 38px Arabic';fitText(f,s.name,950,286,390);fitText(f,s.faculty,950,384,390);
  f.direction='ltr';f.textAlign='right';f.font='bold 36px Arial';f.fillText(s.year||'',950,478);f.fillText(s.student_id||'',950,575);
  if(s.photo){const im=new Image();im.onload=()=>{
    drawCover(f,im,49,177,222,286,5);f.strokeStyle='#a68019';f.lineWidth=5;roundRect(f,40,166,240,319,28);f.stroke();
    drawCover(b,im,48,405,230,204,7);b.strokeStyle='#002812';b.lineWidth=3;roundRect(b,41,402,244,210,12);b.stroke();
  };im.src=s.photo}
  drawBarcode(b,s.student_id,330,606,680,39);
}
function fitText(ctx,text,x,y,max){if(!text)return;let size=38;ctx.font=`bold ${size}px Arabic`;while(ctx.measureText(text).width>max&&size>17){size--;ctx.font=`bold ${size}px Arabic`}ctx.fillText(text,x,y)}
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
[frontImg,backImg].forEach(i=>i.onload=drawCards);['sid','name','faculty','year'].forEach(id=>$(id).oninput=drawCards);
$('printBtn').onclick=()=>{let s=formData();if(!s.student_id||!s.name){toast('أدخل الرقم الجامعي والاسم أولاً');return}drawCards();window.print()};
$('exportBtn').onclick=()=>download('university_students_backup.json',JSON.stringify(students,null,2),'application/json');$('sampleBtn').onclick=()=>download('students_template.csv','student_id,name,faculty,year\n2026001,اسم الطالب,كلية الهندسة,2026/2027\n','text/csv;charset=utf-8');
function download(name,data,type){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();URL.revokeObjectURL(a.href)}
$('jsonFile').onchange=e=>{let file=e.target.files[0];if(!file)return;let r=new FileReader();r.onload=()=>{try{let arr=JSON.parse(r.result);if(!Array.isArray(arr))throw 0;students=arr;persist();toast('تمت استعادة النسخة الاحتياطية')}catch{toast('ملف النسخة الاحتياطية غير صالح')}};r.readAsText(file);e.target.value=''};
$('csvFile').onchange=e=>{let file=e.target.files[0];if(!file)return;let r=new FileReader();r.onload=()=>{let lines=r.result.replace(/^\uFEFF/,'').split(/\r?\n/).filter(Boolean),head=csvLine(lines.shift()).map(x=>x.trim().toLowerCase()),count=0;for(let line of lines){let v=csvLine(line),o={};head.forEach((h,i)=>o[h]=v[i]||'');let sid=o.student_id||o['الرقم الجامعي'],name=o.name||o['اسم الطالب'];if(!sid||!name)continue;let s={id:crypto.randomUUID(),student_id:sid,name,faculty:o.faculty||o['الكلية']||'',year:o.year||o['العام الدراسي']||'',photo:''};let ix=students.findIndex(x=>x.student_id===sid);if(ix>=0){s.id=students[ix].id;students[ix]=s}else students.push(s);count++}persist();toast(`تم استيراد ${count} سجل`) };r.readAsText(file,'utf-8');e.target.value=''};
function csvLine(line){let out=[],cur='',q=false;for(let i=0;i<line.length;i++){let c=line[i];if(c==='"'&&line[i+1]==='"'&&q){cur+='"';i++}else if(c==='"')q=!q;else if(c===','&&!q){out.push(cur);cur=''}else cur+=c}out.push(cur);return out}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('installBtn').hidden=false});$('installBtn').onclick=async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('installBtn').hidden=true};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));renderList();stats();drawCards();
