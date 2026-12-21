(function(){
  const lb=document.getElementById('lb');
  if(!lb) return;
  const frame=lb.querySelector('.lb__frame');
  const img=document.getElementById('lbImg');
  const mosaicEl=document.getElementById('lbMosaic');
  const thumbs=document.getElementById('lbThumbs');
  const underlay=document.getElementById('lbUnderlay');
  const closeBtn=document.getElementById('lbClose');
  const prevBtn=document.getElementById('lbPrev');
  const nextBtn=document.getElementById('lbNext');
  const handoffPrev=document.getElementById('lbHandoffPrev');
  const handoffNext=document.getElementById('lbHandoffNext');
  const handoffPrevTitle=document.getElementById('lbHandoffPrevTitle');
  const handoffNextTitle=document.getElementById('lbHandoffNextTitle');
  let allItems=[];
  let index=0;
  let opener=null;
  let closeTimer;
  let zoomed=false;
  function parseTiles(el){
    if(!el.dataset.tiles) return null;
    try{ return JSON.parse(el.dataset.tiles); }catch(e){ return null; }
  }
  function pinToItem(el, sectionId, sectionTitle){
    const tiles=el.dataset.mosaic==='1'?parseTiles(el):null;
    return {
      pin:el,
      src:el.dataset.full,
      thumb:el.dataset.thumb,
      square:el.classList.contains('pin--year-modest'),
      title:el.dataset.title,
      mosaicRatio:el.dataset.mosaicRatio || '1',
      mosaicColumns:el.querySelector('.pin-mosaic')?.style.getPropertyValue('--mosaic-cols') || '2',
      screen:el.dataset.screen==='1' && !el.closest('.loyalty-banners'),
      trimmedScreen:el.dataset.trimEdge==='1',
      continuousScreen:sectionId==='year_results' && el.dataset.screen==='1',
      cutout:el.dataset.alpha==='1' && el.dataset.screen!=='1' && /\.png(?:\?|$)/i.test(el.dataset.full),
      mosaic:!!tiles,
      partnerMosaic:el.dataset.mosaicLayout==='partner',
      tiles:tiles,
      sectionId:sectionId,
      sectionTitle:sectionTitle
    };
  }

  function buildCatalog(){
    const out=[];
    document.querySelectorAll('section.project,[data-lightbox-gallery]').forEach(function(sec){
      const sectionId=sec.id||'';
      const titleEl=sec.querySelector('.ph h2');
      const sectionTitle=titleEl?titleEl.innerText.replace(/\s+/g,' ').trim():'';
      Array.from(sec.querySelectorAll('.pin')).forEach(function(el){
        const group=el.closest('[data-lightbox-section]');
        const item=pinToItem(el, group?.dataset.lightboxSection || sectionId, group?.dataset.lightboxSection || sectionTitle);
        if(!el.hasAttribute('aria-label')) el.setAttribute('aria-label', 'Открыть кадр: '+sectionTitle+', '+(out.length+1));
        out.push(item);
      });
    });
    return out;
  }

  function handoffLabel(title){
    let t=(title||'').replace(/\s+/g,' ').trim();
    if(!t) return '';
    if(t.indexOf('Раздел')!==0) t='Раздел – '+t;
    if(t.indexOf('\n')===-1){
      const m=t.match(/^(Раздел – \S+)\s+(.+)$/);
      if(m && (m[1].length+1+m[2].length)>22) t=m[1]+'\n'+m[2];
    }
    return t;
  }

  function setHandoff(button, label, title, section, direction){
    const text=section ? handoffLabel(section) : '';
    if(title.textContent===text) return;
    button.classList.toggle('is-handoff',!!text);
    button.classList.toggle('is-handoff-armed',!!text && button.matches(':hover'));
    button.setAttribute('aria-label',section ? direction+', раздел '+section : direction);
    label.setAttribute('aria-hidden',String(!text));
    title.textContent=text;
  }

  function updateHandoffPreview(){
    const current=allItems[index];
    const previous=allItems[(index-1+allItems.length)%allItems.length];
    const next=allItems[(index+1)%allItems.length];
    setHandoff(prevBtn,handoffPrev,handoffPrevTitle,previous.sectionId!==current.sectionId?previous.sectionTitle:'','Назад');
    setHandoff(nextBtn,handoffNext,handoffNextTitle,next.sectionId!==current.sectionId?next.sectionTitle:'','Вперёд');
  }

  function makeThumb(item, itemIndex, duplicate){
    const button=document.createElement('button');
    button.type='button';
    button.className='lb__thumb';
    button.classList.toggle('is-screen',item.screen);
    button.classList.toggle('is-square',item.square);
    button.classList.toggle('is-cutout',item.cutout);
    button.classList.toggle('is-trimmed-screen',item.trimmedScreen);
    button.classList.toggle('is-continuous-screen',item.continuousScreen);
    button.dataset.index=String(itemIndex);
    button.setAttribute('aria-label', (item.title || item.sectionTitle)+', кадр '+(itemIndex+1)+' из '+allItems.length);
    if(duplicate){
      button.tabIndex=-1;
      button.setAttribute('aria-hidden','true');
    }
    const preview=new Image();
    preview.src=item.thumb;
    preview.alt='';
    button.append(preview);
    button.addEventListener('click', function(){ show(itemIndex); });
    return button;
  }

  function buildThumbs(){
    const buffer=Math.min(8,allItems.length);
    const previous=allItems.slice(-buffer).map(function(item, i){
      return makeThumb(item,allItems.length-buffer+i,true);
    });
    const main=allItems.map(function(item, i){ return makeThumb(item,i,false); });
    const following=allItems.slice(0,buffer).map(function(item, i){ return makeThumb(item,i,true); });
    thumbs.replaceChildren(...previous,...main,...following);
  }

  function renderThumbs(){
    thumbs.querySelectorAll('button').forEach(function(button){
      const active=Number(button.dataset.index)===index;
      button.classList.toggle('is-active',active);
      if(button.tabIndex!==-1) button.setAttribute('aria-current',String(active));
    });
    const active=thumbs.querySelector('.is-active:not([aria-hidden])');
    if(active) thumbs.scrollLeft=active.offsetLeft+(active.offsetWidth-thumbs.clientWidth)/2;
  }

  function renderMosaic(tiles){
    const grid=document.createElement('div');
    grid.className='mosaic-grid';
    for(let i=0;i<tiles.length;i+=2){
      const row=document.createElement('div');
      row.className='mosaic-row';
      for(const t of tiles.slice(i,i+2)){
        const tile=document.createElement('span');
        tile.className='mosaic-tile';
        tile.dataset.ratio=t.ratio || 1;
        const im=document.createElement('img');
        im.src=t.src; im.alt=t.alt || ''; im.decoding='async';
        tile.append(im);
        row.append(tile);
      }
      grid.append(row);
    }
    mosaicEl.replaceChildren(grid);
    layoutMosaic(false);
  }

  function layoutMosaic(enlarged){
    const grid=mosaicEl.querySelector('.mosaic-grid');
    if(!grid) return;
    const rows=[...grid.children];
    const gap=4;
    const ratios=rows.map(row=>[...row.children].map(tile=>Number(tile.dataset.ratio)));
    const sums=ratios.map(row=>row.reduce((a,b)=>a+b,0));
    const heightFactor=sums.reduce((a,b)=>a+1/b,0);
    const gapHeight=gap*(rows.length-1)-ratios.reduce((a,row,i)=>a+gap*(row.length-1)/sums[i],0);
    const fitWidth=Math.max(1,Math.min(mosaicEl.clientWidth,(mosaicEl.clientHeight-gapHeight)/heightFactor));
    const scale=enlarged?2:1;
    grid.style.width=fitWidth*scale+'px';
    grid.style.gap=gap*scale+'px';
    rows.forEach((row,i)=>{
      const h=(fitWidth-gap*(ratios[i].length-1))/sums[i]*scale;
      row.style.height=h+'px';
      row.style.gap=gap*scale+'px';
      [...row.children].forEach((tile,j)=>{tile.style.width=h*ratios[i][j]+'px';tile.style.height=h+'px';});
    });
    mosaicEl.scrollTo(enlarged?(mosaicEl.scrollWidth-mosaicEl.clientWidth)/2:0,enlarged?(mosaicEl.scrollHeight-mosaicEl.clientHeight)/2:0);
  }

  function renderUnderlay(){
    const previews=allItems.slice(0,4).map(function(item){ return item.thumb || item.src; });
    const photoMosaic=allItems.find(function(item){ return item.mosaic; });
    photoMosaic?.tiles.slice(0,8).forEach(function(tile){ previews.push(tile.thumb || tile.src); });
    const cells=previews.map(function(src){
      const cell=document.createElement('div');
      cell.className='lb__underlay-pin';
      const preview=new Image();
      preview.src=src;
      preview.alt='';
      cell.append(preview);
      return cell;
    });
    underlay.replaceChildren(...cells);
  }

  function syncNavY(){
    if(!frame || !lb.classList.contains('is-open')) return;
    const r=frame.getBoundingClientRect();
    // Figma: next center y=378 with image top=28 h=756 → ratio 350/756
    const mid=r.top + r.height * (350 / 756);
    lb.style.setProperty('--lb-nav-y', mid + 'px');
  }

  function setZoom(enabled){
    if(lb.classList.contains('is-mosaic')){
      zoomed=enabled;
      layoutMosaic(zoomed);
      return;
    }
    zoomed=enabled && img.naturalWidth>0;
    frame.classList.toggle('is-zoomed',zoomed);
    img.style.width='';
    img.style.height='';
    if(!zoomed){
      frame.scrollTo(0,0);
      return;
    }
    const fit=Math.min(frame.clientWidth/img.naturalWidth,frame.clientHeight/img.naturalHeight,1);
    img.style.width=img.naturalWidth*fit*2+'px';
    img.style.height=img.naturalHeight*fit*2+'px';
    frame.scrollTo((frame.scrollWidth-frame.clientWidth)/2,(frame.scrollHeight-frame.clientHeight)/2);
  }

  function show(i){
    if(!allItems.length) return;
    index=(i+allItems.length)%allItems.length;
    const it=allItems[index];
    setZoom(false);
    lb.classList.toggle('is-phone',it.screen);
    lb.classList.toggle('is-square',it.square);
    lb.classList.toggle('is-cutout',it.cutout);
    lb.classList.toggle('is-trimmed-screen',it.trimmedScreen);
    lb.classList.toggle('is-continuous-screen',it.continuousScreen);
    mosaicEl.classList.toggle('partner-mini-grid',it.partnerMosaic);
    if(it.mosaic && it.tiles && it.tiles.length){
      lb.classList.add('is-mosaic');
      if(mosaicEl){ mosaicEl.hidden=false; }
      img.removeAttribute('src');
      img.alt='';
      mosaicEl.style.setProperty('--mosaic-cols',it.mosaicColumns);
      mosaicEl.style.setProperty('--mosaic-ratio',it.mosaicRatio);
      renderMosaic(it.tiles);
    }else{
      lb.classList.remove('is-mosaic');
      if(mosaicEl){ mosaicEl.hidden=true; mosaicEl.innerHTML=''; }
      img.src=it.src;
      img.alt=it.title || it.sectionTitle+', кадр '+(index+1);
    }
    renderThumbs();
    updateHandoffPreview();
    requestAnimationFrame(function(){
      syncNavY();
      requestAnimationFrame(syncNavY);
    });
  }

  function openFromPin(pin, trigger=pin){
    const selected=allItems.findIndex(function(item){ return item.pin===pin; });
    if(selected<0) return;
    clearTimeout(closeTimer);
    opener=trigger;
    lb.hidden=false;
    lb.inert=false;
    lb.classList.add('is-open');
    document.body.classList.add('lb-open');
    if(!thumbs.childElementCount) buildThumbs();
    if(!underlay.childElementCount) renderUnderlay();
    show(selected);
    closeBtn.focus({preventScroll:true});
  }

  function close(){
    lb.classList.remove('is-open');
    setZoom(false);
    lb.inert=true;
    document.body.classList.remove('lb-open');
    opener?.focus({preventScroll:true});
    closeTimer=setTimeout(function(){
      lb.hidden=true;
      lb.classList.remove('is-mosaic');
      img.removeAttribute('src');
      mosaicEl.hidden=true;
      mosaicEl.replaceChildren();
    },320);
  }

  function step(d){
    if(!allItems.length) return;
    const nextIndex=(index+d+allItems.length)%allItems.length;
    show(nextIndex);
  }

  document.addEventListener('click', function(e){
    const pin=e.target.closest('.pin[data-full]');
    if(pin){ e.preventDefault(); openFromPin(pin); }
  });
  document.addEventListener('lightbox:open', function(e){
    openFromPin(e.target,e.detail);
  });
  frame.addEventListener('dblclick',function(){
    setZoom(!zoomed);
  });
  closeBtn.addEventListener('click', function(e){ e.stopPropagation(); close(); });
  prevBtn.addEventListener('click', function(e){ e.stopPropagation(); step(-1); });
  nextBtn.addEventListener('click', function(e){ e.stopPropagation(); step(1); });
  [prevBtn,nextBtn].forEach(function(button){
    button.addEventListener('pointerleave',function(){
      button.classList.remove('is-handoff-armed');
    });
  });
  lb.addEventListener('click', function(e){
    if(
      e.target===lb ||
      e.target.classList.contains('lb__board') ||
      e.target.classList.contains('lb__backdrop') ||
      e.target.classList.contains('lb__content') ||
      e.target.classList.contains('lb__underlay')
    ) close();
  });
  document.addEventListener('keydown', function(e){
    if(e.key==='Escape'){
      if(!lb.hidden && lb.classList.contains('is-open')) close();
      return;
    }
    if(lb.hidden || !lb.classList.contains('is-open')) return;
    if(e.key==='+' || e.key==='=' || e.key==='-'){
      e.preventDefault();
      setZoom(e.key!=='-');
    }else if(e.key==='Tab'){
      const controls=Array.from(lb.querySelectorAll('button:not([tabindex="-1"])'));
      const first=controls[0];
      const last=controls[controls.length-1];
      if(e.shiftKey && document.activeElement===first){
        e.preventDefault();
        last.focus();
      }else if(!e.shiftKey && document.activeElement===last){
        e.preventDefault();
        first.focus();
      }
    }else if(e.key==='ArrowLeft' || e.key==='ArrowRight'){
      e.preventDefault();
      step(e.key==='ArrowLeft'?-1:1);
    }
  });
  allItems=buildCatalog();
  window.addEventListener('resize',function(){
    if(!lb.classList.contains('is-open')) return;
    syncNavY();
    renderThumbs();
    if(lb.classList.contains('is-mosaic')) layoutMosaic(zoomed);
    else if(zoomed) setZoom(true);
  });
})();
