// 분광기의 3D 모형. 화면의 x는 슬릿에서 격자로 가는 방향(u), y는 위쪽, z는 −v다. 휴대전화 판에 붙는 부품은 판의 좌표(s, y, n)로 만든 뒤 돌려 놓는다.
// pose(q)는 휴대전화를 떼었다가 다시 대면서 광원을 바꾸고, 격자에서 나온 색의 방향과 화면에 나타난 스펙트럼을 보여 준다.
function spectroBuild(){
  const T=D.t,Hc=D.axis,W=D.box.w,X0=-110,M='#d9b47c',DK='#35342c',TEAL='#1f7a86',OR='#e9a21b',RED='#c8201c',parts={};
  const CLEAR=mat('#2c6fbb',{transparent:true,opacity:.24,depthWrite:false}),FOAM=mat('#2a2924',{roughness:1});
  const root=(...c)=>{const g=group('',...c);g.position.x=X0;return g};
  const shape=(P,holes=[])=>{const s=shapeOf(P);s.holes=holes;return s},ext=(s,h,m)=>mesh(new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:30}),m);
  const box=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]],hole=(a,b,c,d)=>{const p=new THREE.Path();[[a,b],[a,d],[c,d],[c,b]].forEach(([x,y],i)=>p[i?'lineTo':'moveTo'](x,y));p.closePath();return p};
  // cross: (v,y) 모양을 u0에서 h만큼 / side: (u,y) 모양을 v0에서 h만큼 / flat: (u,v) 모양을 y0에서 h만큼 / rear: (s,y) 모양을 n0에서 h만큼
  const cross=(s,u0,h,m)=>{const o=ext(s,h,m);o.rotation.y=Math.PI/2;o.position.x=u0;return o};
  const side=(s,v0,h,m)=>{const o=ext(s,h,m);o.position.z=-v0-h;return o};
  const flat=(s,y0,h,m)=>{const o=ext(s,h,m);o.rotation.x=-Math.PI/2;o.position.y=y0;return o};
  const rear=(...c)=>{const g=group('',...c);g.rotation.y=Math.PI/2+D.phi*RAD;g.position.set(D.L,0,0);return g},on=(s,n0,h,m)=>{const o=ext(s,h,m);o.position.z=n0;return o};
  const win=(w,h)=>hole(-w/2,Hc-h/2,w/2,Hc+h/2);
  // 슬릿
  const S=D.slit,by=[Hc-S.boltY,Hc+S.boltY],bh=()=>by.map(y=>circleHole(0,y,S.hole/2)),B=D.blade;
  parts.FP=root(cross(shape(box(-D.out,0,D.out,D.box.y1),[win(...S.win),...bh()]),0,T,M));
  const blade=k=>{const a=k*S.w/2,b=k*(S.w/2+B.w),y0=Hc-B.l/2,y1=Hc+B.l/2,c=2.5,P=[[a,y0+c],[a,y1-c],[a+k*3,y1],[b-k*3,y1],[b,y1-c],[b,y0+c],[b-k*3,y0],[a+k*3,y0]],m=(a+b)/2;return cross(shape(k>0?P.reverse():P,[hole(m-B.slot/2,Hc-18,m+B.slot/2,Hc+18)]),-B.t,B.t,mat('#c3c6c8',METAL))};
  parts.RB=root(blade(1),blade(-1));
  const cp=-B.t-T;parts.CP=root(cross(shape(box(-D.cover.w/2,D.box.y1-D.cover.h,D.cover.w/2,D.box.y1),[win(...S.win),...bh()]),cp,T,RED));
  // 볼트: 머리가 안쪽(+u), 나비너트가 바깥쪽
  const wing=()=>{const g=group('',ring3(3.2,1.5,3,BRASS(),0,0,1.5));for(const k of[-1,1]){const w=slab([[2.4,-1.2],[6.6,1.4],[8,4.6],[5.4,5.6],[2.4,1.6]].map(([x,y])=>[k*x,y]),1.3,BRASS());w.rotation.x=Math.PI/2;w.position.z=1.4;g.add(w)}return g};
  // 원점은 볼트 머리의 아랫면, 나사는 −z. grip은 조이는 두께
  const screw=grip=>{const w=wing();w.rotation.y=Math.PI;w.position.z=-grip-.5;return group('',rod(1.5,16,STEEL(),0,0,-8),rod(2.8,2.4,STEEL(),0,0,1.2),ring3(3.5,1.6,.5,STEEL(),0,0,-grip-.25),w)};
  parts.BS=root(...by.map(y=>{const g=screw(2*T+B.t);g.rotation.y=Math.PI/2;g.position.set(T,y,0);return g}));
  // 상자
  const y0=D.box.y0-T;
  parts.BT=root(flat(shape(D.basePts),y0,T,M));
  parts.SL=root(side(shape(box(T,0,T+D.sideL,D.box.y1)),-D.out,T,CLEAR));parts.SR=root(side(shape(box(T,0,T+D.sideR,D.box.y1)),D.out-T,T,CLEAR));
  parts.BA=root(cross(shape(box(-W/2,D.box.y0,W/2,D.box.y1),[win(...D.baffle.win)]),D.baffle.u,T,DK));
  parts.LD=root(flat(shape(D.lidPts),D.box.y1,T,CLEAR));
  // 휴대전화 판과 격자
  const r=D.rear,slot=s=>{const p=new THREE.Path(),R=r.slotW/2;p.absarc(s,r.slotY[1],R,0,Math.PI,false);p.absarc(s,r.slotY[0],R,Math.PI,TAU,false);p.closePath();return p};
  parts.RP=root(rear(on(shape([[r.s0,0],[r.notch[0],0],[r.notch[0],r.notchH],[r.notch[1],r.notchH],[r.notch[1],0],[r.s1,0],[r.s1,r.h],[r.s0,r.h]],[circleHole(0,Hc,r.ap/2),...r.slotS.map(slot)]),0,T,OR)));
  const c=D.card,film=on(shape(box(-c.win[0]/2,Hc-c.win[1]/2,c.win[0]/2,Hc+c.win[1]/2)),-.45,.1,mat('#9fdcf0',{transparent:true,opacity:.55,roughness:.1,depthWrite:false}));
  parts.GR=root(rear(on(shape(box(-c.w/2,Hc-c.h/2,c.w/2,Hc+c.h/2),[win(...c.win)]),-c.t,c.t,'#f4f1e2'),film));
  parts.GP=root(flat(shape(D.footPts.slice().reverse()),0,T,OR));
  // 선반: 높이 h에 맞춰 묶음 전체를 옮긴다. 묶음의 원점은 선반의 윗면
  const h=D.shelf,sh=rear(on(shape(box(h.s0,-T-h.strip,h.s1,-T),r.slotS.map(s=>circleHole(s,-T-h.hole,S.hole/2))),T,T,TEAL),on(shape(box(h.s0,-T,h.s1,0)),T,h.depth,TEAL),on(shape(box(h.s0,-T,h.s1,h.lip-T)),T+h.depth,T,TEAL));
  const br=rear(...r.slotS.map(s=>{const g=screw(2*T);g.position.set(s,-T-h.hole,2*T);return g}));parts.SH=root(sh);parts.BR=root(br);
  const f=D.foam;parts.FM=root(rear(on(shape(box(-f.ring/2,Hc-f.ring/2,f.ring/2,Hc+f.ring/2),[circleHole(0,Hc,f.hole/2)]),T,f.t,FOAM),on(shape(box(f.strip[0],f.stripY[0],f.strip[1],f.stripY[1])),T,f.t,FOAM)));
  // 휴대전화. 뒷면은 n = 판 두께 + 스펀지 두께. 화면에는 광원에 맞는 스펙트럼을 그린다
  const p=D.phone,n0=T+f.t,sc=p.cx-p.l/2,yc=D.shelfY+p.w/2,cv=document.createElement('canvas');cv.width=560;cv.height=260;const tex=new THREE.CanvasTexture(cv);tex.encoding=THREE.sRGBEncoding;
  const paint=(id,on)=>{const x=cv.getContext('2d');x.fillStyle='#0a0a08';x.fillRect(0,0,560,260);if(on){const k=280/Math.tan(halfFov(2)*RAD);for(const[l,v]of spectrum(id,1.6,.5)){const X=280+camTan(l)*k*-1;x.fillStyle=waveCss(l);x.globalAlpha=Math.min(1,v**.5);x.fillRect(X-1,100,2.2,60)}x.globalAlpha=1}tex.needsUpdate=true};
  const body=on(roundRect(p.l,p.w,9),0,p.t,'#4a4d55');body.position.set(sc,yc,n0);const scr=mesh(new THREE.PlaneGeometry(p.l-8,p.w-7),new THREE.MeshBasicMaterial({map:tex}),sc,yc,n0+p.t+.15);
  const lens=rod(7,1.6,'#17160f',0,Hc,n0-.8),glass=rod(3.4,.3,mat('#6ea3dc',METAL),0,Hc,n0-1.7),phone=group('',body,scr,lens,glass);parts.PH=root(rear(phone));
  // 벨크로 띠: 판, 선반, 휴대전화를 감싸는 볼록한 테두리. 단면은 (n,y)
  const hull=o=>{const K=[[-o,r.notchH-o],[T+o,r.notchH-o],[T+h.depth+T+o,D.shelfY-T-o*.6],[T+h.depth+T+o,D.shelfY+h.lip-T+o*.4],[n0+p.t+o,D.shelfY+p.w+o],[n0-o*.3,D.shelfY+p.w+o],[-o,r.h+o*.7]];return K};
  const band=(()=>{const q=shapeOf(hull(D.strap.t+.1)),i=new THREE.Path();hull(.1).reverse().forEach(([a,b],k)=>i[k?'lineTo':'moveTo'](a,b));q.holes=[i];const o=ext(q,D.strap.s[1]-D.strap.s[0],mat('#17160f',{roughness:.95}));o.rotation.y=-Math.PI/2;o.position.x=D.strap.s[1];return o})();parts.ST=root(rear(band));
  // 광원과 광선. 분해하거나 숨기면 광선을 지운다
  const extra=new THREE.Group(),lamp=mesh(new THREE.SphereGeometry(11,28,20),new THREE.MeshStandardMaterial({color:'#fff6d6',emissive:'#fff1c0',emissiveIntensity:.7}),X0-62,Hc,0),stand=group('',rod(5,14,'#8b8b86',X0-62,Hc-17,0,'y'),rod(2.2,Hc-28,'#5b584a',X0-62,(Hc-22)/2,0,'y'),rod(16,4,'#5b584a',X0-62,2,0,'y'));
  const rays=new THREE.Group();rays.position.x=X0;extra.add(rays,lamp,stand);
  const beam=(r,m)=>{const o=link3(r,m);o.castShadow=o.receiveShadow=false;rays.add(o);return o},white=mat('#fff3b8',{emissive:'#fff3b8',emissiveIntensity:.8}),w1=beam(.7,white),w2=beam(.7,white);
  const LS=[405,436,487,546,588,611,650,690],col=LS.map(l=>beam(.55,new THREE.MeshBasicMaterial({color:'#000'})));
  let lit=false,open=1;const at=p=>p&&p.visible&&p.position.length()<.5,up=rays.updateMatrixWorld;
  rays.updateMatrixWorld=function(v){lamp.visible=stand.visible=['FP','RB','CP','BS','PH'].every(k=>at(parts[k].parent));rays.visible=lit&&['FP','RB','GR','RP','PH'].every(k=>at(parts[k].parent));up.call(this,v)};
  const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)},IDS=['cfl','led','sun'],P3=(s,y,n)=>{const[u,v]=toUV(s,n);return[u,y,-v]};let shown='';
  return{parts,params:{},floor:0,extra,pose(time){
    // 8초 주기: 0~3초 촬영, 3~4초 휴대전화를 떼기, 4~6.6초 색의 방향과 선반의 높이 조절, 6.6~7.6초 다시 대기
    const k=Math.floor((time+3.6)/8)%3,q=time%8,off=ease(q-3)-ease(q-6.6),up=off*Math.sin(Math.max(0,Math.min(1,(q-4)/2.6))*TAU)*8,id=IDS[k];
    phone.position.z=off*80;sh.position.y=br.position.y=D.shelfY+up;band.visible=off<.001;lit=time>0;
    const key=id+(off<.05&&time>0);if(key!==shown){shown=key;paint(id,off<.05)}
    if(!lit)return;
    setLink(w1,[-51,Hc,0],[0,Hc,0]);setLink(w2,[0,Hc,0],[D.L,Hc,0]);
    const S=spectrum(id,4,1),far=n0-1.8+off*80;col.forEach((o,i)=>{const l=LS[i],v=S[l-380][1],b=camTan(l),a=-b*D.cam.s;o.material.color.set(waveCss(l,1));o.visible=v>.03;const e=Math.min(far,74);setLink(o,P3(a,Hc,.2),P3(a+b*e,Hc,e))})}};
}
