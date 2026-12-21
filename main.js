// Skinovative — own code. Lenis + GSAP if CDN loads; everything works without it.
(function(){
  var loader=document.getElementById('loader');
  function killLoader(){ if(loader) loader.classList.add('done'); }
  setTimeout(killLoader,1600);           // failsafe: never trap the visitor
  window.addEventListener('load',function(){ setTimeout(killLoader,700); });

  // header solid on scroll
  var header=document.querySelector('header');
  var inner=!document.querySelector('.hero');
  function onScroll(){ if(header) header.classList.toggle('solid',inner||window.scrollY>window.innerHeight*.72); }
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();

  // menu + arch preview swap
  var menu=document.getElementById('menu'), openBtn=document.getElementById('menuOpen'),
      closeBtn=document.getElementById('menuClose'), prev=document.getElementById('menuPrev');
  function setMenu(o){ if(menu){menu.classList.toggle('open',o);document.body.style.overflow=o?'hidden':'';} }
  if(openBtn) openBtn.addEventListener('click',function(){setMenu(true);});
  if(closeBtn) closeBtn.addEventListener('click',function(){setMenu(false);});
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') setMenu(false); });
  if(menu&&prev){
    menu.querySelectorAll('.links a').forEach(function(a){
      a.addEventListener('mouseenter',function(){
        prev.querySelector('.cap').textContent=a.dataset.cap||'';
        prev.querySelector('.big').innerHTML=a.dataset.big||'';
        prev.className='panel arch '+(a.dataset.v||'');
        var im=prev.querySelector('.bgimg'); if(im&&a.dataset.img) im.src=a.dataset.img;
      });
    });
  }

  // brown curtain page transition (internal links only)
  var curtain=document.getElementById('curtain');
  document.querySelectorAll('a[href$=".html"]').forEach(function(a){
    a.addEventListener('click',function(e){
      if(e.metaKey||e.ctrlKey||!curtain) return;
      e.preventDefault(); var href=a.getAttribute('href');
      curtain.style.transition='transform .65s cubic-bezier(.76,0,.24,1)';
      curtain.style.transform='translateY(0)';
      setTimeout(function(){ window.location.href=href; },680);
    });
  });

  // reveals (IntersectionObserver — no dependency)
  var io=new IntersectionObserver(function(es){
    es.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target);} });
  },{threshold:.12});
  document.querySelectorAll('.reveal').forEach(function(el){ io.observe(el); });

  // counters
  var cio=new IntersectionObserver(function(es){
    es.forEach(function(en){
      if(!en.isIntersecting) return; cio.unobserve(en.target);
      var el=en.target,end=+el.dataset.count,t0=null;
      function step(t){ if(!t0)t0=t; var p=Math.min((t-t0)/1400,1);
        el.textContent=Math.round(end*(1-Math.pow(1-p,3)));
        if(p<1) requestAnimationFrame(step); }
      requestAnimationFrame(step);
    });
  },{threshold:.4});
  document.querySelectorAll('[data-count]').forEach(function(el){ cio.observe(el); });

  // manifesto word scrub (scroll-linked, reversible)
  document.querySelectorAll('.scrub').forEach(function(box){
    var words=box.querySelectorAll('.w');
    function paint(){
      var r=box.getBoundingClientRect(), vh=window.innerHeight;
      var p=Math.min(Math.max((vh*.85-r.top)/(r.height+vh*.35),0),1);
      var lit=Math.floor(p*words.length);
      words.forEach(function(w,i){ w.style.opacity=i<lit?1:.14; });
    }
    var tick=false; window.addEventListener('scroll',function(){ if(!tick){tick=true;requestAnimationFrame(function(){paint();tick=false;});} },{passive:true}); paint();
  });


  // testimonial rotator
  var slides=document.querySelectorAll('.testi .slide'), dots=document.querySelectorAll('.testi .dots button'), cur=0, timer;
  function show(i){
    if(!slides.length) return; cur=(i+slides.length)%slides.length;
    slides.forEach(function(s,j){ s.style.display=j===cur?'block':'none'; });
    dots.forEach(function(d,j){ d.classList.toggle('on',j===cur); });
  }
  if(slides.length){
    show(0);
    timer=setInterval(function(){ show(cur+1); },5200);
    dots.forEach(function(d,j){ d.addEventListener('click',function(){ clearInterval(timer); show(j); }); });
  }

  // chips (single-select groups)
  document.querySelectorAll('.chips').forEach(function(group){
    group.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click',function(){
        group.querySelectorAll('button').forEach(function(x){x.classList.remove('on');});
        b.classList.add('on');
        var f=group.parentElement.querySelector('input[type=hidden]');
        if(f) f.value=b.textContent.trim();
      });
    });
  });

  // forms -> real channels only (mailto / tel), no fake success
  var bf=document.getElementById('bookForm');
  if(bf) bf.addEventListener('submit',function(e){
    e.preventDefault();
    var d=new FormData(bf);
    var body='Name: '+(d.get('name')||'')+'\nBranch: '+(d.get('branch')||'')+
      '\nTreatment: '+(d.get('treatment')||'')+'\nPreferred day: '+(d.get('day')||'')+
      '\nMessage: '+(d.get('message')||'');
    window.location.href='mailto:info@skinovative.ph?subject='+
      encodeURIComponent('Appointment request — Skinovative Clinic')+'&body='+encodeURIComponent(body);
  });
  var nf=document.querySelectorAll('.newsForm');
  nf.forEach(function(f){ f.addEventListener('submit',function(e){
    e.preventDefault();
    var em=f.querySelector('input').value;
    window.location.href='mailto:info@skinovative.ph?subject='+
      encodeURIComponent('Subscribe — Skinovative offers')+'&body='+encodeURIComponent('Please add '+em+' to the offers list.');
  });});

  // videos: force play (autoplay muted), pause offscreen
  document.querySelectorAll('video').forEach(function(v){
    v.muted=true;
    new IntersectionObserver(function(es){es.forEach(function(en){
      if(en.isIntersecting){
        var so=v.querySelector('source[data-src]');
        if(so){ so.src=so.dataset.src; so.removeAttribute('data-src'); v.load(); }
        var q=v.play(); if(q)q.catch(function(){});
      } else v.pause();
    });},{threshold:.05,rootMargin:'300px 0px'}).observe(v);
  });
  // Lenis + GSAP magic
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(window.Lenis && !reduce){
    var lenis=new Lenis({lerp:.09,smoothWheel:true});
    if(window.gsap && window.ScrollTrigger){
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll',ScrollTrigger.update);
      gsap.ticker.add(function(t){lenis.raf(t*1000);});
      gsap.ticker.lagSmoothing(0);
    } else { (function raf(t){lenis.raf(t);requestAnimationFrame(raf);})(performance.now()); }
  }
  if(window.gsap && window.ScrollTrigger && !reduce){
    gsap.registerPlugin(ScrollTrigger);
    // hero panels rise + media settle
    gsap.from('.hero .panel',{yPercent:6,opacity:.4,duration:1.2,ease:'expo.out',stagger:.12,delay:.15});
    gsap.from('.hero .badge',{scale:.6,opacity:0,duration:1,ease:'back.out(1.6)',delay:.6});
    var isMobile=window.innerWidth<768;
    // clip reveals on every media panel (desktop only — paint-heavy on phones)
    if(!isMobile) gsap.utils.toArray('.card .panel,.split .panel,.look .panel,.mediaband > *').forEach(function(el){
      gsap.fromTo(el,{clipPath:'inset(12% 6% 12% 6% round 999px 999px 0 0)'},{clipPath:'inset(0% 0% 0% 0% round 0px)',duration:1.1,ease:'expo.out',
        scrollTrigger:{trigger:el,start:'top 88%'}});
    });
    // parallax inside panels (desktop only)
    if(!isMobile) gsap.utils.toArray('.panel .bgimg').forEach(function(im){
      gsap.fromTo(im,{yPercent:-6,scale:1.12},{yPercent:6,scale:1.12,ease:'none',
        scrollTrigger:{trigger:im.parentElement,start:'top bottom',end:'bottom top',scrub:true}});
    });
    // statement + video manifesto scrub scale
    gsap.utils.toArray('.statement .bg video,.vman > video').forEach(function(v){
      gsap.fromTo(v,{scale:1.18},{scale:1,ease:'none',scrollTrigger:{trigger:v.parentElement,start:'top bottom',end:'bottom top',scrub:true}});
    });
    gsap.utils.toArray('.vman-in,.statement h2').forEach(function(el){
      gsap.from(el,{y:60,opacity:0,duration:1,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 85%'}});
    });
    // headings rise
    gsap.utils.toArray('.sec-head h2,.phero h1').forEach(function(el){
      gsap.from(el,{y:44,opacity:0,duration:1,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 90%'}});
    });
  }
})();
