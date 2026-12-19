/* Homepage 3D: hero stage follows the pointer, floating 3D objects, 3D scroll entrances, card depth. */
(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(pointer:fine)').matches;
  var hero = document.getElementById('top');
  var card = document.querySelector('.h3d-card');
  var movers = [].slice.call(document.querySelectorAll('.h3d-move'));
  if(hero && !reduce && fine){
    hero.addEventListener('mousemove', function(e){
      var r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      if(card) card.style.transform = 'rotateY(' + (x * 18) + 'deg) rotateX(' + (-y * 14) + 'deg)';
      movers.forEach(function(m){ var k = +m.dataset.depth || 1; m.style.transform = 'translate3d(' + (x * 40 * k) + 'px,' + (y * 40 * k) + 'px,0)'; });
    });
    hero.addEventListener('mouseleave', function(){ if(card) card.style.transform = ''; movers.forEach(function(m){ m.style.transform = ''; }); });
  }
  // scroll entrances
  function tag(sel, cls, step){ [].forEach.call(document.querySelectorAll(sel), function(el, i){ el.classList.add(cls); el.style.setProperty('--d', ((i % (step || 3)) * 110) + 'ms'); }); }
  tag('#workGrid > div', 'h3d-in', 3);
  tag('#servicesGrid > div', 'h3d-flip', 4);
  tag('#experienceGrid > div', 'h3d-flip', 3);
  tag('#testimonialsGrid > figure', 'h3d-in', 2);
  tag('#toolsGrid > div', 'h3d-in', 7);
  [].forEach.call(document.querySelectorAll('section h2.font-display'), function(h){ if(!h.closest('#top')) h.classList.add('h3d-head'); });
  var els = document.querySelectorAll('.h3d-in, .h3d-flip, .h3d-head');
  if(reduce || !('IntersectionObserver' in window)){ [].forEach.call(els, function(e){ e.classList.add('h3d-on'); }); }
  else {
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('h3d-on'); io.unobserve(e.target); } }); }, {threshold:.15});
    [].forEach.call(els, function(e){ io.observe(e); });
  }
  // depth tilt on content cards
  if(!reduce && fine){
    [].forEach.call(document.querySelectorAll('#servicesGrid > div, #experienceGrid > div, #testimonialsGrid > figure'), function(c){
      c.classList.add('h3d-hover');
      c.addEventListener('mousemove', function(e){ var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = 'perspective(800px) rotateY(' + (x * 12) + 'deg) rotateX(' + (-y * 12) + 'deg) translateZ(10px)'; });
      c.addEventListener('mouseleave', function(){ c.style.transform = ''; });
    });
  }
})();
