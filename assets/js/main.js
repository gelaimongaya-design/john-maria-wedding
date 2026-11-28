(function(){
  "use strict";

  var overture = document.getElementById('overture');
  var suite    = document.getElementById('suite');
  var score    = document.getElementById('score');
  var toggle   = document.getElementById('music-toggle');
  var calm     = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  try { history.scrollRestoration = 'manual'; } catch (e) {}
  if (document.getElementById('overture')){
    document.documentElement.classList.add('is-sealed');
    window.scrollTo(0, 0);
  }

  (function drift(){
    if (calm) return;
    var host = document.getElementById('drift');
    if (!host) return;

    var stroke = '#B4B1A9';
    function leaf(size){
      return '<svg width="' + size + '" height="' + (size * 0.78).toFixed(1) + '" viewBox="0 0 30 24" fill="none">'
        + '<path d="M2 21C2 10 9 2 21 2c5 0 7 2 7 6 0 10-8 16-18 16-5 0-8-1-8-3Z" stroke="' + stroke + '" stroke-width="1.4" stroke-linejoin="round"/>'
        + '<path d="M2 21C9 17 16 11 21 2" stroke="' + stroke + '" stroke-width="1.2"/>'
        + '<path d="M8 18C9 14 10 12 12 9M13 20C15 16 17 13 19 10M18 20C20 17 22 15 24 12" stroke="' + stroke + '" stroke-width="1"/>'
        + '</svg>';
    }
    function pick(a, b){ return a + Math.random() * (b - a); }

    function petal(size){
      return '<svg width="' + size + '" height="' + (size * 1.55).toFixed(1) + '" viewBox="0 0 18 28" fill="none">'
        + '<path d="M9 1C15 8 17 17 12 24c-2.6 3.6-5.4 3.6-8 0C-1 17 3 8 9 1Z" stroke="' + stroke + '" stroke-width="1.4" stroke-linejoin="round"/>'
        + '<path d="M9 4c-2 7-2 13 0 20" stroke="' + stroke + '" stroke-width="1.1"/>'
        + '</svg>';
    }
    function sprig(size){
      return '<svg width="' + size + '" height="' + (size * 0.92).toFixed(1) + '" viewBox="0 0 28 26" fill="none">'
        + '<path d="M3 24C8 19 14 13 24 6" stroke="' + stroke + '" stroke-width="1.3" stroke-linecap="round"/>'
        + '<path d="M13 14c-1-5 1-8 6-9 1 5-1 8-6 9Z" stroke="' + stroke + '" stroke-width="1.3" stroke-linejoin="round"/>'
        + '<path d="M11 16c-5-1-7 1-8 6 5 1 7-1 8-6Z" stroke="' + stroke + '" stroke-width="1.3" stroke-linejoin="round"/>'
        + '</svg>';
    }

    function one(wide, box, slot, slots){
      var d = document.createElement('span');
      d.className = 'drift-leaf';
      var inner = document.createElement('span');
      var roll = Math.random();
      inner.innerHTML = roll < 0.36 ? petal(pick(12, 20).toFixed(1))
                      : roll < 0.62 ? sprig(pick(17, 28).toFixed(1))
                                    : leaf(pick(16, 29).toFixed(1));
      d.appendChild(inner);

      var lane = (slot + pick(0.16, 0.84)) / slots;
      d.style.left = (2 + lane * 88).toFixed(2) + '%';
      if (!wide) d.style.setProperty('--drop', (box + 160) + 'px');
      d.style.setProperty('--dx', pick(-40, 40).toFixed(0) + 'px');
      d.style.setProperty('--r0', pick(-40, 40).toFixed(0) + 'deg');
      d.style.setProperty('--r1', pick(150, 430).toFixed(0) + 'deg');
      d.style.setProperty('--o',  pick(0.34, 0.6).toFixed(2));
      d.style.setProperty('--sw', pick(8, 19).toFixed(0) + 'px');

      var span = pick(19, 30);
      d.style.animationDuration = span.toFixed(1) + 's';
      var turn = (slot + pick(0.1, 0.9)) / slots;
      d.style.animationDelay = (-turn * span).toFixed(1) + 's';
      inner.style.animationDuration = pick(4, 8).toFixed(1) + 's';
      inner.style.animationDelay = (-Math.random() * 6).toFixed(1) + 's';
      return d;
    }

    var narrow = window.innerWidth < 600 ||
                 (Math.min(screen.width || 9999, screen.height || 9999) < 820 &&
                  !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches));
    var frag = document.createDocumentFragment();
    var many = narrow ? 10 : 15;
    for (var i = 0; i < many; i++) frag.appendChild(one(true, 0, i, many));
    host.appendChild(frag);

    var over = document.getElementById('drift-over');
    if (over){
      var overFrag = document.createDocumentFragment();
      var overMany = narrow ? 8 : 12;
      for (var j = 0; j < overMany; j++) overFrag.appendChild(one(true, 0, j, overMany));
      over.appendChild(overFrag);
    }

    var LIGHT = '.pg-letter,.pg-details,.pg-story,.pg-note,.pg-ent,.pg-gift,.pg-faq,.pg-rsvp';
    var overs = document.querySelectorAll(LIGHT);
    for (var c = 0; c < overs.length; c++){
      var box = document.createElement('div');
      box.className = 'drift-in';
      box.setAttribute('aria-hidden', 'true');
      var inFrag = document.createDocumentFragment();
      var each = narrow ? 10 : 14;
      var tall = Math.round(overs[c].getBoundingClientRect().height) || 600;
      for (var k = 0; k < each; k++) inFrag.appendChild(one(false, tall, k, each));
      box.appendChild(inFrag);
      overs[c].classList.add('has-drift');
      overs[c].insertBefore(box, overs[c].firstChild);
    }

    /* A leaf keeps falling whether or not anybody is looking at it, and
       there are a hundred and more of them down the length of the letter.
       All of them together were asking the glass to redraw the page many
       times a second, which is felt as a heaviness in the scrolling. So a
       page's leaves are set going when the page comes into sight and are
       stood still again when it leaves. */
    var boxes = document.querySelectorAll('.drift-in, .drift-over');
    if ('IntersectionObserver' in window && boxes.length){
      var watch = new IntersectionObserver(function(seen){
        for (var s = 0; s < seen.length; s++){
          seen[s].target.classList.toggle('is-adrift', seen[s].isIntersecting);
        }
      }, { rootMargin: '150px 0px' });
      for (var w = 0; w < boxes.length; w++) watch.observe(boxes[w]);
    } else {
      for (var v = 0; v < boxes.length; v++) boxes[v].classList.add('is-adrift');
    }
  })();

  (function countdown(){
    var when = new Date('2027-02-02T15:00:00+08:00').getTime();
    var d = document.getElementById('c-d'),
        h = document.getElementById('c-h'),
        m = document.getElementById('c-m'),
        s = document.getElementById('c-s');
    if (!d) return;

    function leaf(cell, name){
      var b = document.createElement('b');
      b.className = name;
      cell.appendChild(b);
      return b;
    }

    function card(){
      var cell = document.createElement('span');
      cell.className = 'fd';
      leaf(cell, 'd-top');
      leaf(cell, 'd-foot');
      leaf(cell, 'd-fold');
      leaf(cell, 'd-rise');

      cell.addEventListener('animationend', function(e){
        if (e.target !== cell.children[3] || e.animationName !== 'leaf-up') return;
        cell.children[1].setAttribute('data-d', cell.getAttribute('data-d'));
        cell.classList.remove('is-turning');
      });
      return cell;
    }

    function turn(cell, next){
      var now = cell.getAttribute('data-d');
      if (now === next) return;
      cell.setAttribute('data-d', next);
      cell.children[0].setAttribute('data-d', next);
      cell.children[2].setAttribute('data-d', now);
      cell.children[3].setAttribute('data-d', next);

      if (now === null){
        cell.children[1].setAttribute('data-d', next);
        return;
      }
      if (cell.classList.contains('is-turning')){
        cell.children[1].setAttribute('data-d', now);
      }
      cell.classList.remove('is-turning');
      void cell.offsetWidth;
      cell.classList.add('is-turning');
    }

    function cells(el, value){
      var want = String(value);
      var pad  = parseInt(el.getAttribute('data-pad'), 10) || 2;
      while (want.length < pad) want = '0' + want;

      if (el.childElementCount !== want.length){
        el.textContent = '';
        for (var i = 0; i < want.length; i++) el.appendChild(card());
      }
      for (var j = 0; j < want.length; j++) turn(el.children[j], want[j]);
    }

    function tick(){
      var left = when - Date.now();
      if (left <= 0){
        [d, h, m, s].forEach(function(el){ cells(el, 0); });
        clearInterval(timer);
        return;
      }
      var sec = Math.floor(left / 1000);
      cells(d, Math.floor(sec / 86400));
      cells(h, Math.floor(sec / 3600) % 24);
      cells(m, Math.floor(sec / 60) % 60);
      cells(s, sec % 60);
    }
    tick();
    var timer = setInterval(tick, 1000);
  })();

  var RSVP_ENDPOINT = 'https://script.google.com/macros/s/AKfycbwX7itsDawc_Cr2QFfYpwr4Q4VMH3MoiU3BDVISYa8P35Sl_t4vzWMe3ndbmg5jAn4N/exec';

  var MINE_KEY = 'jm-mine';

  function myShares(){
    try { return JSON.parse(window.localStorage.getItem(MINE_KEY) || '{}') || {}; }
    catch (ignored) { return {}; }
  }

  function keepMine(id, token){
    try {
      var all = myShares();
      all[id] = token;
      window.localStorage.setItem(MINE_KEY, JSON.stringify(all));
    } catch (ignored) {}
  }

  function forgetMine(id){
    try {
      var all = myShares();
      delete all[id];
      window.localStorage.setItem(MINE_KEY, JSON.stringify(all));
    } catch (ignored) {}
  }

  var woken = false;

  function wakeScript(){
    if (woken || !RSVP_ENDPOINT) return;
    woken = true;
    fetch(RSVP_ENDPOINT + '?name=').catch(function(){});
  }

  function shared(){
    try { window.dispatchEvent(new CustomEvent('guest-shared')); }
    catch (old){
      try {
        var e = document.createEvent('Event');
        e.initEvent('guest-shared', false, false);
        window.dispatchEvent(e);
      } catch (ignored) {}
    }
  }

  function askGoogle(url, options, ms){
    var ctl = ('AbortController' in window) ? new AbortController() : null;
    var bell = window.setTimeout(function(){
      try { if (ctl) ctl.abort(); } catch (ignored) {}
    }, ms);

    var sent = {};
    if (options) for (var k in options) if (options.hasOwnProperty(k)) sent[k] = options[k];
    if (ctl) sent.signal = ctl.signal;

    return fetch(url, sent)
      .then(function(r){ window.clearTimeout(bell); return r.json(); },
            function(err){ window.clearTimeout(bell); throw err; });
  }

  function askGoogleTwice(url, options){
    return askGoogle(url, options, 20000).catch(function(){
      return new Promise(function(go){ window.setTimeout(go, 1200); })
        .then(function(){ return askGoogle(url, options, 30000); })
        .then(function(res){
          if (res && typeof res === 'object') res.retried = true;
          return res;
        });
    });
  }

  (function coverPhotos(){
    var shots = document.querySelectorAll('.cover-photo img');

    Array.prototype.forEach.call(shots, function(img){
      function fallBack(){
        var cover = img.closest ? img.closest('section.cover') : null;
        if (!cover) return;
        cover.classList.remove('has-photo');
        cover.classList.add('no-photo');
      }

      img.addEventListener('error', fallBack);
      if (img.complete && img.naturalWidth === 0) fallBack();
    });
  })();

  (function coverJumps(){
    var cues = document.querySelectorAll('.cover-cue');

    Array.prototype.forEach.call(cues, function(cue){
      cue.addEventListener('click', function(ev){
        var id = String(cue.getAttribute('href') || '').replace('#', '');
        var target = id && document.getElementById(id);
        if (!target) return;

        ev.preventDefault();
        target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
      });
    });
  })();

  function wakeWhenSeen(el){
    if (!el) return;
    if (!('IntersectionObserver' in window)) return;

    var watcher = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (!entry.isIntersecting) return;
        wakeScript();
        watcher.disconnect();
      });
    }, { rootMargin: '0px 0px -20% 0px' });

    watcher.observe(el);
  }

  (function rsvp(){
    var find   = document.getElementById('rsvp-find');
    var input  = document.getElementById('rsvp-name');
    var look   = document.getElementById('rsvp-look');
    var msg    = document.getElementById('rsvp-msg');
    var party  = document.getElementById('rsvp-party');
    var seats  = document.getElementById('rsvp-seats');
    var seatsL = document.getElementById('rsvp-seats-l');
    var list   = document.getElementById('rsvp-guests');
    var others = document.getElementById('rsvp-others');
    var send   = document.getElementById('rsvp-send');
    var again  = document.getElementById('rsvp-again');
    var alt    = document.getElementById('rsvp-alt');
    var food   = document.getElementById('rsvp-food');

    if (!find || !RSVP_ENDPOINT) return;

    find.hidden = false;
    if (alt) alt.textContent = 'If your name does not come up, let us know';

    var current = null;

    function norm(value){
      return String(value == null ? '' : value)
        .normalize('NFD').replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9 ]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function whoWasLookedUp(typed, members){
      var key = norm(typed);

      for (var i = 0; i < members.length; i++){
        if (norm(members[i]) === key) return members[i];
      }

      var words = key.split(' ');
      var near = members.filter(function(m){
        var parts = norm(m).split(' ');
        return words.every(function(w){ return parts.indexOf(w) !== -1; });
      });

      return near.length === 1 ? near[0] : null;
    }

    function say(text, tone){
      if (!text){ msg.hidden = true; return; }
      msg.textContent = text;
      msg.setAttribute('data-tone', tone || 'soft');
      msg.hidden = false;
    }

    function busy(el, on, label){
      el.disabled = on;
      el.textContent = on ? label : el.getAttribute('data-idle');
    }

    look.setAttribute('data-idle', look.textContent);
    send.setAttribute('data-idle', send.textContent);

    input.addEventListener('focus', wakeScript);
    wakeWhenSeen(find);

    /* An invitation opened from its own link already knows whose it is: the
       door showed the code to the guest list on the way in and kept the
       answer. So the names are set out at once and the little search is
       folded away, with a way back to it in case a telephone is being
       passed from hand to hand at the table. */
    (function straightIn(){
      /* The door asks the guest list over the network, so its answer can
         arrive after this page has already been set out. It says so when
         it comes; until then the little search stands as it always did. */
      if (!lay()) window.addEventListener('jm-invite', function once(){
        window.removeEventListener('jm-invite', once);
        lay();
      });

      function lay(){
      var mine = window.__jmInvite;
      if (!mine || !mine.found || !mine.members || !mine.members.length) return false;
      if (party && !party.hidden) return true;

      render(mine);
      find.hidden = true;

      if (!alt) return true;
      alt.textContent = '';
      var back = document.createElement('button');
      back.type = 'button';
      back.className = 'rsvp-back';
      back.textContent = 'Replying for someone else? Search by name';
      back.addEventListener('click', function(){
        find.hidden = false;
        party.hidden = true;
        again.hidden = true;
        alt.textContent = 'If your name does not come up, let us know';
        input.value = '';
        input.focus();
      });
      alt.appendChild(back);
      alt.hidden = false;
      return true;
      }
    })();

    find.addEventListener('submit', function(ev){
      ev.preventDefault();
      var name = input.value.trim();
      if (!name){ say('Please enter your name first.'); input.focus(); return; }

      party.hidden = true;
      say('');
      busy(look, true, 'Looking…');

      var slow = window.setTimeout(function(){
        say('Still looking. This can take a few seconds.');
      }, 4000);

      function done(){
        window.clearTimeout(slow);
        busy(look, false);
      }

      askGoogleTwice(RSVP_ENDPOINT + '?name=' + encodeURIComponent(name))
        .then(function(data){
          done();
          if (!data || !data.found){
            say(data && data.several
              ? 'That name belongs to more than one guest. Please type your first name, or your full name.'
              : 'We could not find that name. Try your first name. If it still does not come up, please let us know.',
              'bad');
            return;
          }
          current = data;
          render(data);
        })
        .catch(function(){
          done();
          say('Something went wrong reaching our guest list. Please try again in a moment, or let us know.', 'bad');
        });
    });

    function render(data){
      var members = data.members || [];
      var replied = data.replied || {};

      current = { party: data.party || '', members: members, done: {}, going: {} };

      seats.textContent = members.length;
      seatsL.textContent = members.length === 1 ? 'seat' : 'seats';

      list.textContent = '';
      members.forEach(function(person, i){ list.appendChild(guestRow(person, i)); });

      members.forEach(function(person, i){
        if (replied.hasOwnProperty(person)) markDone(i, person, replied[person]);
      });

      var waiting = members.filter(function(m){ return !current.done[m]; });

      others.hidden = members.length < 2 || !waiting.length;
      party.hidden = false;
      again.hidden = waiting.length > 0;
      send.hidden = !waiting.length;
      busy(send, false);

      if (!waiting.length){
        say(members.length === 1
          ? 'You have already replied. Thank you.'
          : 'Everyone on this invitation has replied. Thank you.');
      } else {
        say('');
      }

      /* A telephone draws the little field closer so the typing can be read,
         and it stays drawn close after the answer comes back, which left the
         reply card half off the glass and had to be pushed away by hand.
         So the glass is set back to the whole page before the card is shown:
         the keyboard is let go of first, and if the page is still held close
         the viewport is nudged, which is the only thing that makes a
         telephone let go of it. Pinching is given back a moment later, so
         the photographs can still be opened out. */
      standBack();
      party.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
    }

    function standBack(){
      try { if (input && document.activeElement === input) input.blur(); } catch (ignored) {}
      if (!document.documentElement.classList.contains('is-wide-phone')) return;

      var tag = document.getElementById('port');
      var vv  = window.visualViewport;
      if (!tag) return;

      var held = tag.getAttribute('content') || '';
      if (!/width=\d+/.test(held)) return;

      /* Telling the telephone the page may not pass a scale of one did not
         let it go, and the reason is what one means here. The page asks to
         be laid out 980 wide; on a screen 411 points across that is already
         being shown at about four tenths, so a limit of one is a long way
         zoomed IN and the telephone was being told nothing at all. The
         limit has to be the scale the page is already shown at -- the
         screen's own width over the width the page asks for -- and at that
         the telephone lets go at once. The limit is lifted again a moment
         later so a guest can still pinch a photograph open, and because the
         keyboard takes its time folding away, it is asked more than once. */
      function fit(){
        var w = (window.screen && window.screen.width) || window.innerWidth || 0;
        var m = /width=(\d+)/.exec(held);
        var asked = m ? parseInt(m[1], 10) : 0;
        if (!w || !asked) return 0;
        return Math.max(0.25, Math.min(10, w / asked));
      }

      function pullBack(){
        var now = window.visualViewport;
        if (now && now.scale <= 1.01) return;
        var s = fit();
        if (!s) return;
        tag.setAttribute('content',
          held + ', initial-scale=' + s.toFixed(3) +
                 ', minimum-scale=' + s.toFixed(3) +
                 ', maximum-scale=' + s.toFixed(3) + ', user-scalable=no');
        window.setTimeout(function(){ tag.setAttribute('content', held); }, 340);
      }

      pullBack();
      window.setTimeout(pullBack, 450);
      window.setTimeout(pullBack, 950);
    }

    function guestRow(person, i){
      var li = document.createElement('li');
      var wrap = document.createElement('div');
      wrap.className = 'guest';
      wrap.setAttribute('data-guest', String(i));

      var n = document.createElement('p');
      n.className = 'guest-n';
      n.textContent = person;
      wrap.appendChild(n);

      var reply = document.createElement('div');
      reply.className = 'reply';
      reply.setAttribute('role', 'radiogroup');
      reply.setAttribute('aria-label', 'Reply for ' + person);

      [['yes', 'Joyfully accepts'], ['no', 'Regretfully declines']].forEach(function(opt){
        var id = 'g' + i + '-' + opt[0];
        var r = document.createElement('input');
        r.type = 'radio'; r.name = 'guest-' + i; r.id = id; r.value = opt[0];
        var l = document.createElement('label');
        l.setAttribute('for', id);
        l.textContent = opt[1];
        reply.appendChild(r);
        reply.appendChild(l);
      });

      reply.addEventListener('change', function(){ say(''); });

      wrap.appendChild(reply);
      li.appendChild(wrap);
      return li;
    }

    function markDone(i, person, attending){
      var wrap = list.querySelector('[data-guest="' + i + '"]');
      if (!wrap) return;
      var reply = wrap.querySelector('.reply');
      if (reply) reply.remove();

      var done = document.createElement('p');
      done.className = 'reply-done';
      done.textContent = attending ? 'Joyfully accepts' : 'Regretfully declines';
      wrap.appendChild(done);
      wrap.classList.add('is-done');

      current.done[person] = true;
      current.going[person] = !!attending;
    }

    function reset(){
      current = null;
      party.hidden = true;
      again.hidden = true;
      find.hidden = false;
      busy(send, false);
      say('');
      input.value = '';
      input.focus();
      find.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
    }

    again.addEventListener('click', reset);

    send.addEventListener('click', function(){
      if (!current) return;

      var members = current.members || [];
      var replies = [];

      members.forEach(function(person, i){
        if (current.done[person]) return;
        var picked = list.querySelector('input[name="guest-' + i + '"]:checked');
        if (picked) replies.push({ index: i, name: person, attending: picked.value === 'yes' });
      });

      if (!replies.length){
        say('Please reply for at least one guest before confirming.', 'bad');
        return;
      }

      busy(send, true, 'Sending');
      say('');

      askGoogleTwice(RSVP_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          party: current.party || '',
          lookup: input.value.trim(),
          /* which invitation link this reply came in on, so a code that has
             been passed round shows up against somebody else's name */
          code: (window.__jmInvite && window.__jmInvite.code) || '',
          food: (food && food.value.trim()) || '',
          replies: replies.map(function(r){ return { name: r.name, attending: r.attending }; })
        })
      })
        .then(function(res){
          var landed = res && res.already && res.retried;

          if (res && res.already && !landed){
            busy(send, false);
            say('That has already been answered. Search again to see what is recorded.', 'bad');
            return;
          }
          if (!res || (!res.ok && !landed)) throw new Error('rejected');

          replies.forEach(function(r){ markDone(r.index, r.name, r.attending); });

          var waiting = members.filter(function(m){ return !current.done[m]; });
          var names = replies.map(function(r){ return r.name; });

          busy(send, false);

          if (!waiting.length){
            party.hidden = true;
            again.hidden = false;
            var coming = members.some(function(m){ return current.going[m]; });
            say(coming
              ? 'Thank you. Your reply is in, and we cannot wait to celebrate with you.'
              : (members.length === 1
                  ? 'Thank you for letting us know. You will be missed on the day.'
                  : 'Thank you for letting us know. You will all be missed on the day.'));
            msg.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
            return;
          }

          send.hidden = false;
          again.hidden = false;
          say('Recorded for ' + names.join(', ') + '. '
            + (waiting.length === 1 ? waiting[0] + ' has' : waiting.join(', ') + ' have')
            + ' still to reply, whenever is convenient.');
        })
        .catch(function(){
          busy(send, false);
          say('We could not record that just now. Please try again in a moment.', 'bad');
        });
    });
  })();

  (function share(){
    var box    = document.getElementById('share');
    var nameEl = document.getElementById('share-name');
    var pick   = document.getElementById('share-pick');
    var choose = document.getElementById('share-choose');
    var list   = document.getElementById('share-list');
    var msg    = document.getElementById('share-msg');
    var send   = document.getElementById('share-send');
    var again  = document.getElementById('share-again');

    if (!box || !RSVP_ENDPOINT) return;
    box.hidden = false;

    nameEl.addEventListener('focus', wakeScript);
    wakeWhenSeen(box);

    var link = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    var thin = !!(link && /^(slow-)?2g$|^3g$/.test(String(link.effectiveType || '')));

    var CHUNK = (thin ? 1 : 6) * 1024 * 1024;
    var CHUNK_TRIES = 3;
    var CHUNK_WAIT = thin ? 120000 : 75000;
    var FALLBACK_MAX = 18 * 1024 * 1024;
    var INIT_WAIT = 26000;
    var picked = [];
    var sentTotal = 0;
    var seq = 0;
    var runToken = 0;
    var sending = false;
    var stopped = false;
    var inFlight = null;

    var directWorks = true;
    var directKnown = false;
    var roomLeft = -1;

    function checkRoute(){
      if (directKnown) return Promise.resolve(directWorks);

      return ask({
        action: 'upload-init',
        probe: true,
        from: '',
        name: 'route check',
        type: 'text/plain',
        size: 1,
        origin: window.location.origin
      }, 12000)
      .then(function(res){
        directWorks = !!(res && res.ok && res.session);
        directKnown = true;
        if (res && typeof res.free === 'number' && res.free >= 0) roomLeft = res.free;
        return directWorks;
      })
      .catch(function(){
        directWorks = false;
        directKnown = true;
        return false;
      });
    }

    var bigFiles = null;

    function dropOff(){
      if (bigFiles !== null) return Promise.resolve(bigFiles);

      return fetch(RSVP_ENDPOINT + '?folder=1')
        .then(function(r){ return r.json(); })
        .then(function(res){
          bigFiles = (res && res.folder) || '';
          return bigFiles;
        })
        .catch(function(){ bigFiles = ''; return ''; });
    }

    function sayWithDropOff(before, linkText, plainText, after, tone){
      dropOff().then(function(url){
        if (!url){
          say(before + plainText + '. ' + after, tone);
          return;
        }

        msg.textContent = '';
        msg.appendChild(document.createTextNode(before));

        var a = document.createElement('a');
        a.className = 'map-cta';
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = linkText;
        msg.appendChild(a);

        msg.appendChild(document.createTextNode('. ' + after));
        msg.hidden = false;
        if (tone) msg.setAttribute('data-tone', tone);
        else msg.removeAttribute('data-tone');
      });
    }

    function say(text, tone){
      if (!text){ msg.hidden = true; return; }
      msg.textContent = text;
      msg.hidden = false;
      if (tone) msg.setAttribute('data-tone', tone);
      else msg.removeAttribute('data-tone');
    }

    function mb(bytes){
      return bytes < 1048576
        ? Math.max(1, Math.round(bytes / 1024)) + ' KB'
        : (Math.round((bytes / 1048576) * 10) / 10) + ' MB';
    }

    function rowFor(entry){
      var li = document.createElement('li');
      li.className = 'share-item';
      li.setAttribute('data-id', String(entry.id));

      var f = document.createElement('p');
      f.className = 'share-f';
      f.textContent = entry.file.name;

      var s = document.createElement('p');
      s.className = 'share-s';
      s.textContent = mb(entry.file.size);

      var bar = document.createElement('div');
      bar.className = 'share-bar';
      bar.appendChild(document.createElement('span'));

      var drop = document.createElement('button');
      drop.type = 'button';
      drop.className = 'share-x';
      drop.textContent = '×';
      drop.setAttribute('aria-label', 'Remove ' + entry.file.name);
      drop.addEventListener('click', function(){
        if (entry.sending){
          entry.cancelled = true;
          try { if (inFlight) inFlight.abort(); } catch (ignored) {}
          entry.sending = false;
        }
        var at = picked.indexOf(entry);
        if (at === -1) return;
        picked.splice(at, 1);
        redraw();
        say(picked.length ? '' : 'Nothing chosen.');
      });

      if (entry.cls) li.classList.add(entry.cls);
      if (entry.label) s.textContent = entry.label;
      bar.firstChild.style.width = Math.round((entry.pct || 0) * 100) + '%';

      li.appendChild(f);
      li.appendChild(s);
      li.appendChild(drop);
      li.appendChild(bar);
      return li;
    }

    function draw(){
      list.textContent = '';
      for (var i = 0; i < picked.length; i++) list.appendChild(rowFor(picked[i]));
      send.hidden = !picked.length;
    }

    function redraw(){ draw(); }

    function entryOf(id){
      for (var i = 0; i < picked.length; i++) if (picked[i].id === id) return picked[i];
      return null;
    }

    function row(id){ return list.querySelector('[data-id="' + id + '"]'); }

    function progress(id, fraction){
      var e = entryOf(id);
      if (e){
        if (fraction > 0 && fraction < (e.pct || 0)) fraction = e.pct;
        e.pct = fraction;
        if (!e.cls) e.label = Math.round(fraction * 100) + '%';
      }
      var li = row(id); if (!li) return;
      var fill = li.querySelector('.share-bar span');
      if (fill) fill.style.width = Math.round(fraction * 100) + '%';

      var s = li.querySelector('.share-s');
      if (s && !li.classList.contains('is-done') && !li.classList.contains('is-failed')){
        s.textContent = Math.round(fraction * 100) + '%';
      }
    }

    function state(id, text, klass){
      var e = entryOf(id);
      if (e){ e.label = text; if (klass) e.cls = klass; }
      var li = row(id); if (!li) return;
      var s = li.querySelector('.share-s');
      if (s) s.textContent = text;
      if (klass) li.classList.add(klass);
    }

    choose.addEventListener('click', function(){ pick.click(); });

    pick.addEventListener('change', function(){
      var chosen = Array.prototype.slice.call(pick.files || []);
      if (!chosen.length) return;

      if (picked.length && picked.every(function(p){ return p.done || p.hopeless; })) picked = [];

      chosen.forEach(function(file){
        picked.push({ id: ++seq, file: file, done: false });
      });
      send.textContent = 'Send them';

      draw();

      var anyBig = picked.some(function(p){ return !p.done && p.file.size > FALLBACK_MAX; });

      if (anyBig && !directKnown){
        say('Checking whether these can be sent…');
        checkRoute().then(finishPick);
        return;
      }

      finishPick();
    });

    function finishPick(){
      if (sending){
        say('Added. They will go after the ones already on their way.');
        return;
      }

      finishPickIdle();
    }

    function ceiling(){
      var limits = [];
      if (!directWorks) limits.push(FALLBACK_MAX);
      if (roomLeft >= 0) limits.push(roomLeft);
      return limits.length ? Math.min.apply(null, limits) : Infinity;
    }

    function whyRefused(size){
      return (!directWorks && size > FALLBACK_MAX) ? 'route' : 'room';
    }

    function finishPickIdle(){
      var cap = ceiling();
      var overCap = 0;
      var reason = '';

      picked.forEach(function(p){
        if (p.done || p.file.size <= cap) return;
        p.hopeless = true;
        overCap++;
        reason = whyRefused(p.file.size);
        state(p.id, reason === 'room' ? 'No room left for this' : 'Too large to send', 'is-failed');
      });

      var heavy = picked.filter(function(p){ return !p.hopeless && p.file.size > 200 * 1048576; });
      var total = picked.reduce(function(n, p){ return n + p.file.size; }, 0);

      var opening = (picked.length === 1 ? 'One file' : picked.length + ' files')
        + ', ' + mb(total) + ' in all. ';
      var anyLeft = picked.some(function(p){ return !p.done && !p.hopeless; });
      var closing = !anyLeft
        ? ''
        : heavy.length
          ? 'A long video takes many minutes on phone signal, so keep this page open. If it is easier, send it later on wifi.'
          : 'Keep this page open while they go.';

      if (!overCap){
        say(opening + closing);
        return;
      }

      var many = overCap === 1 ? 'One is' : overCap + ' are';

      var them = overCap === 1 ? 'it' : 'those';

      if (reason === 'room'){
        say(opening + many + ' larger than the ' + mb(roomLeft)
          + ' of space left, so please send ' + them + ' to us directly. ' + closing, 'bad');
      } else {
        sayWithDropOff(opening + many + ' longer than this page can carry, so please ',
          overCap === 1 ? 'drop it here instead' : 'drop those here instead',
          overCap === 1 ? 'send it to us directly' : 'send those to us directly',
          closing, 'bad');
      }
    }

    function ask(payload, ms){
      return new Promise(function(resolve, reject){
        var settled = false;
        var timer = window.setTimeout(function(){
          if (!settled){ settled = true; reject(new Error('timeout')); }
        }, ms || 20000);

        fetch(RSVP_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload)
        })
        .then(function(r){ return r.json(); })
        .then(function(res){
          if (settled) return;
          settled = true; window.clearTimeout(timer); resolve(res);
        })
        .catch(function(err){
          if (settled) return;
          settled = true; window.clearTimeout(timer); reject(err);
        });
      });
    }

    function openSession(entry, tries){
      return ask({
        action: 'upload-init',
        from: nameEl.value.trim(),
        name: entry.file.name,
        type: entry.file.type || 'application/octet-stream',
        size: entry.file.size,

        origin: window.location.origin
      }, tries ? 30000 : INIT_WAIT)
      .catch(function(err){
        if (tries || String(err && err.message) !== 'timeout') throw err;

        return openSession(entry, 1);
      });
    }

    function putDirect(entry, id){
      var carried = entry.session && entry.at > 0
        ? Promise.resolve({ ok: true, session: entry.session,
            name: entry.sentAs, folder: entry.folder })
        : openSession(entry, 0).then(function(res){
            if (!res || !res.ok || !res.session){
              throw new Error('init: ' + ((res && res.error) || 'no session'));
            }
            entry.session = res.session;
            entry.sentAs = res.name || entry.file.name;
            entry.folder = res.folder || '';
            entry.at = 0;
            return res;
          });

      return carried.then(function(res){
        return putChunks(entry.session, entry, id).then(function(){
          ask({
            action: 'upload-done',
            from: nameEl.value.trim(),
            name: entry.sentAs || entry.file.name,
            folder: entry.folder || '',
            size: entry.file.size,
            id: entry.fileId || ''
          }).then(function(res){
            if (res && res.ok && res.token && entry.fileId) keepMine(entry.fileId, res.token);
          }).catch(function(){});
        });
      });
    }

    function askStatus(session, total){
      return fetch(session, {
        method: 'PUT',
        headers: { 'Content-Range': 'bytes */' + total }
      })
      .then(function(r){
        if (r.status === 200 || r.status === 201) return total;
        if (r.status === 308){
          var range = '';
          try { range = r.headers.get('Range') || ''; } catch (ignored) {}
          var m = range.match(/bytes=0-(\d+)/);
          return m ? Number(m[1]) + 1 : 0;
        }
        return -1;
      })
      .catch(function(){ return -1; });
    }

    function putChunks(session, entry, id){
      var total = entry.file.size;

      function sendChunk(start, end, tries){
        var ctl = ('AbortController' in window) ? new AbortController() : null;
        inFlight = ctl;

        var giveUp = window.setTimeout(function(){
          try { if (ctl) ctl.abort(); } catch (ignored) {}
        }, CHUNK_WAIT);

        function rest(){ window.clearTimeout(giveUp); }

        return fetch(session, {
          method: 'PUT',
          headers: {
            'Content-Range': 'bytes ' + start + '-' + (end - 1) + '/' + total
          },
          body: entry.file.slice(start, end),
          signal: ctl ? ctl.signal : undefined
        })
        .then(function(r){ rest(); return r; }, function(err){ rest(); throw err; })
        .catch(function(){
          if (stopped || entry.cancelled) throw new Error('stopped');

          throw new Error('chunk: blocked or offline');
        })
        .then(function(r){
          if (r.status === 200 || r.status === 201){
            return r.json().then(function(said){
              if (said && said.id) entry.fileId = said.id;
              return r.status;
            }, function(){ return r.status; });
          }
          if (r.status === 308) return r.status;

          if (r.status === 404 || r.status === 410){
            entry.session = null;
            entry.at = 0;
          }
          throw new Error('chunk: ' + r.status);
        })
        .catch(function(err){
          if (stopped || entry.cancelled || String(err && err.message) === 'stopped') throw new Error('stopped');

          var n = (tries || 0) + 1;
          if (n >= CHUNK_TRIES || !entry.session){
            return askStatus(session, total).then(function(at){
              if (at >= total) return 200;
              if (at > 0 && at !== start){
                entry.at = at;
                return sendChunk(at, Math.min(at + CHUNK, total), 0);
              }
              throw err;
            });
          }

          return new Promise(function(resolve){
            window.setTimeout(resolve, 1500 * n);
          }).then(function(){ return sendChunk(start, end, n); });
        });
      }

      function step(start){
        if (stopped || entry.cancelled) return Promise.reject(new Error('stopped'));
        if (start >= total) return Promise.resolve();

        var end = Math.min(start + CHUNK, total);
        return sendChunk(start, end, 0).then(function(status){
          entry.at = end;
          progress(id, end / total);
          if (status === 308) return step(end);
        });
      }

      return step(entry.at || 0);
    }

    function putThroughScript(entry, id, why){
      if (entry.file.size > FALLBACK_MAX){
        return Promise.reject(new Error('too large'));
      }

      return new Promise(function(resolve, reject){
        var reader = new FileReader();
        reader.onerror = function(){ reject(new Error('unreadable')); };
        reader.onload = function(){
          var data = String(reader.result || '');
          var comma = data.indexOf(',');
          resolve(comma === -1 ? data : data.slice(comma + 1));
        };
        reader.readAsDataURL(entry.file);
      })
      .then(function(base64){
        progress(id, 0.6);
        return fetch(RSVP_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'upload-blob',
            from: nameEl.value.trim(),
            name: entry.file.name,
            type: entry.file.type || 'application/octet-stream',
            why: String(why || ''),
            data: base64
          })
        });
      })
      .then(function(r){ return r.json(); })
      .then(function(res){
        if (!res || !res.ok) throw new Error((res && res.error) || 'refused');
        if (res.id && res.token) keepMine(res.id, res.token);
        progress(id, 1);
      });
    }

    function sendOne(entry, id){
      if (entry.done) return Promise.resolve(true);
      state(id, 'Getting ready');

      var route = directWorks
        ? putDirect(entry, id).catch(function(err){
            var why = String((err && err.message) || '');
            var wobble = why === 'timeout' || why.indexOf('chunk:') === 0;

            if (!wobble){
              directWorks = false;
              directKnown = true;
            }

            if (entry.file.size > FALLBACK_MAX) throw err;

            return putThroughScript(entry, id, why);
          })
        : putThroughScript(entry, id, 'direct route already refused this visit');

      return route
        .then(function(){
          entry.done = true;
          state(id, 'Sent', 'is-done');
          return true;
        })
        .catch(function(err){
          var why = String(err && err.message);
          if (why === 'stopped' || stopped){
            state(id, 'Stopped', 'is-failed');
            progress(id, 0);
            return false;
          }

          var tooBig = why === 'too large';
          entry.hopeless = tooBig;
          state(id, tooBig ? 'Too large to send' : 'Did not send', 'is-failed');
          progress(id, 0);
          return false;
        });
    }

    function clearSent(){
      picked = picked.filter(function(p){ return !p.done && !p.hopeless; });
      redraw();
      say('');
    }

    function retryable(){
      return picked.filter(function(p){ return !p.done && !p.hopeless; });
    }

    function openPicker(){
      pick.value = '';
      pick.click();
    }

    function startPicking(){
      picked = [];
      sentTotal = 0;
      redraw();
      say('');
      again.hidden = true;
      openPicker();
    }

    again.addEventListener('click', function(){
      if (sending) openPicker();
      else startPicking();
    });

    function stopSending(){
      stopped = true;
      runToken++;
      try { if (inFlight) inFlight.abort(); } catch (ignored) {}
      inFlight = null;
      sending = false;
      send.disabled = false;
      send.textContent = 'Send them';
      again.textContent = 'Choose other photos';
      again.hidden = false;
      picked.forEach(function(p){
        if (p.sending){ p.sending = false; state(p.id, 'Stopped', 'is-failed'); progress(p.id, 0); }
      });
      say(sentTotal
        ? 'Stopped. ' + sentTotal + (sentTotal === 1 ? ' was already sent.' : ' were already sent.')
        : 'Stopped. Nothing was sent.');
    }

    send.addEventListener('click', function(){
      if (sending){ stopSending(); return; }

      if (!retryable().length){
        startPicking();
        return;
      }

      if (!nameEl.value.trim()){
        say('Please add your name first, so we know whose photos these are.', 'bad');
        nameEl.focus();
        return;
      }

      sending = true;
      stopped = false;
      var myRun = ++runToken;
      send.textContent = 'Stop sending';

      again.textContent = 'Add more photos';
      again.hidden = false;

      say('Please keep this page open until it says they are through.');

      var sent = 0, failed = 0;
      picked.forEach(function(p){ p.tried = false; });

      function next(){
        var entry = null;
        for (var k = 0; k < picked.length; k++){
          if (!picked[k].done && !picked[k].hopeless && !picked[k].tried){
            entry = picked[k]; break;
          }
        }
        if (!entry || stopped) return Promise.resolve();

        entry.tried = true;
        entry.sending = true;
        entry.pct = 0; entry.cls = null; entry.label = null;
        return sendOne(entry, entry.id).then(function(ok){
          entry.sending = false;
          if (ok){
            sent++; sentTotal++;
            window.setTimeout(function(){
              var at = picked.indexOf(entry);
              if (at === -1) return;
              picked.splice(at, 1);
              redraw();
            }, 900);
          } else failed++;

          if (!stopped){
            var waiting = picked.filter(function(p){
              return !p.done && !p.hopeless && !p.tried;
            }).length;
            say(sent + ' sent' + (waiting
              ? ', ' + waiting + (waiting === 1 ? ' to go.' : ' to go.')
              : '.') + ' Please keep this page open.');
          }
          return next();
        });
      }

      var run = next();

      run.then(function(){
        if (myRun !== runToken) return;
        sending = false;
        send.disabled = false;
        inFlight = null;

        again.textContent = 'Choose other photos';
        if (sent) shared();

        if (stopped){
          again.hidden = false;
          send.textContent = 'Send them';
          say(sent
            ? 'Stopped. ' + sent + (sent === 1 ? ' had already been sent.' : ' had already been sent.')
            : 'Stopped. Nothing was sent.');
          stopped = false;
          return;
        }

        var left = retryable().length;
        var tooBig = picked.filter(function(p){ return p.hopeless; }).length;

        again.hidden = !left;
        send.textContent = left ? 'Try the rest again' : 'Send more photos';

        if (!failed){
          say(sent === 1
            ? 'Sent. Thank you for sharing it.'
            : 'All ' + sent + ' sent. Thank you for sharing them.');
          return;
        }

        var lines = [];
        if (sent) lines.push(sent + (sent === 1 ? ' sent' : ' sent'));
        if (tooBig) lines.push(tooBig + (tooBig === 1 ? ' too large to send' : ' too large to send'));
        if (left) lines.push(left + ' still to try');

        var closing = left
          ? 'Tap again for the rest.'
          : 'Tap Send more photos for another batch.';

        if (tooBig){
          sayWithDropOff(
            lines.join(', ') + '. A long video is beyond what we can take here, so please ',
            tooBig === 1 ? 'drop it here instead' : 'drop those here instead',
            tooBig === 1 ? 'send it to us directly' : 'send those to us directly',
            closing, 'bad');
        } else {
          say(lines.join(', ') + '. ' + closing, 'bad');
        }
      });
    });
  })();

  if (score && toggle) (function music(){

  var LEVEL = 0.55;
  var scoreBroken = false;
  var fadeTimer = null;

  /* Whether the music is meant to be playing, which is not the same as
     whether it is playing. Leaving the page, or turning to another window,
     stops the sound without anybody asking for silence; only the button
     asks for that. */
  var wanted = false;

  function showToggle(){ if (!scoreBroken) toggle.hidden = false; }
  function breakScore(){ scoreBroken = true; toggle.hidden = true; }

  score.addEventListener('loadedmetadata', showToggle);
  score.addEventListener('canplay', showToggle);
  score.addEventListener('error', breakScore);
  var src = score.querySelector('source');
  if (src) src.addEventListener('error', breakScore);

  /* On a second visit the sound file is often already in hand before this
     page is read, and then neither of those two words is ever said again.
     The button stayed hidden for the whole visit and the music could not be
     reached at all, which is why a page that had been opened before came up
     with no music and nothing to press. */
  if (score.readyState >= 1) showToggle();

  function setPlaying(on){
    toggle.classList.toggle('is-playing', on);
    toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
    toggle.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
  }

  /* The rise starts from wherever the sound is now. It used to start from
     silence every time it was asked for, so a second asking while the first
     was still rising dropped the music back down, which was heard as a
     sudden quietening. */
  function fadeUp(over){
    clearInterval(fadeTimer);
    if (score.volume >= LEVEL - 0.01) { score.volume = LEVEL; return; }

    var steps = Math.max(4, Math.round((over || 2200) / 50));
    var from = score.volume, step = 0;
    fadeTimer = setInterval(function(){
      step += 1;
      score.volume = Math.min(LEVEL, from + (LEVEL - from) * (step / steps));
      if (step >= steps) clearInterval(fadeTimer);
    }, 50);
  }

  function play(silent){
    if (scoreBroken) return;
    wanted = true;

    /* already going: leave the sound where it is rather than taking it back
       to silence and raising it again */
    if (!score.paused && !score.muted){ showToggle(); setPlaying(true); return; }

    /* already turning, with the sound off, waiting to be let out loud */
    if (!score.paused && score.muted){ showToggle(); setPlaying(false); return; }

    score.muted = false;
    score.volume = silent ? 0 : LEVEL;
    var attempt = score.play();
    if (attempt && typeof attempt.then === 'function'){
      attempt.then(function(){
        showToggle(); setPlaying(true);
      }).catch(function(){
        clearInterval(fadeTimer);
        score.volume = LEVEL;
        showToggle(); setPlaying(false);
        hush();
      });
    } else {
      showToggle(); setPlaying(true);
    }
  }

  /* A page that has only just been built is not let to make a sound until
     somebody touches it, whatever the song was doing before. Rather than
     leave the record standing still, it is set turning with the sound off
     altogether, which every browser allows. The song keeps its place in the
     music, and the first touch only has to let the sound out: nothing has to
     be found or started then, so it comes in where it would have been.

     Letting the sound out without a touch is not allowed either, and asking
     stops the record, so it is only ever done from inside a touch. */
  function hush(){
    if (scoreBroken || !wanted) return;
    score.muted = true;
    var quiet = score.play();
    if (quiet && typeof quiet.then === 'function'){
      quiet.then(function(){ heed(true); }).catch(function(){ score.muted = false; });
    } else {
      heed(true);
    }
  }

  /* Let the sound out of a record that is already turning. Only ever called
     from inside a touch. */
  function unhush(){
    score.muted = false;
    if (score.paused){ goOn(); return; }
    clearInterval(fadeTimer);
    score.volume = 0;
    fadeUp(700);
    showToggle(); setPlaying(true);
  }

  function startScore(){ play(true); }

  toggle.addEventListener('click', function(){
    /* The record is already turning with the sound off, so the press only
       lets the sound out; it must not be taken for a press to stop it. */
    if (score.muted && !score.paused){ unhush(); heed(false); return; }

    if (score.paused){
      /* The same careful start the song makes on its own: find the spot
         first, and if the sound file has not said where it is yet, begin
         without sound and come up once the needle is down. Asking to play
         straight away was what started the song at its opening bar when the
         button was pressed the moment the page appeared. */
      goOn();
    } else {
      wanted = false;
      clearInterval(fadeTimer);
      score.pause();
      setPlaying(false);
      mark();
    }
  });

  document.addEventListener('visibilitychange', function(){
    if (document.hidden){
      if (!score.paused){
        mark();
        clearInterval(fadeTimer);
        score.pause();
        setPlaying(false);
      }
    } else if (wanted && score.paused){
      goOn();
      /* A page that has been away for a while may not be let to make a
         sound again until it is touched, so the first touch is watched for
         as well; otherwise coming back found the music gone. */
      if (score.paused) heed(true);
    }
  });

  /* Stepping back from the photographs usually hands the same page back
     rather than building it again. The sound was stopped while the page was
     put away, and nothing here was listening for its return, so the song sat
     silent. A page handed back this way still counts as touched, so it is
     allowed to make a sound again, and the song simply carries on. */
  window.addEventListener('pageshow', function(e){
    if (!e || !e.persisted) return;
    if (!wanted || !score.paused) return;
    goOn();
    if (score.paused) heed(true);
  });

  /* The music belongs to the whole invitation, not to one page of it. Where
     it had got to is kept for this visit, so going to the photographs and
     back does not cut the song off and start it again. */
  var KEEP = 'jm-score';
  var KEEP_ON = 'jm-score-on';
  var marked = 0;

  /* The spot is kept whether or not the music is playing, because a page
     that is being left behind stops its own sound a moment before it goes.
     Forgetting the spot there was what sent the song back to its opening
     bar on the other side. */
  function mark(){
    try {
      var at = Math.max(0, score.currentTime || 0);
      if (at > 0.05) window.sessionStorage.setItem(KEEP, String(at));
      window.sessionStorage.setItem(KEEP_ON, wanted ? '1' : '');
    } catch (ignored) {}
  }

  score.addEventListener('timeupdate', function(){
    var now = Date.now();
    if (!score.paused && now - marked > 2000){ marked = now; mark(); }
  });
  window.addEventListener('pagehide', mark);

  /* Where the song had got to when the last page was left. */
  var spot = 0, carried = false, settled = false;
  try {
    spot = parseFloat(window.sessionStorage.getItem(KEEP) || '') || 0;
    carried = window.sessionStorage.getItem(KEEP_ON) === '1';
  } catch (ignored) {}
  if (!(spot > 0)) spot = 0;

  /* Put the needle down on the kept spot. The sound file may still be on
     its way, in which case the asking is quietly dropped, so it is asked
     again on every sign of the file arriving, and once more the moment
     anybody reaches for the button. */
  function land(){
    if (settled || !(spot > 0) || score.readyState < 1) return;
    try { score.currentTime = spot; } catch (ignored) { return; }
    if (Math.abs((score.currentTime || 0) - spot) <= 1.5) settled = true;
  }

  if (spot > 0){
    ['loadedmetadata', 'loadeddata', 'canplay'].forEach(function(ev){
      score.addEventListener(ev, land);
    });
    land();
  }

  /* Started with no sound at all when the spot has not been found yet, so
     that nothing of the opening is heard while it is being looked for; the
     sound is brought up only once the needle has landed. When the needle is
     already down, it simply carries on at the volume it had. */
  var aim = null;
  function goOn(){
    land();

    if (settled || !(spot > 0)){ play(false); return; }

    /* The song is started with no sound at all and kept that way until the
       needle is down on the kept spot. It used to give up looking after
       three seconds and come up where it was, which on a telephone -- where
       the sound file is still on its way when the page turns -- was heard as
       the song beginning again at its first bar on the photographs page. Now
       it waits for the spot however long the file takes, and is heard only
       once it is there. */
    play(true);

    var tries = 0;
    window.clearInterval(aim);
    aim = window.setInterval(function(){
      tries++;
      land();
      /* If the spot cannot be found at all -- a server that will not hand
         over the middle of the file -- the song is let up where it is after
         a long wait, rather than leaving the invitation silent. */
      if (settled || scoreBroken || score.paused || tries >= 125){
        window.clearInterval(aim);
        aim = null;
        if (!score.paused) fadeUp(450);
      }
    }, 120);
  }

  /* A telephone will not let a page it has only just opened make a sound
     until it has been touched, and the touch that asked for the page does
     not count once the page has changed. So the song waits, already at its
     spot, for the very first thing anybody does here: a tap, a scroll, a
     key. Watching is set up at once, so even a touch in the first moment is
     not missed. */
  var HEED = ['pointerdown', 'pointerup', 'touchstart', 'touchend',
              'click', 'keydown', 'scroll', 'wheel'];
  function heed(on){
    HEED.forEach(function(ev){
      if (on) document.addEventListener(ev, nudge, true);
      else document.removeEventListener(ev, nudge, true);
    });
  }
  /* A press on the music button is left to the button. Otherwise the press
     was heard twice: once here, which started the song, and once by the
     button, which found it playing and stopped it again. */
  function nudge(e){
    if (e && e.target && toggle.contains(e.target)) return;
    if (!wanted){ heed(false); return; }

    /* the record is turning with the sound off: the touch lets it out, and
       the song comes in exactly where it had got to */
    if (score.muted && !score.paused){
      unhush();
      heed(false);
      return;
    }

    if (!score.paused){ heed(false); return; }
    goOn();
    window.setTimeout(function(){ if (!score.paused) heed(false); }, 160);
  }
  /* A record turning with the sound off is still waiting for its touch, so
     the watching is not called off for that. */
  score.addEventListener('play', function(){ if (!score.muted) heed(false); });

  /* Whether this page is going straight to the letter instead of showing the
     envelope: asked for in the address, or kept from the step out to the
     photographs. */
  function straightIn(){
    var h = (window.location.hash || '').replace('#', '');
    return document.documentElement.classList.contains('is-straight-in')
        || /(^|[?&])open=1(&|$)/.test(location.search)
        || !!(h && document.getElementById(h));
  }

  (function carryOn(){
    if (!carried) return;

    /* A page showing its envelope still shut carries nothing over. The song
       belongs to the letter, not to the envelope, so a visit that begins at
       the envelope again -- a refresh, most of all -- is silent until the
       envelope is opened, and then the song is heard from its first bar.
       Carrying over is for the step out to the photographs and back, where
       the envelope has been opened already and is not shown a second time. */
    if (overture && overture.isConnected && !straightIn()){
      carried = false;
      spot = 0;
      settled = false;
      try {
        window.sessionStorage.removeItem(KEEP);
        window.sessionStorage.removeItem(KEEP_ON);
      } catch (ignored) {}
      return;
    }

    wanted = true;

    if (score.readyState >= 1) goOn();
    else score.addEventListener('loadedmetadata', goOn, { once: true });

    if (score.paused) heed(true);
  })();

  var RISEN     = 3300;
  var HOLD      = 5900;
  var HOLD_CALM = 1400;
  var FADE      = 3560;

  var leaf   = document.querySelector('.leaf');
  var opened = false;
  var handoff = null;

  function lightSuite(){
    if (suite.classList.contains('is-lit')) return;
    window.scrollTo(0, 0);
    document.documentElement.classList.remove('is-sealed');
    suite.removeAttribute('aria-hidden');
    suite.classList.add('is-lit');
    reveal();
    wakeScript();
    if (!score.paused && score.volume < 0.02) fadeUp();
  }

  var EXIT = 1600;
  var EASE = [0.62, 0, 0.36, 1];

  function bezier(x1, y1, x2, y2){
    function a(u, v){ return 1 - 3 * v + 3 * u; }
    function b(u, v){ return 3 * v - 6 * u; }
    function c(u){ return 3 * u; }
    function at(t, u, v){ return ((a(u, v) * t + b(u, v)) * t + c(u)) * t; }
    function slope(t, u, v){ return 3 * a(u, v) * t * t + 2 * b(u, v) * t + c(u); }
    return function(x){
      var t = x;
      for (var i = 0; i < 8; i++){
        var d = slope(t, x1, x2);
        if (!d) break;
        t -= (at(t, x1, x2) - x) / d;
      }
      return at(t, y1, y2);
    };
  }

  var ZOOM   = 2700;
  var SETTLE = 260;
  var SCROLL = 1500;
  var CLIP   = 950;

  FADE = ZOOM + SETTLE + SCROLL + 80;

  function glide(t){ return t * t * t * (t * (t * 6 - 15) + 10); }

  var MSG_TOP = 0.1396;
  var MSG_BOT = 0.3527;

  var V_APEX = 0.4239;
  var V_SLOPE = 0.8778;

  /* How much of the letter is shown once it is out: down to the inside edge
     of its lower border. The border itself is held back, because a finished
     edge there would read as the end of the paper, and the paper is not
     meant to end: the pages carry straight on from it. */
  var FOOT = 0.9085;

  /* How much of the letter's width is the written part. Her plain field runs
     from 13.67% to 86.33% of the card, so 72.67% of it; the cut is made a
     little inside that, because the innermost thread of the lace fades out
     rather than stopping dead and a few pixels of it were still showing. The
     few pixels of field given up in exchange are white on white. */
  var BARE = 0.7170;

  /* The field as it really is, used where the letter is grown on past the
     lace rather than cut. */
  var FIELD = 0.7267;

  /* Where the written part of her paper begins below the lace along its top
     edge. */
  var HEAD = 0.0965;

  /* And how far down her lace along the top edge reaches. */
  var HEAD = 0.0965;

  /* Her lace is never cut away now -- it belongs at the edge of the paper and
     she wants it seen as the letter comes up out of the envelope. It leaves
     the picture the way a thing leaves a picture when you lean in: the letter
     goes on growing until the lace has passed beyond the sides and the top,
     and what is left facing the reader before the first scroll is the white
     of her paper and the writing on it. */

  /* The woods behind the envelope. The film is put into the page here
     rather than written into it, so it is asked for once and at the shape
     the screen actually needs: the tall cut for a telephone, the wide cut
     for a laptop. A still of the first frame stands in until the film is
     ready, so there is no blank moment. */
  (function woods(){
    if (!overture) return;
    var tall = document.documentElement.classList.contains('is-wide-phone');
    var cut  = tall ? { film: 'assets/video/forest-loop.mp4?v=2',
                        still: 'assets/img/forest-first.jpg' }
                    : { film: 'assets/video/forest-wide.mp4?v=2',
                        still: 'assets/img/forest-wide-first.jpg' };

    /* The head asked for the film before the first picture on the page, so
       it is already on its way; it is taken as it is. Only a tablet turned
       on its side between then and now would want the other cut, and then
       a fresh one is made. */
    var film = window.jmWoods;
    if (!film || (film.getAttribute('src') || '') !== cut.film){
      film = document.createElement('video');
      film.className = 'env-woods';
      film.muted = true;
      film.defaultMuted = true;
      film.loop = true;
      film.autoplay = true;
      film.setAttribute('muted', '');
      film.setAttribute('loop', '');
      film.setAttribute('autoplay', '');
      film.setAttribute('playsinline', '');
      film.setAttribute('webkit-playsinline', '');
      film.setAttribute('aria-hidden', 'true');
      film.setAttribute('tabindex', '-1');
      film.setAttribute('disablepictureinpicture', '');
      film.setAttribute('poster', cut.still);
      film.setAttribute('preload', 'auto');
      film.src = cut.film;
    }
    overture.insertBefore(film, overture.firstChild);

    /* The letter is held back until the trees are drifting, so the film has
       the line to itself for the few seconds it needs. Once they are, or
       once enough of the film is in hand, the pages are let go and quietly
       fetch their pictures while the envelope is still being looked at. */
    var let_go = false;
    function warm(){
      if (let_go) return;
      let_go = true;
      document.documentElement.classList.add('is-warm');
      ready();
    }
    window.jmWarmSuite = warm;

    /* The envelope stands still for a few seconds while the reader looks at
       it, and nothing at all is being drawn. The pages behind it, meanwhile,
       are large pictures that have to be unpacked before they can be shown,
       and the browser was leaving all of that until the letter began its
       travel -- which is the one moment it is busy, and why the travel
       stuttered. The first pages are unpacked during the quiet instead, one
       after another so the work is never bunched, and the browser has
       nothing left to do when the letter sets off. */
    function ready(){
      var task = window.requestIdleCallback || function(fn){ return window.setTimeout(fn, 60); };
      var shots = [];
      try {
        var pages = document.querySelectorAll('#suite .pg, #suite .note-page');
        for (var i = 0; i < pages.length && shots.length < 7; i++){
          var im = pages[i].querySelector('img');
          if (im && im.decode) shots.push(im);
        }
      } catch (ignored) { return; }
      (function next(n){
        if (n >= shots.length) return;
        task(function(){
          var im = shots[n];
          var go = null;
          try { go = im.decode(); } catch (ignored) {}
          if (go && go.then) go.then(function(){ next(n + 1); }, function(){ next(n + 1); });
          else next(n + 1);
        });
      })(0);
    }
    film.addEventListener('playing', function(){ window.setTimeout(warm, 400); });
    film.addEventListener('canplaythrough', warm);
    /* and never later than this, however the film fares */
    window.setTimeout(warm, 6000);

    /* Some telephones hold the film until the page has been touched, the
       same bargain they drive over sound. The still is showing meanwhile,
       so nothing is missing; the drift simply starts at the first touch. */
    function roll(){
      var go = film.play();
      if (go && typeof go.then === 'function') go.catch(function(){});
    }
    roll();
    ['pointerdown', 'touchend', 'click'].forEach(function(ev){
      document.addEventListener(ev, roll, { once: true, passive: true, capture: true });
    });
  })();

  /* A browser paints a picture once, at the size it was laid out, and
     stretches that painting if it is later made bigger, which leaves the
     words soft. So the letter is laid out at the size it is about to become
     and shrunk back to fit: the same card on the screen, painted with all
     the detail it will need. This is done the moment the envelope is opened
     rather than when the letter starts to grow, because a telephone wants
     those few seconds to paint a picture this large. */
  var dressed = 0;
  function readyPaper(card){
    if (!card){
      if (!overture || !overture.isConnected) return;
      card = overture.querySelector('.env-card');
    }
    var sheet = card && card.querySelector('.card-sheet');
    if (!sheet) return;

    var r = card.getBoundingClientRect();
    var sr = suite.getBoundingClientRect();
    if (!(r.width > 0) || !(sr.width > 0)) return;

    var k = sr.width / r.width;
    if (document.documentElement.classList.contains('is-wide-phone')) k /= FIELD;
    if (!(k > 1.05)) return;
    if (dressed && Math.abs(dressed - k) < 0.01) return;

    dressed = k;
    sheet.style.transformOrigin = '0 0';
    sheet.style.width  = (k * 100).toFixed(2) + '%';
    sheet.style.height = (k * 100).toFixed(2) + '%';
    sheet.style.transform = 'scale(' + (1 / k).toFixed(5) + ')';
    if (sheet.decode) sheet.decode().catch(function(){});
  }
  window.addEventListener('resize', function(){ dressed = 0; readyPaper(); });

  /* The lower edge of what is shown travels from the mouth of the envelope,
     which is a V in screen terms, to that line on the letter itself. */
  function seam(y0, hold, open, scale, top){
    var at = (y0 - top) / scale;
    return (at + (hold - at) * open).toFixed(1);
  }

  function exitTogether(){
    var card = overture.querySelector('.env-card');
    var front = overture.querySelector('.env-front');
    if (!card || !card.animate) return null;

    var r  = card.getBoundingClientRect();
    var fr = front ? front.getBoundingClientRect() : r;
    var vw = window.innerWidth;
    var vh = window.innerHeight;

    var fly = document.createElement('div');
    fly.className = 'paper-fly';
    fly.style.left  = r.left + 'px';
    fly.style.top   = r.top + 'px';
    fly.style.width = r.width + 'px';
    document.body.appendChild(fly);

    /* A fixed thing is placed against the page box, which need not start at
       the corner of the window: room kept for the scrollbar sits outside it.
       So the letter is put down, looked at, and nudged by whatever it is
       out by, and it lands where the envelope left it. */
    var put = fly.getBoundingClientRect();
    if (Math.abs(put.left - r.left) > 0.5 || Math.abs(put.top - r.top) > 0.5){
      fly.style.left = (2 * r.left - put.left) + 'px';
      fly.style.top  = (2 * r.top  - put.top)  + 'px';
    }

    card.style.transition = 'none';
    card.style.transform  = 'none';
    card.style.position   = 'static';
    card.style.width      = '100%';
    fly.appendChild(card);

    /* The letter grows to the width of the paper itself, lace edges and all,
       so the two are the same width when they meet. */
    /* On a laptop her paper grows until the card itself is as wide as the
       glass, and no further. Growing it on until the field alone filled the
       glass stood her writing almost the whole height of the screen, which
       she found far too large; stopped here, the writing comes back to a
       little over half the height, and the lace is taken off by cutting
       instead -- see below. The page behind is her own white there, the same
       white as the field, so the cut leaves nothing to see.

       A telephone is a different matter: the page behind the paper is the
       grey she asked for, not white, so a cut would show as an edge. There
       the letter is still grown on until the field alone fills the glass,
       which it does without the writing growing large, the screen being
       narrow. */
    var sr = suite.getBoundingClientRect();
    var k = sr.width / r.width;
    if (document.documentElement.classList.contains('is-wide-phone')) k /= FIELD;
    if (!(k > 1.02)) k = 1.02;
    var dx = (sr.left + sr.width / 2) - (r.left + r.width / 2);

    var sheet = card.querySelector('.card-sheet');
    var dy = 0;
    if (sheet){
      var cr = sheet.getBoundingClientRect();
      var top0 = (cr.top - r.top) + cr.height * MSG_TOP;
      var bot0 = (cr.top - r.top) + cr.height * MSG_BOT;
      dy = r.top + (top0 + bot0) / 2 * k - vh / 2;
      if (!(dy > 0)) dy = 0;


      readyPaper(card);
    }

    function armY(x){
      var fx = (x - fr.left) / fr.width;
      return fr.top + fr.height * (V_APEX - Math.abs(fx - 0.5) * V_SLOPE);
    }
    /* Nothing is taken off the sides while the letter is standing there: she
       wants her card whole, lace and all, which is how she drew it. The lace
       is let go of only when the reader starts to scroll -- see the veils
       below. Only the foot of the cut moves, and it is what carries the
       letter up into the pages. */
    var lx = 0, rx = r.width;
    var apex0 = fr.top + fr.height * V_APEX;
    var left0 = armY(r.left + lx);
    var right0 = armY(r.left + rx);
    /* Where the shown part of the letter ends once it is grown, and how far
       that edge has to travel to reach the top of the screen. The pages are
       sent off from exactly that edge and given the same distance and the
       same easing, so the foot of the letter and the head of the first page
       stay touching the whole way up: one long sheet, not two. */
    var hold = r.height * FOOT;
    var foot = r.top - dy + hold * k;
    var lift = foot - sr.top;
    if (!(lift > vh)) lift = vh;
    var run = Math.round(SCROLL * Math.min(1.5, Math.max(1, lift / vh * 0.62)));

    var total = ZOOM + SETTLE + run;
    FADE = total + 160;
    var ease  = bezier(EASE[0], EASE[1], EASE[2], EASE[3]);

    /* The letter is moved and cut at once, but the two are not asked for
       together. The cut only changes while the letter is growing out of the
       envelope; once it stands at full size the shape is settled and never
       moves again. A cut that is listed as animating, even to the same value,
       keeps the paper off the fast path and has it painted afresh on every
       frame -- and this is her largest picture, so the long travel up into
       the pages was dropping about one frame in seven. The cut is given its
       own run, which ends when the letter has finished growing; the travel is
       then nothing but a move, which the screen can carry on its own. */
    var phase1 = ZOOM + SETTLE;
    var frames = [];
    var clips  = [];
    var scene  = [];
    function shape(t){
      var g = 1, scale = k;
      if (t <= ZOOM){ g = glide(t / ZOOM); scale = 1 + (k - 1) * g; }
      var cut = glide(Math.min(1, t / CLIP));
      var rise = r.top - dy * g;
      return 'polygon(' + lx.toFixed(0) + 'px 0px, ' +
             rx.toFixed(0) + 'px 0px, ' +
             rx.toFixed(0) + 'px ' + seam(right0, hold, cut, scale, rise) + 'px, ' +
             (r.width / 2).toFixed(1) + 'px ' + seam(apex0, hold, cut, scale, rise) + 'px, ' +
             lx.toFixed(0) + 'px ' + seam(left0, hold, cut, scale, rise) + 'px)';
    }
    for (var ci = 0; ci <= 64; ci++) clips.push({ clipPath: shape(phase1 * ci / 64) });
    for (var i = 0; i <= 96; i++){
      var t = total * i / 96, scale, y = 0, g = 1, open = 1;
      if (t <= ZOOM){
        open = t / ZOOM;
        g = glide(open);
        scale = 1 + (k - 1) * g;
      } else if (t <= ZOOM + SETTLE){
        scale = k;
      } else {
        scale = k;
        y = -lift * ease((t - ZOOM - SETTLE) / run);
      }

      var move = 'translate(' + (dx * g).toFixed(2) + 'px, ' + (y - dy * g).toFixed(1) + 'px) scale(' + scale.toFixed(4) + ')';
      scene.push({ transform: move });
      frames.push({ transform: move });
    }
    fly.animate(frames, { duration: total, easing: 'linear', fill: 'forwards' });
    fly.animate(clips,  { duration: phase1, easing: 'linear', fill: 'forwards' });

    /* Her lace stands there as she drew it while the letter is being read,
       and lets go when the reader starts to scroll: three panes of her own
       white, laid over the lace down each side and along the top, brought up
       from nothing exactly as the letter begins to travel. The page behind
       is the same white, so what is left is her writing on one white
       surface, carrying straight on into the pages. */
    if (!calm && fly.animate){
      var faces = [[0, 0, (1 - BARE) / 2 * 100, 100],
                   [(1 + BARE) / 2 * 100, 0, (1 - BARE) / 2 * 100, 100],
                   [0, 0, 100, HEAD * 100]];
      for (var fi = 0; fi < faces.length; fi++){
        var face = document.createElement('div');
        face.style.cssText = 'position:absolute; pointer-events:none; z-index:4;' +
          'background:var(--paper, #fff); opacity:0;' +
          'left:' + faces[fi][0].toFixed(3) + '%; top:' + faces[fi][1].toFixed(3) + '%;' +
          'width:' + faces[fi][2].toFixed(3) + '%; height:' + faces[fi][3].toFixed(3) + '%;';
        fly.appendChild(face);
        face.animate([{ opacity: 0 }, { opacity: 1 }],
          { duration: Math.round(run * 0.42), delay: ZOOM + SETTLE,
            easing: 'ease-out', fill: 'forwards' });
      }
    }

    if (overture.animate){
      var ov = overture.getBoundingClientRect();
      overture.style.transformOrigin =
        (r.left + r.width / 2 - ov.left).toFixed(1) + 'px ' + (r.top - ov.top).toFixed(1) + 'px';
      overture.animate(scene, { duration: total, easing: 'linear', fill: 'forwards' });
    }

    suite.animate(
      [{ transform: 'translateY(' + lift.toFixed(1) + 'px)' }, { transform: 'none' }],
      { duration: run, delay: ZOOM + SETTLE, fill: 'backwards',
        easing: 'cubic-bezier(' + EASE.join(',') + ')' }
    );
    return fly;
  }

  function enterSuite(landOn){
    window.clearTimeout(handoff);
    lightSuite();

    if (overture.isConnected){
      var fly = calm ? null : exitTogether();
      overture.classList.add('is-leaving');
      if (!calm){
        suite.classList.add('is-arriving');
        document.documentElement.classList.add('is-arriving');
      }

      function clearAway(){
        window.clearTimeout(bowOut);
        window.clearTimeout(lastOut);
        window.removeEventListener('scroll', dropEarly);
        if (overture.isConnected) overture.remove();
        document.documentElement.classList.remove('is-overture');
        if (fly && fly.isConnected) fly.remove();
        suite.classList.remove('is-arriving');
        document.documentElement.classList.remove('is-arriving');
      }

      /* The envelope is let go of while the letter is still growing. By the
         time the letter fills the screen there is nothing left beside it,
         so its edges are the only edges in sight. */
      var bowOut = window.setTimeout(function(){
        overture.classList.add('is-fading');
      }, calm ? 0 : Math.round(ZOOM * 0.66));

      function dropEarly(){
        overture.classList.add('is-quick', 'is-fading');
        window.clearTimeout(lastOut);
        lastOut = window.setTimeout(clearAway, 300);
      }
      window.addEventListener('scroll', dropEarly, { once: true, passive: true });

      var lastOut = window.setTimeout(clearAway, calm ? 0 : FADE);
    }

    if (landOn){
      var target = document.getElementById(landOn);
      if (target) window.setTimeout(function(){
        target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
      }, calm ? 0 : 140);
    }
  }

  (function skipToSection(){
    var wanted = (window.location.hash || '').replace('#', '');
    if (!wanted || !document.getElementById(wanted)) return;

    opened = true;
    if (overture.isConnected) overture.remove();
        document.documentElement.classList.remove('is-overture');
    lightSuite();
    var target = document.getElementById(wanted);
    if (target) window.setTimeout(function(){ target.scrollIntoView(); }, 60);
  })();

  function unseal(){
    if (opened) return;
    opened = true;

    /* whatever the film is doing, the letter is wanted now */
    if (window.jmWarmSuite) window.jmWarmSuite();

    /* remembered for the rest of the visit, so a step out to the
       photographs and back comes straight to the letter */
    try { window.sessionStorage.setItem('jm-seen', '1'); } catch (ignored) {}

    overture.classList.add('is-open');
    readyPaper();
    startScore();

    window.setTimeout(function(){
      if (!score.paused) fadeUp();
    }, calm ? 0 : RISEN);

    handoff = window.setTimeout(enterSuite, calm ? HOLD_CALM : HOLD);

    window.setTimeout(function(){
      var go = function(e){
        if (e.type === 'keydown' &&
            ['ArrowDown', 'PageDown', ' ', 'Spacebar', 'Enter'].indexOf(e.key) < 0) return;
        if (e.type === 'wheel' && e.deltaY <= 0) return;
        enterSuite();
      };
      ['wheel', 'touchmove', 'click', 'keydown'].forEach(function(ev){
        window.addEventListener(ev, go, { once: true, passive: true });
      });
    }, calm ? 0 : RISEN);
  }

  ['unseal', 'unseal-cue'].forEach(function(id){
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', unseal);
  });

  ['.envelope', '.env-seal', '.env-bow'].forEach(function(sel){
    var el = document.querySelector(sel);
    if (el) el.addEventListener('click', unseal);
  });

  if (document.documentElement.classList.contains('is-straight-in') ||
      /(^|[?&])open=1(&|$)/.test(location.search)){
    if (overture && overture.isConnected) overture.remove();
        document.documentElement.classList.remove('is-overture');
    lightSuite();
    if (location.hash && location.hash.length > 1){
      /* This was called mark, which is also the name of the piece that keeps
         the song's place. Being a var in the same room, it took that name
         over the moment a page was opened at a section, and from then on
         every attempt to keep the place threw instead. That is why a page
         refreshed at the RSVP, or at any section, came back with the song
         stopped and nowhere to carry on from. */
      var jumpTo = document.getElementById(location.hash.slice(1));
      if (jumpTo) window.requestAnimationFrame(function(){
        window.requestAnimationFrame(function(){
          jumpTo.scrollIntoView({ block: 'start', behavior: 'auto' });
        });
      });
    }
  }

  })();

  (function barHeight(){
    var bar = document.querySelector('.nav');
    if (!bar) return;
    function note(){
      document.documentElement.style.setProperty(
        '--nav-real', Math.round(bar.getBoundingClientRect().height) + 'px');
    }
    note();
    window.addEventListener('resize', note);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(note);
  })();

  (function nav(){
    var bar    = document.getElementById('nav');
    var burger = document.getElementById('nav-burger');
    var menu   = document.getElementById('nav-menu');
    if (!bar) return;

    if (burger && menu){
      burger.addEventListener('click', function(){
        var open = burger.getAttribute('aria-expanded') === 'true';
        burger.setAttribute('aria-expanded', open ? 'false' : 'true');
        menu.hidden = open;
      });
      menu.addEventListener('click', function(ev){
        if (ev.target.closest('a')){
          burger.setAttribute('aria-expanded', 'false');
          menu.hidden = true;
        }
      });
    }

    var links = Array.prototype.slice.call(bar.querySelectorAll('.nav-side a'));
    if (!links.length || !('IntersectionObserver' in window)) return;

    var byId = {};
    links.forEach(function(a){ byId[a.getAttribute('href').slice(1)] = a; });

    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        var a = byId[e.target.id];
        if (!a) return;
        if (e.isIntersecting){
          links.forEach(function(x){ x.classList.remove('is-here'); });
          a.classList.add('is-here');
        }
      });
    }, { rootMargin: '-45% 0px -45% 0px' });

    Object.keys(byId).forEach(function(id){
      var sec = document.getElementById(id);
      if (sec) io.observe(sec);
    });
  })();

  (function wayBack(){
    function whereAmI(){
      var mid = window.innerHeight / 2, first = null;
      var pages = document.querySelectorAll('#suite .pg[id]');
      for (var i = 0; i < pages.length; i++){
        var r = pages[i].getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) return pages[i].id;
        if (!first && r.top > mid) first = pages[i].id;
      }
      return first;
    }

    /* Where they were, and that the envelope is already open, are put away
       for the visit rather than hung on the end of the address. The address
       stays as plain as it was written. */
    var out = document.getElementById('photo-link');
    if (out) out.addEventListener('click', function(){
      try { window.sessionStorage.setItem('jm-open', '1'); } catch (ignored) {}
      var here = whereAmI();
      if (!here) return;
      try { window.sessionStorage.setItem('jm-from', here); } catch (ignored) {}
    });

    var backs = ['back-top', 'back-foot'];
    var any = false;
    for (var b = 0; b < backs.length; b++) if (document.getElementById(backs[b])) any = true;
    if (!any) return;

    var from = null;
    var m = /[?&]from=([A-Za-z]+)/.exec(location.search);
    if (m) from = m[1];
    if (!from){ try { from = sessionStorage.getItem('jm-from'); } catch (ignored) {} }
    if (!from || !/^[A-Za-z]+$/.test(from)) return;
    for (var k = 0; k < backs.length; k++){
      var el = document.getElementById(backs[k]);
      if (el) el.setAttribute('href', 'index.html#' + from);
    }
  })();

  var PHOTO_PAGE = 'https://byjohnandmaria.com/photos.html';

  function qrMatrix(text){
    var EXP = new Array(512), LOG = new Array(256), x = 1, i;
    for (i = 0; i < 255; i++){
      EXP[i] = x; LOG[x] = i;
      x <<= 1; if (x & 0x100) x ^= 0x11D;
    }
    for (i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
    function mul(a, b){ return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]]; }

    function genPoly(n){
      var g = [1];
      for (var k = 0; k < n; k++){
        var ng = new Array(g.length + 1).fill(0);
        for (var j = 0; j < g.length; j++){
          ng[j]     ^= g[j];
          ng[j + 1] ^= mul(g[j], EXP[k]);
        }
        g = ng;
      }
      return g;
    }
    function ecc(data, n){
      var g = genPoly(n), r = new Array(n).fill(0);
      for (var j = 0; j < data.length; j++){
        var f = data[j] ^ r[0];
        r.shift(); r.push(0);
        for (var k = 0; k < n; k++) r[k] ^= mul(g[k + 1], f);
      }
      return r;
    }

    var CAP = [null,
      [19,1,7], [34,1,10], [55,1,15], [80,1,20], [108,1,26],
      [136,2,18], [156,2,20], [194,2,24], [232,2,30]];
    var ALIGN = [null, [], [6,18], [6,22], [6,26], [6,30], [6,34],
      [6,22,38], [6,24,42], [6,26,46]];
    var VBITS = { 7: 0x07C94, 8: 0x085BC, 9: 0x09A99 };

    var bytes = [];
    for (i = 0; i < text.length; i++){
      var c = text.charCodeAt(i);
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) bytes.push(0xC0 | (c >> 6), 0x80 | (c & 63));
      else bytes.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }

    var ver = 0;
    for (i = 1; i <= 9; i++){ if (bytes.length + 2 <= CAP[i][0]){ ver = i; break; } }
    if (!ver) return null;

    var cap = CAP[ver], total = cap[0], blocks = cap[1], ecLen = cap[2];

    var bits = [];
    function put(v, n){ for (var k = n - 1; k >= 0; k--) bits.push((v >> k) & 1); }
    put(4, 4); put(bytes.length, 8);
    for (i = 0; i < bytes.length; i++) put(bytes[i], 8);
    for (i = 0; i < 4 && bits.length < total * 8; i++) bits.push(0);
    while (bits.length % 8) bits.push(0);

    var words = [];
    for (i = 0; i < bits.length; i += 8){
      var b = 0;
      for (var q = 0; q < 8; q++) b = (b << 1) | bits[i + q];
      words.push(b);
    }
    var padv = [0xEC, 0x11], pi = 0;
    while (words.length < total) words.push(padv[pi++ % 2]);

    var per = total / blocks, dataB = [], ecB = [];
    for (i = 0; i < blocks; i++){
      var chunk = words.slice(i * per, (i + 1) * per);
      dataB.push(chunk); ecB.push(ecc(chunk, ecLen));
    }
    var stream = [];
    for (i = 0; i < per; i++) for (var b2 = 0; b2 < blocks; b2++) stream.push(dataB[b2][i]);
    for (i = 0; i < ecLen; i++) for (var b3 = 0; b3 < blocks; b3++) stream.push(ecB[b3][i]);

    var dbits = [];
    for (i = 0; i < stream.length; i++)
      for (var k2 = 7; k2 >= 0; k2--) dbits.push((stream[i] >> k2) & 1);

    var size = ver * 4 + 17;
    var mod = [], res = [];
    for (i = 0; i < size; i++){ mod.push(new Array(size).fill(0)); res.push(new Array(size).fill(false)); }
    function set(r, c, v){ mod[r][c] = v; res[r][c] = true; }

    function finder(r, c){
      for (var dr = -1; dr <= 7; dr++) for (var dc = -1; dc <= 7; dc++){
        var rr = r + dr, cc = c + dc;
        if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
        var on = (dr >= 0 && dr <= 6 && (dc === 0 || dc === 6)) ||
                 (dc >= 0 && dc <= 6 && (dr === 0 || dr === 6)) ||
                 (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
        set(rr, cc, on ? 1 : 0);
      }
    }
    finder(0, 0); finder(0, size - 7); finder(size - 7, 0);

    for (i = 8; i < size - 8; i++){ set(6, i, i % 2 === 0 ? 1 : 0); set(i, 6, i % 2 === 0 ? 1 : 0); }

    var al = ALIGN[ver];
    for (var a1 = 0; a1 < al.length; a1++) for (var a2 = 0; a2 < al.length; a2++){
      var r0 = al[a1], c0 = al[a2];
      if ((r0 === 6 && c0 === 6) || (r0 === 6 && c0 === size - 7) || (r0 === size - 7 && c0 === 6)) continue;
      for (var dr2 = -2; dr2 <= 2; dr2++) for (var dc2 = -2; dc2 <= 2; dc2++){
        var on2 = Math.max(Math.abs(dr2), Math.abs(dc2)) !== 1;
        set(r0 + dr2, c0 + dc2, on2 ? 1 : 0);
      }
    }

    for (i = 0; i <= 8; i++){
      if (i !== 6){ res[8][i] = true; res[i][8] = true; }
    }
    res[8][6] = true; res[6][8] = true; res[8][8] = true;
    for (i = 0; i < 8; i++){ res[size - 1 - i][8] = true; res[8][size - 1 - i] = true; }

    if (ver >= 7){
      for (i = 0; i < 18; i++){
        var vb = (VBITS[ver] >> i) & 1;
        set(Math.floor(i / 3), size - 11 + (i % 3), vb);
        set(size - 11 + (i % 3), Math.floor(i / 3), vb);
      }
    }

    var idx = 0, dir = -1, row = size - 1;
    for (var col = size - 1; col > 0; col -= 2){
      if (col === 6) col--;
      for (;;){
        for (var t = 0; t < 2; t++){
          var cc2 = col - t;
          if (!res[row][cc2]){
            var bit = idx < dbits.length ? dbits[idx++] : 0;
            if ((row + cc2) % 2 === 0) bit ^= 1;
            mod[row][cc2] = bit;
          }
        }
        row += dir;
        if (row < 0 || row >= size){ row -= dir; dir = -dir; break; }
      }
    }

    var FMT = 0x77C4;
    function fb(n){ return (FMT >> n) & 1; }
    for (i = 0; i < 15; i++){
      var v = fb(i);
      if (i < 6)      mod[i][8] = v;
      else if (i < 8) mod[i + 1][8] = v;
      else            mod[size - 15 + i][8] = v;

      if (i < 8)      mod[8][size - 1 - i] = v;
      else if (i < 9) mod[8][7] = v;
      else            mod[8][14 - i] = v;
    }
    mod[size - 8][8] = 1;

    return mod;
  }

  (function wall(){
    var box  = document.getElementById('wall');
    var grid = document.getElementById('wall-grid');
    var note = document.getElementById('wall-note');
    var more = document.getElementById('wall-more');
    if (!box || !grid || !note || !more || !RSVP_ENDPOINT) return;

    var STEP = 24;
    var all = [];
    var shown = 0;
    var asked = false;
    var hunting = false;

    var sift = document.getElementById('wall-sift');
    var tabs = sift ? [].slice.call(sift.querySelectorAll('.wall-tab')) : [];
    var find = document.getElementById('wall-who-find');
    var kind = 'all';
    var needle = '';

    function kept(){
      var out = [];
      for (var i = 0; i < all.length; i++){
        var f = all[i];
        if (kind === 'photo' && f.video) continue;
        if (kind === 'video' && !f.video) continue;
        if (needle && String(f.from || '').toLowerCase().indexOf(needle) === -1) continue;
        out.push(f);
      }
      return out;
    }

    function count(n){
      if (!all.length){ note.textContent = 'Nothing yet. Yours can be the first.'; return; }
      if (kind === 'all' && !needle){
        note.textContent = all.length === 1
          ? 'One so far, thank you.'
          : all.length + ' so far, thank you.';
        return;
      }
      note.textContent = n === 0 ? 'Nothing here under that.'
        : (n === 1 ? 'One of ' + all.length : n + ' of ' + all.length);
    }

    /* Sifting makes the page shorter, and a shorter page drags the view back
       up, which carries the box being typed in off the screen. So the row is
       measured before and after and the scroll is moved by the difference,
       leaving it exactly where it was on the screen. */
    function redraw(){
      var seat = sift ? sift.getBoundingClientRect().top : null;

      grid.textContent = '';
      shown = 0;
      paint();
      count(kept().length);

      if (seat === null) return;
      var now = sift.getBoundingClientRect().top;
      if (Math.abs(now - seat) > 1) window.scrollBy(0, now - seat);

      /* If the page ran out of room to hold it there, as it does when the
         sifting leaves nothing, the row is brought back into sight anyway,
         measured against what the keyboard leaves of the screen. */
      var box = sift.getBoundingClientRect();
      var deep = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
      if (box.top < 4 || box.bottom > deep - 4){
        sift.scrollIntoView({ block: 'center' });
      }
    }

    for (var t = 0; t < tabs.length; t++){
      tabs[t].addEventListener('click', function(){
        kind = this.getAttribute('data-kind');
        for (var k = 0; k < tabs.length; k++) tabs[k].classList.toggle('is-on', tabs[k] === this);
        redraw();
      });
    }
    if (find) find.addEventListener('input', function(){
      needle = this.value.trim().toLowerCase();
      redraw();
    });

    function paint(){
      var list = kept();
      var upto = Math.min(list.length, shown + STEP);
      for (var i = shown; i < upto; i++){
        var f = list[i];
        var li = document.createElement('li');
        var a  = document.createElement('a');
        a.href = 'https://drive.google.com/file/d/' + encodeURIComponent(f.id) + '/view';
        a.target = '_blank';
        a.rel = 'noopener';
        a.title = (f.from ? f.from + ' \u00b7 ' : '') + (f.name || '');
        a.setAttribute('data-id', f.id);

        var img = document.createElement('img');
        /* decoded off the main thread, so a thumbnail arriving does not
           catch the finger mid-scroll */
        img.decoding = 'async';
        img.src = 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(f.id) + '&sz=w480';
        img.alt = f.from ? ('Shared by ' + f.from) : 'Shared by a guest';
        img.loading = 'lazy';
        img.addEventListener('error', function(){
          var link = this.parentNode;
          this.remove();
          if (link) link.className = 'wall-blank';
        });
        a.appendChild(img);

        if (f.video){
          var play = document.createElement('span');
          play.className = 'wall-play';
          play.setAttribute('aria-hidden', 'true');
          play.textContent = '\u25B6';
          a.appendChild(play);
        }
        if (f.from){
          var who = document.createElement('p');
          who.className = 'wall-who';
          who.textContent = f.from;
          a.appendChild(who);
        }
        li.appendChild(a);
        grid.appendChild(li);
      }
      shown = upto;
      more.hidden = shown >= list.length;
    }

    function ask(fresh, then){
      wakeScript();
      var ctl = ('AbortController' in window) ? new AbortController() : null;
      var bell = window.setTimeout(function(){
        try { if (ctl) ctl.abort(); } catch (ignored) {}
      }, 25000);

      fetch(RSVP_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'list-photos', fresh: !!fresh }),
        signal: ctl ? ctl.signal : undefined
      })
        .then(function(r){ window.clearTimeout(bell); return r.json(); })
        .then(function(res){ then((res && res.ok && res.files) ? res.files : null); })
        .catch(function(){ window.clearTimeout(bell); then(null); });
    }

    function show(files){
      all = files || [];
      grid.textContent = '';
      shown = 0;
      if (sift) sift.hidden = !all.length;
      if (!all.length){
        note.textContent = 'Nothing yet. Yours can be the first.';
        more.hidden = true;
        return;
      }
      paint();
      count(kept().length);
    }

    function load(){
      if (asked) return;
      asked = true;
      ask(false, function(files){
        if (files === null){
          note.textContent = 'These cannot be shown just now. Please try again later.';
          return;
        }
        show(files);
      });
    }

    function hunt(){
      if (hunting) return;
      hunting = true;
      var want = all.length + 1;
      var waits = [2500, 12000, 30000, 62000, 95000, 150000, 240000];
      var i = 0;
      (function round(){
        if (i >= waits.length){ hunting = false; return; }
        window.setTimeout(function(){
          ask(true, function(files){
            if (files && files.length){
              show(files);
              if (files.length >= want){ hunting = false; return; }
            }
            i++;
            round();
          });
        }, waits[i]);
      })();
    }

    window.addEventListener('guest-shared', function(){
      asked = true;
      note.textContent = 'Just a moment, fetching what has come in\u2026';
      hunt();
    });

    more.addEventListener('click', paint);

    var shade, stage, shot, frame, who, drop, at = -1, armed = false;
    var zoom = 1, tx = 0, ty = 0, touches = {}, gap0 = 0, zoom0 = 1,
        mid0 = null, from0 = null, tapAt = 0, pan = null, slide = 0;

    function build(){
      if (shade) return;
      shade = document.createElement('div');
      shade.className = 'shade';
      shade.hidden = true;
      shade.innerHTML =
        '<button type="button" class="shade-btn shade-x" aria-label="Close">&#215;</button>' +
        '<button type="button" class="shade-btn shade-prev" aria-label="The one before">&#8249;</button>' +
        '<button type="button" class="shade-btn shade-next" aria-label="The next one">&#8250;</button>' +
        '<div class="shade-stage"><img class="shade-img" alt=""><iframe class="shade-frame" hidden allow="autoplay" title="A clip a guest sent"></iframe></div>' +
        '<div class="shade-foot"><p class="shade-who"></p>' +
        '<button type="button" class="shade-drop" hidden>Remove this</button></div>';
      document.body.appendChild(shade);

      stage = shade.querySelector('.shade-stage');
      shot  = shade.querySelector('.shade-img');
      frame = shade.querySelector('.shade-frame');
      who   = shade.querySelector('.shade-who');
      drop  = shade.querySelector('.shade-drop');

      shade.querySelector('.shade-x').addEventListener('click', shut);
      shade.querySelector('.shade-prev').addEventListener('click', function(){ step(-1); });
      shade.querySelector('.shade-next').addEventListener('click', function(){ step(1); });
      shade.addEventListener('click', function(ev){ if (ev.target === shade) shut(); });

      drop.addEventListener('click', remove);
      hold();
    }

    function place(){
      if (!shot) return;
      shot.style.transform =
        'translate(' + (tx + slide) + 'px,' + ty + 'px) scale(' + zoom + ')';
      shot.classList.toggle('is-near', zoom > 1.02);
      if (slide) shot.style.opacity = String(Math.max(.45, 1 - Math.abs(slide) / 520));
      else shot.style.opacity = '';
    }

    function rein(){
      if (zoom <= 1){ tx = 0; ty = 0; return; }
      var box = stage.getBoundingClientRect();
      var room = shot.getBoundingClientRect();
      var wide = Math.max(0, (room.width - box.width) / 2);
      var tall = Math.max(0, (room.height - box.height) / 2);
      tx = Math.max(-wide, Math.min(wide, tx));
      ty = Math.max(-tall, Math.min(tall, ty));
    }

    function toward(point, want){
      var box = stage.getBoundingClientRect();
      var cx = box.left + box.width / 2, cy = box.top + box.height / 2;
      var px = (point.x - cx - tx) / zoom, py = (point.y - cy - ty) / zoom;
      zoom = want;
      tx = point.x - cx - px * zoom;
      ty = point.y - cy - py * zoom;
      rein(); place();
    }

    function hold(){
      stage.addEventListener('pointerdown', function(ev){
        if (frame && !frame.hidden) return;
        stage.setPointerCapture(ev.pointerId);
        touches[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
        var keys = Object.keys(touches);

        if (keys.length === 2){
          var a = touches[keys[0]], b = touches[keys[1]];
          gap0 = Math.hypot(a.x - b.x, a.y - b.y) || 1;
          zoom0 = zoom;
          mid0 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
          from0 = { tx: tx, ty: ty };
          pan = null;
          return;
        }

        var now = Date.now();
        if (now - tapAt < 320){
          tapAt = 0;
          toward({ x: ev.clientX, y: ev.clientY }, zoom > 1.02 ? 1 : 2.6);
          return;
        }
        tapAt = now;
        pan = { x: ev.clientX, y: ev.clientY, tx: tx, ty: ty, at: now, way: '' };
        /* while a finger is down the picture must follow it exactly, so the
           easing that smooths the zoom is taken off for the length of the drag */
        shot.classList.add('is-dragging');
      });

      stage.addEventListener('pointermove', function(ev){
        if (!touches[ev.pointerId]) return;
        touches[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
        var keys = Object.keys(touches);

        if (keys.length >= 2 && mid0){
          var a = touches[keys[0]], b = touches[keys[1]];
          var gap = Math.hypot(a.x - b.x, a.y - b.y) || 1;
          var want = Math.max(1, Math.min(6, zoom0 * (gap / gap0)));
          var box = stage.getBoundingClientRect();
          var cx = box.left + box.width / 2, cy = box.top + box.height / 2;
          var px = (mid0.x - cx - from0.tx) / zoom0, py = (mid0.y - cy - from0.ty) / zoom0;
          var now2 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
          zoom = want;
          tx = now2.x - cx - px * zoom;
          ty = now2.y - cy - py * zoom;
          rein(); place();
          return;
        }

        if (!pan) return;

        if (zoom > 1.02){
          tx = pan.tx + (ev.clientX - pan.x);
          ty = pan.ty + (ev.clientY - pan.y);
          rein(); place();
          return;
        }

        /* Not zoomed: the picture is carried along with the finger, so the
           next one is already on its way before the finger is lifted. */
        var dx = ev.clientX - pan.x, dy = ev.clientY - pan.y;
        var side = Math.abs(dx), down = Math.abs(dy);

        /* A swipe across is rarely level, so anything that is not plainly
           downward is taken as across; and a gesture read as downward can
           still turn into one across if the finger carries on sideways. */
        if (!pan.way && (side > 6 || down > 6)){
          pan.way = (side * 1.35 >= down) ? 'side' : 'down';
        } else if (pan.way === 'down' && side > 26 && side > down * 1.5){
          pan.way = 'side';
        }

        if (pan.way === 'side'){
          slide = dx;
          place();
        }
      });

      function settle(){
        shot.classList.remove('is-dragging');
        slide = 0;
        place();
      }

      function lift(ev){
        delete touches[ev.pointerId];
        if (Object.keys(touches).length < 2){ mid0 = null; }

        if (pan && zoom <= 1.02){
          var dx = ev.clientX - pan.x, dy = ev.clientY - pan.y;
          var took = Date.now() - pan.at;
          var box = stage.getBoundingClientRect();
          var enough = Math.max(30, box.width * 0.10);
          var flick = took < 520 && Math.abs(dx) > 18;

          if (pan.way === 'side' && (Math.abs(dx) > enough || flick)){
            pan = null;
            shot.classList.remove('is-dragging');
            slide = 0;
            step(dx < 0 ? 1 : -1);
            return;
          }
          if (pan.way === 'down' && dy > 110){
            pan = null;
            settle();
            shut();
            return;
          }
        }
        pan = null;
        settle();
      }

      stage.addEventListener('pointerup', lift);

      /* If the telephone takes the gesture back halfway through, what was
         already carried across still counts, so a swipe is not thrown away */
      stage.addEventListener('pointercancel', function(ev){
        delete touches[ev.pointerId];
        mid0 = null;

        var box = stage.getBoundingClientRect();
        if (pan && pan.way === 'side' && zoom <= 1.02 &&
            Math.abs(slide) > Math.max(26, box.width * 0.08)){
          var way = slide < 0 ? 1 : -1;
          pan = null;
          shot.classList.remove('is-dragging');
          slide = 0;
          step(way);
          return;
        }
        pan = null;
        settle();
      });

      stage.addEventListener('wheel', function(ev){
        if (frame && !frame.hidden) return;
        ev.preventDefault();
        var want = Math.max(1, Math.min(6, zoom * (ev.deltaY < 0 ? 1.12 : 0.89)));
        toward({ x: ev.clientX, y: ev.clientY }, want);
      }, { passive: false });

      document.addEventListener('keydown', function(ev){
        if (!shade || shade.hidden) return;
        if (ev.key === 'Escape') shut();
        else if (ev.key === 'ArrowRight') step(1);
        else if (ev.key === 'ArrowLeft') step(-1);
      });
    }

    function open(i){
      build();
      var list = kept();
      if (i < 0 || i >= list.length) return;

      at = i;
      var f = list[i];
      zoom = 1; tx = 0; ty = 0; slide = 0;

      if (f.video){
        shot.hidden = true; shot.removeAttribute('src');
        frame.hidden = false;
        frame.src = 'https://drive.google.com/file/d/' + encodeURIComponent(f.id) + '/preview';
      } else {
        frame.hidden = true; frame.removeAttribute('src');
        shot.hidden = false;
        /* The large picture is fetched afresh from the drive, which on a
           telephone is a second or two. The small one is already in hand
           from the wall behind, so it is put up at once and the large one
           laid over it the moment it arrives: the step across is immediate
           and the picture simply sharpens. */
        shot.decoding = 'async';
        shot.src = big(f.id, 480);
        shot.alt = f.from ? ('Shared by ' + f.from) : 'Shared by a guest';
        sharpen(f.id);
        warm(at - 1); warm(at + 1);
      }
      place();

      who.textContent = f.from || '';
      armed = false;
      drop.disabled = false;
      drop.textContent = 'Remove this';
      drop.hidden = !myShares()[f.id];

      shade.hidden = false;
      document.body.classList.add('is-held');
    }

    function shut(){
      if (!shade) return;
      shade.hidden = true;
      if (frame){ frame.removeAttribute('src'); }
      document.body.classList.remove('is-held');
    }

    function big(id, w){
      return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + w;
    }

    /* the large one is brought in behind, and swapped in only when it is
       whole, so the picture never blinks out while it loads */
    var sharpening = 0;
    function sharpen(id){
      var mine = ++sharpening;
      var full = new Image();
      full.decoding = 'async';
      full.onload = function(){
        if (mine !== sharpening) return;      // the reader has moved on
        shot.src = full.src;
      };
      full.src = big(id, 1600);
    }

    /* the pictures either side are fetched quietly while this one is being
       looked at, so a swipe or an arrow lands on one already in hand */
    var warmed = {};
    function warm(i){
      var list = kept();
      if (!list.length) return;
      var j = i < 0 ? list.length - 1 : (i >= list.length ? 0 : i);
      var f = list[j];
      if (!f || f.video || warmed[f.id]) return;
      warmed[f.id] = true;
      var im = new Image();
      im.decoding = 'async';
      im.src = big(f.id, 1600);
    }

    function step(by){
      var list = kept();
      if (!list.length) return;
      var next = at + by;
      if (next < 0) next = list.length - 1;
      if (next >= list.length) next = 0;
      if (next >= shown) paint();
      open(next);
    }

    function remove(){
      var list = kept();
      var f = list[at];
      if (!f) return;

      if (!armed){
        armed = true;
        drop.textContent = 'Tap again to remove';
        return;
      }

      drop.disabled = true;
      drop.textContent = 'Removing…';

      fetch(RSVP_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'drop-photo', id: f.id, token: myShares()[f.id] || '' })
      })
      .then(function(r){ return r.json(); })
      .then(function(res){
        if (!res || !res.ok) throw new Error('refused');
        forgetMine(f.id);
        shut();
        show(all.filter(function(x){ return x.id !== f.id; }));
      })
      .catch(function(){
        drop.disabled = false;
        drop.textContent = 'Could not remove it';
        armed = false;
      });
    }

    grid.addEventListener('click', function(ev){
      var a = ev.target.closest ? ev.target.closest('a[data-id]') : null;
      if (!a) return;
      var id = a.getAttribute('data-id');
      var list = kept();
      for (var i = 0; i < list.length; i++){
        if (list[i].id === id){ ev.preventDefault(); open(i); return; }
      }
    });

    if (document.body.classList.contains('is-wall') || !('IntersectionObserver' in window)){
      load();
    } else {
      var eye = new IntersectionObserver(function(rows){
        for (var i = 0; i < rows.length; i++){
          if (rows[i].isIntersecting){ eye.disconnect(); load(); return; }
        }
      }, { rootMargin: '300px' });
      eye.observe(box);
    }
  })();

  (function qr(){
    var cv = document.getElementById('qr-photos');
    if (!cv || !cv.getContext) return;

    var m = qrMatrix(PHOTO_PAGE);
    if (!m) return;

    var n = m.length, scale = Math.max(2, Math.floor(150 / (n + 8))), quiet = 4;
    var px = (n + quiet * 2) * scale;
    cv.width = px; cv.height = px;

    var g = cv.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, px, px);
    g.fillStyle = '#000';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++){
      if (m[r][c]) g.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
    }
  })();

  function reveal(){
    var items = Array.prototype.slice.call(document.querySelectorAll('.js-reveal'));
    if (calm || !('IntersectionObserver' in window)) return;

    items.forEach(function(el){ el.classList.add('armed'); });

    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (!e.isIntersecting) return;
        e.target.classList.add('seen');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0.08 });

    items.forEach(function(el){ io.observe(el); });
  }
})();

