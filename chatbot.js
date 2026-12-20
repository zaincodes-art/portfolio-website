/* ============================================================
   Zain's Assistant - rule-based chatbot for Takreem's portfolio
   Clearly an assistant bot. Booking flow saves to localStorage.
   ============================================================ */
(function () {
  'use strict';

  var CONTRA_BOOK = 'https://contra.com/s/rBBgP2vO-google-business-profile-optimization-for-local-businesses';
  var EMAIL = 'takreemahmad432@gmail.com';

  var bubble = document.getElementById('chatBubble');
  var win = document.getElementById('chatWindow');
  var closeBtn = document.getElementById('chatClose');
  var messages = document.getElementById('chatMessages');
  var quickBox = document.getElementById('quickReplies');
  var input = document.getElementById('chatInput');
  var sendBtn = document.getElementById('chatSend');

  var opened = false;
  var greeted = false;
  var state = 'idle';            // idle | booking_name | booking_email | booking_service | booking_time | booking_confirm
  var booking = {};

  /* ---------- open / close ---------- */
  function toggle(open) {
    opened = (typeof open === 'boolean') ? open : !opened;
    win.classList.toggle('hidden', !opened);
    if (opened && !greeted) {
      greeted = true;
      botSay("Hi there! I'm Zain's assistant bot. I can answer questions about his services and pricing, or help you book a free audit. What would you like to know?");
      showQuick(['Services', 'Pricing', 'Free Audit', 'Book Appointment']);
    }
  }
  bubble.addEventListener('click', function () { toggle(); });
  closeBtn.addEventListener('click', function () { toggle(false); });

  /* ---------- messaging helpers ---------- */
  function scrollDown() { messages.scrollTop = messages.scrollHeight; }

  function addMsg(text, who) {
    var d = document.createElement('div');
    d.className = 'msg ' + who;
    d.innerHTML = text;
    messages.appendChild(d);
    scrollDown();
    return d;
  }

  function botSay(text, quicks) {
    var t = document.createElement('div');
    t.className = 'msg bot typing';
    t.innerHTML = '<span></span><span></span><span></span>';
    messages.appendChild(t);
    scrollDown();
    setTimeout(function () {
      t.remove();
      addMsg(text, 'bot');
      if (quicks) showQuick(quicks);
    }, 700 + Math.min(text.length * 8, 900));
  }

  function userSay(text) { addMsg(escapeHtml(text), 'user'); }

  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function showQuick(labels) {
    quickBox.innerHTML = '';
    labels.forEach(function (l) {
      var b = document.createElement('button');
      b.className = 'qr';
      b.textContent = l;
      b.addEventListener('click', function () { handleUser(l); });
      quickBox.appendChild(b);
    });
  }

  function clearQuick() { quickBox.innerHTML = ''; }

  /* ---------- FAQ answers ---------- */
  function answerServices() {
    botSay("Zain offers three services for realtors:<br><br>1. <b>Google Business Profile Optimization</b> (from $35): profile setup, category fix, reviews and photos.<br>2. <b>Website SEO Audit</b> (from $25): technical audit with a plain-English action plan.<br>3. <b>Verified Lead Lists</b> (from $15): decision-maker contacts with LinkedIn data.<br><br>Want the free audit first?", ['Free Audit', 'Pricing', 'Book Appointment']);
  }

  function answerPricing() {
    botSay("Simple pricing, no surprises:<br><br>GBP Optimization <b>from $35</b><br>SEO Audit <b>from $25</b><br>Lead Lists <b>from $15</b><br><br>Every project starts with a free audit. And there is a guarantee: if the audit does not show at least 3 real fixes, you do not pay.", ['Book Appointment', 'Services', 'Free Audit']);
  }

  function answerAudit() {
    botSay("The free audit takes about 10 minutes of your time. Zain checks your Google Business Profile and website, then sends you the 3 fixes that would help you most. No strings attached.<br><br>Want me to book one for you?", ['Book Appointment', 'Pricing']);
  }

  function answerContact() {
    botSay("You can reach Takreem directly at <a href=\"mailto:" + EMAIL + "\">" + EMAIL + "</a>, or book a free discovery call here: <a href=\"" + CONTRA_BOOK + "\" target=\"_blank\" rel=\"noopener\">Book on Contra</a>", ['Book Appointment', 'Services']);
  }

  function answerTurnaround() {
    botSay("Most audits are delivered within 48 hours. Full GBP optimization usually takes 5 to 7 days. Lead lists depend on size, but a standard list is ready in 2 to 3 days.", ['Book Appointment', 'Pricing']);
  }

  function fallback() {
    botSay("I want to make sure you get the right answer. Email Takreem directly at <a href=\"mailto:" + EMAIL + "\">" + EMAIL + "</a> and he will reply personally, usually within a day.", ['Services', 'Pricing', 'Book Appointment']);
  }

  /* ---------- booking flow ---------- */
  function startBooking() {
    state = 'booking_name';
    booking = {};
    clearQuick();
    botSay("Great, let's book your free audit. First, what's your name?");
  }

  function bookingStep(text) {
    var t = text.trim();
    if (state === 'booking_name') {
      if (t.length < 2) { botSay("Could you share your full name so Zain knows who he's talking to?"); return; }
      booking.name = t;
      state = 'booking_email';
      botSay("Nice to meet you, " + escapeHtml(t.split(' ')[0]) + ". What's the best email to reach you at?");
    } else if (state === 'booking_email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) { botSay("That email doesn't look quite right. Could you double check it?"); return; }
      booking.email = t;
      state = 'booking_service';
      botSay("Which service are you interested in?", ['GBP Optimization', 'SEO Audit', 'Lead Lists']);
    } else if (state === 'booking_service') {
      booking.service = t;
      state = 'booking_time';
      clearQuick();
      botSay("Got it. What day and time works best for you? (For example: Tuesday afternoon, or Friday 10am EST)");
    } else if (state === 'booking_time') {
      if (t.length < 3) { botSay("Could you give me a day and a rough time? Even something like 'next week morning' works."); return; }
      booking.time = t;
      state = 'booking_confirm';
      botSay("Here's your booking summary:<br><br><b>Name:</b> " + escapeHtml(booking.name) +
        "<br><b>Email:</b> " + escapeHtml(booking.email) +
        "<br><b>Service:</b> " + escapeHtml(booking.service) +
        "<br><b>Preferred time:</b> " + escapeHtml(booking.time) +
        "<br><br>Does that look right?", ['Yes, confirm', 'Start over']);
    } else if (state === 'booking_confirm') {
      var low = t.toLowerCase();
      if (low.indexOf('yes') > -1 || low.indexOf('confirm') > -1) {
        try {
          var all = JSON.parse(localStorage.getItem('tz_bookings') || '[]');
          booking.at = new Date().toISOString();
          all.push(booking);
          localStorage.setItem('tz_bookings', JSON.stringify(all));
        } catch (e) { /* storage unavailable, continue */ }
        state = 'idle';
        clearQuick();
        botSay("You're booked! Zain will email you at " + escapeHtml(booking.email) + " to confirm your free audit.<br><br>You can also lock it in officially here: <a href=\"" + CONTRA_BOOK + "\" target=\"_blank\" rel=\"noopener\">Book on Contra</a><br><br>Anything else I can help with?", ['Services', 'Pricing']);
      } else if (low.indexOf('start over') > -1 || low.indexOf('restart') > -1) {
        startBooking();
      } else {
        botSay("No problem. Tap one of the options below.", ['Yes, confirm', 'Start over']);
      }
    }
  }

  /* ---------- intent routing ---------- */
  function handleUser(raw) {
    var text = (raw || '').trim();
    if (!text) return;
    userSay(text);
    clearQuick();

    if (state !== 'idle') { bookingStep(text); return; }

    var low = text.toLowerCase();

    if (/(book|appointment|call|schedule|audit)/.test(low) && /(book|appointment|call|schedule)/.test(low)) { startBooking(); return; }
    if (/free audit/.test(low)) { answerAudit(); return; }
    if (/service|offer|what.*do|help.*with/.test(low)) { answerServices(); return; }
    if (/pric|cost|much|charge|fee/.test(low)) { answerPricing(); return; }
    if (/contact|email|reach|talk|human|person/.test(low)) { answerContact(); return; }
    if (/long|fast|deliver|turnaround|when/.test(low)) { answerTurnaround(); return; }
    if (/^(hi|hey|hello|yo|salam|assalam)/.test(low)) {
      botSay("Hello! How can I help? I can walk you through Zain's services, pricing, or book you a free audit.", ['Services', 'Pricing', 'Book Appointment']);
      return;
    }
    if (/thank|shukriya/.test(low)) {
      botSay("You're welcome! If you need anything else, I'm right here.", ['Book Appointment']);
      return;
    }
    fallback();
  }

  sendBtn.addEventListener('click', function () {
    var v = input.value;
    input.value = '';
    handleUser(v);
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      var v = input.value;
      input.value = '';
      handleUser(v);
    }
  });
})();
