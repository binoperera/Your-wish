(function(){
  var $=function(i){return document.getElementById(i)};
  var her=CONFIG.herName.trim(), me=CONFIG.myName.trim();
  if(her){$('title').textContent="Merry Christmas, "+her;document.title="Something for you, "+her+" 🎄"}

  // link to the creator page (hidden on personal links and when switched off in config.js)
  if(CONFIG.showCreateLink!==false&&!/[?&][cs]=/.test(location.search)){
    document.querySelectorAll('.cta').forEach(function(a){a.style.display='inline-block'});
  }

  // wishes list
  var wl=$('wishlist');
  (CONFIG.wishes||[]).forEach(function(w){
    var row=document.createElement('div');row.className='wish';
    var e=document.createElement('span');e.textContent=w[0];
    var d=document.createElement('div'),b=document.createElement('b');b.textContent=w[1];
    d.appendChild(b);d.appendChild(document.createElement('br'));d.appendChild(document.createTextNode(w[2]));
    row.appendChild(e);row.appendChild(d);wl.appendChild(row);
  });

  // letter with typewriter effect
  var letter=$('letter'),spans=[],typed=false,tmr=null;
  (function buildLetter(){
    var nm=her||'you';
    var lines=[{t:'Dear '+nm+',',c:''}].concat((CONFIG.letter||[]).map(function(t){return {t:t.replace(/\{name\}/g,nm),c:''}}));
    lines.push({t:(CONFIG.signoff||'With a warm heart')+(me?', '+me:'')+' 🎄',c:'sig'});
    lines.forEach(function(L){
      var p=document.createElement('p');if(L.c)p.className=L.c;
      L.t.split(' ').forEach(function(word,wi,arr){
        var w=document.createElement('span');w.className='w';
        Array.from(word).forEach(function(ch){var s=document.createElement('span');s.className='c';s.textContent=ch;w.appendChild(s);spans.push(s)});
        p.appendChild(w);if(wi<arr.length-1)p.appendChild(document.createTextNode(' '));
      });
      letter.appendChild(p);
    });
  })();
  function showAll(){clearInterval(tmr);spans.forEach(function(s){s.classList.add('on')});$('skip').style.opacity=0}
  function typeLetter(){
    if(typed)return;typed=true;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){showAll();return}
    var i=0,step=Math.max(10,Math.min(32,9000/spans.length));
    tmr=setInterval(function(){
      spans[i].classList.add('on');i++;
      if(i>=spans.length){clearInterval(tmr);$('skip').style.opacity=0}
    },step);
  }
  letter.addEventListener('click',showAll);
  new IntersectionObserver(function(es,ob){es.forEach(function(e){if(e.isIntersecting){setTimeout(typeLetter,500);ob.disconnect()}})},{threshold:.4}).observe(letter);

  // countdown
  function pad(n){return n<10?'0'+n:n}
  function tickCount(){
    var d=new Date(CONFIG.christmas)-new Date();
    if(d<=0){$('count').innerHTML='<div><b>🎄</b><small>It\'s Christmas!</small></div>';if(!unlocked&&lockEl.style.display==='flex'){unlock();confetti()}return}
    var s=Math.floor(d/1000);
    var parts=[['Days',Math.floor(s/86400)],['Hours',Math.floor(s%86400/3600)],['Min',Math.floor(s%3600/60)],['Sec',s%60]];
    var h=parts.map(function(p){return '<div><b>'+pad(p[1])+'</b><small>'+p[0]+'</small></div>'}).join('');
    $('count').innerHTML=h;$('count2').innerHTML=h;
  }
  var lockEl=$('lock'),unlocked=false;
  var preview=/preview/.test(location.hash);
  function unlock(){unlocked=true;lockEl.className='gone';lockEl.style.display='none';document.body.classList.remove('locked');window.scrollTo(0,0)}
  if(CONFIG.lock&&!preview&&new Date(CONFIG.christmas)-new Date()>0){lockEl.style.display='flex';document.body.classList.add('locked')}
  addEventListener('hashchange',function(){if(/preview/.test(location.hash)&&!unlocked)unlock()});
  // open-surprise animation
  var ob=$('openbtn'),busy=false;
  if(ob)ob.addEventListener('click',function(e){
    e.preventDefault();if(busy)return;busy=true;
    if(window.Music)Music.auto('xmas');
    var o=$('opening');o.className='go';confetti();
    setTimeout(function(){
      var w=$('wish');w.classList.add('in');
      w.scrollIntoView({behavior:'smooth',block:'start'});
      w.classList.remove('pop');void w.offsetWidth;w.classList.add('pop');confetti();
    },1100);
    setTimeout(function(){o.className='';busy=false},2100);
  });
  if(window.Music)Music.auto('xmas');
  // lock screen extras
  var cols=['#e0475b','#f4d58d','#7bd88f','#6ec6ff','#ff9fb2'],L=document.querySelector('.lights'),li='';
  for(var k=0;k<14;k++)li+='<i style="position:relative;background:'+cols[k%5]+';box-shadow:0 0 10px '+cols[k%5]+';animation-delay:'+(k%5)*.3+'s"></i>';
  L.innerHTML=li;
  if(her){$('lockTitle').textContent='Something is waiting for you, '+her}
  var teasers=['Shh... there is a wish inside, and a question too 💌','Good things come to those who wait 🎄','Santa said not to peek 🎅','Wrapped with love, and a little bit of nerves 💖','Almost time. Keep your eyes on the clock ⏳'],ti=0;
  $('giftbtn').addEventListener('click',function(){
    var g=$('gift');g.classList.remove('shake');void g.offsetWidth;g.classList.add('shake');
    ti=(ti+1)%teasers.length;$('teaser').textContent=teasers[ti];
  });
  tickCount();setInterval(tickCount,1000);

  // reasons
  $('grid').innerHTML=CONFIG.reasons.map(function(r){
    var esc=function(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')};
    return '<button class="flip" aria-label="Reveal a reason"><div class="in2"><div class="face front">'+esc(r[0]||'💖')+'</div><div class="face back">'+esc(r[1])+'</div></div></button>';
  }).join('');
  $('grid').addEventListener('click',function(e){
    var b=e.target.closest('.flip');if(!b)return;
    var open=b.classList.contains('on');
    document.querySelectorAll('#grid .flip.on').forEach(function(f){f.classList.remove('on')}); // close any other open card
    if(!open)b.classList.add('on');
  });

  // scroll reveal
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)e.target.classList.add('in')})},{threshold:.15});
  document.querySelectorAll('.reveal').forEach(function(el){io.observe(el)});

  // snow + confetti
  var c=$('snow'),x=c.getContext('2d'),W,H,f=[],conf=[];
  function size(){W=c.width=innerWidth;H=c.height=innerHeight}
  size();addEventListener('resize',size);
  for(var i=0;i<90;i++)f.push({x:Math.random()*2000,y:Math.random()*1200,r:Math.random()*2.6+.8,s:Math.random()*.8+.3,d:Math.random()*6.28});
  (function tick(){
    x.clearRect(0,0,W,H);x.fillStyle='rgba(255,255,255,.85)';
    f.forEach(function(p){p.y+=p.s;p.d+=.01;p.x+=Math.sin(p.d)*.4;if(p.y>H){p.y=-5;p.x=Math.random()*W}x.beginPath();x.arc(p.x%W,p.y,p.r,0,7);x.fill()});
    conf=conf.filter(function(q){return q.a>0});
    conf.forEach(function(q){q.x+=q.vx;q.y+=q.vy;q.vy+=q.g;q.a-=.007;x.globalAlpha=Math.max(q.a,0);x.fillStyle=q.c;x.fillRect(q.x,q.y,q.r,q.r*1.6)});
    x.globalAlpha=1;requestAnimationFrame(tick);
  })();
  function confetti(){
    var cols=['#f4d58d','#e0475b','#ffffff','#7bd88f','#ff9fb2'];
    for(var i=0;i<160;i++)conf.push({x:innerWidth/2,y:innerHeight/2.5,vx:(Math.random()-.5)*15,vy:Math.random()*-13-2,g:.28,r:Math.random()*5+3,c:cols[i%5],a:1});
  }

  // dodging No
  var no=$('no'),yes=$('yes'),hint=$('hint'),tries=0;
  var lines=['Nice try 😏','Are you sure?','The button is shy today','Okay, okay, I will stop teasing 🤍'],soft=false;
  $('nopress').textContent=CONFIG.noPressure||'';
  function settle(){ // after a few playful dodges the No button calms down and becomes a kind way out
    soft=true;no.style.position='';no.style.left='';no.style.top='';
    no.textContent='Maybe later 🤍';yes.style.transform='';
  }
  function dodge(e){
    if(soft)return;
    if(e&&e.cancelable)e.preventDefault();
    tries++;hint.textContent=lines[Math.min(tries-1,lines.length-1)];
    if(tries>=lines.length){settle();return}
    no.style.position='fixed';
    var w=no.offsetWidth,h=no.offsetHeight;
    no.style.left=Math.max(8,Math.random()*(innerWidth-w-16))+'px';
    no.style.top=Math.max(8,Math.random()*(innerHeight-h-16))+'px';
    yes.style.transform='scale('+Math.min(1+tries*.12,1.5)+')';
  }
  no.addEventListener('click',function(){
    if(!soft)return;
    $('btns').style.display='none';$('q').textContent='Thank you for telling me 🤍';
    hint.style.fontSize='18px';hint.style.fontStyle='normal';
    hint.textContent=CONFIG.softNo||"That's completely okay. Merry Christmas 🎄";
  });
  no.addEventListener('mouseenter',dodge);
  no.addEventListener('touchstart',dodge,{passive:false});
  no.addEventListener('click',dodge);

  // yes -> go to the celebration page
  yes.addEventListener('click',function(){
    $('btns').style.display='none';no.style.display='none';hint.style.display='none';
    $('q').textContent='You said yes! 💖';
    confetti();
    // floating hearts, then a pink heart wipe, then go to the next page
    var hs=document.createElement('div');hs.className='hearts';
    for(var k=0;k<26;k++){var hh=document.createElement('i');hh.textContent=['💖','💗','💕','❤️'][k%4];
      hh.style.left=(Math.random()*100)+'%';hh.style.fontSize=(18+Math.random()*26)+'px';
      hh.style.animationDelay=(Math.random()*.7)+'s';hs.appendChild(hh)}
    document.body.appendChild(hs);
    setTimeout(function(){
      var w=document.createElement('div');w.className='wipe on';w.innerHTML='<span>💖</span>';
      document.body.appendChild(w);
    },900);
    setTimeout(function(){window.location.href='yes.html'+location.search},1900);
  });
})();
