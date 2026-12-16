(function(){
  var $=function(i){return document.getElementById(i)};
  var panel=$('game'),cv=$('gcanvas'),x=cv.getContext('2d'),W=360,H=480;
  var S=null,raf=0,last=0,keys={};
  var best=0;try{best=+localStorage.getItem('giftBest')||0}catch(e){}
  function size(){
    W=Math.max(240,Math.min(360,innerWidth-32));
    H=Math.max(300,Math.min(480,innerHeight-170));
    var d=window.devicePixelRatio||1;
    cv.width=W*d;cv.height=H*d;cv.style.width=W+'px';cv.style.height=H+'px';x.setTransform(d,0,0,d,0,0);
  }
  var TYPES=[{e:'🎁',p:1,w:58},{e:'⭐',p:3,w:15},{e:'💖',p:2,w:17},{e:'🪨',p:0,w:10,bad:1}];
  function pick(){
    var bad=Math.min(.32,.12+S.score*.004),r=Math.random();
    if(r<bad)return TYPES[3];
    r=Math.random()*90;
    return r<58?TYPES[0]:r<73?TYPES[1]:TYPES[2];
  }
  function start(){
    size();
    S={px:W/2,items:[],pops:[],score:0,lives:3,spawn:0,over:false};
    $('gover').hidden=true;hud();
    cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);
  }
  function hud(){
    $('gscore').textContent=S.score;
    var h='';for(var i=0;i<3;i++)h+=i<S.lives?'❤️':'🖤';
    $('glives').textContent=h;
  }
  function end(){
    S.over=true;
    if(S.score>best){best=S.score;try{localStorage.setItem('giftBest',best)}catch(e){}}
    var m=S.score<10?'Warming up 🎄':S.score<25?'Nice catching! 🎁':S.score<45?"Santa's best helper 🎅":'Legend! ✨';
    $('gmsg').textContent=m;
    $('gres').textContent='Score '+S.score+'  |  Best '+best;
    $('gover').hidden=false;
  }
  function loop(now){
    var lk=$('lock');if(!panel||panel.hidden||lk.style.display==='none'||lk.className==='gone'){return} // closed, or the surprise unlocked
    var dt=Math.min(.05,(now-last)/1000);last=now;
    if(!S.over)update(dt);
    draw();
    raf=requestAnimationFrame(loop);
  }
  var BW=76,BY=function(){return H-44};
  function update(dt){
    var kv=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0);
    if(kv)S.px=Math.max(BW/2,Math.min(W-BW/2,S.px+kv*380*dt));
    S.spawn-=dt;
    if(S.spawn<=0){
      var t=pick();S.items.push({x:20+Math.random()*(W-40),y:-24,t:t,rot:Math.random()*6});
      S.spawn=Math.max(.42,.95-S.score*.012);
    }
    var vy=Math.min(330,125+S.score*3.2);
    for(var i=S.items.length-1;i>=0;i--){
      var it=S.items[i];it.y+=vy*dt;it.rot+=dt*2;
      var cy=BY();
      if(it.y>cy-18&&it.y<cy+26&&Math.abs(it.x-S.px)<BW/2+6){
        S.items.splice(i,1);
        if(it.t.bad){S.lives--;S.pops.push({x:it.x,y:cy-20,s:'-1 ❤️',a:1,c:'#ff7a8a'});hud();if(S.lives<=0)end()}
        else{S.score+=it.t.p;S.pops.push({x:it.x,y:cy-20,s:'+'+it.t.p,a:1,c:'#f4d58d'});hud()}
      }else if(it.y>H+30)S.items.splice(i,1);
    }
    S.pops=S.pops.filter(function(p){p.y-=40*dt;p.a-=dt*1.4;return p.a>0});
  }
  function draw(){
    x.clearRect(0,0,W,H);x.textAlign='center';x.textBaseline='middle';
    S.items.forEach(function(it){x.font='30px serif';x.fillText(it.t.e,it.x,it.y)});
    x.font='52px serif';x.fillText('🧺',S.px,BY());
    x.font='bold 18px Georgia,serif';
    S.pops.forEach(function(p){x.globalAlpha=Math.max(p.a,0);x.fillStyle=p.c;x.fillText(p.s,p.x,p.y);x.globalAlpha=1});
  }
  function moveTo(cx){
    if(!S)return;var r=cv.getBoundingClientRect();
    S.px=Math.max(BW/2,Math.min(W-BW/2,cx-r.left));
  }
  cv.addEventListener('pointermove',function(e){moveTo(e.clientX)});
  cv.addEventListener('pointerdown',function(e){moveTo(e.clientX);try{cv.setPointerCapture(e.pointerId)}catch(x){}});
  addEventListener('keydown',function(e){if(!panel.hidden&&/Arrow/.test(e.key)){keys[e.key]=1;e.preventDefault()}});
  addEventListener('keyup',function(e){keys[e.key]=0});
  $('playbtn').addEventListener('click',function(){panel.hidden=false;start()});
  $('gclose').addEventListener('click',function(){panel.hidden=true;cancelAnimationFrame(raf)});
  $('gagain').addEventListener('click',start);
  addEventListener('resize',function(){if(!panel.hidden&&S){size();S.px=Math.min(S.px,W-BW/2)}});
  window.GiftGame={state:function(){return S}};
})();
