(function(){
  var root=document.documentElement,cover=document.getElementById('cover');
  root.classList.add('locked');
  document.getElementById('open').onclick=function(){
    cover.classList.add('open');root.classList.remove('locked');scrollTo(0,0);
    document.getElementById('nav').classList.add('show');
  };
  var rv=[].slice.call(document.querySelectorAll('.rv'));
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15});
    rv.forEach(function(el){io.observe(el)});
  }else rv.forEach(function(el){el.classList.add('in')});
  [].slice.call(document.querySelectorAll('.nav a')).forEach(function(a){
    a.onclick=function(e){e.preventDefault();var t=document.querySelector(a.getAttribute('href'));if(t)t.scrollIntoView({behavior:'smooth'})};
  });
  var T=new Date('2027-01-10T10:00:00+07:00').getTime();
  function tick(){
    var d=Math.max(0,T-Date.now()),s=Math.floor(d/1000);
    document.getElementById('d').textContent=Math.floor(s/86400);
    document.getElementById('h').textContent=Math.floor(s%86400/3600);
    document.getElementById('m').textContent=Math.floor(s%3600/60);
    document.getElementById('s').textContent=s%60;
  }
  tick();setInterval(tick,1000);
  document.getElementById('cal').href='https://www.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('Akad & Resepsi Pernikahan Rizal & Resa')+'&dates=20270110T100000/20270110T140000&ctz=Asia/Jakarta&details='+encodeURIComponent('Akad 10.00 WIB, Resepsi 11.00 WIB s/d selesai. Peta: https://maps.app.goo.gl/bKncTiYY2WeT9v4u5')+'&location='+encodeURIComponent('Jl. Terusan Nanjung Gang H. Manaf RT 05 RW 12, Desa Nanjung, Kec. Margaasih, Kab. Bandung');
  var G=JSON.parse(document.getElementById('gdata').textContent),gm=document.getElementById('gm'),strip=document.getElementById('strip'),bf=document.getElementById('bfill'),built=false,last=null;
  var gi=document.getElementById('galin');
  [0,4,8,12,16,20].forEach(function(k){if(!G[k])return;var im=document.createElement('img');im.src=G[k];im.alt='Foto galeri '+(k+1);im.loading='lazy';gi.appendChild(im)});
  document.getElementById('gcount').textContent=G.length+' foto. Geser ke samping untuk melihat.';
  function prog(){var m=strip.scrollWidth-strip.clientWidth;bf.style.width=(m>0?strip.scrollLeft/m*100:0)+'%'}
  strip.addEventListener('scroll',prog,{passive:true});
  strip.addEventListener('wheel',function(e){if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){strip.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
  function openG(){
    if(!built){built=true;G.forEach(function(u,i){var im=document.createElement('img');im.src=u;im.alt='Foto '+(i+1);im.decoding='async';strip.appendChild(im)})}
    last=document.activeElement;gm.classList.add('show');root.classList.add('locked');strip.scrollLeft=0;prog();document.getElementById('gclose').focus();
  }
  function closeG(){gm.classList.remove('show');root.classList.remove('locked');if(last)last.focus()}
  document.getElementById('galopen').onclick=openG;document.getElementById('gclose').onclick=closeG;
  addEventListener('keydown',function(e){
    if(!gm.classList.contains('show'))return;
    if(e.key==='Escape')closeG();
    if(e.key==='ArrowRight')strip.scrollBy({left:320,behavior:'smooth'});
    if(e.key==='ArrowLeft')strip.scrollBy({left:-320,behavior:'smooth'});
  });
  function guest(){
    var q=new URLSearchParams(location.search).get('to'),n='';
    if(q)n=q.trim().slice(0,60);
    else{var r='';try{r=decodeURIComponent(location.hash.slice(1))}catch(e){}
    if(!r||!/^[A-Za-z0-9-]+$/.test(r)||/^(top|mempelai|acara|galeri|rsvp)$/i.test(r))return;
    n=r.replace(/-+/g,' ')}
    if(!n)return;
    document.querySelector('.cover .to b').textContent=n;document.getElementById('nm').value=n;
  }
  guest();addEventListener('hashchange',guest);
  // Reservasi / guestbook — tersimpan di Google Sheets (dibagi ke semua pengunjung).
  // Isi dengan URL Web App Google Apps Script (lihat apps-script.gs & PANDUAN-UCAPAN.md).
  var GUEST_API='https://script.google.com/macros/s/AKfycbwnvtvq3R7749KSc1LX_zKTS3y3ibHlL121vv3mHl6Drn4yFL_9gV0pvmj9vkqEdgRiew/exec';
  var guestKey='rizal-resa-guestbook-v1';
  var guestList=document.getElementById('guestList');
  var guestCount=document.getElementById('guestCount');
  var form=document.getElementById('f');
  var submitBtn=form.querySelector('button[type=submit]');
  var guests=[];

  function readCache(){var d=[];try{d=JSON.parse(localStorage.getItem(guestKey)||'[]')}catch(e){}return Array.isArray(d)?d:[]}
  function writeCache(d){try{localStorage.setItem(guestKey,JSON.stringify(d.slice(-200)))}catch(e){}}

  function render(){
    guestList.innerHTML='';
    if(!guests.length){
      guestList.innerHTML='<div class="guest-empty">Belum ada ucapan. Jadilah yang pertama mengisi.</div>';
    }else{
      guests.slice().reverse().forEach(function(g){
        var item=document.createElement('article');
        item.className='guest-item';
        var head=document.createElement('div'); head.className='guest-meta';
        var name=document.createElement('strong'); name.textContent=g.name;
        var status=document.createElement('span'); status.textContent=g.status;
        head.appendChild(name); head.appendChild(status);
        var msg=document.createElement('p'); msg.textContent=g.message;
        var people=document.createElement('small'); people.textContent='Jumlah hadir: '+g.people;
        item.appendChild(head); item.appendChild(msg); item.appendChild(people);
        guestList.appendChild(item);
      });
    }
    guestCount.textContent=guests.length+' ucapan';
  }

  // Ambil daftar ucapan dari server (atau cache lokal bila API belum diatur).
  function loadGuests(){
    if(!GUEST_API){guests=readCache();render();return Promise.resolve()}
    return fetch(GUEST_API+'?t='+Date.now(),{cache:'no-store'})
      .then(function(r){return r.json()})
      .then(function(d){
        if(d&&Array.isArray(d.data)){guests=d.data;writeCache(guests);render()}
      })
      .catch(function(){if(!guests.length){guests=readCache();render()}});
  }

  form.onsubmit=function(e){
    e.preventDefault();
    var entry={
      name:document.getElementById('nm').value.trim().slice(0,60),
      status:document.getElementById('st').value,
      people:document.getElementById('jm').value,
      message:document.getElementById('uc').value.trim().slice(0,500),
      time:Date.now()
    };
    if(!entry.name||!entry.message)return;

    var label=submitBtn.textContent;
    submitBtn.disabled=true;submitBtn.textContent='Mengirim...';
    function done(){
      submitBtn.disabled=false;submitBtn.textContent=label;
      document.getElementById('uc').value='';
      render();
      document.getElementById('guestbook').scrollIntoView({behavior:'smooth',block:'center'});
    }

    if(!GUEST_API){guests.push(entry);writeCache(guests);done();return}

    // text/plain agar tidak memicu preflight CORS pada Apps Script.
    fetch(GUEST_API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(entry)})
      .then(function(r){return r.json()})
      .then(function(d){
        if(!d||!d.ok)throw new Error('gagal');
        guests.push(entry);writeCache(guests);done();
        loadGuests();
      })
      .catch(function(){
        submitBtn.disabled=false;submitBtn.textContent=label;
        alert('Maaf, ucapan belum terkirim. Periksa koneksi internet lalu coba lagi.');
      });
  };

  loadGuests();
  // Segarkan otomatis agar ucapan baru dari tamu lain muncul.
  setInterval(function(){if(!document.hidden)loadGuests()},30000);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)loadGuests()});
})();

