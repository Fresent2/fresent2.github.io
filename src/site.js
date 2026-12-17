(()=>{
  'use strict';
  const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
  const en=document.documentElement.lang==='en';
  const root=document.documentElement;
  const toggle=$('#theme');
  if(toggle){
    toggle.setAttribute('aria-pressed',String(root.dataset.theme==='dark'));
    toggle.addEventListener('click',()=>{
      const dark=root.dataset.theme!=='dark';
      root.dataset.theme=dark?'dark':'light';
      toggle.setAttribute('aria-pressed',String(dark));
      try{localStorage.setItem('collection-theme',root.dataset.theme)}catch{}
    });
  }
  const menu=$('#hamburger'),nav=$('#menu');
  const openMenu=show=>{
    menu.setAttribute('aria-expanded',String(show));
    nav.classList.toggle('open',show);
  };
  menu?.addEventListener('click',()=>openMenu(!nav.classList.contains('open')));
  document.addEventListener('click',e=>{if(menu&&!menu.contains(e.target))openMenu(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && nav?.classList.contains('open')){openMenu(false);menu.focus()}
  });
  const dialog=$('#citation');
  if(dialog){
    const message=dialog.querySelector('.message'),pre=dialog.querySelector('pre');
    for(const button of all('[data-citation]'))button.addEventListener('click',()=>{
      pre.textContent=button.dataset.citation;
      dialog.querySelector('.cite-name').textContent=button.dataset.title;
      dialog.querySelector('[data-bib]').href=button.dataset.url+'citation.bib';
      message.textContent='';
      dialog.showModal();
    });
    dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.closest('[data-close]'))dialog.close()});
    dialog.querySelector('[data-copy]').addEventListener('click',async()=>{
      try{
        await navigator.clipboard.writeText(pre.textContent);
        message.textContent=en?'BibTeX copied.':'已复制 BibTeX。';
      }catch{
        const range=document.createRange();
        range.selectNodeContents(pre);
        const sel=getSelection();
        sel.removeAllRanges();sel.addRange(range);
        message.textContent=en?'BibTeX selected. Use your copy shortcut.':'已选中书目，请按复制快捷键。';
      }
    });
  }
  const input=$('#query');
  if(input){
    const topic=$('#topic-select'),results=$('#results'),tabs=all('[data-topic]'),sort=$('#sort'),expand=$('#expand');
    const rows=all('[data-index]'),status=$('#counter'),empty=$('.empty');
    const url=new URL(location.href);
    const params=url.searchParams;
    const normalize=str=>str.normalize('NFKC').toLowerCase().replace(/[–—−‐‑-]/g,' ').replace(/[’‘]/g,"'").trim();
    const index=new Map(rows.map(x=>[x,normalize(x.dataset.index)]));
    const initialTopic=params.get('topic');
    let current=tabs.some(t=>t.dataset.topic===initialTopic)?initialTopic:'all';
    let full=params.get('show')==='all';
    const limit=6;
    if(params.has('q'))input.value=params.get('q');
    if(sort && ['old','title','new'].includes(params.get('sort')))sort.value=params.get('sort');
    function updateUrl(){
      for(const [key,v] of Object.entries({topic:current==='all'?'':current,q:input.value.trim(),sort:sort&&sort.value!=='new'?sort.value:'',show:full?'all':''})){
        if(v)params.set(key,v);else params.delete(key);
      }
      url.hash=location.hash;
      try{history.replaceState(null,'',url)}catch{}
      if(results){
        const lang=new URL($('.language').href);
        lang.search=url.search;
        lang.hash=location.hash;
        $('.language').href=lang.href;
      }
    }
    function update(save=true){
      const terms=normalize(input.value).split(/\s+/).filter(Boolean);
      const matched=rows.filter(el=>(current==='all'||current===el.dataset.group)&&terms.every(t=>index.get(el).includes(t)));
      const collapse=results&&!terms.length&&current==='all'&&matched.length>limit;
      const visible=new Set(collapse&&!full?matched.slice(0,limit):matched);
      for(const el of rows)el.hidden=!visible.has(el);
      for(const section of all('.book-section'))section.hidden=!section.querySelector('li:not([hidden])');
      status.textContent=matched.length;
      empty.hidden=matched.length>0;
      if(topic)topic.value=current;
      for(const button of tabs)button.setAttribute('aria-pressed',String(current===button.dataset.topic));
      if(expand){
        expand.parentElement.hidden=!collapse;
        expand.setAttribute('aria-expanded',String(full));
        expand.firstChild.nodeValue=full?(en?'Show fewer':'收起列表'):(en?'Show all '+rows.length+' preprints':'展开全部 '+rows.length+' 篇预印本');
      }
      if(save)updateUrl();
    }
    function reorder(){
      rows.sort((a,b)=>{
        if(sort.value==='title')return a.querySelector('h3').textContent.localeCompare(b.querySelector('h3').textContent);
        return (sort.value==='old'?1:-1)*a.querySelector('time').dateTime.localeCompare(b.querySelector('time').dateTime);
      });
      results.append(...rows);
    }
    if(sort&&sort.value!=='new')reorder();
    input.addEventListener('input',()=>update());
    topic?.addEventListener('change',()=>{current=topic.value;update()});
    sort?.addEventListener('change',()=>{reorder();update()});
    for(const t of tabs)t.addEventListener('click',()=>{current=t.dataset.topic;update()});
    expand?.addEventListener('click',()=>{
      full=!full;update();
      if(!full)$('#papers').scrollIntoView({block:'start'});
    });
    $('[data-reset]').addEventListener('click',()=>{input.value='';current='all';update();input.focus()});
    document.addEventListener('keydown',e=>{
      if(e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!dialog?.open&&!e.target.closest('input,select,textarea')){
        e.preventDefault();input.focus();input.select();
      }
    });
    update(Boolean(results));
  }
  if($('.home')){
    const items=all('[data-nav]');
    function syncNav(){
      let active='home';
      for(const a of items)if(document.getElementById(a.dataset.nav).getBoundingClientRect().top<135)active=a.dataset.nav;
      if(Math.ceil(window.scrollY+innerHeight)>=root.scrollHeight-3)active='projects';
      for(const a of items){
        if(a.dataset.nav===active)a.setAttribute('aria-current','location');
        else a.removeAttribute('aria-current');
      }
    }
    window.addEventListener('scroll',syncNav,{passive:true});
    syncNav();
  }
})();