/* ------------------------------------------------------------------
   Seeing a photograph properly.

   The pictures on the page are small, and cropped to the shape of the
   place they sit in. Tapping one opens it whole, on black, where it can
   be pinched larger, dragged about and swiped through to the next.
   ------------------------------------------------------------------ */
(function viewer(){
  var SHOTS = 16;
  var open = false, at = 1;
  var scale = 1, ox = 0, oy = 0;          // how far it is zoomed, and shifted
  var shell, frame, rail, pane, pic, left, right, count, prev, next;
  var pinch = null, drag = null, lastTap = 0, sliding = false, stirred = 0;
  /* the frame takes the pointer for itself while a finger is down, so by
     the time the tap is reported it looks as though it landed on the black.
     Where the finger first went down is remembered instead. */
  var onPic = false;
  var GLIDE = 340;                        // how long a photograph takes to cross

  /* Raised when one of the photographs is replaced, so a telephone that has
     already kept the old one asks for the new. */
  var PHOTO_V = 3;
  function url(n){
    return 'assets/photos/p' + (n < 10 ? '0' : '') + n + '.jpg?v=' + PHOTO_V;
  }
  function wrap(n){ return ((n - 1 + SHOTS) % SHOTS) + 1; }

  function build(){
    shell = document.createElement('div');
    shell.className = 'look';
    shell.setAttribute('role', 'dialog');
    shell.setAttribute('aria-modal', 'true');
    shell.setAttribute('aria-label', 'Photograph');
    shell.innerHTML =
      '<button class="look-x" type="button" aria-label="Close">&times;</button>' +
      '<button class="look-go look-prev" type="button" aria-label="Previous photo">&#8249;</button>' +
      '<button class="look-go look-next" type="button" aria-label="Next photo">&#8250;</button>' +
      /* three of them side by side: the one before, the one being looked
         at, and the one after. The rail they sit on follows the finger,
         so the next photograph is already coming in while the thumb is
         still moving, and nothing jumps. */
      '<div class="look-frame"><div class="look-rail">' +
        '<div class="look-pane"><img class="look-pic look-side" alt=""></div>' +
        '<div class="look-pane"><img class="look-pic look-mid" alt=""></div>' +
        '<div class="look-pane"><img class="look-pic look-side" alt=""></div>' +
      '</div></div>' +
      '<p class="look-n" aria-live="polite"></p>';
    document.body.appendChild(shell);
    frame = shell.querySelector('.look-frame');
    rail  = shell.querySelector('.look-rail');
    pane  = shell.querySelectorAll('.look-pane');
    left  = pane[0].querySelector('img');
    pic   = pane[1].querySelector('img');
    right = pane[2].querySelector('img');
    count = shell.querySelector('.look-n');
    prev  = shell.querySelector('.look-prev');
    next  = shell.querySelector('.look-next');

    shell.querySelector('.look-x').addEventListener('click', shut);
    prev.addEventListener('click', function(e){ e.stopPropagation(); step(-1); });
    next.addEventListener('click', function(e){ e.stopPropagation(); step(1); });
    /* a tap on the black around the photograph puts it away, but a swipe
       that merely ends on the black is not a tap and must not */
    shell.addEventListener('click', function(e){
      if (stirred > 8 || sliding || onPic) return;
      if (e.target === shell || e.target === frame ||
          e.target === rail || e.target.classList.contains('look-pane')) shut();
    });
    window.addEventListener('resize', function(){ if (open && !sliding) lay(0, false); });

    frame.addEventListener('pointerdown', down);
    frame.addEventListener('pointermove', move);
    frame.addEventListener('pointerup', up);
    frame.addEventListener('pointercancel', up);
    frame.addEventListener('wheel', function(e){
      e.preventDefault();
      /* A trackpad keeps sending its wheel for a second after the fingers
         have left it. That drift was landing on a photograph the moment it
         opened, which is why a picture came up already zoomed in and cut
         off. Only a real pinch moves the glass now -- the browser marks one
         with the control key -- and nothing is heard at all in the first
         breath after the photograph appears. */
      if (!e.ctrlKey && !e.metaKey) return;
      if (Date.now() - openedAt < 700) return;
      zoomAt(e.clientX, e.clientY, scale * (e.deltaY < 0 ? 1.18 : 1 / 1.18));
    }, { passive: false });
  }

  function place(){
    pic.style.transform = 'translate(' + ox + 'px,' + oy + 'px) scale(' + scale + ')';
    shell.classList.toggle('is-near', scale > 1.02);
  }

  function reset(){ scale = 1; ox = 0; oy = 0; place(); }

  /* where the rail stands: at rest the middle pane fills the frame, and
     dx is how far the finger has carried it from there */
  function lay(dx, ease){
    rail.style.transition = ease
      ? 'transform ' + GLIDE + 'ms cubic-bezier(.22,.61,.36,1)' : 'none';
    rail.style.transform = 'translate3d(' + (dx - frame.clientWidth) + 'px,0,0)';
  }

  function hang(){
    left.src  = url(wrap(at - 1));
    pic.src   = url(at);
    right.src = url(wrap(at + 1));
  }

  function show(n){
    at = wrap(n);
    hang();
    count.textContent = at + ' / ' + SHOTS;
    reset();
    lay(0, false);
  }

  /* d of -1 or 1 carries the next photograph in; 0 lets the one being
     held fall back into place */
  function step(d){
    if (sliding || !open) return;
    if (!d){ lay(0, true); return; }
    sliding = true;
    scale = 1; ox = 0; oy = 0; place();
    lay(-d * frame.clientWidth, true);
    window.setTimeout(function(){
      at = wrap(at + d);
      count.textContent = at + ' / ' + SHOTS;
      // the rail is set back and the three pictures renamed in the one
      // breath, so the eye never catches the change
      lay(0, false);
      hang();
      sliding = false;
    }, GLIDE);
  }

  var camefrom = null;
  var openedAt = 0;
  function go(n, from){
    if (!shell) build();
    camefrom = from || null;
    open = true;
    openedAt = Date.now();
    lastTap = 0;
    document.body.classList.add('is-looking');
    shell.classList.add('is-on');
    show(n);
    shell.querySelector('.look-x').focus();
  }

  function shut(){
    if (!open) return;
    open = false;
    shell.classList.remove('is-on');
    document.body.classList.remove('is-looking');
    reset();
    if (camefrom && camefrom.focus) camefrom.focus();
  }

  function clamp(){
    var r = frame.getBoundingClientRect();
    var w = pic.clientWidth * scale, h = pic.clientHeight * scale;
    var mx = Math.max(0, (w - r.width) / 2), my = Math.max(0, (h - r.height) / 2);
    ox = Math.min(mx, Math.max(-mx, ox));
    oy = Math.min(my, Math.max(-my, oy));
  }

  function zoomAt(cx, cy, to){
    var was = scale;
    scale = Math.min(5, Math.max(1, to));
    var r = frame.getBoundingClientRect();
    var px = cx - r.left - r.width / 2, py = cy - r.top - r.height / 2;
    ox = px - (px - ox) * (scale / was);
    oy = py - (py - oy) * (scale / was);
    if (scale <= 1.001) { ox = 0; oy = 0; }
    clamp(); place();
  }

  var touches = {};
  function down(e){
    onPic = e.target.tagName === 'IMG';
    try { frame.setPointerCapture(e.pointerId); } catch (err) {}
    touches[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(touches);
    if (ids.length === 2) {
      var a = touches[ids[0]], b = touches[ids[1]];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: scale,
                cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
      drag = null;
    } else {
      drag = { x: e.clientX, y: e.clientY, ox: ox, oy: oy, moved: 0,
               way: null, t: Date.now() };
      if (scale <= 1.02 && !sliding) rail.style.transition = 'none';
    }
  }

  function move(e){
    if (!touches[e.pointerId]) return;
    touches[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(touches);
    if (pinch && ids.length === 2) {
      var a = touches[ids[0]], b = touches[ids[1]];
      var d = Math.hypot(a.x - b.x, a.y - b.y);
      zoomAt(pinch.cx, pinch.cy, pinch.s * (d / pinch.d));
      return;
    }
    if (drag) {
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
      if (scale > 1.02) { ox = drag.ox + dx; oy = drag.oy + dy; clamp(); place(); }
      else if (!sliding) {
        // once the hand has clearly set off sideways, the rail is its own
        // and goes on following it even if the finger wanders up or down
        if (!drag.way && drag.moved > 10)
          drag.way = Math.abs(dx) > Math.abs(dy) ? 'side' : 'down';
        if (drag.way === 'side'){
          drag.lx = dx; drag.lt = Date.now();
          lay(dx, false);
        }
      }
    }
  }

  function up(e){
    delete touches[e.pointerId];
    if (Object.keys(touches).length < 2) pinch = null;
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    var quick = Date.now() - drag.t < 400;
    stirred = drag.moved;

    if (scale <= 1.02 && drag.way === 'side') {
      // a short flick counts as much as a long pull: the photograph goes
      // over if the hand was quick, or if it was carried a third of the way
      var far = Math.abs(dx) > frame.clientWidth * 0.3;
      var flick = quick && Math.abs(dx) > 40;
      step((far || flick) ? (dx < 0 ? 1 : -1) : 0);
    } else if (drag.moved < 8) {
      var now = Date.now();
      if (now - lastTap < 300) {               // two taps: closer, or back
        if (scale > 1.02) reset();
        else zoomAt(e.clientX, e.clientY, 2.6);
        lastTap = 0;
      } else {
        lastTap = now;
      }
    }
    drag = null;
  }

  document.addEventListener('keydown', function(e){
    if (!open) return;
    if (e.key === 'Escape') shut();
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
  });

  document.addEventListener('click', function(e){
    var el = e.target.closest ? e.target.closest('[data-shot]') : null;
    if (!el) return;
    var n = parseInt(el.getAttribute('data-shot'), 10);
    if (!n) return;
    e.preventDefault();
    go(n, el);
  });

  // the pictures that can be opened say so to a hand and to a reader
  document.querySelectorAll('[data-shot]').forEach(function(el){
    el.classList.add('can-look');
    if (el.tagName === 'IMG') {
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.addEventListener('keydown', function(e){
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); }
      });
    }
  });
})();


