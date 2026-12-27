// 게임 '틈새 반사'. game_console.ino와 같은 정수 계산을 하므로 같은 입력이면 화면 메모리 1,024바이트가 똑같다.
// 화면은 fb, 소리는 beep에 남긴다. fps와 split(이동을 1화소씩 나눠 검사할지)은 실행 중에 바꿀 수 있다.
const SCREEN={W:128,H:64,BYTES:1024,PAGES:8};
const BUTTON={LEFT:1,RIGHT:2,A:4,B:8};
const GAME={WALL_Y:34,WALL_H:2,GAP:40,PAD_Y:61,PAD_W:22,BALL:3,STAR:7,TOP:9,PAD_SPEED:100,WALL_SPEED:30,BALL_SPEED:60,SPEED_UP:4,MAX_SPEED:180,FPS:30};
// 화면 한 장을 보내는 시간(초): 페이지마다 명령 5바이트(주소, 제어, 명령 3개)와 자료 130바이트(주소, 제어, 화소 128개). 바이트마다 9비트, 시작과 정지에 2비트
const screenBits=()=>SCREEN.PAGES*((5*9+2)+((2+SCREEN.W)*9+2));
const FONT35=[0x7b6f,0x2c97,0x62a7,0x628e,0x5bc9,0x798e,0x39ef,0x7252,0x7bef,0x7bce,0x2bed,0x6bae,0x3923,0x6b6e,0x79a7,0x79a4,0x396b,0x5bed,0x7497,0x126a,0x5bad,0x4927,0x5fed,0x6b6d,0x2b6a,0x6ba4,0x2b73,0x6bad,0x388e,0x7492,0x5b6f,0x5b6a,0x5bfd,0x5aad,0x5a92,0x72a7];
class GapBounce{
  constructor({fps=GAME.FPS,split=true,seed=1,best=0}={}){Object.assign(this,{fps,split,seed,best,fb:new Uint8Array(SCREEN.BYTES),state:'title',score:0,lives:3,ballX:0,ballY:0,speedX:0,speedY:0,padX:53*256,gapX:46*256,gapDir:1,starX:60,starY:16,last:0,beep:null})}
  pixel(x,y){if(x<0||x>127||y<0||y>63)return;this.fb[(y>>3)*128+x]|=1<<(y&7)}
  box(x,y,w,h){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.pixel(x+i,y+j)}
  text(x,y,s,k){for(const c of s){if(c!==' '){const n=c>='A'?c.charCodeAt(0)-55:+c;for(let i=0;i<15;i++)if(FONT35[n]>>(14-i)&1)this.box(x+i%3*k,y+(i/3|0)*k,k,k)}x+=4*k}}
  rnd(n){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return(this.seed>>>16)%n}
  static hit(ax,ay,aw,ah,bx,by,bw,bh){return ax<bx+bw&&bx<ax+aw&&ay<by+bh&&by<ay+ah}
  hitWall(x,y){const G=GAME;if(y+G.BALL<=G.WALL_Y||y>=G.WALL_Y+G.WALL_H)return false;const g=this.gapX>>8;return x<g||x+G.BALL>g+G.GAP}
  newStar(){const G=GAME;do{this.starX=2+this.rnd(117);this.starY=this.rnd(2)?11+this.rnd(15):38+this.rnd(13)}while(GapBounce.hit(this.ballX>>8,this.ballY>>8,G.BALL,G.BALL,this.starX,this.starY,G.STAR,G.STAR))}
  setBall(dir,up){const G=GAME,v=Math.min(G.MAX_SPEED,G.BALL_SPEED+G.SPEED_UP*this.score),d=[[-222,128],[-165,196],[-88,241],[0,256],[88,241],[165,196],[222,128]][dir];this.speedX=v*d[0];this.speedY=up*v*d[1]}
  moveBall(){const G=GAME,B=G.BALL;let dx=Math.trunc(this.speedX/this.fps),dy=Math.trunc(this.speedY/this.fps);
    const n=this.split?Math.max(1,Math.trunc((Math.max(Math.abs(dx),Math.abs(dy))+255)/256)):1;dx=Math.trunc(dx/n);dy=Math.trunc(dy/n);
    for(let i=0;i<n;i++){
      this.ballX+=dx;let x=this.ballX>>8,y=this.ballY>>8;
      if(x<1||x+B>127||this.hitWall(x,y)){this.ballX-=dx;dx=-dx;this.speedX=-this.speedX;this.beep=[2400,10]}
      this.ballY+=dy;x=this.ballX>>8;y=this.ballY>>8;
      if(y<G.TOP||this.hitWall(x,y)){this.ballY-=dy;dy=-dy;this.speedY=-this.speedY;this.beep=[2400,10]}
      else if(dy>0&&GapBounce.hit(x,y,B,B,this.padX>>8,G.PAD_Y,G.PAD_W,2)){const rel=x+1-(this.padX>>8);this.setBall(Math.min(6,Math.max(0,Math.trunc(rel*7/G.PAD_W))),-1);this.ballY=(G.PAD_Y-B)*256;this.beep=[3000,15];return}
      else if(y>63){this.state=--this.lives?'ready':'over';this.beep=[500,300];if(this.state==='over'&&this.score>this.best)this.best=this.score;return}
      if(GapBounce.hit(x,y,B,B,this.starX,this.starY,G.STAR,G.STAR)){this.score++;this.beep=[4000,60];this.newStar()}}}
  moveWall(){const G=GAME,d=Math.trunc(this.gapDir*G.WALL_SPEED*256/this.fps);this.gapX+=d;if(this.gapX<256||this.gapX>(127-G.GAP)*256){this.gapX-=d;this.gapDir=-this.gapDir}
    for(let i=0;this.state==='play'&&i<64&&this.hitWall(this.ballX>>8,this.ballY>>8);i++){this.ballX+=this.gapDir*64;this.speedX=this.gapDir*Math.abs(this.speedX)}}
  // 화면 한 장: 입력으로 상태를 바꾸고 화면 메모리를 다시 그린다
  frame(now){const G=GAME,{LEFT,RIGHT,A,B}=BUTTON;let pressed=now&~this.last;this.last=now;this.beep=null;
    if(this.state==='title'||this.state==='over'){this.seed=(this.seed+1)>>>0;if(pressed&A){this.score=0;this.lives=3;this.state='ready';this.newStar();this.beep=[3500,80];pressed=0}}
    if(this.state==='play'&&pressed&B)this.state='pause';else if(this.state==='pause'&&pressed&(A|B)){this.state='play';pressed=0}
    if(this.state==='ready'||this.state==='play'){const d=Math.trunc(G.PAD_SPEED*256/this.fps);if(now&LEFT)this.padX-=d;if(now&RIGHT)this.padX+=d;this.padX=Math.min((127-G.PAD_W)*256,Math.max(256,this.padX));this.moveWall()}
    if(this.state==='ready'){this.ballX=this.padX+((G.PAD_W-G.BALL)/2|0)*256;this.ballY=(G.PAD_Y-G.BALL)*256;if(pressed&A){this.setBall(2+2*this.rnd(2),-1);this.state='play';this.beep=[3000,15]}}
    else if(this.state==='play')this.moveBall();
    this.draw()}
  draw(){const G=GAME;this.fb.fill(0);
    if(this.state==='title'){this.text(24,12,'GAP BOUNCE',2);this.text(42,32,'PRESS A',1);this.text(46,48,'BEST',1);this.text(66,48,String(this.best),1);return}
    this.text(2,1,String(this.score),1);for(let i=0;i<this.lives;i++)this.box(123-i*5,2,G.BALL,G.BALL);
    this.box(0,G.TOP-1,128,1);this.box(0,G.TOP,1,64-G.TOP);this.box(127,G.TOP,1,64-G.TOP);
    const g=this.gapX>>8;this.box(1,G.WALL_Y,g-1,G.WALL_H);this.box(g+G.GAP,G.WALL_Y,127-g-G.GAP,G.WALL_H);this.box(this.padX>>8,G.PAD_Y,G.PAD_W,2);
    [0x08,0x1C,0x7F,0x3E,0x1C,0x3E,0x22].forEach((b,j)=>{for(let i=0;i<7;i++)if(b>>(6-i)&1)this.pixel(this.starX+i,this.starY+j)});
    if(this.state!=='over')this.box(this.ballX>>8,this.ballY>>8,G.BALL,G.BALL);
    if(this.state==='pause')this.text(44,22,'PAUSE',2);
    if(this.state==='over'){this.text(28,17,'GAME OVER',2);this.text(46,44,'BEST',1);this.text(66,44,String(this.best),1)}}
  // 켜진 화소를 가로로 이어진 구간으로 묶은 SVG 경로
  static path(fb){let s='';for(let y=0;y<64;y++)for(let x=0;x<128;x++){const on=x=>fb[(y>>3)*128+x]>>(y&7)&1;if(!on(x))continue;let w=1;while(x+w<128&&on(x+w))w++;s+=`M${x} ${y}h${w}v1h-${w}z`;x+=w}return s}
}
if(typeof module!=='undefined')module.exports={SCREEN,BUTTON,GAME,GapBounce,screenBits};
