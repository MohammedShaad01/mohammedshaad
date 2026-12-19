/* Premium case-study behaviour: scroll-driven hero, title reveal, count-ups,
   section numbering, side index, hover video previews. */
(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(pointer:fine)').matches;

  // title reveal
  var title = document.querySelector('.pm-title');
  if(title) requestAnimationFrame(function(){ setTimeout(function(){ title.classList.add('go'); }, 60); });

  // hero frame grows and settles as it scrolls into view
  var frame = document.getElementById('heroImageWrap');
  function onScroll(){
    if(!frame || reduce) return;
    var r = frame.getBoundingClientRect(), vh = window.innerHeight;
    var p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.9)));
    frame.style.setProperty('--p', p.toFixed(3));
  }
  window.addEventListener('scroll', onScroll, {passive:true}); window.addEventListener('resize', onScroll); onScroll();

  // scroll cue
  var cue = document.querySelector('.pm-scroll');
  if(cue) cue.addEventListener('click', function(){ var t = document.getElementById('pmBrief'); if(t) t.scrollIntoView({behavior: reduce ? 'auto' : 'smooth'}); });

  // count-up on stats
  var stats = document.querySelectorAll('.pm-stat b');
  var cio = new IntersectionObserver(function(es){ es.forEach(function(e){
    if(!e.isIntersecting) return; cio.unobserve(e.target);
    var el = e.target, m = (el.textContent || '').match(/^(\D*)(\d+)(.*)$/);
    if(!m || reduce) return;
    var end = +m[2], t0 = performance.now(), dur = 1400;
    (function step(t){ var k = Math.min(1, (t - t0) / dur); k = 1 - Math.pow(1 - k, 3);
      el.textContent = m[1] + Math.round(end * k) + m[3]; if(k < 1) requestAnimationFrame(step); })(t0);
  }); }, {threshold:.5});
  stats.forEach(function(s){ cio.observe(s); });

  // number visible chapters + side index
  var idx = document.createElement('nav'); idx.className = 'pm-index'; idx.setAttribute('aria-label','Sections');
  document.body.appendChild(idx);
  function chapters(){ return [].slice.call(document.querySelectorAll('[data-chapter]')).filter(function(s){ return !s.classList.contains('hidden') && s.offsetParent !== null; }); }
  function build(){
    var list = chapters();
    list.forEach(function(s, i){ var n = s.querySelector('.pm-num'); if(n) n.textContent = String(i + 1).padStart(2, '0'); });
    idx.innerHTML = list.map(function(s, i){ return '<button type="button" data-i="' + i + '"><i></i><span>' + s.getAttribute('data-chapter') + '</span></button>'; }).join('');
    [].forEach.call(idx.querySelectorAll('button'), function(b){ b.addEventListener('click', function(){ list[+b.dataset.i].scrollIntoView({behavior: reduce ? 'auto' : 'smooth'}); }); });
    return list;
  }
  var list = build(); setTimeout(function(){ list = build(); }, 600);
  function track(){
    var y = window.innerHeight * .45, on = -1;
    list.forEach(function(s, i){ var r = s.getBoundingClientRect(); if(r.top < y && r.bottom > y) on = i; });
    [].forEach.call(idx.querySelectorAll('button'), function(b, i){ b.classList.toggle('on', i === on); });
    idx.classList.toggle('show', on >= 0);
  }
  window.addEventListener('scroll', track, {passive:true}); track();

  // muted hover preview on the phone frames
  if(fine && !reduce){
    [].forEach.call(document.querySelectorAll('.pm-phone'), function(ph){
      var v = null;
      ph.addEventListener('mouseenter', function(){
        if(!v){ v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.src = ph.dataset.src; var im = ph.querySelector('img'); if(im) im.after(v); else ph.prepend(v); }
        var pr = v.play(); if(pr && pr.then) pr.then(function(){ ph.classList.add('playing'); }).catch(function(){});
      });
      ph.addEventListener('mouseleave', function(){ if(v){ v.pause(); } ph.classList.remove('playing'); });
    });
  }
})();
