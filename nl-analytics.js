(() => {
  'use strict';
  const id = 'G-81X52SH9BM';
  const key = 'nl.analytics.v1';
  const age = 90 * 86400;
  const site = 'https://getnordiclinks.com';
  const privacy = document.getElementById('nl-privacy');
  const box = document.getElementById('nl-choice');
  const manage = document.getElementById('nl-settings');
  const revoke = document.getElementById('nl-revoke');
  const close = document.getElementById('nl-close');
  const flag = 'ga-disable-' + id;
  let active = false, timeout, choice;
  function stored() {
    try {
      const c = JSON.parse(localStorage.getItem(key));
      if (c && ['yes','no'].includes(c.value) && c.until > Date.now()) return c;
    } catch {}
    return null;
  }
  function cookiesOff() {
    window[flag] = true;
    active = false;
    for (const name of ['_ga','_ga_' + id.slice(2)]) {
      if (!document.cookie.split(/;\s*/).some(v=>v.startsWith(name+"="))) continue;
      for (const suffix of ['', '; Domain=getnordiclinks.com']) {
        document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax' + suffix;
      }
    }
  }
  function gtag(){ window.dataLayer.push(arguments); }
  function start() {
    if (active || location.origin !== site) return;
    const path = location.pathname.replace(/index\.html$/,'');
    if (!['/', '/download/', '/download'].includes(path)) return;
    active = true;
    window[flag] = false;
    window.dataLayer = window.dataLayer || [];
    gtag('consent', 'default', {analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('js', new Date());
    let source = '';
    try {source = new URL(document.referrer).origin + '/';} catch {}
    gtag('config', id, {
      page_location: site + path, page_referrer: source,
      allow_google_signals:false, allow_ad_personalization_signals:false,
      cookie_domain:'none', cookie_flags:'SameSite=Lax;Secure',
      cookie_expires:Math.max(1, Math.floor((choice.until-Date.now())/1000)), cookie_update:false
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(tag);
  }
  function apply(c) {
    clearTimeout(timeout);
    choice = c;
    const yes = c?.value === 'yes';
    const reload = !yes && active;
    if (yes) start(); else cookiesOff();
    revoke.hidden = !yes;
    box.hidden = !!c;
    manage.setAttribute('aria-expanded',String(!c));
    if (c) timeout = setTimeout(()=>apply(c.until>Date.now()?c:null),Math.min(2147480000,Math.max(1,c.until-Date.now())));
    if (reload) location.reload();
  }
  function set(value) {
    const c = {value,until:Date.now()+age*1000};
    try { localStorage.setItem(key, JSON.stringify(c)); } catch {}
    apply(c);
  }
  manage.onclick = () => {
    box.hidden = false;
    manage.setAttribute('aria-expanded','true');
    close.focus({preventScroll:true});
  };
  close.onclick = () => {
    box.hidden = true;
    manage.setAttribute('aria-expanded','false');
    manage.focus({preventScroll:true});
  };
  revoke.onclick = document.getElementById('nl-no').onclick = () => set('no');
  document.getElementById('nl-yes').onclick = () => set('yes');
  window.addEventListener('storage', e=>{if(e.key===key || !e.key) apply(stored())});
  window.addEventListener('pageshow',e=>{if(e.persisted) apply(stored())});
  function event(name,params={}) {
    if (active && choice?.value==='yes' && choice.until>Date.now()) gtag('event',name,params);
  }
  document.addEventListener('click',e=>{
    const link = e.target.closest('a[href]');
    if (link?.hostname==='buy.polar.sh') event('buy_click');
    if (link?.origin===site && /^\/download\/?$/.test(link.pathname)) event('download_page_click');
    if (link?.id==='dl' && link.hostname==='github.com') event('installer_click');
    const clip = e.target.closest('button[data-clip]');
    if (clip) event('demo_chapter_click',{chapter:clip.dataset.clip});
  },true);
  for (const media of document.querySelectorAll('video,audio')) {
    const name = media.id==='voice'?'voice_sample_start':media.id==='clipVideo'?'demo_start':'launch_film_start';
    let sent=false;
    media.addEventListener('playing',()=>{if(!sent){event(name);sent=true}});
    media.addEventListener('ended',()=>{sent=false});
    media.addEventListener('pause',()=>{if(media.currentTime===0)sent=false});
  }
  privacy.hidden = false;
  apply(stored());
})();