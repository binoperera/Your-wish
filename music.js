/* Built-in music: no audio files needed. Public-domain tunes played with a soft music-box sound.
   wish page  -> "Jingle Bells" + "We Wish You a Merry Christmas"
   yes page   -> a slow, romantic Pachelbel's Canon style piece */
(function(){
  var NOTES={C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11};
  function hz(n){var m=/^([A-G]#?)(\d)$/.exec(n);return 440*Math.pow(2,(NOTES[m[1]]+12*(+m[2]+1)-69)/12)}

  /* ---------- tracks: arrays of [note, startSeconds, durSeconds, volume] ---------- */
  function seq(list,spb,t0,vol,out){ // list of [note,beats]
    var t=t0;list.forEach(function(p){if(p[0])out.push([p[0],t,p[1]*spb*0.95,vol]);t+=p[1]*spb});return t;
  }
  function xmas(){
    var ev=[],spb=.46,t=0,i;
    // Jingle Bells chorus (C major, 8 bars of 4/4)
    var jb=[['E5',1],['E5',1],['E5',2],['E5',1],['E5',1],['E5',2],['E5',1],['G5',1],['C5',1.5],['D5',.5],['E5',4],
            ['F5',1],['F5',1],['F5',1],['F5',1],['F5',1],['E5',1],['E5',1],['E5',.5],['E5',.5],['E5',1],['D5',1],['D5',1],['E5',1],['D5',2],['G5',2]];
    var end=seq(jb,spb,0,.5,ev);
    var bass=['C3','C3','C3','C3','F3','C3','G3','G3'],ch={C3:['E4','G4'],F3:['A3','C4'],G3:['B3','D4']};
    for(i=0;i<8;i++){var b=bass[i],bt=i*4*spb;
      ev.push([b,bt,1.8*spb,.38]);ev.push([b,bt+2*spb,1.8*spb,.3]);
      ch[b].forEach(function(n,k){ev.push([n,bt+(1+k*.0)*spb,spb,.16]);ev.push([n,bt+(3)*spb,spb,.14])});}
    // We Wish You a Merry Christmas (G major, 3/4)
    spb=.5;t=end+.4;var s=t;
    var mc=[['D5',1],['G5',1],['G5',.5],['A5',.5],['G5',.5],['F#5',.5],['E5',1],['E5',1],['E5',1],['A5',1],['A5',.5],['B5',.5],['A5',.5],['G5',.5],
            ['F#5',1],['D5',1],['D5',1],['B5',1],['B5',.5],['C6',.5],['B5',.5],['A5',.5],['G5',1],['E5',1],['D5',.5],['D5',.5],['E5',1],['A5',1],['F#5',1],['G5',3]];
    t=seq(mc,spb,s,.5,ev);
    var bars=[['G3',['B3','D4']],['E3',['G3','B3']],['D3',['F#3','A3']],['D3',['F#3','A3']],['G3',['B3','D4']],['C3',['E3','G3']],['D3',['F#3','A3']],['G3',['B3','D4']]];
    bars.forEach(function(p,k){var bt=s+spb*(1+k*3);
      ev.push([p[0],bt,2.6*spb,.38]);
      [1,2].forEach(function(beat){p[1].forEach(function(n){ev.push([n,bt+beat*spb,spb*.9,.13])})});});
    return {events:ev,len:t+1.2};
  }
  function romance(){
    var ev=[],spb=.9; // one chord = 2 beats = 1.8s
    var bass=['D3','A2','B2','F#2','G2','D3','G2','A2'];
    var chords=[['D4','F#4','A4'],['A3','C#4','E4'],['B3','D4','F#4'],['F#3','A3','C#4'],['G3','B3','D4'],['D4','F#4','A4'],['G3','B3','D4'],['A3','C#4','E4']];
    var mel=['F#5','E5','D5','C#5','B4','A4','B4','C#5'];
    var hi=[['F#5','A5','D6'],['E5','A5','C#6'],['D5','F#5','B5'],['C#5','F#5','A5'],['B4','D5','G5'],['A4','D5','F#5'],['B4','D5','G5'],['C#5','E5','A5']];
    var cyc=2;
    for(var c=0;c<cyc;c++){for(var i=0;i<8;i++){
      var t=(c*8+i)*2*spb;
      ev.push([bass[i],t,2*spb*1.6,.45]);
      var ar=chords[i];var pat=[ar[0],ar[1],ar[2],ar[1],ar[0],ar[1],ar[2],ar[1]];
      pat.forEach(function(n,k){ev.push([n,t+k*spb/2,spb*1.2,.2])});
      if(c%2===0)ev.push([mel[i],t,2*spb*1.8,.42]);
      else hi[i].concat([hi[i][1]]).forEach(function(n,k){ev.push([n,t+k*spb/2,spb*1.4,.26])});
    }}
    return {events:ev,len:cyc*8*2*spb+1.5};
  }
  var TRACKS={xmas:xmas,romance:romance};

  /* ---------- audio engine ---------- */
  var ctx=null,master=null,analyser=null,timer=null,current=null,want=null,playing=false;
  function store(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){}}
  function ensure(){
    if(ctx)return true;
    var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
    ctx=new AC();ctx.addEventListener('statechange',onState);return true;
  }
  function chain(){
    master=ctx.createGain();master.gain.value=0;
    var dry=ctx.createGain();dry.gain.value=.8;
    var dl=ctx.createDelay(1);dl.delayTime.value=.32;
    var fb=ctx.createGain();fb.gain.value=.38;
    var lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2800;
    var wet=ctx.createGain();wet.gain.value=.35;
    master.connect(dry);dry.connect(ctx.destination);
    master.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(wet);wet.connect(ctx.destination);
    analyser=ctx.createAnalyser();analyser.fftSize=1024;dry.connect(analyser);wet.connect(analyser);
    master.gain.setTargetAtTime(.5,ctx.currentTime,.4);
  }
  var P=[[1,1],[2.01,.32],[4.1,.1]];
  function voice(n,t,d,v){
    var f=hz(n),g=ctx.createGain(),dec=Math.max(.5,d);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.5,t+.006);
    g.gain.exponentialRampToValueAtTime(.0001,t+dec);
    g.connect(master);
    P.forEach(function(p){var o=ctx.createOscillator(),pg=ctx.createGain();
      o.type='sine';o.frequency.value=f*p[0];pg.gain.value=p[1];o.connect(pg);pg.connect(g);
      o.start(t);o.stop(t+dec+.05);});
  }
  function cycle(tr,t){
    if(!playing||current!==tr)return;
    var def=TRACKS[tr]();
    def.events.forEach(function(e){voice(e[0],t+e[1],e[2],e[3])});
    var next=t+def.len;
    timer=setTimeout(function(){cycle(tr,next)},Math.max(200,(next-ctx.currentTime-1.5)*1000));
  }
  function run(){
    if(!want||playing||!ctx||ctx.state!=='running')return;
    playing=true;current=want;chain();cycle(current,ctx.currentTime+.15);ui();
  }
  function halt(){
    playing=false;clearTimeout(timer);
    if(master&&ctx){var m=master;try{m.gain.cancelScheduledValues(ctx.currentTime);m.gain.setTargetAtTime(0,ctx.currentTime,.12)}catch(e){}
      setTimeout(function(){try{m.disconnect()}catch(e){}},1200)}
    master=null;ui();
  }
  function onState(){if(ctx.state==='running')run();else ui()}

  function kick(){ // resume the audio engine, then play (works on desktop and iPhone)
    try{var p=ctx.resume();if(p&&p.then)p.then(run,function(){})}catch(e){}
    run();
  }
  var api={
    auto:function(track){ // start this track unless the visitor muted it
      want=track;
      if(store('music')==='off'){ui();return}
      if(!ensure())return;
      if(playing&&current!==track)halt();
      kick();ui();
    },
    toggle:function(){
      if(playing){store('music','off');halt();return}
      store('music','on');if(!ensure())return;
      kick();ui();
    },
    get playing(){return playing},
    _analyser:function(){return analyser}
  };
  window.Music=api;

  /* ---------- button ---------- */
  var btn,lab;
  function ui(){
    if(!btn)return;
    btn.textContent=playing?'🔊':'🔇';
    btn.className=playing?'on':(store('music')==='off'?'':'wait');
    btn.title=playing?'Music on, tap to mute':'Tap for music';
    if(lab)lab.style.display=playing||store('music')==='off'?'none':'block';
    btn.setAttribute('aria-label',btn.title);
  }
  function mk(){
    btn=document.createElement('button');btn.id='musicbtn';btn.type='button';
    btn.addEventListener('click',function(e){e.stopPropagation();api.toggle()});
    lab=document.createElement('div');lab.id='musiclab';lab.textContent='Tap for music 🎵';
    document.body.appendChild(lab);document.body.appendChild(btn);ui();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mk);else mk();
  // browsers only allow sound after a tap: start on the first tap if music is wanted
  ['pointerdown','click','touchend','keydown'].forEach(function(ev){
    addEventListener(ev,function(e){
      if(playing||!want||store('music')==='off')return;
      if(e.target&&e.target.id==='musicbtn')return;
      if(!ensure())return;kick();
    },true);
  });
})();
