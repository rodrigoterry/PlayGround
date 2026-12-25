const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const mapCanvas=document.getElementById('map'),mctx=mapCanvas.getContext('2d');
let W,H,game=false,paused=false,last=0,t=0,shake=0,kills=0,alive=28,ammo=30,reserve=120,hp=100,zoneR=520,zoneTarget=520,mouse={x:0,y:0,down:false};
const WORLD=1800; let player,enemies=[],bullets=[],pickups=[],particles=[];
function resize(){W=canvas.width=innerWidth*devicePixelRatio;H=canvas.height=innerHeight*devicePixelRatio;canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px'} addEventListener('resize',resize);resize();
function rand(a,b){return a+Math.random()*(b-a)}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function init(){player={x:0,y:0,a:0,vx:0,vy:0,fire:0}; enemies=[];bullets=[];particles=[];pickups=[];kills=0;alive=28;ammo=30;reserve=120;hp=100;zoneR=520;zoneTarget=520;t=0;shake=0;
 for(let i=0;i<35;i++){let a=rand(0,Math.PI*2),r=rand(300,780);enemies.push({x:Math.cos(a)*r,y:Math.sin(a)*r,a:0,hp:rand(45,75),cd:rand(.2,1.5),hit:0})}
 for(let i=0;i<30;i++){let a=rand(0,Math.PI*2),r=rand(120,800);pickups.push({x:Math.cos(a)*r,y:Math.sin(a)*r,type:Math.random()<.7?'ammo':'med'})}
 updateHud();}
const keys={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='r')reload()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
canvas.addEventListener('mousemove',e=>{mouse.x=e.clientX*devicePixelRatio;mouse.y=e.clientY*devicePixelRatio});
canvas.addEventListener('mousedown',()=>mouse.down=true);addEventListener('mouseup',()=>mouse.down=false);canvas.addEventListener('contextmenu',e=>e.prevent());
// touch joystick
let joy={id:null,x:0,y:0,active:false};const stick=document.getElementById('stick');
stick.addEventListener('touchstart',e=>{let q=e.changedTouches[0];joy.id=q.identifier;joy.active=true;updateJoy(q)}, {passive:false});
stick.addEventListener('touchmove',e=>{e.preventDefault();for(let q of e.changedTouches)if(q.identifier===joy.id)updateJoy(q)},{passive:false});
stick.addEventListener('touchend',e=>{for(let q of e.changedTouches)if(q.identifier===joy.id){joy.active=false;joy.x=joy.y=0}});
function updateJoy(q){let r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;joy.x=Math.max(-1,Math.min(1,(q.clientX-cx)/50));joy.y=Math.max(-1,Math.min(1,(q.clientY-cy)/50))}
document.getElementById('fire').addEventListener('touchstart',e=>{e.preventDefault();mouse.down=true},{passive:false});document.getElementById('fire').addEventListener('touchend',()=>mouse.down=false);
canvas.addEventListener('touchstart',e=>{if(!joy.active){let q=e.touches[0];mouse.x=q.clientX*devicePixelRatio;mouse.y=q.clientY*devicePixelRatio}},{passive:true});
function reload(){if(ammo<30&&reserve>0){let n=Math.min(30-ammo,reserve);reserve-=n;ammo+=n;showMsg('RELOADING');}}
function showMsg(s){let el=document.getElementById('message');el.textContent=s;el.classList.add('show');clearTimeout(showMsg.tm);showMsg.tm=setTimeout(()=>el.classList.remove('show'),900)}
function updateHud(){document.getElementById('hp').style.width=Math.max(0,hp)+'%';document.getElementById('hptext').textContent=Math.ceil(hp);document.getElementById('ammoNum').textContent=ammo;document.querySelector('#ammo span').textContent='/ '+reserve;document.getElementById('alive').textContent=alive;document.getElementById('kills').innerHTML='ALIVE &nbsp;<b id="alive">'+alive+'</b>';}
function shoot(){if(ammo<=0){reload();return}ammo--;player.fire=.08;shake=4;let a=player.a+rand(-.018,.018);bullets.push({x:player.x+Math.cos(a)*24,y:player.y+Math.sin(a)*24,vx:Math.cos(a)*850,vy:Math.sin(a)*850,life:.75,enemy:false});for(let i=0;i<4;i++)particles.push({x:player.x+Math.cos(a)*28,y:player.y+Math.sin(a)*28,vx:Math.cos(a)*rand(100,260)+rand(-30,30),vy:Math.sin(a)*rand(100,260)+rand(-30,30),life:.12,color:'#ffd66b'})}
function endGame(win){game=false;document.getElementById('end').style.display='flex';document.getElementById('endTitle').textContent=win?'VICTORY':'ELIMINATED';document.getElementById('endSub').textContent=win?'SECTOR 7 SECURED':'MISSION FAILED';document.getElementById('endStats').textContent=kills+' KILLS   •   '+alive+' RANK';}
document.getElementById('play').onclick=()=>{document.getElementById('start').style.display='none';init();game=true;last=performance.now();requestAnimationFrame(loop)};
document.getElementBy('again')?.addEventListener?.('click',()=>location.reload());document.getElementById('again').onclick=()=>location.reload();
function loop(now){if(!game)return;let dt=Math.min(.033,(now-last)/1000||0);last=now;t+=dt;update(dt);draw();requestAnimationFrame(loop)}
function update(dt){player.fire-=dt;shake*=.82;
 let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy.x,dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+joy.y;let l=Math.hypot(dx,dy)||1;player.vx+=((dx/l)*190-player.vx)*Math.min(1,dt*9);player.vy+=((dy/l)*190-player.vy)*Math.min(1,dt*9);player.x+=player.vx*dt;player.y+=player.vy*dt;
 let sx=W/2,sy=H/2;player.a=Math.atan2(mouse.y-sy,mouse.x-sx);
 if(mouse.down&&player.fire<=0)shoot();
 for(let i=bullets.length-1;i>=0;i--){let b=bullets[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(b.life<=0){bullets.splice(i,1);continue}if(!b.enemy){for(let j=enemies.length-1;j>=0;j--){let e=enemies[j];if(Math.hypot(b.x-e.x,b.y-e.y)<22){b.life=0;e.hp-=34;e.hit=.12;if(e.hp<=0){for(let n=0;n<12;n++)particles.push({x:e.x,y:e.y,vx:rand(-170,170),vy:rand(-170,170),life:.7,color:'#ffb52b'});enemies.splice(j,1);kills++;alive--}break}}}else if(Math.hypot(b.x-player.x,b.y-player.y)<20){b.life=0;hp-=rand(5,9);shake=8}}
 for(let i=enemies.length-1;i>=0;i--){let e=enemies[i],d=dist(e,player);e.hit-=dt;e.a=Math.atan2(player.y-e.y,player.x-e.x);if(d<520&&d>70){e.x+=Math.cos(e.a)*90*dt;e.y+=Math.sin(e.a)*90*dt}else if(d<=70){e.x-=Math.cos(e.a)*35*dt;e.y-=Math.sin(e.a)*35*dt}e.cd-=dt;if(d<430&&e.cd<=0){e.cd=rand(.7,1.4);let a=e.a+rand(-.12,.12);bullets.push({x:e.x,y:e.y,vx:Math.cos(a)*520,vy:Math.sin(a)*520,life:1.2,enemy:true})}}
 for(let i=pickups.length-1;i>=0;i--){let p=pickups[i];if(dist(p,player)<34){if(p.type==='ammo')reserve=Math.min(180,reserve+30);else hp=Math.min(100,hp+35);pickups.splice(i,1);showMsg(p.type==='ammo'?'AMMO COLLECTED':'MED KIT USED')}}
 if(dist(player,{x:0,y:0})>zoneR)hp-=10*dt;
 zoneTarget=520-Math.min(420,t*.85);zoneR+=((zoneTarget-zoneR)*dt*.15);
 document.getElementById('zone').textContent=formatTime(Math.max(0,150-t));for(let i=particles.length-1;i>=0;i--){let p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(p.life<=0)particles.splice(i,1)}
 if(Math.random()<.002&&enemies.length<12)alive--;
 updateHud();if(hp<=0)endGame(false);else if(enemies.length===0){alive=1;updateHud();endGame(true)}
}
function formatTime(s){let m=Math.floor(s/60),sec=Math.floor(s%60);return m+':'+(sec<10?'0':'')+sec}
function draw(){ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);ctx.clearRect(0,0,innerWidth,innerHeight);let sx=innerWidth/2-player.x+(rand(-1,1)*shake),sy=innerHeight/2-player.y+(rand(-1,1)*shake);
 ctx.save();ctx.translate(sx,sy);
 // terrain
 ctx.fillStyle='#5d7447';ctx.fillRect(-WORLD,-WORLD,WORLD*2,WORLD*2);ctx.fillStyle='rgba(255,255,255,.018)';for(let x=-WORLD;x<WORLD;x+=72){ctx.fillRect(x,-WORLD,35,WORLD*2)}
 // roads
 ctx.save();ctx.rotate(.18);ctx.fillStyle='#69705e';ctx.fillRect(-WORLD,-45,WORLD*2,90);ctx.fillStyle='#8a8a72';ctx.fillRect(-WORLD,-9,WORLD*2,18);ctx.restore();ctx.save();ctx.rotate(-.55);ctx.fillStyle='#69705e';ctx.fillRect(-WORLD,-35,WORLD*2,70);ctx.restore();
 // buildings, crates, rocks
 ctx.fillStyle='#2f3a3d';ctx.fillRect(-680,-520,260,180);ctx.fillStyle='#46565a';ctx.fillRect(-650,-500,220,140);ctx.fillStyle='#20292c';ctx.fillRect(-620,-470,55,110);ctx.fillRect(-510,-470,50,110);
 ctx.fillStyle='#3a4141';ctx.fillRect(430,-680,250,210);ctx.fillStyle='#697271';ctx.fillRect(455,-655,200,160);ctx.fillStyle='#202728';for(let i=0;i<4;i++)ctx.fillRect(480+i*38,-625,24,22);
 ctx.fillStyle='#8e7a55';for(let i=0;i<55;i++){let x=((i*137)%1300)-650,y=((i*239)%1300)-650;ctx.fillRect(x,y,18,18);ctx.fillStyle=i%2?'#9d8d68':'#75684e';ctx.fillRect(x-2,y-2,22,4);ctx.fillStyle='#8e7a55'}
 ctx.fillStyle='#596c55';for(let i=0;i<40;i++){let x=((i*191)%1500)-750,y=((i*317)%1500)-750;ctx.beginPath();ctx.arc(x,y,10+((i*7)%18),0,Math.PI*2);ctx.fill()}
 // zone
 ctx.strokeStyle='rgba(74,193,255,.9)';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,zoneR,0,Math.PI*2);ctx.stroke();ctx.fillStyle='rgba(64,160,220,.08)';ctx.fill();
 // pickups
 for(let p of pickups){ctx.fillStyle=p.type==='ammo'?'#ffc52b':'#75df87';ctx.fillRect(p.x-9,p.y-9,18,18);ctx.fillStyle='#202020';ctx.fillRect(p.x-5,p.y-5,10,10)}
 // enemies
 for(let e of enemies){ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.a);ctx.fillStyle=e.hit>0?'#fff':'#b33f38';ctx.beginPath();ctx.moveTo(-12,-12);ctx.lineTo(18,0);ctx.lineTo(-12,12);ctx.closePath();ctx.fill();ctx.rotate(-e.a);ctx.fillStyle='#171d20';ctx.fillRect(-14,-14,28,28);ctx.fillStyle='#ffb52b';ctx.fillRect(-14,-20,28*(e.hp/75),3);ctx.restore()}
 // player
 ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.a);ctx.fillStyle='#252d31';ctx.beginPath();ctx.moveTo(-15,-13);ctx.lineTo(18,0);ctx.lineTo(-15,13);ctx.closePath();ctx.fill();ctx.fillStyle='#d69d67';ctx.beginPath();ctx.arc(5,0,10,0,Math.PI*2);ctx.fill();ctx.fillStyle='#202528';ctx.fillRect(-2,-17,14,34);ctx.fillStyle='#d5d7d4';ctx.fillRect(8,-4,32,8);if(player.fire>0){ctx.fillStyle='#ffd45b';ctx.beginPath();ctx.moveTo(40,0);ctx.lineTo(58,-8);ctx.lineTo(52,8);ctx.closePath();ctx.fill()}ctx.restore();
 // bullets
 ctx.fillStyle='#fff7b0';for(let b of bullets){ctx.beginPath();ctx.arc(b.x,b.y,3,0,7);ctx.fill()}for(let p of particles){ctx.globalAlpha=Math.max(0,p.life*2);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,4,4)}ctx.globalAlpha=1;
 ctx.restore();drawMap();
}
function drawMap(){mctx.clearRect(0,0,150,150);mctx.save();mctx.translate(75,75);mctx.scale(.075,.075);mctx.fillStyle='rgba(255,255,255,.18)';mctx.fillRect(-500,-500,1000,1000);mctx.strokeStyle='rgba(95,199,255,.9)';mctx.beginPath();mctx.arc(0,0,zoneR*.075,0,7);mctx.stroke();mctx.fillStyle='#ffcc38';mctx.beginPath();mctx.moveTo(player.x-10,player.y);mctx.lineTo(player.x+10,player.y-8);mctx.lineTo(player.x+10,player.y+8);mctx.fill();mctx.fillStyle='#ff554d';for(let e of enemies.slice(0,20))if(dist(e,player)<600){mctx.beginPath();mctx.arc(e.x,e.y,5,0,7);mctx.fill()}mctx.restore()}