// EFEK GELEMBUNG — ditambahkan dari kode_bubble_sage
(() => {
  const layer = document.createElement('div');
  layer.id = 'bubble-layer';
  document.body.appendChild(layer);

  const createBubble = () => {
    const bubble = document.createElement('span');
    bubble.className = 'bubble';

    const size = 8 + Math.random() * 34;
    const duration = 8 + Math.random() * 10;
    const drift = (Math.random() * 140 - 70).toFixed(0) + 'px';
    const opacity = (0.18 + Math.random() * 0.32).toFixed(2);

    bubble.style.left = (Math.random() * 100) + 'vw';
    bubble.style.width = size + 'px';
    bubble.style.height = size + 'px';
    bubble.style.setProperty('--duration', duration + 's');
    bubble.style.setProperty('--drift', drift);
    bubble.style.setProperty('--opacity', opacity);

    layer.appendChild(bubble);
    bubble.addEventListener('animationend', () => bubble.remove(), { once: true });
  };

  // Munculkan gelembung berkala, tidak memenuhi layar.
  for (let i = 0; i < 10; i++) {
    setTimeout(createBubble, i * 450);
  }
  setInterval(createBubble, 850);
})();

// MUSIK LATAR — file lokal: musik/bg-musik.mp3
// Musik dimulai saat tamu menekan "Buka Undangan" (browser hanya mengizinkan suara setelah ada sentuhan).
(function () {
  var btn = document.getElementById('music');
  var audio = new Audio('musik/bg-musik.mp3');
  audio.loop = true;
  audio.preload = 'auto';
  audio.volume = 0.8;
  var want = false, manualOff = false;

  function setOn(v) {
    btn.classList.toggle('on', v);
    btn.setAttribute('aria-pressed', v ? 'true' : 'false');
  }
  audio.addEventListener('play', function () { setOn(true); });
  audio.addEventListener('pause', function () { setOn(false); });

  function start() {
    want = true;
    var p = audio.play();
    if (p && p.catch) p.catch(function () {});
  }

  document.getElementById('open').addEventListener('click', function () {
    btn.classList.add('show');
    manualOff = false;
    start();
  });

  // Jika browser sempat memblokir suara, sentuhan berikutnya mencoba lagi.
  ['pointerdown', 'touchend', 'keydown'].forEach(function (ev) {
    addEventListener(ev, function () { if (want && audio.paused && !manualOff) start(); }, { passive: true });
  });

  // Jeda saat tab disembunyikan, lanjut saat kembali.
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) audio.pause();
    else if (want && !manualOff) start();
  });

  btn.addEventListener('click', function () {
    if (!audio.paused) { manualOff = true; audio.pause(); }
    else { manualOff = false; start(); }
  });
})();