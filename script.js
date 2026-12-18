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
  // Reservasi / guestbook — tersimpan di browser pengunjung.
  var guestKey='rizal-resa-guestbook-v1';
  var guestList=document.getElementById('guestList');
  var guestCount=document.getElementById('guestCount');

  function loadGuests(){
    var data=[];
    try{data=JSON.parse(localStorage.getItem(guestKey)||'[]')}catch(e){}
    guestList.innerHTML='';
    if(!data.length){
      guestList.innerHTML='<div class="guest-empty">Belum ada ucapan. Jadilah yang pertama mengisi.</div>';
    }else{
      data.slice().reverse().forEach(function(g){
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
    guestCount.textContent=data.length+' ucapan';
  }

  document.getElementById('f').onsubmit=function(e){
    e.preventDefault();
    var name=document.getElementById('nm').value.trim();
    var status=document.getElementById('st').value;
    var people=document.getElementById('jm').value;
    var message=document.getElementById('uc').value.trim();
    if(!name||!message)return;

    var data=[];
    try{data=JSON.parse(localStorage.getItem(guestKey)||'[]')}catch(e){}
    data.push({name:name,status:status,people:people,message:message,time:Date.now()});
    try{localStorage.setItem(guestKey,JSON.stringify(data))}catch(e){}
    document.getElementById('uc').value='';
    loadGuests();
    document.getElementById('guestbook').scrollIntoView({behavior:'smooth',block:'center'});
  };
  loadGuests();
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