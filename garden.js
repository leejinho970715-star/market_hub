// Match the orthographic camera used to render the two garden backdrops.
function animateGarden(){
 const end=document.querySelector('.end')
 const compact=matchMedia('(max-width:740px)')
 const stage=document.createElement('div')
 stage.className='garden-stage'
 stage.setAttribute('aria-hidden','true')
 end.prepend(stage)
 const layers=[]
 function layer(asset,type,wide,small,ratio,foot=.5){
  const node=document.createElement('div')
  node.className='garden-'+type
  node.style.cssText='aspect-ratio:'+ratio+';transform-origin:50% '+(100-foot*100)+'%;background-image:url(assets/'+asset+'.webp)'
  stage.append(node)
  layers.push({node,wide,small,ratio,foot})
  return node
 }
 function position(){
  const mobile=compact.matches,W=mobile?10:26,H=mobile?12:10
  layers.forEach(({node,wide,small,ratio,foot})=>{
   const [x,y,w]=mobile?small:wide
   node.style.left=(50+(x-w/2)*100/W)+'%'
   node.style.bottom=(50+(y-w*foot/ratio)*100/H)+'%'
   node.style.width=w*100/W+'%'
  })
 }
 const loop=gsap.timeline({paused:true})
 function sway(el,angle,time,offset){
  loop.fromTo(el,{rotation:-angle},{rotation:angle,duration:time,yoyo:true,repeat:-1,ease:'sine.inOut'},offset)
 }
 for(const side of [-1,1]){
  const cloud=layer('cloud','cloud',[side*11.1,3.1,3.6],[side*4.4,2.45,3.6],1.5)
  loop.to(cloud,{xPercent:-side*27,yPercent:5,duration:side>0?17:13,repeat:-1,yoyo:true,ease:'sine.inOut'},0)
  for(let j=0;j<2;j++){
   const tree=layer('tree'+((side>0?2:0)+j),'tree',
    [side*(j?10.53:11.96),j?-1.63:-1.85,j?1.72:2.62],
    [side*(j?4.05:4.6),j?-1.63:-1.85,j?.96:1.48],2/3.6,.3/3.6)
   sway(tree,side*(j?4:2.8),2.6+j*.63+side*.28,j*.24)
  }
  for(let j=0;j<5;j++){
   const x=side*(.73+j*.07),y=-4.62+Math.sin(j*1.3)*.4,w=(.42+j%3*.17)*1.5
   const bloom=layer('flower'+j%3,'flower',[x*13,y,w],[x*5,y-.67,w],.75,.125)
   sway(bloom,side*(8+j),1.6+.17*j+side*.18,.14*j)
  }
 }
 const desktop=[[0,-4.52,1.08],[6.1,-3.43,.96],[-6.35,-3.32,.9],[-3.16,-4.05,.76],[3,-4.13,.72]]
 const phone=[[0,-4.98,.84],[3.35,-3.6,.57],[-3.4,-3.52,.56],[-2.1,-5.28,.52],[2.12,-5.26,.5]]
 desktop.forEach(([x,y,s],i)=>{
  const [mx,my,ms]=phone[i]
  const actor=layer('walk'+i,'actor',[x,y,4*s],[mx,my,4*ms],1,.1225)
  const body=document.createElement('div')
  actor.append(body)
  const dir=[1,-1,1,-1,1][i],pace=[3,3.6,3.4,2.9,3.2][i]
  const tl=gsap.timeline({repeat:-1,repeatDelay:1.3})
  const state={frame:0}
  function step(to){
   tl.to(actor,{xPercent:to,duration:pace,ease:'sine.inOut'})
    .fromTo(state,{frame:0},{frame:36,duration:pace,ease:'none',onUpdate(){
     const f=Math.floor(state.frame)%12
     body.style.backgroundPosition=(f%4)*100/3+'% '+Math.floor(f/4)*50+'%'
    }},'<')
  }
  step(dir*[5,9,9,7,7][i])
  tl.to(body,{yPercent:-4,rotation:dir*3,duration:.32,repeat:1,yoyo:true})
    .to(body,{scaleX:-1,duration:.32,ease:'sine.inOut'},'+=.5')
  step(0)
  tl.to(body,{scaleX:1,duration:.32,ease:'sine.inOut'},'+=.5')
  loop.add(tl,i*.36)
 })
 position()
 compact.addEventListener('change',position)
 const observer=new IntersectionObserver(entries=>{
  if(entries[0].isIntersecting)loop.play()
  else loop.pause()
 })
 observer.observe(end)
 return ()=>{
  observer.disconnect()
  compact.removeEventListener('change',position)
  loop.kill()
  stage.remove()
 }
}
