/* Motion layer — Shaad portfolio. Vanilla JS, no libraries. */
(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(pointer:fine)').matches;

  /* page fade in, and fade out before following an internal page link */
  var fade = document.createElement('div'); fade.className = 'page-fade'; document.body.appendChild(fade);
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href]');
    if(!a || reduce || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    var href = a.getAttribute('href');
    if(!/^(index|project-detail)\.html/.test(href)) return;
    var here = location.pathname.split('/').pop() || 'index.html';
    if(href.split('#')[0] === here) return; /* same page: let the hash change happen */
    e.preventDefault(); fade.style.opacity = '0'; fade.classList.add('in'); void fade.offsetWidth; fade.style.opacity = '1';
    setTimeout(function(){ location.href = href; }, 320);
  });
  window.addEventListener('pageshow', function(e){ if(e.persisted){ fade.classList.remove('in'); fade.style.opacity = '0'; } });

  /* scroll progress bar */
  var bar = document.createElement('div'); bar.id = 'scroll-progress'; document.body.appendChild(bar);
  var ticking = false;
  function onScroll(){
    if(ticking) return; ticking = true;
    requestAnimationFrame(function(){
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
      var pl = document.getElementById('processList');
      if(pl){ var r = pl.getBoundingClientRect(); var p = Math.min(1, Math.max(0, (innerHeight*0.75 - r.top) / r.height)); pl.style.setProperty('--draw', reduce ? 1 : p); }
      var ph = document.querySelector('[data-parallax]');
      if(ph && !reduce){ ph.style.transform = 'translateY(' + (scrollY * 0.08) + 'px)'; }
      ticking = false;
    });
  }
  addEventListener('scroll', onScroll, {passive:true}); onScroll();

  /* kinetic letters */
  function splitLetters(el){
    var i = 0, out = '';
    el.innerHTML.split(/(<br\s*\/?>)/i).forEach(function(part){
      if(/^<br/i.test(part)){ out += part; return; }
      var tmp = document.createElement('div'); tmp.innerHTML = part;
      var text = tmp.textContent;
      text.split(' ').forEach(function(word, wi, arr){
        if(word){ out += '<span class="w">' + word.split('').map(function(c){ return '<span class="ch" style="--i:' + (i++) + '">' + c.replace(/&/g,'&amp;').replace(/</g,'&lt;') + '</span>'; }).join('') + '</span>'; }
        if(wi < arr.length - 1) out += ' ';
      });
    });
    el.innerHTML = out; el.classList.add('kinetic');
  }
  document.querySelectorAll('[data-kinetic]').forEach(function(el){
    splitLetters(el); el.classList.remove('reveal');
    setTimeout(function(){ el.classList.add('go'); }, reduce ? 0 : 250);
  });

  /* word-by-word headings */
  function splitWords(el){
    var i = 0;
    var walk = function(node){
      Array.prototype.slice.call(node.childNodes).forEach(function(n){
        if(n.nodeType === 3){
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function(t){
            if(!t) return;
            if(/^\s+$/.test(t)){ frag.appendChild(document.createTextNode(t)); return; }
            var w = document.createElement('span'); w.className = 'wd';
            var s = document.createElement('span'); s.style.setProperty('--i', i++); s.textContent = t;
            w.appendChild(s); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if(n.nodeType === 1 && n.tagName !== 'BR'){ walk(n); }
      });
    };
    walk(el); el.classList.add('words');
  }
  var wio = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('go'); wio.unobserve(e.target); } }); }, {threshold:0.2});
  window.__motionWords = function(root){
    (root || document).querySelectorAll('section h2:not(.words):not(.gradient-text)').forEach(function(h){
      if(h.querySelector('.gradient-text')){ /* keep gradient spans intact: animate the whole line instead */ return; }
      splitWords(h); var wrap = h.closest('.reveal'); if(wrap){ wrap.classList.add('in'); }
      if(reduce){ h.classList.add('go'); } else { wio.observe(h); }
    });
  };
  window.__motionWords();

  /* count-up numbers: elements with data-count="1000" data-suffix="+" */
  var cio = new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(!e.isIntersecting) return; cio.unobserve(e.target);
      var el = e.target, to = parseFloat(el.dataset.count), suf = el.dataset.suffix || '', t0 = null, dur = 1600;
      if(reduce){ el.textContent = to + suf; return; }
      function step(t){ if(!t0) t0 = t; var p = Math.min(1, (t - t0) / dur); var v = Math.round(to * (1 - Math.pow(1 - p, 3))); el.textContent = v + suf; if(p < 1) requestAnimationFrame(step); }
      requestAnimationFrame(step);
    });
  }, {threshold:0.6});
  document.querySelectorAll('[data-count]').forEach(function(el){ cio.observe(el); });

  /* tilt cards and magnetic buttons (mouse only) */
  window.__motionTilt = function(root){
    if(reduce || !fine) return;
    (root || document).querySelectorAll('.tilt:not([data-tilted])').forEach(function(card){
      card.setAttribute('data-tilted', '');
      card.addEventListener('mousemove', function(e){
        var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.transform = 'perspective(900px) rotateY(' + ((x - .5) * 10) + 'deg) rotateX(' + ((.5 - y) * 10) + 'deg)';
        card.style.setProperty('--mx', (x * 100) + '%'); card.style.setProperty('--my', (y * 100) + '%');
      });
      card.addEventListener('mouseleave', function(){ card.style.transform = ''; });
    });
  };
  window.__motionTilt();
  if(!reduce && fine){
    document.querySelectorAll('.magnetic').forEach(function(b){
      b.addEventListener('mousemove', function(e){ var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width/2) * .25) + 'px,' + ((e.clientY - r.top - r.height/2) * .35) + 'px)'; });
      b.addEventListener('mouseleave', function(){ b.style.transform = ''; });
    });
  }
})();
