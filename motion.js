(()=>{
 if(!window.gsap||!window.ScrollTrigger)return
 gsap.registerPlugin(ScrollTrigger)
 const hero=document.querySelector('.hero')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let scene
 function enable(){
  scene=gsap.context(()=>{
   const reveal=(selector,stagger=.08)=>{
    gsap.utils.toArray(selector).forEach((el,i)=>{
     gsap.from(el,{y:26,opacity:0,duration:.63,delay:i%5*stagger,ease:'power3.out',scrollTrigger:{
      trigger:el,start:'top 96%',toggleActions:'play none none reset'
     }})
    })
   }
   if(!hero){
    reveal('.metric',.035);reveal('.insight, #analysis .box:not(.insight)',0)
    return
   }
   reveal('.block:not(#features) h2,.team article,#faq details,.end h2,.end .cta')
   const entrance=trigger=>({trigger,start:'top 91%',toggleActions:'play none none reset'})
   gsap.from('.feature-copy > *',{scrollTrigger:entrance('.feature-copy'),
    y:22,opacity:0,duration:.58,stagger:.085,ease:'power3.out'})
   gsap.timeline({scrollTrigger:entrance('.preview-wrap')})
    .from('.kpi-preview',{y:24,opacity:0,scale:.97,duration:.55,ease:'power3.out'})
    .from('.preview-totals > div',{y:14,opacity:0,stagger:.09,duration:.46,ease:'back.out(1.5)'},.18)
   gsap.timeline({scrollTrigger:entrance('.file-feature')})
    .from('.file-feature > div:first-child',{y:20,opacity:0,duration:.55})
    .from('.file-types span',{y:26,opacity:0,scale:.78,stagger:.11,duration:.62,ease:'back.out(1.65)'},.1)
   const demo=document.querySelector('.demo')
   gsap.from(demo,{y:36,rotation:2,opacity:0,duration:.82,ease:'back.out(1.3)',scrollTrigger:{trigger:demo,start:'top 90%',toggleActions:'play none none reset'}})
   gsap.from('.demo b,#question,#answer,.choices',{y:12,opacity:0,stagger:.16,scrollTrigger:{trigger:demo,start:'top 83%',toggleActions:'play none none reset'}})
   gsap.to('.prop',{yPercent:-55,rotation:18,stagger:.07,scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}})
   document.querySelectorAll('.pal').forEach((pal,i)=>{
    gsap.set(pal,{x:0,xPercent:-50})
    const img=pal.querySelector('img'), sprite=document.createElement('span')
    const art=new Image()
    art.src=img.src.replace(/pal(\d)\.png/,'walk$1.webp')
    sprite.style.backgroundImage='url("'+art.src+'")'
    pal.append(sprite)
    art.onload=()=>{if(sprite.isConnected)pal.classList.add('ready')}
    if(art.complete&&art.naturalWidth)pal.classList.add('ready')
    const state={frame:0}
    function pose(){
     const f=Math.floor(state.frame)%12
     sprite.style.backgroundPosition=(f%4)*100/3+'% '+Math.floor(f/4)*50+'%'
    }
    const dir=[1,-1,1,-1,1][i], pace=[2.6,2.2,3,2.4,2.8][i]
    const tl=gsap.timeline({repeat:-1,repeatDelay:1.1,delay:.18*i,
     scrollTrigger:{trigger:'.hero',start:'top bottom',end:'bottom top',toggleActions:'play pause resume pause'}})
    function walk(to){
     tl.to(pal,{xPercent:to-50,duration:pace,ease:'sine.inOut'})
       .fromTo(state,{frame:0},{frame:36,duration:pace,ease:'none',onUpdate:pose},'<')
    }
    walk(dir*(i===2?15:11))
    tl.to(sprite,{yPercent:-4,rotation:dir*4,duration:.32,yoyo:true,repeat:1,ease:'sine.inOut'})
      .to(sprite,{scaleX:0,duration:.14},'+=.6').to(sprite,{scaleX:-1,duration:.14})
    walk(0)
    tl.to(sprite,{scaleX:0,duration:.14},'+=.4').to(sprite,{scaleX:1,duration:.14})
   })
   document.querySelectorAll('.team img').forEach(img=>{
    gsap.from(img,{scale:.55,rotation:-12,ease:'back.out(2)',duration:.8,scrollTrigger:{trigger:img,start:'top 92%',toggleActions:'play none none reset'}})
   })
   if(typeof animateGarden==='function')return animateGarden()
  })
 }
 function apply(){
  scene?.revert()
  document.querySelectorAll('.pal span').forEach(s=>{s.parentElement.classList.remove('ready');s.remove()})
  if(!reduced.matches)enable()
 }
 reduced.addEventListener('change',apply)
 document.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>ScrollTrigger.refresh()))
 apply()
})()