/* ------------------------------------------------------------------
   A picture that never arrived

   The glass asks for seventy photographs at once, and now and then a
   thin line drops one of them. An <img> never asks a second time, so
   that one frame stays empty for the rest of the visit, with only the
   alt words in it. We listen for the failure and ask again, twice, a
   breath apart. Inside a <picture> the chosen file comes from a
   <source>, so the asking has to be done on every line of it, not on
   the img alone.
   ------------------------------------------------------------------ */
(function mendPictures(){
  var tries = {};

  function bust(url, n){
    if (!url) return url;
    var cut = url.indexOf('#');
    var mark = cut >= 0 ? url.slice(cut) : '';
    var base = cut >= 0 ? url.slice(0, cut) : url;
    base = base.replace(/([?&])again=\d+(&|$)/, function(m, a, b){ return b ? a : ''; })
               .replace(/[?&]$/, '');
    return base + (base.indexOf('?') >= 0 ? '&' : '?') + 'again=' + n + mark;
  }

  function again(img){
    var key = img.getAttribute('src') || img.currentSrc;
    if (!key) return;
    var n = (tries[key] || 0) + 1;
    if (n > 2) return;
    tries[key] = n;
    window.setTimeout(function(){
      if (img.naturalWidth > 0) return;
      var hold = img.parentNode;
      if (hold && hold.tagName === 'PICTURE'){
        var lines = hold.querySelectorAll('source');
        for (var i = 0; i < lines.length; i++){
          lines[i].setAttribute('srcset', bust(lines[i].getAttribute('srcset'), n));
        }
      }
      img.setAttribute('src', bust(img.getAttribute('src'), n));
    }, 700 * n);
  }

  document.addEventListener('error', function(e){
    var t = e.target;
    if (t && t.tagName === 'IMG') again(t);
  }, true);

  // anything that failed before this file was read gets one look over
  function sweep(){
    var all = document.images;
    for (var i = 0; i < all.length; i++){
      if (all[i].complete && all[i].naturalWidth === 0) again(all[i]);
    }
  }
  if (document.readyState === 'complete') sweep();
  else window.addEventListener('load', sweep, { once: true });
})();
