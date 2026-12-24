(() => {
  'use strict';

  const CONFIG = window.OBOOR_CONFIG || {};
  const API_URL = (CONFIG.supabaseUrl || '').trim().replace(/\/$/, '');
  const API_KEY = (CONFIG.supabasePublishableKey || CONFIG.supabaseAnonKey || '').trim();
  const API_HEADERS = () => ({apikey:API_KEY,...(API_KEY.startsWith('sb_publishable_') ? {} : {Authorization:'Bearer ' + API_KEY})});
  const LIVE = Boolean(API_URL && API_KEY);
  const NEEDS_APPROVAL = CONFIG.moderation !== false;
  const STORAGE_KEY = 'oboor_gifts_2027_local_v2';
  const MAX_VISIBLE_GIFTS = 41;
  const MASKS = {
    'digit-top-2':    [1,1,1, 0,0,1, 1,1,1, 1,0,0, 1,1,1],
    'digit-top-0':    [1,1,1, 1,0,1, 1,0,1, 1,0,1, 1,1,1],
    'digit-bottom-2': [1,1,1, 0,0,1, 1,1,1, 1,0,0, 1,1,1],
    'digit-bottom-7': [1,1,1, 0,0,1, 0,0,1, 0,0,1, 0,0,1]
  };
  const COLORS = {
    turquoise: { base:'#26b7bd', light:'#42c8c8', dark:'#148b96', lid:'#16959b' },
    ocean: { base:'#287e91', light:'#3c99a6', dark:'#226275', lid:'#206e80' },
    mint: { base:'#6ac4b0', light:'#90dbca', dark:'#3c9d8b', lid:'#49ae9d' },
    blue: { base:'#81c3df', light:'#a6daeb', dark:'#569cbf', lid:'#62a6c7' },
    coral: { base:'#ec9c87', light:'#f5b5a2', dark:'#d37c69', lid:'#d78773' },
    sand: { base:'#e7bb75', light:'#f0d09a', dark:'#cb9a4b', lid:'#d3a456' },
    silver: { base:'#9dabb3', light:'#bac6cb', dark:'#748c96', lid:'#8199a2' },
    violet: { base:'#a6a3cd', light:'#c0bce0', dark:'#7774a7', lid:'#8d8cbd' }
  };
  const TYPES = ['thanks','idea','wish'];
  const TYPE_SYMBOL = { thanks:'♡', idea:'✦', wish:'★' };
  const tr = {
    ar: {
      title:'نبني <span class="year">2027</span> بهداياكم', eyebrow:'بسم الله ربّ البدايات',
      intro:'إلى عائلة عبور الغالية، كل كلمة شكر، وكل فكرة، وكل أمنية منكم تتحول إلى هدية تُكمل عامنا الجديد.',
      thanks:'شكر',idea:'فكرة',wish:'أمنية',stageLabel:'كل هدية تترك أثرًا',
      stageTip:'اضغطوا على أي صندوق ملوّن لقراءة رسالته، أو على صندوق فارغ لإضافة هديتكم.',
      progress:(n) => `وصلت ${n} من أصل ${MAX_VISIBLE_GIFTS} هدية`,
      full:'اكتمل بناء 2027 بهداياكم! 🎉', progressNote:'هدايا صغيرة... وأثر كبير',
      overflow:(extra) => `واستقبلنا ${extra} هدية إضافية أيضًا`,
      sendGift:'أرسل هديتك',allMessages:'كل الرسائل',share:'شارك المبادرة',
      demo:'نسخة تجريبية — الهدايا محفوظة على جهازك فقط',
      live:'الرسائل تُعرض بعد اعتمادها من المركز',
      liveAuto:'هدايا الجميع تظهر معًا على هذا الموقع',
      footer:'عبور – رعاية وتأهيل | معًا نعبر نحو عام أجمل',
      sendOverline:'هدية جديدة',sendTitle:'غلّف هديتك لعام 2027',
      sendIntro:'اختر نوع الرسالة ولون الصندوق، واكتب كلماتك لعائلة عبور.',
      giftType:'نوع هديتك',giftColor:'لون صندوق الهدية',yourName:'اسمك (اختياري)',
      namePlaceholder:'مثل: أم محمد',yourMessage:'رسالتك',
      messagePlaceholder:'اكتب كلمة شكر، أو فكرة، أو أمنية للعام القادم...',
      privacy:'لخصوصية الأسر، يُفضّل عدم ذكر معلومات صحية أو أسماء الأطفال.',
      submit:'أضف هديتي إلى 2027',giftHeading:'هدية من القلب',from:'من',
      community:'رسائل عائلة عبور',allTitle:'هداياكم تزيّن عامنا',all:'الكل',
      noGifts:'لم تصل أي هدايا بعد. كن أول من يضيف كلمة جميلة إلى عام 2027! 🎁',
      noFilter:'لا توجد رسائل من هذا النوع بعد.',anon:'فاعل خير',
      aboutAria:'عن المبادرة',yearStage:'هدايا تكوّن الرقم 2027',
      aboutTitle:'عن مبادرة هدايا عبور 2027',
      aboutText:'مع بداية سنة جديدة، نفتح مساحة لعائلة عبور من الأهالي والأخصائيين والزوار ليشاركوا كلمة شكر أو فكرة تطوير أو أمنية جميلة. تتحول كل رسالة إلى هدية تُضاف إلى الرقم 2027، لأن كل صوت منكم يترك أثرًا.',
      aboutNote:'اضغطوا على صناديق الهدايا الملوّنة لتقرؤوا رسائلها.',
      addHere:'أضف هديتك هنا',openGift:'افتح هدية',
      enterMessage:'اكتب رسالة لا تقل عن 4 أحرف.',
      tooLong:'الرسالة طويلة جدًا.',
      saved:'تمت إضافة هديتك إلى 2027! شكرًا لمشاركتك 💚',
      sentApproval:'وصلت هديتك! ستظهر بعد مراجعتها من فريق عبور. 💚',
      sendError:'تعذّر إرسال الهدية. تحقّق من الاتصال وحاول مرة أخرى.',
      loadError:'تعذّر تحميل الرسائل حاليًا، حاول تحديث الصفحة.',
      shareDone:'تم نسخ رابط المبادرة.',
      copyError:'انسخ رابط الصفحة من شريط المتصفح لمشاركته.',
      close:'إغلاق',sending:'جارٍ الإرسال...',
      afterFull:'رقم 2027 اكتمل، ورسالتك محفوظة مع بقية الهدايا.'
    },
    en: {
      title:'Building <span class="year">2027</span> Together', eyebrow:'A beautiful new beginning',
      intro:'To the Oboor family: every thank-you, idea and wish becomes a little gift building our new year.',
      thanks:'Thanks',idea:'Idea',wish:'Wish',stageLabel:'Every gift makes a difference',
      stageTip:'Tap a colorful gift to read its message, or an empty gift to add your own.',
      progress:(n)=>`${n} of ${MAX_VISIBLE_GIFTS} gifts added`,full:'You completed 2027 with your gifts! 🎉',
      progressNote:'Little gifts, meaningful impact',overflow:(extra)=>`Plus ${extra} more messages`,
      sendGift:'Send a gift',allMessages:'All messages',share:'Share the project',
      demo:'Demo mode — gifts are saved only on your device',
      live:'Messages appear after the center reviews them',liveAuto:'Everyone can see the same gifts on this website',
      footer:'Oboor — Rehabilitation & Care | Towards a brighter year',
      sendOverline:'A new gift',sendTitle:'Wrap your gift for 2027',
      sendIntro:'Choose a category and gift color, then write your message to the Oboor family.',
      giftType:'Gift category',giftColor:'Gift color',yourName:'Your name (optional)',
      namePlaceholder:'e.g. Sarah',yourMessage:'Your message',
      messagePlaceholder:'Write a thank-you, an idea or a wish for next year...',
      privacy:'For everyone’s privacy, please avoid health details or children’s names.',
      submit:'Add my gift to 2027',giftHeading:'A gift from the heart',from:'From',
      community:'Messages from Oboor families',allTitle:'Your gifts brighten our year',all:'All',
      noGifts:'No gifts yet. Be the first to brighten 2027! 🎁',noFilter:'No messages in this category yet.',anon:'Anonymous',
      aboutAria:'About the initiative',yearStage:'Gift boxes building the number 2027',
      aboutTitle:'About Oboor Gifts 2027',
      aboutText:'At the start of a new year, Oboor invites families, specialists and visitors to share a thank-you, an improvement idea or a warm wish. Each message becomes a gift box added to 2027, because every voice matters.',
      aboutNote:'Click the colorful gift boxes to read the messages inside.',
      addHere:'Add your gift here',openGift:'Open gift',
      enterMessage:'Please write at least 4 characters.',tooLong:'The message is too long.',
      saved:'Your gift has been added to 2027. Thank you! 💚',
      sentApproval:'Your gift was received! It will appear after review. 💚',
      sendError:'Your message could not be sent. Check your connection and try again.',
      loadError:'Messages are temporarily unavailable. Please refresh.',
      shareDone:'Link copied.',copyError:'Copy the URL from your browser to share.',
      close:'Close',sending:'Sending...',
      afterFull:'2027 is complete, but your message is saved with the other gifts.'
    }
  };

  const $ = (id) => document.getElementById(id);
  let lang = localStorageSafeGet('oboor_lang') === 'en' ? 'en' : 'ar';
  let gifts = [];
  let filter = 'all';
  let selectedColor = 'turquoise';
  let activeModal = null;
  let priorFocus = null;
  let toastTimeout;
  let previousRenderedCount = null;
  const gridSlots = [];

  function localStorageSafeGet(key) { try { return localStorage.getItem(key); } catch { return null; } }
  function localStorageSafeSet(key,value) { try { localStorage.setItem(key,value); } catch { /* private mode */ } }
  function t(name) { return tr[lang][name]; }
  function allowedGift(record) {
    return record && TYPES.includes(record.kind) &&
      typeof record.message === 'string' &&
      typeof record.sender === 'string' &&
      Object.prototype.hasOwnProperty.call(COLORS, record.color);
  }
  function sanitizeGifts(records) {
    return Array.isArray(records) ? records.filter(allowedGift).map(g => ({
      id:String(g.id || ''), kind:g.kind, color:g.color,
      sender:g.sender.slice(0,40), message:g.message.slice(0,280), created_at:g.created_at || ''
    })) : [];
  }
  function readLocal() {
    try { return sanitizeGifts(JSON.parse(localStorageSafeGet(STORAGE_KEY) || '[]')); }
    catch { return []; }
  }
  async function getLiveGifts() {
    const url = API_URL + '/rest/v1/gifts?select=id,kind,color,sender,message,created_at&status=eq.approved&order=created_at.asc&limit=1000';
    const response = await fetch(url, {
      headers:API_HEADERS(), cache:'no-store'
    });
    if (!response.ok) throw new Error('Unable to load gifts ('+ response.status +')');
    return sanitizeGifts(await response.json());
  }
  async function submitLiveGift(newGift) {
    const response = await fetch(API_URL + '/rest/v1/gifts', {
      method:'POST',
      headers:{...API_HEADERS(), 'Content-Type':'application/json',Prefer:'return=minimal'},
      body: JSON.stringify({...newGift,status: NEEDS_APPROVAL ? 'pending':'approved'})
    });
    if (!response.ok) throw new Error('Submit failed (' + response.status + '): ' + (await response.text()).slice(0,120));
  }
  async function refreshLive(silent=false) {
    if (!LIVE) return;
    try {
      gifts = await getLiveGifts();
      renderAll();
    } catch (err) {
      console.error(err);
      if (!silent) toast(t('loadError'));
    }
  }

  function initGrid() {
    // Fill from the bottom (27) upwards (20), like building a year together.
    const keys = ['digit-bottom-2','digit-bottom-7','digit-top-2','digit-top-0'];
    keys.forEach((key) => {
      const container = $(key);
      const group = [];
      MASKS[key].forEach((enabled,pos) => {
        if (!enabled) {
          const gap = document.createElement('span'); gap.className='digit-spacer';gap.setAttribute('aria-hidden','true');container.append(gap);return;
        }
        const button=document.createElement('button');
        button.type='button'; button.className='gift-box empty';
        const lid=document.createElement('span');lid.className='gift-lid';
        const ribbon=document.createElement('span');ribbon.className='gift-vertical-ribbon';
        const seal=document.createElement('span');seal.className='gift-seal';seal.textContent='✦';
        button.append(lid,ribbon,seal);
        button.addEventListener('click',() => {
          const index=gridSlots.indexOf(button);
          if (index < gifts.length) openGift(gifts[index]);
          else openModal('sendModal');
        });
        container.append(button);
        group.push({element:button,row:Math.floor(pos/3),col:pos%3});
      });
      group.sort((a,b)=>b.row-a.row || a.col-b.col);
      gridSlots.push(...group.map(x=>x.element));
    });
  }
  function renderGrid(animateLatest=false) {
    gridSlots.forEach((slot,index) => {
      const gift=gifts[index];
      const oldClass=slot.classList.contains('filled');
      slot.classList.toggle('empty',!gift);
      slot.classList.toggle('filled',!!gift);
      slot.classList.remove('just-added');
      const seal=slot.querySelector('.gift-seal');
      if (gift) {
        const color=COLORS[gift.color];
        slot.style.setProperty('--gift-light',color.light);
        slot.style.setProperty('--gift-dark',color.dark);
        slot.style.setProperty('--gift-lid',color.lid);
        seal.textContent=TYPE_SYMBOL[gift.kind];
        slot.setAttribute('aria-label',`${t('openGift')} — ${t(gift.kind)}`);
        if (animateLatest && !oldClass && index===gifts.length-1) {
          void slot.offsetWidth;slot.classList.add('just-added');
        }
      } else {
        slot.style.removeProperty('--gift-light');slot.style.removeProperty('--gift-dark');slot.style.removeProperty('--gift-lid');
        seal.textContent='✦';
        slot.setAttribute('aria-label',t('addHere'));
      }
    });
  }
  function renderProgress() {
    const count=Math.min(gifts.length,MAX_VISIBLE_GIFTS);
    $('progressText').textContent=count===MAX_VISIBLE_GIFTS ? t('full') : t('progress')(count);
    $('progressNote').textContent=gifts.length>MAX_VISIBLE_GIFTS ? t('overflow')(gifts.length-MAX_VISIBLE_GIFTS) : t('progressNote');
    $('progressBar').setAttribute('aria-valuenow',String(count));
    $('progressFill').style.width = ((count/MAX_VISIBLE_GIFTS)*100).toFixed(1) + '%';
  }
  function renderList() {
    const container=$('messagesList');container.replaceChildren();
    const filtered=gifts.filter(g=>filter==='all' || g.kind===filter).slice().reverse();
    if (!filtered.length) {
      const p=document.createElement('p');p.className='empty-list';p.textContent=t(gifts.length ? 'noFilter':'noGifts');container.append(p);return;
    }
    for(const gift of filtered){
      const article=document.createElement('article');article.className='message-card';
      const sym=document.createElement('div');sym.className='message-symbol';sym.textContent=TYPE_SYMBOL[gift.kind];sym.style.setProperty('--item-color',COLORS[gift.color].base);
      const content=document.createElement('div');content.className='message-content';
      const head=document.createElement('div');head.className='message-card-head';
      const sender=document.createElement('strong');sender.textContent=gift.sender || t('anon');
      const kind=document.createElement('span');kind.className='small-tag';kind.textContent=t(gift.kind);
      head.append(sender,kind);
      const message=document.createElement('p');message.textContent=gift.message;
      content.append(head,message);article.append(sym,content);container.append(article);
    }
  }
  function renderAll(animateLatest=false){
    renderGrid(animateLatest);renderProgress();
    if (!$('allModal').hidden) renderList();
  }
  function renderColors(){
    const el=$('colorChoices');el.replaceChildren();
    for(const [id,color] of Object.entries(COLORS)){
      const btn=document.createElement('button');btn.type='button';btn.className='color-choice';
      btn.style.backgroundColor=color.base;
      btn.setAttribute('aria-pressed',String(selectedColor===id));
      btn.setAttribute('aria-label',id);
      btn.title=id;
      btn.addEventListener('click',()=>{selectedColor=id;renderColors();});
      el.append(btn);
    }
  }
  function applyLanguage() {
    document.documentElement.lang=lang;
    document.documentElement.dir=lang==='ar'?'rtl':'ltr';
    for(const node of document.querySelectorAll('[data-i18n]')){
      const key=node.dataset.i18n;
      if (key==='title') node.innerHTML=t('title');
      else if(typeof tr[lang][key]==='string') node.textContent=t(key);
    }
    for(const node of document.querySelectorAll('[data-i18n-placeholder]')){
      node.placeholder=t(node.dataset.i18nPlaceholder);
    }
    for(const node of document.querySelectorAll('[data-i18n-aria]')){
      node.setAttribute('aria-label',t(node.dataset.i18nAria));
    }
    $('langBtn').textContent=lang==='ar'?'EN':'عربي';
    $('langBtn').setAttribute('aria-label',lang==='ar'?'Switch to English':'التبديل إلى العربية');
    $('liveNotice').textContent=NEEDS_APPROVAL?t('live'):t('liveAuto');
    document.querySelectorAll('[data-close]').forEach(node=>node.setAttribute('aria-label',t('close')));
    document.querySelectorAll('[data-filter]').forEach(node=>node.textContent=t(node.dataset.filter));
    renderAll();
  }
  function openModal(id){
    priorFocus=document.activeElement;
    activeModal=$(id);activeModal.hidden=false;
    document.body.style.overflow='hidden';
    const focus=activeModal.querySelector('input:checked,button:not([disabled]),textarea,input');
    requestAnimationFrame(()=>focus?.focus());
    if(id==='allModal')renderList();
  }
  function closeModal(){
    if(!activeModal)return;
    activeModal.hidden=true;activeModal=null;
    document.body.style.overflow='';
    if(priorFocus && typeof priorFocus.focus==='function') priorFocus.focus();
  }
  function openGift(gift){
    const color=COLORS[gift.color];
    $('openedGift').style.backgroundColor=color.light;
    $('giftModalTag').textContent=TYPE_SYMBOL[gift.kind] + ' ' + t(gift.kind);
    $('giftModalMessage').textContent='“' + gift.message + '”';
    $('giftModalSender').textContent=gift.sender || t('anon');
    openModal('giftModal');
  }
  function toast(message){
    const el=$('toast');el.textContent=message;el.hidden=false;
    clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>el.hidden=true,4300);
  }
  function confetti(){
    const layer=$('confettiLayer');layer.replaceChildren();
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const palette=Object.values(COLORS).map(x=>x.base);
    for(let i=0;i<32;i++){
      const dot=document.createElement('span');dot.className='confetti';
      dot.style.left=Math.random()*100+'%';dot.style.background=palette[i%palette.length];
      dot.style.animationDelay=(Math.random()*.35)+'s';
      dot.style.animationDuration=(1.5+Math.random()*.9)+'s';
      layer.append(dot);
    }
    setTimeout(()=>layer.replaceChildren(),2900);
  }
  async function handleSubmit(evt){
    evt.preventDefault();
    const message=$('giftMessage').value.trim();
    const sender=$('senderName').value.trim();
    const error=$('formError');error.hidden=true;
    if(message.length<4 || message.length>280){
      error.hidden=false;error.textContent=message.length<4?t('enterMessage'):t('tooLong');
      $('giftMessage').focus();return;
    }
    const data={
      kind:document.querySelector('input[name="giftType"]:checked').value,
      color:selectedColor,sender:sender.slice(0,40),message:message
    };
    const button=$('submitBtn');
    button.disabled=true;
    try{
      if(LIVE){
        await submitLiveGift(data);
        await refreshLive(true);
      } else {
        gifts.push({id:(globalThis.crypto?.randomUUID?.() || String(Date.now())),...data,created_at:new Date().toISOString()});
        localStorageSafeSet(STORAGE_KEY,JSON.stringify(gifts));
      }
      closeModal();
      $('giftForm').reset();
      selectedColor='turquoise';renderColors();$('charCount').textContent='0 / 280';
      renderAll(!LIVE || !NEEDS_APPROVAL);
      confetti();
      toast(LIVE && NEEDS_APPROVAL ? t('sentApproval') : (gifts.length>MAX_VISIBLE_GIFTS ? t('afterFull'):t('saved')));
    } catch(e){
      console.error(e);error.hidden=false;error.textContent=t('sendError');
    } finally{button.disabled=false;}
  }
  async function sharePage(){
    const message=lang==='ar'?'شاركونا بهدايا عبور 2027':'Join Oboor Gifts 2027';
    if(navigator.share){try{await navigator.share({title:document.title,text:message,url:location.href});return;}catch(e){if(e.name==='AbortError')return;}}
    try{await navigator.clipboard.writeText(location.href);toast(t('shareDone'));}
    catch{toast(t('copyError'));}
  }
  function bindEvents(){
    $('langBtn').addEventListener('click',()=>{lang=lang==='ar'?'en':'ar';localStorageSafeSet('oboor_lang',lang);applyLanguage();});
    $('aboutBtn').addEventListener('click',()=>openModal('aboutModal'));
    $('sendBtn').addEventListener('click',()=>openModal('sendModal'));
    $('allBtn').addEventListener('click',()=>openModal('allModal'));
    $('shareBtn').addEventListener('click',sharePage);
    $('giftMessage').addEventListener('input',()=>{$('charCount').textContent=$('giftMessage').value.length+' / 280';$('formError').hidden=true;});
    $('giftForm').addEventListener('submit',handleSubmit);
    $('filterBar').addEventListener('click',e=>{
      const btn=e.target.closest('[data-filter]');if(!btn)return;
      filter=btn.dataset.filter;
      $('filterBar').querySelectorAll('[data-filter]').forEach(item=>item.classList.toggle('active',item===btn));
      renderList();
    });
    for(const modal of document.querySelectorAll('.modal-backdrop')){
      modal.addEventListener('click',evt=>{if(evt.target===modal || evt.target.closest('[data-close]')) closeModal();});
    }
    document.addEventListener('keydown',evt=>{
      if(!activeModal)return;
      if(evt.key==='Escape'){closeModal();return;}
      if(evt.key==='Tab'){
        const items=[...activeModal.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),a[href]')].filter(el=>el.getClientRects().length);
        if(!items.length)return;
        const first=items[0],last=items[items.length-1];
        if(evt.shiftKey && document.activeElement===first){evt.preventDefault();last.focus();}
        else if(!evt.shiftKey && document.activeElement===last){evt.preventDefault();first.focus();}
      }
    });
    document.addEventListener('visibilitychange',()=>{if(!document.hidden && LIVE) refreshLive(true);});
  }
  async function start(){
    initGrid();renderColors();bindEvents();
    $('demoNotice').style.display=LIVE?'none':'inline';
    $('liveNotice').style.display=LIVE?'inline':'none';
    if(LIVE){await refreshLive(false);setInterval(()=>{if(!document.hidden)refreshLive(true);},Math.max(12000,Number(CONFIG.pollIntervalMs)||25000));}
    else{gifts=readLocal();}
    applyLanguage();
  }
  start();
})();
