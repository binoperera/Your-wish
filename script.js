(function(){
  var $=function(i){return document.getElementById(i)};
  var her=CONFIG.herName.trim(), me=CONFIG.myName.trim();
  if(her){$('title').textContent="Merry Christmas, "+her;$('greet').textContent="Dear "+her+",";document.title="Something for you, "+her+" 🎄"}
  if(me){$('sig').textContent="With a warm heart, "+me+" 🎄"}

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
    var o=$('opening');o.className='go';confetti();
    setTimeout(function(){
      var w=$('wish');w.classList.add('in');
      w.scrollIntoView({behavior:'smooth',block:'start'});
      w.classList.remove('pop');void w.offsetWidth;w.classList.add('pop');confetti();
    },1100);
    setTimeout(function(){o.className='';busy=false},2100);
  });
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
    var t=r[1].replace(/&/g,'&amp;').replace(/</g,'&lt;');
    return '<button class="flip" aria-label="Reveal a reason"><div class="in2"><div class="face front">'+r[0]+'</div><div class="face back">'+t+'</div></div></button>';
  }).join('');
  $('grid').addEventListener('click',function(e){var b=e.target.closest('.flip');if(b)b.classList.toggle('on')});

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
  var lines=['Nice try 😏','Are you sure?','The button is shy today','Think about it once more 🥺','That one is stuck on Yes','Just press Yes 💖'];
  function dodge(e){
    if(e&&e.cancelable)e.preventDefault();
    tries++;hint.textContent=lines[Math.min(tries-1,lines.length-1)];
    no.style.position='fixed';
    var w=no.offsetWidth,h=no.offsetHeight;
    no.style.left=Math.max(8,Math.random()*(innerWidth-w-16))+'px';
    no.style.top=Math.max(8,Math.random()*(innerHeight-h-16))+'px';
    yes.style.transform='scale('+Math.min(1+tries*.12,1.7)+')';
  }
  no.addEventListener('mouseenter',dodge);
  no.addEventListener('touchstart',dodge,{passive:false});
  no.addEventListener('click',dodge);

  // yes + reply
  var choice='';
  yes.addEventListener('click',function(){
    $('btns').style.display='none';no.style.display='none';hint.style.display='none';
    $('q').textContent='💖';
    $('after').style.display='block';
    confetti();$('after').scrollIntoView({behavior:'smooth',block:'start'});
    build();
  });
  $('opts').addEventListener('click',function(e){
    var b=e.target.closest('.opt');if(!b)return;
    document.querySelectorAll('.opt').forEach(function(o){o.setAttribute('aria-pressed','false')});
    b.setAttribute('aria-pressed','true');choice=b.dataset.v;build();
  });
  $('day').addEventListener('input',build);$('time').addEventListener('input',build);
  function text(){
    var t="Yes, I'd love to go on a date with you! 💖";
    if(choice)t+="\nI pick: "+choice+".";
    if($('day').value)t+="\nDay: "+$('day').value+($('time').value?" at "+$('time').value:"")+".";
    t+="\nMerry Christmas 🎄"+(her?" - "+her:"");
    return t;
  }
  function build(){
    var m=$('msg');m.style.display='block';m.textContent=text();
    var wa=$('wa'),n=(CONFIG.whatsapp||'').replace(/\D/g,'');
    if(n){wa.style.display='inline-block';wa.href='https://wa.me/'+n+'?text='+encodeURIComponent(text())}
  }
  $('copy').addEventListener('click',function(){
    build();var b=this;
    try{navigator.clipboard.writeText(text()).then(function(){b.textContent='Copied! Paste it to me 💌'},function(){b.textContent='Select the text above and copy it 💌'})}
    catch(e){b.textContent='Select the text above and copy it 💌'}
  });
})();
