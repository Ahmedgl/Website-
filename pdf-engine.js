/* DREAM HOUSE — clear corporate PDF renderer */
(function(){
  'use strict';
  const A4W=1200,A4H=1697,M=56;
  const C={primary:'#24352B',secondary:'#315B3D',accent:'#315B3D',navy:'#24352B',slate:'#F7F5EC',plum:'#DCE3C9',border:'#DCE3C9',graphite:'#24352B',muted:'#315B3D',blue:'#315B3D',violet:'#315B3D',coral:'#315B3D',amber:'#DCE3C9',soft:'#DCE3C9',softV:'#DCE3C9',softB:'#F7F5EC',softN:'#F7F5EC',white:'#FFFFFF',ink:'#24352B'};
  const money=n=>new Intl.NumberFormat('ar-EG').format(Number(n||0))+' ج.م';
  const clean=v=>String(v??'').replace(/\s+/g,' ').trim();
  const has=v=>{const s=clean(v);return s!==''&&s!=='—'&&s!=='undefined'&&s!=='null'};
  const hasNonZero=v=>has(v)&&!/^0(?:\.0+)?$/.test(clean(v));
  function roundRect(ctx,x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
  function wrap(ctx,text,maxWidth,font){text=clean(text);if(!text)return [''];ctx.font=font;const words=text.split(' '),lines=[];let line='';for(const word of words){const t=line?line+' '+word:word;if(ctx.measureText(t).width<=maxWidth)line=t;else{if(line)lines.push(line);line=word}}if(line)lines.push(line);return lines.length?lines:[''];}
  function rtl(ctx,text,x,y,w,size,color,weight='500',maxLines=2){ctx.font=`${weight} ${size}px Cairo, Arial, sans-serif`;ctx.fillStyle=color;ctx.direction='rtl';ctx.textAlign='right';ctx.textBaseline='top';const lines=wrap(ctx,text,w,ctx.font).slice(0,maxLines);const lh=Math.round(size*1.45);lines.forEach((l,i)=>ctx.fillText(l,x,y+i*lh));return lines.length*lh;}
  function ltr(ctx,text,x,y,size,color,weight='500'){ctx.font=`${weight} ${size}px Inter, Arial, sans-serif`;ctx.fillStyle=color;ctx.direction='ltr';ctx.textAlign='left';ctx.textBaseline='top';ctx.fillText(clean(text),x,y);}
  function drawBrandMark(ctx,cx,cy,r){
    // Geometric DREAM HOUSE monogram, matching dream-house-mark.svg.
    ctx.save();
    const size=r*2, x=cx-r, y=cy-r, radius=r*.28;
    const g=ctx.createLinearGradient(x,y,x+size,y+size);g.addColorStop(0,'#536D43');g.addColorStop(1,'#18291F');
    roundRect(ctx,x,y,size,size,radius);ctx.fillStyle=g;ctx.fill();
    ctx.lineWidth=Math.max(1,r*.035);ctx.strokeStyle='rgba(220,230,209,.72)';roundRect(ctx,x+r*.12,y+r*.12,size-r*.24,size-r*.24,radius*.72);ctx.stroke();
    ctx.strokeStyle='#DCE6D1';ctx.lineWidth=Math.max(2,r*.09);ctx.lineJoin='miter';ctx.lineCap='square';
    ctx.beginPath();ctx.moveTo(cx-r*.48,cy-r*.43);ctx.lineTo(cx-r*.17,cy-r*.43);ctx.bezierCurveTo(cx+r*.22,cy-r*.43,cx+r*.38,cy-r*.23,cx+r*.38,cy);ctx.bezierCurveTo(cx+r*.38,cy+r*.25,cx+r*.20,cy+r*.43,cx-r*.17,cy+r*.43);ctx.lineTo(cx-r*.48,cy+r*.43);ctx.closePath();ctx.stroke();
    ctx.beginPath();ctx.moveTo(cx-r*.02,cy-r*.43);ctx.lineTo(cx-r*.02,cy+r*.43);ctx.moveTo(cx-r*.02,cy);ctx.lineTo(cx+r*.48,cy);ctx.moveTo(cx+r*.48,cy-r*.43);ctx.lineTo(cx+r*.48,cy+r*.43);ctx.stroke();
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
  const palette={أراضي:{accent:'#315B3D',soft:'#DCE3C9',badge:'أرض'},شقق:{accent:'#315B3D',soft:'#DCE3C9',badge:'شقة'},عمارات:{accent:'#315B3D',soft:'#DCE3C9',badge:'عمارة'},أخرى:{accent:'#24352B',soft:'#DCE3C9',badge:'عقار'}};
  function drawField(ctx,f,x,y,w,h,palette={accent:'#A9B99A',soft:'#405A43',line:'#70866A'}){
    ctx.fillStyle=palette.soft||'#405A43';roundRect(ctx,x,y,w,h,10);ctx.fill();
    ctx.strokeStyle=palette.line||'#70866A';ctx.lineWidth=1;roundRect(ctx,x,y,w,h,10);ctx.stroke();
    ctx.fillStyle=palette.accent||'#A9B99A';ctx.fillRect(x+w-4,y+7,3,h-14);
    rtl(ctx,f[0],x+w-14,y+6,w-28,10,'#DCE6D1','700',1);
    rtl(ctx,f[1],x+w-14,y+22,w-28,13,'#FFFFFF','700',2);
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
    const v=derived(raw),g=groupOf(v),ink='#F7F7EC',muted='#DCE6D1',gold='#A9B99A',paper='#2B4330',line='#70866A';
    ctx.save();
    ctx.shadowColor='rgba(54,42,23,.10)';ctx.shadowBlur=16;ctx.shadowOffsetY=5;
    ctx.fillStyle=paper;roundRect(ctx,x,y,w,h,19);ctx.fill();ctx.shadowColor='transparent';
    ctx.strokeStyle='#70866A';ctx.lineWidth=2;roundRect(ctx,x,y,w,h,19);ctx.stroke();
    // Dramatic editorial title strip.
    ctx.save();roundRect(ctx,x+2,y+2,w-4,70,17);ctx.clip();
    const hg=ctx.createLinearGradient(x,y,x+w,y+70);hg.addColorStop(0,'#18291F');hg.addColorStop(.65,'#2B4933');hg.addColorStop(1,'#405A43');
    ctx.fillStyle=hg;ctx.fillRect(x,y,w,72);ctx.restore();
    rtl(ctx,v.title||v.type||'عقار',x+w-22,y+17,w*.68,22,'#FFFFFF','800',1);
    rtl(ctx,`DH / ${v.id||idx+1}`,x+w-22,y+45,170,10,'#DCE3C9','700',1);
    const area=clean(v.area||v.location||'');
    ctx.fillStyle='rgba(220,230,209,.16)';roundRect(ctx,x+15,y+18,Math.min(w*.28,175),34,17);ctx.fill();
    ctx.font='700 12px Cairo,Arial';ctx.fillStyle='#F7F5EC';ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction='rtl';ctx.fillText(area||'الفيوم',x+15+Math.min(w*.28,175)/2,y+35,Math.min(w*.28,175)-12);
    // Price panel with a broad ochre brush accent.
    const py=y+82;
    ctx.save();ctx.translate(x+18,py+42);ctx.rotate(-.035);ctx.fillStyle='#536D43';ctx.beginPath();ctx.moveTo(-3,-20);ctx.lineTo(w-52,-28);ctx.lineTo(w-40,-8);ctx.lineTo(w-68,13);ctx.lineTo(12,20);ctx.lineTo(-10,5);ctx.closePath();ctx.fill();ctx.restore();
    rtl(ctx,v.priceText||money(v.price),x+w-25,py+4,w-52,27,'#FFFFFF','800',1);
    const unit=has(v.size)&&Number(v.size)>0?`${new Intl.NumberFormat('ar-EG').format(Number(v.price||0)/Number(v.size))} جنيه/م²`:'';
    if(unit)rtl(ctx,unit,x+w-26,py+37,w-54,11,'#DCE6D1','700',1);
    if(has(v.status))rtl(ctx,v.status,x+25,py+40,w*.28,11,'#F7F7EC','600',1);
    let yy=y+151;
    const address=has(v.address)?v.address:(has(v.location)?v.location:'');
    if(has(address)){
      rtl(ctx,`العنوان  /  ${address}`,x+w-22,yy,w-44,12,'#F7F7EC','700',2);
      ctx.strokeStyle=line;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+18,yy+31);ctx.lineTo(x+w-18,yy+31);ctx.stroke();yy+=40;
    }
    const facts=[];
    if(has(v.floor))facts.push(['الدور',v.floor]);
    if(has(v.size))facts.push(['المساحة',`${v.size} م²`]);
    if(hasNonZero(v.rooms))facts.push(['الغرف',v.rooms]);
    if(hasNonZero(v.baths))facts.push(['الحمامات',v.baths]);
    if(g==='عمارات'&&has(v.floors||v.floor))facts.push(['عدد الأدوار',v.floors||v.floor]);
    if(has(v.finish))facts.push(['التشطيب',v.finish]);
    if(has(v.license||v.apartmentLegal||v.buildingLicense))facts.push(['الترخيص',v.license||v.apartmentLegal||v.buildingLicense]);
    if(has(v.elevator||v.buildingElevator))facts.push(['الأسانسير',v.elevator||v.buildingElevator]);
    const visible=facts.slice(0,4),rowH=36,colGap=10,colW=(w-42)/2;
    visible.forEach((f,j)=>{
      const row=Math.floor(j/2),col=j%2,fx=x+14+col*(colW+colGap),fy=yy+row*rowH;
      ctx.fillStyle='#405A43';roundRect(ctx,fx,fy,colW,rowH-4,8);ctx.fill();
      ctx.fillStyle=gold;ctx.fillRect(fx+colW-4,fy+7,3,rowH-18);
      rtl(ctx,`${f[0]}  ${f[1]}`,fx+colW-12,fy+9,colW-24,11,'#F7F7EC','700',1);
    });
    const photo=mediaCache.get(v.imageData),sketch=mediaCache.get(v.sketchData);
    if(photo||sketch){
      const mediaY=y+h-300,mediaH=190,mediaW=(w-58)/2;
      if(photo&&sketch){cropImage(ctx,photo,x+20,mediaY,mediaW,mediaH);rtl(ctx,'صورة العقار',x+20+mediaW-8,mediaY+mediaH+5,mediaW-16,9,'#DCE6D1','600',1);cropImage(ctx,sketch,x+38+mediaW,mediaY,mediaW,mediaH);rtl(ctx,'الكروكي / المخطط',x+w-28,mediaY+mediaH+5,mediaW-16,9,'#DCE6D1','600',1)}
      else if(photo){cropImage(ctx,photo,x+20,mediaY,w-40,mediaH);rtl(ctx,'صورة العقار',x+w-28,mediaY+mediaH+5,w-56,9,'#DCE6D1','600',1)}
      else if(sketch){cropImage(ctx,sketch,x+20,mediaY,w-40,mediaH);rtl(ctx,'الكروكي / المخطط',x+w-28,mediaY+mediaH+5,w-56,9,'#DCE6D1','600',1)}
    }
    if(has(v.desc)){
      const dy=y+h-(photo||sketch?42:65);
      ctx.strokeStyle=line;ctx.beginPath();ctx.moveTo(x+18,dy-8);ctx.lineTo(x+w-18,dy-8);ctx.stroke();
      rtl(ctx,v.desc,x+w-20,dy,w-40,10,'#DCE6D1','500',2);
    }
    ctx.restore();
  }
  let villaImage=null;
  if(typeof Image!=='undefined'){villaImage=new Image();villaImage.src='dream-house-villa-banner.jpg';}

  function drawPage(kind,items,pageNo,totalPages){
    const c=document.createElement('canvas');c.width=A4W;c.height=A4H;const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=true;
    const ink='#F7F7EC',gold='#A9B99A',gold2='#DCE6D1',paper='#1D2B20',white='#2B4330',green='#18291F',line='#70866A';
    ctx.fillStyle='#1D2B20';ctx.fillRect(0,0,A4W,A4H);
    // Full-bleed deep olive canvas with a restrained sage frame.
    ctx.strokeStyle='#A9B99A';ctx.lineWidth=2;roundRect(ctx,28,28,A4W-56,A4H-56,24);ctx.stroke();
    // Top brand rail.
    ctx.fillStyle='#263D2B';roundRect(ctx,76,64,A4W-152,188,26);ctx.fill();
    ctx.fillStyle='#A9B99A';ctx.fillRect(76,64,12,188);
    drawBrandMark(ctx,190,158,54);
    ctx.font='900 53px Inter,Arial,sans-serif';ctx.fillStyle='#F7F5EC';ctx.textAlign='right';ctx.fillText('DREAM HOUSE',A4W-130,130);
    ctx.font='700 18px Inter,Arial,sans-serif';ctx.fillStyle='#DCE6D1';ctx.fillText('REAL ESTATE  /  FAYOUM',A4W-130,174);
    ctx.font='700 20px Cairo,Arial,sans-serif';ctx.fillStyle='#F7F5EC';ctx.fillText('ENGINEER AHMED GALAL   ·   01035032020   ·   01005222621',A4W-130,215);
    // Gold painterly swipe and editorial title.
    ctx.save();ctx.translate(120,300);ctx.rotate(-.035);ctx.fillStyle='#536D43';ctx.beginPath();ctx.moveTo(0,12);ctx.lineTo(820,-4);ctx.lineTo(1040,7);ctx.lineTo(1018,28);ctx.lineTo(500,40);ctx.lineTo(120,31);ctx.closePath();ctx.fill();ctx.restore();
    ctx.font='900 54px Inter,Arial,sans-serif';ctx.fillStyle=ink;ctx.textAlign='right';ctx.textBaseline='top';ctx.fillText(kind==='clients'?'CLIENT PORTFOLIO':'PROPERTY COLLECTION',A4W-112,284);
    ctx.font='700 21px Cairo,Arial,sans-serif';ctx.fillStyle='#F7F7EC';ctx.fillText(kind==='clients'?'ملف العملاء والطلبات':'مجموعة مختارة من العروض العقارية',A4W-112,350);
    ctx.font='600 14px Cairo,Arial,sans-serif';ctx.fillStyle='#DCE6D1';ctx.textAlign='left';ctx.fillText(`${new Date().toLocaleDateString('ar-EG')}   /   ${pageNo} — ${totalPages}`,100,365);
    const top=410;
    if(kind==='clients'){
      const y=top,w=A4W-2*M-56,h=A4H-570;ctx.fillStyle='#2B4330';roundRect(ctx,M+28,y,w,h,22);ctx.fill();ctx.strokeStyle='#70866A';ctx.lineWidth=2;ctx.stroke();
      items.forEach((x,i)=>{const yy=y+25+i*300;if(yy+270>y+h)return;rtl(ctx,x.name||'عميل',A4W-M-60,yy,600,22,'#F4F5E9','800',1);const fs=[['الهاتف',x.phone],['الطلب',x.type],['الميزانية',money(x.budget)],['المنطقة',x.area||'كل الفيوم'],['الحالة',x.status],['ملاحظات',x.notes||'لا توجد ملاحظات']].filter(f=>has(f[1]));fs.forEach((f,j)=>drawField(ctx,f,M+58+(j%3)*((w-78)/3+9),yy+48+Math.floor(j/3)*82,(w-78)/3,68));});
    }else{
      const marginX=82,cardW=A4W-2*marginX,cardH=1640;
      const startY=top+2;
      items.slice(0,1).forEach((item,index)=>{
        const x=marginX,y=startY;
        drawCard(ctx,item,x,y,cardW,cardH,index+(pageNo-1));
      });
    }
    // Minimal dark footer band.
    const fy=A4H-92;ctx.fillStyle=green;roundRect(ctx,82,fy-10,A4W-164,58,13);ctx.fill();
    ctx.font='800 15px Inter,Arial,sans-serif';ctx.fillStyle='#DCE6D1';ctx.textAlign='center';ctx.textBaseline='top';ctx.fillText('DREAM HOUSE   /   REAL ESTATE   /   FAYOUM',A4W/2,fy+1);
    ctx.font='600 12px Cairo,Arial,sans-serif';ctx.fillStyle='#A9B99A';ctx.fillText('Engineer Ahmed Galal   ·   01035032020   ·   01005222621',A4W/2,fy+24);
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
  const pdfPalettes=[{a:'#A9B99A',b:'#405A43',accent:'#A9B99A',deep:'#18291F',soft:'#405A43',line:'#70866A',ink:'#F7F7EC'}];
  function paletteForProperty(v){
    const key=String(v.id||v.title||v.type||'property');
    let hash=0;for(let i=0;i<key.length;i++)hash=(hash*31+key.charCodeAt(i))>>>0;
    return pdfPalettes[hash%pdfPalettes.length];
  }
  function premiumPropertyPage(raw,pageNo,totalPages,continued=false,offset=0){
    const v=derived(raw),g=groupOf(v),c=document.createElement('canvas');c.width=A4W;c.height=A4H;const ctx=c.getContext('2d');
    const pal=paletteForProperty(v),ink='#F7F7EC',muted='#DCE6D1',red='#A9B99A',coral='#536D43',paper='#1D2B20',line='#70866A',soft='#405A43';
    ctx.fillStyle=paper;ctx.fillRect(0,0,A4W,A4H);
    // Full-page olive and forest-green identity; no white paper background.
    ctx.fillStyle='#18291F';ctx.fillRect(0,0,A4W,300);
    ctx.fillStyle='#A9B99A';ctx.fillRect(0,296,A4W,4);
    drawBrandMark(ctx,A4W-150,142,67);
    ctx.fillStyle='#F7F7EC';ctx.font='900 74px Inter,Arial';ctx.textAlign='left';ctx.textBaseline='top';ctx.fillText('DREAM',84,48);ctx.fillText('HOUSE',84,128);
    ctx.fillStyle='#DCE6D1';ctx.font='800 19px Inter,Arial';ctx.fillText('REAL ESTATE  /  FAYOUM',90,226);
    ctx.fillStyle='#F7F7EC';ctx.font='700 18px Cairo,Arial';ctx.textAlign='right';ctx.direction='rtl';ctx.fillText('ENGINEER AHMED GALAL  ·  01035032020  ·  01005222621',A4W-82,263);
    // Property identity and asking price
    const title=clean(v.title||v.type||'عقار');rtl(ctx,title,A4W-86,330,A4W-172,36,'#FFFFFF','800',2);
    rtl(ctx,`${v.type||'عقار'}  ·  ${g}  ·  ${v.purpose||'—'}  ·  ${v.area||v.location||'الفيوم'}`,A4W-86,430,A4W-172,17,'#DCE6D1','600',2);
    ctx.fillStyle='#405A43';roundRect(ctx,82,490,A4W-164,116,20);ctx.fill();ctx.strokeStyle='#70866A';ctx.lineWidth=2;roundRect(ctx,82,490,A4W-164,116,20);ctx.stroke();
    rtl(ctx,'السعر المطلوب',A4W-112,512,400,15,'#DCE6D1','700',1);
    rtl(ctx,v.priceText||money(v.price),A4W-112,542,A4W-240,31,'#FFFFFF','800',1);
    rtl(ctx,`المساحة: ${has(v.sizeText)?v.sizeText:(has(v.size)?v.size+' م²':'غير محددة')}`,250,546,250,18,'#FFFFFF','700',1);
    let y=640;
    if(!continued){
      const photo=mediaCache.get(v.imageData),sketch=mediaCache.get(v.sketchData),gap=22,boxW=(A4W-164-gap)/2,mediaH=260;
      // Only render media that actually exists. One asset gets a full-width frame;
      // no empty placeholders, broken-image boxes, or wasted vertical space.
      if(photo&&sketch){
        const left=82,right=82+boxW+gap;
        ctx.fillStyle=soft;roundRect(ctx,left,y,boxW,mediaH,18);ctx.fill();ctx.strokeStyle=line;ctx.stroke();
        cropImage(ctx,photo,left+8,y+8,boxW-16,mediaH-16);
        rtl(ctx,'صورة العقار',left+boxW-12,y+mediaH+10,boxW-24,14,'#DCE6D1','700',1);
        ctx.fillStyle=soft;roundRect(ctx,right,y,boxW,mediaH,18);ctx.fill();ctx.strokeStyle=line;ctx.stroke();
        cropImage(ctx,sketch,right+8,y+8,boxW-16,mediaH-16);
        rtl(ctx,'الكروكي / المخطط',right+boxW-12,y+mediaH+10,boxW-24,14,'#DCE6D1','700',1);
        y+=mediaH+55;
      }else if(photo||sketch){
        const asset=photo||sketch,label=photo?'صورة العقار':'الكروكي / المخطط';
        ctx.fillStyle=soft;roundRect(ctx,82,y,A4W-164,mediaH,18);ctx.fill();ctx.strokeStyle=line;ctx.stroke();
        cropImage(ctx,asset,90,y+8,A4W-180,mediaH-16);
        rtl(ctx,label,A4W-94,y+mediaH+10,A4W-188,14,'#DCE6D1','700',1);
        y+=mediaH+55;
      }
    }
    const all=fields(v); // every known and custom field is retained
    const chunkSize=12,start=offset,subset=all.slice(start,start+chunkSize),cols=2,gap=14,fw=(A4W-164-gap)/2,fh=66;
    rtl(ctx,continued?'استكمال بيانات العقار':'تفاصيل ومواصفات العقار',A4W-84,y,A4W-168,22,'#F7F7EC','800',1);y+=44;
    subset.forEach((f,i)=>{const row=Math.floor(i/cols),col=i%cols,x=82+col*(fw+gap),fy=y+row*(fh+9);drawField(ctx,f,x,fy,fw,fh,{accent:pal.accent,soft:pal.soft,line:pal.line})});
    y+=Math.ceil(subset.length/cols)*(fh+9)+22;
    if(!continued && all.length>chunkSize){
      // Continuation is rendered as another full page, keeping every field readable.
    }
    const isLast=start+chunkSize>=all.length;
    if(isLast && has(v.desc)){
      const desc=clean(v.desc),maxW=A4W-220,font='500 17px Cairo,Arial,sans-serif';ctx.font=font;const lines=wrap(ctx,desc,maxW,font);const maxLines=Math.max(2,Math.floor((A4H-190-y)/27));
      if(y+65<A4H-145){ctx.strokeStyle=line;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(82,y);ctx.lineTo(A4W-82,y);ctx.stroke();rtl(ctx,'الوصف الكامل والملاحظات',A4W-90,y+18,maxW,18,'#A9B99A','800',1);lines.slice(0,maxLines).forEach((lineText,i)=>rtl(ctx,lineText,A4W-90,y+55+i*25,maxW,16,ink,'500',1));}
    }
    // contact footer
    ctx.fillStyle='#18291F';roundRect(ctx,82,A4H-100,A4W-164,54,14);ctx.fill();ctx.strokeStyle='#70866A';ctx.lineWidth=1;roundRect(ctx,82,A4H-100,A4W-164,54,14);ctx.stroke();ctx.font='700 15px Cairo,Arial';ctx.fillStyle='#FFF';ctx.textAlign='center';ctx.direction='rtl';ctx.textBaseline='middle';ctx.fillText(`DREAM HOUSE  ·  ${v.id||''}  ·  ${pageNo} / ${totalPages}  ·  01035032020  ·  01005222621`,A4W/2,A4H-73);
    return c;
  }
  async function exportPremiumProperties(items,filename){
    await prepareMedia(items);const pages=[];
    items.forEach(item=>{const n=fields(derived(item)).length;const count=Math.max(1,Math.ceil(n/12));for(let i=0;i<count;i++)pages.push({item,continued:i>0,offset:i*12})});
    const jpegs=[];for(let i=0;i<pages.length;i++){const c=premiumPropertyPage(pages[i].item,i+1,pages.length,pages[i].continued,pages[i].offset);jpegs.push(c.toDataURL('image/jpeg',.88));await new Promise(r=>setTimeout(r,0))}
    const blob=addPdf(jpegs),file=new File([blob],filename,{type:'application/pdf'});if(navigator.share&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:filename});return 'shared'}catch(e){if(e?.name==='AbortError')return 'cancelled'}}const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;a.target='_blank';a.rel='noopener';a.style.display='none';document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),1000);setTimeout(()=>URL.revokeObjectURL(url),120000);return 'downloaded';
  }
  window.DreamHousePDF={preview(kind,items,pageNo=1,totalPages=1){return drawPage(kind,items,pageNo,totalPages)},async export(kind,items,filename){if(!Array.isArray(items)||!items.length)throw new Error('لا توجد بيانات للتصدير');if(kind==='clients'){await prepareMedia([]);const groups=[];for(let i=0;i<items.length;i+=3)groups.push(items.slice(i,i+3));const jpegs=groups.map((g,i)=>drawPage('clients',g,i+1,groups.length).toDataURL('image/jpeg',.88));const blob=addPdf(jpegs),file=new File([blob],filename,{type:'application/pdf'});if(navigator.share&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:filename});return 'shared'}catch(e){if(e?.name==='AbortError')return 'cancelled'}}const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;a.target='_blank';a.rel='noopener';a.style.display='none';document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),1000);setTimeout(()=>URL.revokeObjectURL(url),120000);return 'downloaded'}return exportPremiumProperties(items,filename)}};
})();
