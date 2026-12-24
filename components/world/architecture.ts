import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {type Content,type Room,roomKeys,fileUrl,getEntries} from '@/lib/model'
import {basic,mesh,pane,box,round,loop,paint,group,tau,glow,glowTexture,gradient,city,floorTexture,orb,label,line,target,batch,screen} from './art'
import type {Settings} from '@/lib/world'
const white='#eaf8ff'
function clear(g:T.Object3D,keep:T.Material[]=[]){
 g.traverse(o=>{
  const obj=o as T.Mesh
  if((obj.isMesh||(o as T.Points).isPoints||(o as T.Line).isLine)&&obj.geometry)obj.geometry.dispose()
  const mat=obj.material as T.MeshBasicMaterial
  if(mat&&!keep.includes(mat)){if(mat.map&&!((o as T.Sprite).isSprite))mat.map.dispose();mat.dispose()}
 })
 g.removeFromParent()
}
export function headquarters(scene:T.Scene,data:Content,quality:Settings['quality']){
 const low=quality==='Low'
 const haze=glowTexture(),metal=basic('#ffffff',gradient(['#090f17','#223241','#5c7288','#192839','#0f1926','#04070a'],true))
 const wall=basic(white,gradient(['#141f2d','#060e17','#172431','#101d29','#344456']))
 const black=basic('#070d14'),steel=basic('#273747'),rim=basic('#687f96'),lamp=basic('#d3edff')
 const glass=basic('#5688ad',undefined,.16),strip=basic('#7bc5ff')
 const shared=[wall,metal,black,steel,rim,lamp,glass,strip]
 const sky=mesh(scene,new T.CylinderGeometry(55,55,41,96,1,true),basic('#ffffff',city()),0,9)
 sky.scale.x=-1
 const floor=mesh(scene,new T.PlaneGeometry(68,68),basic('#ffffff',floorTexture()))
 floor.rotation.x=-Math.PI/2;floor.userData.floor=true
 const reflection=new Reflector(new T.PlaneGeometry(66,66),{textureWidth:768,textureHeight:512,clipBias:.003,color:0x9faaba})
 reflection.rotation.x=-Math.PI/2;reflection.position.y=.003;reflection.visible=quality==='High'
 const mirror=reflection.material as T.ShaderMaterial
 mirror.transparent=true
 mirror.fragmentShader=mirror.fragmentShader.replace('#include <colorspace_fragment>','#include <colorspace_fragment>\ngl_FragColor.a = 0.23;')
 scene.add(reflection)
 const core=group(scene),rig=group(scene)
 
 // Layered circular roof and raised projection well.
 round(core,black,14.7,10.65,.28)
 for(let i=0;i<21;i++){
  const radius=5.5+i*.41
  loop(core,i%6===0?lamp:i%3===0?rim:steel,radius,10.37-(radius-5.5)*.21,.075)
  loop(core,black,radius-.075,10.40-(radius-5.5)*.21,.33)
 }
 for(let i=0;i<3;i++)round(core,i===1?metal:steel,2.63-i*.18,.09+i*.18,.18)
 for(const r of [1.93,2.27,2.51,2.61,3.45,3.5,11.47,11.61,12.17])loop(core,r>4?rim:lamp,r,r<2.7?.56-Math.max(0,Math.ceil((r-2.27)/.2))*.18:.018,.028)
 round(core,black,2.1,.55,.06);loop(core,strip,2.1,.59,.13)
 for(let i=0;i<144;i++){
  const a=i*tau/144
  const m=box(core,i%6===0?lamp:rim,Math.sin(a)*3.16,.018,Math.cos(a)*3.16,.018,.01,i%6===0?.26:.09)
  m.rotation.y=a
 }
 const sphere=orb(rig,2.01,low?8500:26600,'#7accff');sphere.position.y=3.16
 glow(rig,haze,'#198fff',0,3.24,0,10,10,.38)
 glow(rig,haze,'#5ccfff',0,.72,0,7,1.5,.99)
 glow(rig,haze,'#55c1ff',0,.6,0,1.35,5,.63)
 for(let i=0;i<3;i++){
  const ring=mesh(sphere,new T.TorusGeometry(2.11+i*.1,.005,4,120),basic('#a8dbff',undefined,.55))
  ring.rotation.set(1.38,i*.23,i*.61)
 }
 const labelsRig=group(rig)
 const logo=label(labelsRig,data.profile.site,0,3.13,2.14,3.43,.76,white,'#071321db',58)
 target(logo,{name:'World map',map:true})
 const labels:[string,Room][]=[['Business','projects'],['Cybersecurity','grc'],['Risk','certifications'],['Artificial intelligence','innovation'],['Leadership','journey'],['Innovation','skills']]
 labels.forEach(([title,room],i)=>{
  if(!data.rooms.find(r=>r.slug===room))return
  const angle=i*tau/6,x=Math.cos(angle)*2.92,z=.87+Math.sin(angle)*.13,y=3.17+Math.sin(angle)*1.65
  const holder=group(labelsRig,x,y,z)
  const node=label(holder,title,0,0,0,Math.max(1.35,title.length*.118+.25),.36,'#ceeeff','#0c213bee',48)
  target(node,{name:title,room})
  line(labelsRig,[new T.Vector3(x*.59,3.23,z*2),new T.Vector3(x,y,z)],'#99dcff')
  glow(holder,haze,'#7ecdff',0,-.19,0,.35,.35)
  holder.userData.billboard=true
 })
 const floorMap=target(loop(rig,basic('#93dfff'),.64,.022,.035),{name:'World map',map:true})
 floorMap.position.z=5.28
 const mapText=label(rig,'MAP',0,.025,5.28,1,.42);mapText.rotation.x=-Math.PI/2
 target(mapText,{name:'World map',map:true})
 for(let i=0;i<8;i++){
  const a=i*tau/8
  mesh(rig,new T.SphereGeometry(.052,8,5),lamp,.5*Math.cos(a),.04,5.28+.5*Math.sin(a))
 }
 batch(core)
 const doors:{root:T.Group;left:T.Group;right:T.Group;open:number;key:Room;active:boolean;interior?:T.Group;moving?:T.Group;page:number}[]=[]
 roomKeys.forEach((key,i)=>{
  const room=data.rooms.find(r=>r.slug===key)
  const root=group(scene,0,0,0,-i*Math.PI/4)
  const shell=group(root),left=group(root),right=group(root)
  doors.push({root,left,right,key,open:0,active:!!room,page:0})
  const accent=room?.accent||white,light=basic(accent)
  // A three metre vestibule connects each gallery to the central octagon.
  box(shell,wall,0,6.68,-13.4,10.98,4.86,.46)
  box(shell,black,0,8.68,-12.9,10.9,.45,1.16)
  box(shell,lamp,0,8.47,-12.3,10.88,.034,.035)
  box(shell,black,0,4.66,-13.18,5.8,.88,.5)
  box(shell,steel,0,4.27,-14.65,4.9,.19,3.2)
  for(let j=0;j<14;j++)box(shell,metal,0,5.48+j*.19,-13.04,10.88,.065,.12)
  for(const sign of [-1,1]){
   box(shell,wall,sign*2.53,2.22,-14.71,.24,4.44,3.26)
   box(shell,metal,sign*2.7,2.55,-13.19,.45,5.1,.55)
   box(shell,lamp,sign*2.43,2.12,-12.88,.065,4.22,.1)
   box(shell,metal,sign*5.22,4.25,-13.12,.44,8.5,.65)
   box(shell,glass,sign*3.99,2.33,-13.23,2.05,4.65,.045)
   for(let j=0;j<3;j++)box(shell,steel,sign*(3.04+j*.72),2.4,-13.26,.036,4.72,.09)
   box(shell,black,sign*3.99,.21,-13.15,2.12,.42,.24)
   box(shell,light,sign*3.98,.43,-13.02,2.1,.028,.035)
   const door=sign===1?right:left
   box(door,metal,sign*1.19,2.09,-13.48,2.37,4.18,.16)
   box(door,black,sign*1.19,2.08,-13.37,2.17,3.9,.065)
   box(door,wall,sign*1.19,2.1,-13.31,2.11,3.8,.045)
   box(door,light,sign*.047,2.07,-13.24,.028,4,.06)
   for(let j=0;j<4;j++)box(door,steel,sign*1.21,.27+j*.058,-13.275,2.1,.015,.015)
   if(room){
    box(shell,steel,sign*1.14,.014,-9.96,.13,.02,12.32)
    box(shell,light,sign*1.14,.03,-9.96,.042,.021,12.3)
    for(let j=0;j<5;j++)box(shell,light,sign*2.38,2,-13.42-j*.6,.05,4,.037)
    glow(root,haze,accent,sign*2.41,2.02,-12.81,1.14,8,.5)
    glow(root,haze,accent,sign*2.41,.12,-12.76,2.85,1.15,.7)
   }
   batch(door)
  }
  if(room){
   const hit={name:room.name,room:room.slug}
   target(label(root,room.name,0,4.68,-12.9,5.5,.71,white,'',52),hit)
   const sign=label(root,'0'+(i+1),0,2.28,-13.12,2.25,1.5,accent,'',75);sign.userData.door=true
   target(sign,hit)
  }
  batch(shell)
 })
 function populate(i:number){
  const door=doors[i],room=data.rooms.find(r=>r.slug===door.key)
  if(!room)return
  if(door.interior)clear(door.interior,shared)
  const g=door.interior=group(door.root),decor=group(g),accent=room.accent,light=basic(accent)
  const all=getEntries(data,room.slug),start=door.page*6,items=all.slice(start,start+6)
  const network=room.slug==='skills'||room.slug==='grc'
  const lounge=room.slug==='contact',vault=room.slug==='certifications'
  const mat=basic('#ffffff',gradient(['#111e2e','#070e16','#172433','#354558']))
  box(decor,black,0,6.34,-23.5,12.58,.4,15.44)
  box(decor,wall,0,5.25,-16.04,12.26,2.3,.28)
  for(const s of [-1,1]){
   box(decor,wall,4.27*s,2.12,-16.05,3.7,4.24,.3)
   box(decor,light,2.42*s,2.06,-16.22,.06,4.12,.05)
   box(decor,mat,6.19*s,3.1,-23.48,.28,6.2,15.2)
   box(decor,light,2.42*s,.024,-23.37,.046,.038,14.3)
   box(decor,steel,2.57*s,.02,-23.37,.08,.035,14.3)
   box(decor,light,5.93*s,.13,-23.48,.095,.043,15.2)
   box(decor,lamp,3.12*s,6.02,-23.48,.12,.055,15.2)
   for(let j=0;j<9;j++){
    const z=-16.22-j*1.82
    box(decor,metal,s*5.98,3.02,z,.28,6.1,.23)
    box(decor,rim,s*5.806,3.04,z,.047,6.03,.036)
    box(decor,steel,0,6.1,z,12,.085,.16)
   }
  }
  for(let j=0;j<=10;j++)box(decor,metal,-6+j*1.2,3,-31,.082,6.05,.14)
  box(decor,glass,0,3.1,-31,12.22,6.2,.08)
  box(decor,black,0,5.19,-30.76,12.1,1.76,.24)
  box(decor,light,0,4.36,-30.59,12,.05,.065)
  const title={name:room.name,room:room.slug}
  target(label(g,room.name,0,5.15,-30.57,10,1.16),title)
  label(g,'Central Atrium   ↑',0,4.97,-16.23,6,.79).rotation.y=Math.PI
  const hub=group(g,0,0,-28.94)
  round(hub,metal,2.08,.25,.5);round(hub,light,2.01,.52,.05);round(hub,black,1.96,.57,.07)
  const art=door.moving=group(hub,0,2.42,0)
  const shape=network?new T.IcosahedronGeometry(1.42,1):vault?new T.OctahedronGeometry(1.51,0):room.slug==='projects'?new T.BoxGeometry(2,2,2,8,8,8):new T.TorusKnotGeometry(1,.275,144,10,i===1?3:2,i===1?4:3)
  if(lounge){
   const table=group(g,0,0,-28.6)
   round(table,wall,1.3,.82,.46);round(table,metal,2.02,1.14,.16);loop(table,lamp,1.88,1.23,.027)
   target(label(g,'Get in touch   ↗',0,1.95,-27.6,3.3,.62,white,'#122132dd',48),title)
   for(const s of [-1,1]){
    box(decor,metal,s*1.47,.95,-29.45,.95,1.42,.38)
    box(decor,black,s*1.47,.77,-29,.98,.2,1)
   }
  }else{
   art.rotation.x=.38
   const shapeMat=new T.MeshBasicMaterial({color:accent,transparent:true,opacity:.62,wireframe:true})
   target(mesh(art,shape,shapeMat),items.length===1?{entry:items[0],name:items[0].title}:title)
   if(network)art.add(orb(art,.89,4500,accent))
   glow(hub,haze,accent,0,2.36,0,5.5,5.5,.44)
  }
  items.forEach((e,j)=>{
   const side=j%2===0?-1:1,z=items.length<=2?-24.4:-21.65-Math.floor(j/2)*3.58
   const station=group(g,side*(items.length<=2?3.97:4.55),0,z,-side*(items.length<=2?.61:1.08))
   const t={entry:e,name:e.title}
   const hue=e.status==='Planned'?'#cfbcff':accent
   const bar=basic(hue)
   box(station,metal,0,.43,0,2.94,.86,.96)
   box(station,bar,0,.89,0,2.86,.04,.93)
   box(station,black,0,.965,0,2.98,.12,1)
   const sign=target(pane(station,basic('#ffffff',screen(e,start+j,hue)),0,2.2,.1,3.08,1.82),t)
   if(vault)box(station,glass,0,2.21,.12,3.22,2.03,.22)
   if(room.slug==='projects'){
    station.scale.setScalar(1.32)
    box(station,steel,0,1.09,.34,1.21,.067,.35)
    for(let k=0;k<4;k++)box(station,rim,0,1.128,.22+k*.07,1.11,.014,.024)
   }
   const img=e.media.find(m=>m.endsWith('.webp'))||(room.slug==='about'&&j===0?data.profile.photo:'')
   if(img){
    const map=new T.TextureLoader().load(fileUrl(img));map.colorSpace=T.SRGBColorSpace
    target(pane(station,basic('#ffffff',map),0,4.24,0,1.9,1.9),t)
   }
   if(network){
    const pos=new T.Vector3(side*3.9,3.73,z)
    line(g,[new T.Vector3(0,2.45,-28.94),pos],accent,.55)
    target(mesh(g,new T.IcosahedronGeometry(.28,1),bar,pos.x,pos.y,pos.z),t)
    glow(g,haze,accent,pos.x,pos.y,pos.z,1.25,1.25,.75)
   }
   glow(station,haze,accent,0,1.04,.21,4.2,.8)
   batch(station)
   sign.userData.focus=true
  })
  if(all.length>6){
   const max=Math.ceil(all.length/6),next=(door.page+1)%max
   target(label(g,'Exhibits   '+(door.page+1)+' / '+max+'    →',0,1.53,-26.85,3.28,.63,white,'#142032ff',46),{name:'Next exhibits',page:next})
  }
  batch(decor)
 }
 function update(camera:T.Camera,t:number,dt:number,reduced:boolean,force=false){
  if(!reduced){sphere.rotation.y=t*.1;sphere.rotation.z=Math.sin(t*.23)*.19}
  labelsRig.rotation.y=Math.atan2(camera.position.x,camera.position.z)
  labelsRig.visible=Math.hypot(camera.position.x,camera.position.z)>3.2
  for(const obj of labelsRig.children)if(obj.userData.billboard)obj.quaternion.copy(labelsRig.quaternion).invert().multiply(camera.quaternion)
  for(const door of doors){
   const loc=door.root.worldToLocal(camera.position.clone())
   const inside=-loc.z>11.3&&Math.abs(loc.x)<6
   const near=door.active&&Math.abs(loc.z+13.4)<5&&Math.abs(loc.x)<4.4
   if((inside||near)&&door.active&&!door.interior)populate(roomKeys.indexOf(door.key))
   if(door.interior)door.interior.visible=inside||door.open>.01
   if(door.moving&&!reduced)door.moving.rotation.y=t*.38
   const d=force||reduced?1:Math.min(1,dt*7.5)
   door.open+=((near?1:0)-door.open)*d
   door.left.position.x=-door.open*2.45;door.right.position.x=door.open*2.45
   for(const child of door.root.children)if(child.userData.door)child.visible=door.open<.035
  }
  
 }
 return {update,quality:(q:Settings['quality'])=>{reflection.visible=q==='High'},page:(key:Room,page:number)=>{const i=roomKeys.indexOf(key);doors[i].page=page;populate(i)},dispose:()=>{reflection.dispose();haze.dispose();clear(scene)}}
}
