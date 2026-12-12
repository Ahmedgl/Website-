/* DREAM HOUSE — clear corporate PDF renderer */
(function(){
  'use strict';
  const A4W=1200,A4H=1697,M=56;
  const C={primary:'#073B38',secondary:'#08796F',accent:'#08796F',navy:'#073B38',slate:'#EAF5EF',plum:'#D5F1E9',border:'#D5F1E9',graphite:'#073B38',muted:'#08796F',blue:'#08796F',violet:'#08796F',coral:'#08796F',amber:'#D5F1E9',soft:'#D5F1E9',softV:'#D5F1E9',softB:'#EAF5EF',softN:'#EAF5EF',white:'#FFFFFF',ink:'#073B38'};
  const money=n=>new Intl.NumberFormat('ar-EG').format(Number(n||0))+' ج.م';
  const clean=v=>String(v??'').replace(/\s+/g,' ').trim();
  const has=v=>{const s=clean(v);return s!==''&&s!=='—'&&s!=='undefined'&&s!=='null'};
  const hasNonZero=v=>has(v)&&!/^0(?:\.0+)?$/.test(clean(v));
  function roundRect(ctx,x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
  function wrap(ctx,text,maxWidth,font){text=clean(text);if(!text)return [''];ctx.font=font;const words=text.split(' '),lines=[];let line='';for(const word of words){const t=line?line+' '+word:word;if(ctx.measureText(t).width<=maxWidth)line=t;else{if(line)lines.push(line);line=word}}if(line)lines.push(line);return lines.length?lines:[''];}
  function rtl(ctx,text,x,y,w,size,color,weight='500',maxLines=2){ctx.font=`${weight} ${size}px Cairo, Arial, sans-serif`;ctx.fillStyle=color;ctx.direction='rtl';ctx.textAlign='right';ctx.textBaseline='top';const lines=wrap(ctx,text,w,ctx.font).slice(0,maxLines);const lh=Math.round(size*1.45);lines.forEach((l,i)=>ctx.fillText(l,x,y+i*lh));return lines.length*lh;}
  function ltr(ctx,text,x,y,size,color,weight='500'){ctx.font=`${weight} ${size}px Inter, Arial, sans-serif`;ctx.fillStyle=color;ctx.direction='ltr';ctx.textAlign='left';ctx.textBaseline='top';ctx.fillText(clean(text),x,y);}
  function drawBrandMark(ctx,cx,cy,r){
    // DREAM HOUSE architectural skyline: a precise three-volume monogram, not a house pictogram.
    ctx.save();
    const s=r/50;
    const X=v=>cx+v*s, Y=v=>cy+v*s;
    const stroke=ctx.createLinearGradient(X(-42),Y(-42),X(42),Y(42));
    stroke.addColorStop(0,'#F4FBF8');stroke.addColorStop(.55,'#9CEBDD');stroke.addColorStop(1,'#35BDAA');
    ctx.lineCap='round';ctx.lineJoin='round';
    // Open architectural frame with measured corner cuts.
    ctx.strokeStyle='rgba(156,235,221,.48)';ctx.lineWidth=1.15*s;
    ctx.beginPath();ctx.moveTo(X(-39),Y(-22));ctx.lineTo(X(-39),Y(34));ctx.lineTo(X(39),Y(34));ctx.lineTo(X(39),Y(-22));ctx.stroke();
    // Three interlocking building volumes, with a taller central tower.
    ctx.strokeStyle=stroke;ctx.lineWidth=3.1*s;
    ctx.beginPath();
    ctx.moveTo(X(-31),Y(30));ctx.lineTo(X(-31),Y(-2));ctx.lineTo(X(-12),Y(-2));ctx.lineTo(X(-12),Y(30));
    ctx.moveTo(X(-9),Y(30));ctx.lineTo(X(-9),Y(-34));ctx.lineTo(X(12),Y(-34));ctx.lineTo(X(12),Y(30));
    ctx.moveTo(X(15),Y(30));ctx.lineTo(X(15),Y(-13));ctx.lineTo(X(32),Y(-13));ctx.lineTo(X(32),Y(30));
    ctx.stroke();
    // Architectural floor bands and window divisions.
    ctx.lineWidth=1.65*s;ctx.strokeStyle='rgba(183,240,228,.92)';
    [-19,-7,5,17].forEach(y=>{ctx.beginPath();ctx.moveTo(X(-29),Y(y));ctx.lineTo(X(-14),Y(y));ctx.stroke()});
    [-23,-10,3,16].forEach(y=>{ctx.beginPath();ctx.moveTo(X(17),Y(y));ctx.lineTo(X(30),Y(y));ctx.stroke()});
    [-21,-7,7,21].forEach(y=>{ctx.beginPath();ctx.moveTo(X(-6),Y(y));ctx.lineTo(X(9),Y(y));ctx.stroke()});
    // Fine foundation line and a restrained mint datum point.
    ctx.strokeStyle='rgba(183,240,228,.72)';ctx.lineWidth=1.4*s;ctx.beginPath();ctx.moveTo(X(-43),Y(38));ctx.lineTo(X(43),Y(38));ctx.stroke();
    ctx.fillStyle='#55D6C0';ctx.beginPath();ctx.arc(X(12),Y(-34),2.8*s,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
  function groupOf(x){if(x?.category==='أراضي'||String(x?.type||'').includes('أرض')||x?.type==='أسهم')return 'أراضي';if(['شقة','فيلا'].includes(x?.type))return 'شقق';if(['عمارة','برج','بيت','بيت مشاركة'].includes(x?.type))return 'عمارات';return 'أخرى';}
  function derived(x){
    const d=clean(x?.desc),o={...x};
    const first=re=>{const m=d.match(re);return m?clean(m[1]):''};
    if(!has(o.elevator))o.elevator=/أسانسير\s*(?:شغال|موجود|يوجد)/i.test(d)?'يوجد':/بدون أسانسير|لا يوجد أسانسير/i.test(d)?'لا يوجد':'';
    if(!has(o.buildingElevator))o.buildingElevator=/أسانسير\s*(?:شغال|موجود|يوجد)/i.test(d)?'يوجد':'';
    if(!hasNonZero(o.rooms)){const m=d.match(/(\d+)\s*(?:غرف|غرفة|غرف نوم)/);if(m)o.rooms=m[1]}
    if(!hasNonZero(o.baths)){const m=d.match(/(\d+)\s*(?:حمام|حمامات)/);if(m)o.baths=m[1]}
    if(!has(o.reception)){const m=d.match(/ريسبشن\s*([^،|.]+)/);if(m)o.reception=clean(m[1])}
    if(!has(o.kitchen)&&/مطبخ/i.test(d))o.kitchen=first(/(مطبخ[^،|.]*)/i)||'مذكور في التفاصيل';
    if(!has(o.floor)&&/الدور/i.test(d))o.floor=first(/الدور\s*([^،|.]+)/i);
    if(!has(o.building)&&/برج|عمارة/i.test(d))o.building=first(/((?:برج|عمارة)\s*[^،|.]*)/i);
    if(!has(o.floors)){const m=d.match(/(\d+(?:\s*\+\s*\d+)?\s*(?:أدوار|ادوار|دور))/i);if(m)o.floors=clean(m[1])}
    if(!has(o.shops)){const m=d.match(/(\d+)\s*محلات?/i);if(m)o.shops=m[1]}
    if(!has(o.meters)&&/عدادات?/i.test(d))o.meters=first(/(كامل\s+العدادات|بكامل\s+العدادات|عدادات?[^،|.]*)/i)||'مذكورة في التفاصيل';
    if(!has(o.buildingLicense))o.buildingLicense=first(/(مرخص(?:ة|ه)?[^|]*)/i);
    if(!has(o.license))o.license=first(/(مرخص(?:ة|ه)?[^|]*)/i);
    if(!has(o.buildingFacade))o.buildingFacade=first(/(واجه[هة][^|]*)/i);
    if(!has(o.facade))o.facade=first(/(واجه[هة][^|]*)/i);
    if(!has(o.buildingCorner)&&/ناصي[هة]/i.test(d))o.buildingCorner='نعم';
    if(!has(o.corner)&&/ناصي[هة]/i.test(d))o.corner='نعم';
    if(!has(o.roof)&&/روف/i.test(d))o.roof='يوجد روف / ملحق';
    if(!has(o.finish)&&/سوبر لوكس|ألترا|تشطيب/i.test(d))o.finish=first(/((?:ألترا\s+)?(?:سوبر لوكس|تشطيب)[^،|.]*)/i)||'مذكور في التفاصيل';
    return o;
  }
  const labelMap={area:'المنطقة',address:'العنوان',location:'الموقع',purpose:'الغرض',status:'الحالة',floor:'الدور',building:'البرج / العمارة',elevator:'الأسانسير',rooms:'الغرف',baths:'الحمامات',kitchen:'المطبخ',reception:'تقسيمة الريسبشن',finish:'التشطيب',apartmentLegal:'الرخصة / القانونية',floors:'عدد الأدوار',buildingElevator:'الأسانسير',shops:'عدد المحلات',meters:'العدادات',buildingLicense:'الرخصة / الترخيص',buildingLegal:'الصلاحية / القانونية',buildingFacade:'الواجهة',buildingCorner:'ناصية',roof:'الروف / الملحق',license:'الرخصة / الترخيص',legal:'الصلاحية / القانونية',facade:'الواجهة',corner:'ناصية',landUse:'نوع الأرض',landLocation:'موقع الأرض',streetWidth:'عرض الشارع',unitsPerFloor:'الوحدات في الدور',totalUnits:'إجمالي الوحدات',soldUnits:'الوحدات المباعة',availableUnits:'الوحدات المتاحة',shopIncome:'دخل المحلات الشهري',shopsArea:'مساحة المحلات',adminArea:'المساحة الإدارية',basementArea:'مساحة البدروم',constructionStatus:'حالة الإنشاء',saleShare:'حصة البيع / الملكية'};
  const ignored=new Set(['id','category','source','created_at','updated_at','createdBy','price','size','priceText','sizeText','title','type','desc','image_url','images','imageData','sketchData']);
  function fields(x){
    x=derived(x);const g=groupOf(x),out=[];
    const push=(k,v,label=labelMap[k])=>{if(has(v))out.push([label||k,String(v)]);};
    push('area',x.area);push('address',x.address);push('location',x.location);push('purpose',x.purpose);push('status',x.status);push('streetWidth',x.streetWidth);push('unitsPerFloor',x.unitsPerFloor);push('totalUnits',x.totalUnits);push('soldUnits',x.soldUnits);push('availableUnits',x.availableUnits);push('shopIncome',x.shopIncome);push('shopsArea',x.shopsArea);push('adminArea',x.adminArea);push('basementArea',x.basementArea);push('constructionStatus',x.constructionStatus);push('saleShare',x.saleShare);
    if(g==='أراضي'){push('license',x.license);push('legal',x.legal);push('facade',x.facade);push('corner',x.corner);push('landUse',x.landUse);push('landLocation',x.landLocation);}
    else if(g==='شقق'){push('floor',x.floor);push('building',x.building);push('elevator',x.elevator);if(hasNonZero(x.rooms))push('rooms',`${x.rooms} غرف`);if(hasNonZero(x.baths))push('baths',`${x.baths} حمام`);push('kitchen',x.kitchen);push('reception',x.reception);push('finish',x.finish);push('apartmentLegal',x.apartmentLegal);}
    else if(g==='عمارات'){push('floors',x.floors||x.floor);push('buildingElevator',x.buildingElevator);push('shops',x.shops);push('meters',x.meters);push('buildingLicense',x.buildingLicense);push('buildingLegal',x.buildingLegal);push('buildingFacade',x.buildingFacade);push('buildingCorner',x.buildingCorner);push('roof',x.roof);}
    for(const [k,v] of Object.entries(x)){const privateKey=/(owner|seller|landlord|sourceperson|sourceowner|ownername|ownerphone|sellerphone|contactperson|broker|agentname)/i.test(k);if(privateKey||['phone','mobile','whatsapp','contact'].includes(k.toLowerCase())||ignored.has(k)||k in labelMap||!has(v)||typeof v==='object')continue;push(k,v,k)}
    return out;
  }
  const palette={أراضي:{accent:'#08796F',soft:'#D5F1E9',badge:'أرض'},شقق:{accent:'#08796F',soft:'#D5F1E9',badge:'شقة'},عمارات:{accent:'#08796F',soft:'#D5F1E9',badge:'عمارة'},أخرى:{accent:'#073B38',soft:'#D5F1E9',badge:'عقار'}};
  function drawField(ctx,f,x,y,w,h,palette={accent:'#0D9B8A',soft:'#D5F1E9',line:'#C3D0B8'}){
    ctx.fillStyle=palette.soft||'#D5F1E9';roundRect(ctx,x,y,w,h,12);ctx.fill();
    ctx.strokeStyle=palette.line||'#C3D0B8';ctx.lineWidth=1.2;roundRect(ctx,x,y,w,h,12);ctx.stroke();
    ctx.fillStyle=palette.accent||'#0D9B8A';roundRect(ctx,x+w-7,y+10,3,h-20,2);ctx.fill();
    rtl(ctx,f[0],x+w-18,y+8,w-36,10,'#477D75','600',1);
    rtl(ctx,f[1],x+w-18,y+26,w-36,14,'#073B38','600',2);
  }


  const mediaCache=new Map();
  function cropImage(ctx,img,x,y,w,h){
    if(!img)return;const scale=Math.max(w/img.width,h/img.height),sw=w/scale,sh=h/scale,sx=(img.width-sw)/2,sy=(img.height-sh)/2;
    ctx.save();roundRect(ctx,x,y,w,h,12);ctx.clip();ctx.drawImage(img,sx,sy,sw,sh,x,y,w,h);ctx.restore();
  }
  async function prepareMedia(items){
    if(document.fonts?.ready){try{await document.fonts.ready}catch(_){}}
    const urls=[...new Set(items.flatMap(x=>[x.imageData,x.sketchData]).filter(Boolean))];
    await Promise.all(urls.map(url=>new Promise(resolve=>{if(mediaCache.has(url))return resolve();const im=new Image();if(/^https?:/i.test(url))im.crossOrigin='anonymous';im.onload=()=>{mediaCache.set(url,im);resolve()};im.onerror=()=>resolve();im.src=url})));
  }
  function drawCard(ctx,raw,x,y,w,h,idx){
    const v=derived(raw),g=groupOf(v),ink='#073B38',muted='#477D75',gold='#35D9C1',paper='#E2E9D9',line='#B8DCD4';
    ctx.save();
    ctx.shadowColor='rgba(47,65,43,.08)';ctx.shadowBlur=13;ctx.shadowOffsetY=4;
    ctx.fillStyle=paper;roundRect(ctx,x,y,w,h,20);ctx.fill();ctx.shadowColor='transparent';
    ctx.strokeStyle=line;ctx.lineWidth=1.5;roundRect(ctx,x,y,w,h,20);ctx.stroke();
    // Soft sage title band, integrated with the page rather than a dark slab.
    ctx.save();roundRect(ctx,x+2,y+2,w-4,72,18);ctx.clip();
    const hg=ctx.createLinearGradient(x,y,x+w,y+72);hg.addColorStop(0,'#C6EAE1');hg.addColorStop(.6,'#EAF5EF');hg.addColorStop(1,'#D5F1E9');
    ctx.fillStyle=hg;ctx.fillRect(x,y,w,74);ctx.restore();
    rtl(ctx,v.title||v.type||'عقار',x+w-24,y+15,w*.68,22,ink,'700',1);
    rtl(ctx,`DH / ${v.id||idx+1}`,x+w-24,y+45,170,10,muted,'600',1);
    ctx.fillStyle='rgba(255,255,255,.48)';roundRect(ctx,x+16,y+19,Math.min(w*.28,175),32,16);ctx.fill();
    ctx.font='600 12px Cairo,Arial';ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction='rtl';ctx.fillText(clean(v.area||v.location||'الفيوم'),x+16+Math.min(w*.28,175)/2,y+35,Math.min(w*.28,175)-12);
    const py=y+88;
    ctx.save();ctx.translate(x+18,py+40);ctx.rotate(-.018);ctx.fillStyle='#0D9B8A';roundRect(ctx,0,0,w-42,55,13);ctx.fill();ctx.restore();
    rtl(ctx,v.priceText||money(v.price),x+w-25,py+8,w-52,25,'#FFFFFF','700',1);
    const unit=has(v.size)&&Number(v.size)>0?`${new Intl.NumberFormat('ar-EG').format(Number(v.price||0)/Number(v.size))} جنيه/م²`:'';
    if(unit)rtl(ctx,unit,x+w-26,py+39,w-54,10,'#EAF5EF','500',1);
    let yy=y+165;const address=has(v.address)?v.address:(has(v.location)?v.location:'');
    if(has(address)){rtl(ctx,`العنوان  /  ${address}`,x+w-22,yy,w-44,12,ink,'600',2);ctx.strokeStyle=line;ctx.beginPath();ctx.moveTo(x+18,yy+32);ctx.lineTo(x+w-18,yy+32);ctx.stroke();yy+=42;}
    const facts=fields(v).slice(0,6),rowH=38,colGap=10,colW=(w-42)/2;
    facts.forEach((f,j)=>{const row=Math.floor(j/2),col=j%2,fx=x+14+col*(colW+colGap),fy=yy+row*rowH;drawField(ctx,f,fx,fy,colW,rowH-4)});
    const photo=mediaCache.get(v.imageData),sketch=mediaCache.get(v.sketchData);
    if(photo||sketch){const mediaY=y+h-290,mediaH=180,mediaW=(w-58)/2;
      if(photo&&sketch){cropImage(ctx,photo,x+20,mediaY,mediaW,mediaH);cropImage(ctx,sketch,x+38+mediaW,mediaY,mediaW,mediaH);}
      else cropImage(ctx,photo||sketch,x+20,mediaY,w-40,mediaH);
      rtl(ctx,photo?'صورة العقار':'الكروكي / المخطط',x+w-28,mediaY+mediaH+7,w-56,10,muted,'600',1);
    }
    if(has(v.desc)){const dy=y+h-(photo||sketch?42:58);ctx.strokeStyle=line;ctx.beginPath();ctx.moveTo(x+18,dy-8);ctx.lineTo(x+w-18,dy-8);ctx.stroke();rtl(ctx,v.desc,x+w-20,dy,w-40,10,muted,'500',2);}
    ctx.restore();
  }

  let villaImage=null;
  if(typeof Image!=='undefined'){villaImage=new Image();villaImage.src='dream-house-villa-banner.jpg';}

  function drawPage(kind,items,pageNo,totalPages){
    const c=document.createElement('canvas');c.width=A4W;c.height=A4H;const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=true;
    const ink='#073B38',muted='#477D75',accent='#0D9B8A',paper='#EAF5EF',soft='#D5F1E9',line='#B8DCD4';
    ctx.fillStyle=paper;ctx.fillRect(0,0,A4W,A4H);
    // Soft olive page frame and a calm, integrated company masthead.
    ctx.strokeStyle='#A8CEC5';ctx.lineWidth=2;roundRect(ctx,28,28,A4W-56,A4H-56,26);ctx.stroke();
    ctx.fillStyle='#0B514B';roundRect(ctx,76,54,A4W-152,252,28);ctx.fill();
    ctx.strokeStyle='#B8DCD4';ctx.lineWidth=1.2;roundRect(ctx,76,54,A4W-152,252,28);ctx.stroke();
    drawBrandMark(ctx,A4W/2,112,39);
    ctx.font='700 42px Inter,Arial,sans-serif';ctx.fillStyle='#EAF5EF';ctx.textAlign='center';ctx.textBaseline='top';ctx.fillText('DREAM HOUSE',A4W/2,166);
    ctx.font='600 14px Inter,Arial,sans-serif';ctx.fillStyle='#9CEBDD';ctx.fillText('REAL ESTATE GROUP',A4W/2,215);
    ctx.strokeStyle='#35D9C1';ctx.beginPath();ctx.moveTo(360,244);ctx.lineTo(840,244);ctx.stroke();
    ctx.font='600 16px Inter,Arial,sans-serif';ctx.fillStyle='#EAF5EF';ctx.fillText('Engineer Ahmed Galal',A4W/2,254);
    ctx.font='500 13px Inter,Arial,sans-serif';ctx.fillStyle='#BCE6DC';ctx.fillText('01035032020   ·   01005222621',A4W/2,278);
    ctx.font='700 32px Inter,Arial,sans-serif';ctx.fillStyle=ink;ctx.textAlign='right';ctx.fillText(kind==='clients'?'CLIENT PORTFOLIO':'PROPERTY COLLECTION',A4W-112,342);
    ctx.font='600 19px Cairo,Arial,sans-serif';ctx.fillStyle=muted;ctx.fillText(kind==='clients'?'ملف العملاء والطلبات':'مجموعة مختارة من العروض العقارية',A4W-112,390);
    ctx.font='500 13px Cairo,Arial,sans-serif';ctx.fillStyle=muted;ctx.textAlign='left';ctx.fillText(`${new Date().toLocaleDateString('ar-EG')}   /   ${pageNo} — ${totalPages}`,100,399);
    const top=445;
    if(kind==='clients'){
      const y=top,w=A4W-2*M-56,h=A4H-605;ctx.fillStyle=soft;roundRect(ctx,M+28,y,w,h,22);ctx.fill();ctx.strokeStyle=line;ctx.lineWidth=1.5;ctx.stroke();
      items.forEach((x,i)=>{const yy=y+25+i*300;if(yy+270>y+h)return;rtl(ctx,x.name||'عميل',A4W-M-60,yy,600,22,ink,'700',1);const fs=[['الهاتف',x.phone],['الطلب',x.type],['الميزانية',money(x.budget)],['المنطقة',x.area||'كل الفيوم'],['الحالة',x.status],['ملاحظات',x.notes||'لا توجد ملاحظات']].filter(f=>has(f[1]));fs.forEach((f,j)=>drawField(ctx,f,M+58+(j%3)*((w-78)/3+9),yy+48+Math.floor(j/3)*82,(w-78)/3,68));});
    }else{
      const marginX=82,cardW=A4W-2*marginX,cardH=A4H-top-190;drawCard(ctx,items[0],marginX,top+2,cardW,cardH,pageNo-1);
    }
    const fy=A4H-92;ctx.fillStyle='#D5F1E9';roundRect(ctx,82,fy-10,A4W-164,54,16);ctx.fill();ctx.strokeStyle=line;ctx.lineWidth=1;roundRect(ctx,82,fy-10,A4W-164,54,16);ctx.stroke();
    ctx.font='700 13px Inter,Arial,sans-serif';ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='top';ctx.fillText('DREAM HOUSE  /  REAL ESTATE GROUP  /  FAYOUM',A4W/2,fy+1);
    ctx.font='500 11px Inter,Arial,sans-serif';ctx.fillStyle=muted;ctx.fillText(`Engineer Ahmed Galal   ·   01035032020   ·   01005222621   ·   ${pageNo} / ${totalPages}`,A4W/2,fy+23);
    return c;
  }

  function ascii(s){return new TextEncoder().encode(s)}
  function addPdf(jpegs){
    const objects=[],add=p=>{objects.push(p);return objects.length},catalog=add([]),pages=add([]),pageRefs=[];
    jpegs.forEach((data,i)=>{const b64=data.split(',')[1],bin=atob(b64),bytes=new Uint8Array(bin.length);for(let j=0;j<bin.length;j++)bytes[j]=bin.charCodeAt(j);const img=add([ascii(`<< /Type /XObject /Subtype /Image /Width ${A4W} /Height ${A4H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`),bytes,ascii('\nendstream')]);const content=`q\n595.28 0 0 841.89 0 0 cm\n/Im${i+1} Do\nQ`;const cr=add([ascii(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`)]);const pr=add([ascii(`<< /Type /Page /Parent ${pages} 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im${i+1} ${img} 0 R >> >> /Contents ${cr} 0 R >>`)]);pageRefs.push(pr)});
    objects[catalog-1]=[ascii(`<< /Type /Catalog /Pages ${pages} 0 R >>`)];objects[pages-1]=[ascii(`<< /Type /Pages /Kids [${pageRefs.map(r=>r+' 0 R').join(' ')}] /Count ${pageRefs.length} >>`)];
    const header=ascii('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');let chunks=[header],offsets=[0],pos=header.length;objects.forEach((parts,i)=>{const h=ascii(`${i+1} 0 obj\n`),t=ascii('\nendobj\n');offsets.push(pos);chunks.push(h);pos+=h.length;for(const part of parts){chunks.push(part);pos+=part.length}chunks.push(t);pos+=t.length});const xrefPos=pos;let xref=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;for(let i=1;i<offsets.length;i++)xref+=String(offsets[i]).padStart(10,'0')+' 00000 n \n';xref+=`trailer\n<< /Size ${objects.length+1} /Root ${catalog} 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;chunks.push(ascii(xref));return new Blob(chunks,{type:'application/pdf'});
  }
  // One consistent brand palette across every property brochure.
  const pdfPalettes=[{a:'#D5F1E9',b:'#EAF5EF',accent:'#08796F',deep:'#0B514B',soft:'#D5F1E9',line:'#B8DCD4',ink:'#073B38'}];
  function paletteForProperty(v){
    const key=String(v.id||v.title||v.type||'property');
    let hash=0;for(let i=0;i<key.length;i++)hash=(hash*31+key.charCodeAt(i))>>>0;
    return pdfPalettes[hash%pdfPalettes.length];
  }
  function premiumPropertyPage(raw,pageNo,totalPages,continued=false,offset=0){
    const v=derived(raw),g=groupOf(v),c=document.createElement('canvas');c.width=A4W;c.height=A4H;const ctx=c.getContext('2d');
    const pal=paletteForProperty(v),ink='#073B38',muted='#477D75',accent='#0D9B8A',paper='#EAF5EF',line='#B8DCD4',soft='#D5F1E9';
    ctx.fillStyle=paper;ctx.fillRect(0,0,A4W,A4H);
    ctx.strokeStyle='#A8CEC5';ctx.lineWidth=2;roundRect(ctx,28,28,A4W-56,A4H-56,26);ctx.stroke();
    // Light sage brand panel: the mark, company name and owner details read as one signature.
    ctx.fillStyle='#0B514B';roundRect(ctx,76,48,A4W-152,250,28);ctx.fill();ctx.strokeStyle=line;ctx.lineWidth=1.2;roundRect(ctx,76,48,A4W-152,250,28);ctx.stroke();
    drawBrandMark(ctx,A4W/2,103,37);
    ctx.font='700 43px Inter,Arial,sans-serif';ctx.fillStyle='#EAF5EF';ctx.textAlign='center';ctx.textBaseline='top';ctx.fillText('DREAM HOUSE',A4W/2,153);
    ctx.font='600 14px Inter,Arial,sans-serif';ctx.fillStyle='#9CEBDD';ctx.fillText('REAL ESTATE GROUP',A4W/2,204);
    ctx.strokeStyle='#35D9C1';ctx.beginPath();ctx.moveTo(360,231);ctx.lineTo(840,231);ctx.stroke();
    ctx.font='600 16px Inter,Arial,sans-serif';ctx.fillStyle='#EAF5EF';ctx.fillText('Engineer Ahmed Galal',A4W/2,240);
    ctx.font='500 13px Inter,Arial,sans-serif';ctx.fillStyle='#BCE6DC';ctx.fillText('01035032020   ·   01005222621',A4W/2,266);
    // Property title and concise metadata.
    const title=clean(v.title||v.type||'عقار');rtl(ctx,title,A4W-86,328,A4W-172,34,ink,'700',2);
    rtl(ctx,`${v.type||'عقار'}  ·  ${g}  ·  ${v.purpose||'—'}  ·  ${v.area||v.location||'الفيوم'}`,A4W-86,414,A4W-172,16,muted,'500',2);
    ctx.fillStyle='#08796F';roundRect(ctx,82,468,A4W-164,108,18);ctx.fill();
    rtl(ctx,'السعر المطلوب',A4W-112,486,400,14,'#9CEBDD','600',1);
    rtl(ctx,v.priceText||money(v.price),A4W-112,516,A4W-240,29,'#FFFFFF','700',1);
    rtl(ctx,`المساحة: ${has(v.sizeText)?v.sizeText:(has(v.size)?v.size+' م²':'غير محددة')}`,250,520,250,17,'#FFFFFF','600',1);
    let y=610;
    if(!continued){
      const photo=mediaCache.get(v.imageData),sketch=mediaCache.get(v.sketchData),gap=22,boxW=(A4W-164-gap)/2,mediaH=245;
      if(photo&&sketch){const left=82,right=82+boxW+gap;ctx.fillStyle=soft;roundRect(ctx,left,y,boxW,mediaH,18);ctx.fill();cropImage(ctx,photo,left+8,y+8,boxW-16,mediaH-16);rtl(ctx,'صورة العقار',left+boxW-12,y+mediaH+9,boxW-24,13,muted,'600',1);ctx.fillStyle=soft;roundRect(ctx,right,y,boxW,mediaH,18);ctx.fill();cropImage(ctx,sketch,right+8,y+8,boxW-16,mediaH-16);rtl(ctx,'الكروكي / المخطط',right+boxW-12,y+mediaH+9,boxW-24,13,muted,'600',1);y+=mediaH+48;
      }else if(photo||sketch){const asset=photo||sketch,label=photo?'صورة العقار':'الكروكي / المخطط';ctx.fillStyle=soft;roundRect(ctx,82,y,A4W-164,mediaH,18);ctx.fill();cropImage(ctx,asset,90,y+8,A4W-180,mediaH-16);rtl(ctx,label,A4W-94,y+mediaH+9,A4W-188,13,muted,'600',1);y+=mediaH+48;}
    }
    const all=fields(v),chunkSize=12,start=offset,subset=all.slice(start,start+chunkSize),cols=2,gap=14,fw=(A4W-164-gap)/2,fh=66;
    rtl(ctx,continued?'استكمال بيانات العقار':'تفاصيل ومواصفات العقار',A4W-84,y,A4W-168,21,ink,'700',1);y+=40;
    subset.forEach((f,i)=>{const row=Math.floor(i/cols),col=i%cols,x=82+col*(fw+gap),fy=y+row*(fh+9);drawField(ctx,f,x,fy,fw,fh,{accent:'#0D9B8A',soft:'#D5F1E9',line:'#B8DCD4'});});
    y+=Math.ceil(subset.length/cols)*(fh+9)+20;
    const isLast=start+chunkSize>=all.length;
    if(isLast&&has(v.desc)){const desc=clean(v.desc),maxW=A4W-220,font='500 16px Cairo,Arial,sans-serif';ctx.font=font;const lines=wrap(ctx,desc,maxW,font),maxLines=Math.max(2,Math.floor((A4H-190-y)/25));if(y+60<A4H-145){ctx.strokeStyle=line;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(82,y);ctx.lineTo(A4W-82,y);ctx.stroke();rtl(ctx,'الوصف الكامل والملاحظات',A4W-90,y+16,maxW,17,accent,'700',1);lines.slice(0,maxLines).forEach((lineText,i)=>rtl(ctx,lineText,A4W-90,y+48+i*23,maxW,15,ink,'500',1));}}
    // Restrained footer ribbon; no dark slab and no paper-white blocks.
    ctx.fillStyle='#D5F1E9';roundRect(ctx,82,A4H-100,A4W-164,54,15);ctx.fill();ctx.strokeStyle=line;ctx.lineWidth=1;roundRect(ctx,82,A4H-100,A4W-164,54,15);ctx.stroke();
    ctx.font='600 12px Inter,Arial,sans-serif';ctx.fillStyle=ink;ctx.textAlign='center';ctx.direction='ltr';ctx.textBaseline='middle';ctx.fillText(`DREAM HOUSE  ·  ${v.id||''}  ·  ${pageNo} / ${totalPages}`,A4W/2,A4H-81);
    ctx.font='500 10px Inter,Arial,sans-serif';ctx.fillStyle=muted;ctx.fillText('Engineer Ahmed Galal  ·  01035032020  ·  01005222621',A4W/2,A4H-61);
    return c;
  }

  async function exportPremiumProperties(items,filename){
    await prepareMedia(items);const pages=[];
    items.forEach(item=>{const n=fields(derived(item)).length;const count=Math.max(1,Math.ceil(n/12));for(let i=0;i<count;i++)pages.push({item,continued:i>0,offset:i*12})});
    const jpegs=[];for(let i=0;i<pages.length;i++){const c=premiumPropertyPage(pages[i].item,i+1,pages.length,pages[i].continued,pages[i].offset);jpegs.push(c.toDataURL('image/jpeg',.88));await new Promise(r=>setTimeout(r,0))}
    const blob=addPdf(jpegs),file=new File([blob],filename,{type:'application/pdf'});if(navigator.share&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:filename});return 'shared'}catch(e){if(e?.name==='AbortError')return 'cancelled'}}const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;a.target='_blank';a.rel='noopener';a.style.display='none';document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),1000);setTimeout(()=>URL.revokeObjectURL(url),120000);return 'downloaded';
  }

  // One-page premium social flyer: calm light canvas, petroleum structure and mint highlights.
  function socialFlyerPage(raw,pageNo,totalPages){
    const v=derived(raw),c=document.createElement('canvas');c.width=A4W;c.height=A4H;const ctx=c.getContext('2d');
    const P={deep:'#07383D',petrol:'#0A5155',teal:'#167B78',mint:'#66D9C4',mintSoft:'#DDF7F0',paper:'#F2F7F4',white:'#FFFFFF',ink:'#173C3D',muted:'#68827D',line:'#D6E6E0',soft:'#E8F4EF'};
    // Soft, low-contrast paper background keeps the listing comfortable to read.
    const bg=ctx.createLinearGradient(0,0,A4W,A4H);bg.addColorStop(0,'#F7FAF8');bg.addColorStop(1,P.paper);ctx.fillStyle=bg;ctx.fillRect(0,0,A4W,A4H);
    // Restrained outer frame and header band.
    ctx.strokeStyle='#D7E6E0';ctx.lineWidth=2;roundRect(ctx,26,26,A4W-52,A4H-52,28);ctx.stroke();
    ctx.save();roundRect(ctx,28,28,A4W-56,178,24);ctx.clip();
    const head=ctx.createLinearGradient(0,28,A4W,206);head.addColorStop(0,P.deep);head.addColorStop(1,P.petrol);ctx.fillStyle=head;ctx.fillRect(28,28,A4W-56,178);
    const hg=ctx.createRadialGradient(940,35,10,940,35,430);hg.addColorStop(0,'rgba(102,217,196,.17)');hg.addColorStop(1,'rgba(102,217,196,0)');ctx.fillStyle=hg;ctx.fillRect(28,28,A4W-56,178);ctx.restore();
    // Compact architectural mark and clean wordmark.
    drawBrandMark(ctx,112,111,39);
    ctx.textAlign='left';ctx.textBaseline='top';ctx.direction='ltr';ctx.font='700 34px Inter,Arial,sans-serif';ctx.fillStyle=P.white;ctx.fillText('DREAM HOUSE',168,76);
    ctx.font='600 13px Inter,Arial,sans-serif';ctx.fillStyle='#BFEFE4';ctx.fillText('REAL ESTATE  /  FAYOUM',170,121);
    ctx.textAlign='right';ctx.font='700 15px Inter,Arial,sans-serif';ctx.fillStyle='#BFEFE4';ctx.fillText('PROPERTY SPOTLIGHT',A4W-82,76);
    ctx.font='600 16px Inter,Arial,sans-serif';ctx.fillStyle=P.white;ctx.fillText(String(pageNo).padStart(2,'0')+'  /  '+String(totalPages).padStart(2,'0'),A4W-82,112);
    // Main photograph: generous margins, natural crop and a subtle caption fade.
    const title=clean(v.title||v.type||'عقار مميز');
    const location=clean(v.area||v.location||v.address||'الفيوم');
    const photo=mediaCache.get(v.imageData)||mediaCache.get(v.sketchData);
    const px=70,py=232,pw=A4W-140,ph=620;
    ctx.save();ctx.shadowColor='rgba(7,56,61,.13)';ctx.shadowBlur=22;ctx.shadowOffsetY=9;ctx.fillStyle=P.white;roundRect(ctx,px-3,py-3,pw+6,ph+6,24);ctx.fill();ctx.restore();
    ctx.save();roundRect(ctx,px,py,pw,ph,20);ctx.clip();
    if(photo){cropImage(ctx,photo,px,py,pw,ph)}else{
      const pg=ctx.createLinearGradient(px,py,px+pw,py+ph);pg.addColorStop(0,'#DDF3EB');pg.addColorStop(.55,'#B7DED2');pg.addColorStop(1,'#4F8881');ctx.fillStyle=pg;ctx.fillRect(px,py,pw,ph);
      ctx.save();ctx.globalAlpha=.52;drawBrandMark(ctx,A4W/2,py+ph*.42,118);ctx.restore();
      ctx.font='600 23px Cairo,Arial,sans-serif';ctx.fillStyle=P.deep;ctx.textAlign='center';ctx.fillText('صورة العقار غير متاحة',A4W/2,py+ph*.58);
    }
    const fade=ctx.createLinearGradient(0,py+ph*.52,0,py+ph);fade.addColorStop(0,'rgba(5,38,42,0)');fade.addColorStop(.48,'rgba(5,38,42,.38)');fade.addColorStop(1,'rgba(5,38,42,.88)');ctx.fillStyle=fade;ctx.fillRect(px,py,pw,ph);
    ctx.restore();
    ctx.strokeStyle='rgba(10,81,85,.24)';ctx.lineWidth=2;roundRect(ctx,px,py,pw,ph,20);ctx.stroke();
    // Category pill stays away from the image focal point.
    const chip=clean(v.type||'عقار');ctx.fillStyle='rgba(7,56,61,.88)';roundRect(ctx,px+24,py+24,205,48,22);ctx.fill();
    rtl(ctx,chip,px+211,py+37,164,16,'#DDF7F0','700',1);
    rtl(ctx,title,A4W-108,py+ph-128,A4W-216,40,P.white,'700',2);
    rtl(ctx,location+'  ·  '+clean(v.purpose||'متاح الآن'),A4W-110,py+ph-43,A4W-220,18,'#DDF7F0','600',1);

    // Price and area are the first facts below the image, on aligned cards.
    const priceY=886,priceH=154;
    const priceX=70,priceW=670,areaX=758,areaW=372;
    ctx.fillStyle=P.deep;roundRect(ctx,priceX,priceY,priceW,priceH,20);ctx.fill();
    ctx.fillStyle=P.mint;roundRect(ctx,priceX,priceY,priceW,8,4);ctx.fill();
    rtl(ctx,'السعر المطلوب',priceX+priceW-24,priceY+22,priceW-48,16,'#BFEFE4','600',1);
    const price=clean(v.priceText||(has(v.price)?money(v.price):'السعر عند التواصل'));
    rtl(ctx,price,priceX+priceW-24,priceY+61,priceW-48,39,P.white,'700',1);
    ctx.fillStyle=P.white;roundRect(ctx,areaX,priceY,areaW,priceH,20);ctx.fill();ctx.strokeStyle=P.line;ctx.lineWidth=2;roundRect(ctx,areaX,priceY,areaW,priceH,20);ctx.stroke();
    rtl(ctx,'المساحة',areaX+areaW-24,priceY+24,areaW-48,16,P.muted,'600',1);
    const area=has(v.sizeText)?v.sizeText:(has(v.size)?`${v.size} م²`:'غير محددة');
    rtl(ctx,area,areaX+areaW-24,priceY+67,areaW-48,32,P.ink,'700',1);

    // Three evenly spaced, light fact cards. Missing values are labelled clearly, never guessed.
    const g=groupOf(v);
    const facts=g==='أراضي'?[['الاستخدام',v.landUse||'غير محدد'],['عرض الشارع',has(v.streetWidth)?`${v.streetWidth} م`:'غير محدد'],['الواجهة',v.facade||v.buildingFacade||'غير محددة']]:
      g==='شقق'?[['الغرف',hasNonZero(v.rooms)?String(v.rooms):'غير محدد'],['الحمامات',hasNonZero(v.baths)?String(v.baths):'غير محدد'],['التشطيب',v.finish||'غير محدد']]:
      g==='عمارات'?[['عدد الأدوار',v.floors||v.floor||'غير محدد'],['المحلات',v.shops||'غير محدد'],['الواجهة',v.buildingFacade||v.facade||'غير محددة']]:
      [['نوع العقار',v.type||'عقار'],['الغرض',v.purpose||'متاح'],['الحالة',v.status||'متاح']];
    const fx=70,fy=1065,gap=18,fw=(A4W-140-gap*2)/3,fh=132;
    facts.forEach((f,i)=>{const x=fx+i*(fw+gap);ctx.fillStyle=P.white;roundRect(ctx,x,fy,fw,fh,17);ctx.fill();ctx.strokeStyle=P.line;ctx.lineWidth=1.5;roundRect(ctx,x,fy,fw,fh,17);ctx.stroke();ctx.fillStyle=P.mint;roundRect(ctx,x+fw-13,fy+18,4,fh-36,2);ctx.fill();rtl(ctx,f[0],x+fw-25,fy+20,fw-48,15,P.muted,'600',1);rtl(ctx,clean(f[1]),x+fw-25,fy+59,fw-48,20,P.ink,'700',2)});
    // Short description receives its own quiet line with generous breathing room.
    const desc=clean(v.desc||'');
    if(desc){ctx.fillStyle='#E8F4EF';roundRect(ctx,70,1224,A4W-140,102,16);ctx.fill();rtl(ctx,'تفاصيل العقار',A4W-96,1240,A4W-192,13,P.teal,'700',1);rtl(ctx,desc,A4W-96,1265,A4W-192,16,P.ink,'500',2)}
    // Consistent brand footer: only the company name and public contact numbers.
    ctx.fillStyle=P.deep;roundRect(ctx,70,1370,A4W-140,230,22);ctx.fill();
    ctx.fillStyle='rgba(102,217,196,.14)';roundRect(ctx,70,1370,A4W-140,7,4);ctx.fill();
    drawBrandMark(ctx,128,1464,34);
    ctx.textAlign='left';ctx.direction='ltr';ctx.textBaseline='top';ctx.font='700 27px Inter,Arial,sans-serif';ctx.fillStyle=P.white;ctx.fillText('DREAM HOUSE',178,1429);
    ctx.font='600 17px Inter,Arial,sans-serif';ctx.fillStyle='#BFEFE4';ctx.fillText('01035032020  ·  01005222621',180,1473);
    ctx.textAlign='right';ctx.font='700 13px Inter,Arial,sans-serif';ctx.fillStyle='#BFEFE4';ctx.fillText('REAL ESTATE GROUP',A4W-100,1442);
    ctx.font='500 12px Inter,Arial,sans-serif';ctx.fillStyle='#D5EAE4';ctx.fillText('PROPERTY COLLECTION',A4W-100,1472);
    ctx.font='500 11px Inter,Arial,sans-serif';ctx.fillStyle='#9FCFC3';ctx.fillText('DREAM HOUSE  ·  FAYOUM',A4W-100,1520);
    return c;
  }
  async function exportSocialFlyers(items,filename){
    await prepareMedia(items);const jpegs=[];for(let i=0;i<items.length;i++){jpegs.push(socialFlyerPage(items[i],i+1,items.length).toDataURL('image/jpeg',.96));await new Promise(r=>setTimeout(r,0))}
    const blob=addPdf(jpegs),file=new File([blob],filename,{type:'application/pdf'});if(navigator.share&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:filename});return 'shared'}catch(e){if(e?.name==='AbortError')return 'cancelled'}}const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;a.target='_blank';a.rel='noopener';a.style.display='none';document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),1000);setTimeout(()=>URL.revokeObjectURL(url),120000);return 'downloaded';
  }
  window.DreamHousePDF={preview(kind,items,pageNo=1,totalPages=1){return drawPage(kind,items,pageNo,totalPages)},async export(kind,items,filename,style='details'){if(!Array.isArray(items)||!items.length)throw new Error('لا توجد بيانات للتصدير');if(kind==='clients'){await prepareMedia([]);const groups=[];for(let i=0;i<items.length;i+=3)groups.push(items.slice(i,i+3));const jpegs=groups.map((g,i)=>drawPage('clients',g,i+1,groups.length).toDataURL('image/jpeg',.88));const blob=addPdf(jpegs),file=new File([blob],filename,{type:'application/pdf'});if(navigator.share&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:filename});return 'shared'}catch(e){if(e?.name==='AbortError')return 'cancelled'}}const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;a.target='_blank';a.rel='noopener';a.style.display='none';document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),1000);setTimeout(()=>URL.revokeObjectURL(url),120000);return 'downloaded'}return style==='social'?exportSocialFlyers(items,filename):exportPremiumProperties(items,filename)}};
})();
