/* ================== EDIT HERE ==================
   Fill these in when the client sends the details. */
var CONFIG = {
  // Razorpay LIVE key id from the client's Razorpay dashboard (starts with "rzp_live_").
  // Leave empty until you have it; the button will show a "booking opens soon" message.
  razorpayKey: "rzp_live_SV2ixZNiBzFkCN",
  amountRupees: 48,

  // WhatsApp group invite link shown right after a successful payment
  whatsappGroup: "",
  businessName: "Yog Mantra",
  eventName: "Aura & Chakra Activation",

  // Image paths (upload the images to the same folder, e.g. images/logo.png)
  logo: "https://yogmantra.co.in/assets/web/images/logo.png",
  portrait: "images/acharya.webp",

  // YouTube videos: paste the video link or ID, plus an optional caption
  videos: [
    { url: "https://youtu.be/tCzZ7akdz7Q", title: "Student testimonial" },
    { url: "https://youtu.be/H_KqRKcqnqU", title: "Student testimonial" },
    { url: "https://youtu.be/sxPhLDojVgM", title: "Student testimonial" },
    { url: "https://youtu.be/2eUhI5xNfJM", title: "Student testimonial" }
  ],

  // Certificate images (scroll right to left)
  certificates: [
    { src: "images/certs/jyotish-visharada.webp", title: "Jyotish Visharada – Indian Council of Astrological Sciences" },
    { src: "images/certs/clinical-hypnotherapy.webp", title: "Advanced Diploma in Clinical Hypnotherapy – Blessings School of Hypnosis" },
    { src: "images/certs/advanced-pranic-healing.webp", title: "Advanced Pranic Healing – World Pranic Healing Foundation" },
    { src: "images/certs/jyotish-samman-2019.webp", title: "Vishisht Jyotish Samman 2019 – Saptrishi Jyotish Vidya Sansthan" },
    { src: "images/certs/pranic-psychotherapy.webp", title: "Pranic Psychotherapy – World Pranic Healing Foundation" },
    { src: "images/certs/oneness-higher-soul.webp", title: "Achieving Oneness with the Higher Soul – World Pranic Healing Foundation" }
  ]
};
/* ================================================ */

(function () {
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var dlg = $("dialog"), content = $("#content");

  function esc(s) { var d = document.createElement("div"); d.textContent = s == null ? "" : String(s); return d.innerHTML; }
  function openDialog(html) {
    content.innerHTML = html;
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
  }
  function closeDialog() { content.innerHTML = ""; if (dlg.open) dlg.close(); }
  $(".close", dlg).addEventListener("click", closeDialog);
  dlg.addEventListener("click", function (e) { if (e.target === dlg) closeDialog(); });
  dlg.addEventListener("close", function () { content.innerHTML = ""; });

  /* ---- logo ---- */
  var logo = $(".logo");
  if (CONFIG.logo) {
    logo.classList.add("has-img");
    logo.style.backgroundImage = "url('" + CONFIG.logo + "')";
  } else {
    logo.innerHTML = '<span class="mark"><i></i></span><span><b>Yog Mantra</b><small>The Secret of Oneness</small></span>';
  }

  /* ---- portrait ---- */
  var portrait = $(".portrait");
  portrait.innerHTML = "<span>ॐ</span>";
  if (CONFIG.portrait) {
    portrait.classList.add("has-img");
    portrait.innerHTML = '<img src="' + esc(CONFIG.portrait) + '" alt="Acharya Yogeeta Chandra" width="640" height="800" fetchpriority="high">';
    portrait.setAttribute("aria-label", "Acharya Yogeeta Chandra");
  }

  /* ---- YouTube videos ---- */
  function ytId(u) {
    if (!u) return "";
    var m = String(u).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : (/^[\w-]{11}$/.test(u) ? u : "");
  }
  var vRow = $("#videos");
  var vids = CONFIG.videos.map(function (v) { return { id: ytId(v.url || v), title: v.title || "" }; }).filter(function (v) { return v.id; });
  if (!vids.length) { vRow.closest("section").hidden = true; }
  vids.forEach(function (v) {
    var d = document.createElement("div");
    d.className = "yt";
    d.innerHTML = '<iframe loading="lazy" src="https://www.youtube.com/embed/' + v.id + '?rel=0" title="' + esc(v.title || "YouTube video") + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
    vRow.appendChild(d);
  });

  /* ---- certificates: auto-scrolling strip, right to left ---- */
  var cRow = $("#certs");
  var certs = CONFIG.certificates.filter(function (c) { return c && c.src; });
  if (!certs.length) { cRow.closest("section").hidden = true; }
  else {
    cRow.className = "marquee";
    var track = document.createElement("div");
    track.className = "track";
    function addCert(c, clone) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "cert";
      if (clone) { b.setAttribute("aria-hidden", "true"); b.tabIndex = -1; }
      else b.setAttribute("aria-label", "View certificate: " + c.title);
      b.innerHTML = '<img loading="lazy" alt="' + (clone ? "" : esc(c.title)) + '" src="' + esc(c.src) + '"><span class="cap">' + esc(c.title) + "</span>";
      b.addEventListener("click", function () { openDialog('<img alt="' + esc(c.title) + '" src="' + esc(c.src) + '">'); });
      track.appendChild(b);
    }
    certs.forEach(function (c) { addCert(c, false); });
    certs.forEach(function (c) { addCert(c, true); }); // second copy for a seamless loop
    track.style.animationDuration = (certs.length * 7) + "s";
    cRow.appendChild(track);
  }

  /* ---- sticky mobile button: hide while the form is on screen ---- */
  var sticky = $(".sticky"), form = $("#book");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { sticky.classList.toggle("hide", es[0].isIntersecting); }, { threshold: .25 }).observe(form);
  }

  /* ---- booking + Razorpay ---- */
  var out = $("output", form), btn = $(".pay", form);
  function say(msg, cls) { out.textContent = msg; out.className = cls || ""; }

  function loadRazorpay() {
    return new Promise(function (ok, fail) {
      if (window.Razorpay) return ok();
      var s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = ok; s.onerror = function () { fail(new Error("load")); };
      document.head.appendChild(s);
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var name = form.fullname.value.trim(), email = form.email.value.trim(), phone = form.phone.value.trim();

    if (!CONFIG.razorpayKey) {
      say("Online booking opens shortly. Please try again in a little while.", "err");
      return;
    }

    btn.disabled = true; say("Opening secure payment…");
    loadRazorpay().then(function () {
      var rz = new window.Razorpay({
        key: CONFIG.razorpayKey,
        amount: Math.round(CONFIG.amountRupees * 100),
        currency: "INR",
        name: CONFIG.businessName,
        description: CONFIG.eventName + " – seat booking",
        prefill: { name: name, email: email, contact: "+91" + phone },
        notes: { name: name, email: email, phone: phone, event: CONFIG.eventName },
        theme: { color: "#2a1747" },
        handler: function (res) {
          btn.disabled = false; form.reset();
          say("Payment successful! Your seat is reserved.", "ok");
          var wa = CONFIG.whatsappGroup;
          openDialog('<div class="msg"><h2>Seat reserved 🙏</h2><p>Thank you, ' + esc(name) + '. Your payment was successful.<br>Payment ID: <b>' + esc(res.razorpay_payment_id) + '</b></p>' +
            (wa ? '<p class="wa-note">Join the WhatsApp group for class updates and the joining link:</p><a class="wa-btn" href="' + esc(wa) + '" target="_blank" rel="noopener">Join WhatsApp Group</a><p class="wa-small">Opening WhatsApp in a moment… Please take a screenshot of this page for your records.</p>'
                : '<p>Batch details will be shared on your email and phone.</p>') + '</div>');
          if (wa) setTimeout(function () { window.location.href = wa; }, 3500);
        },
        modal: { ondismiss: function () { btn.disabled = false; say("Payment cancelled. You can try again.", "err"); } }
      });
      rz.on("payment.failed", function (r) {
        btn.disabled = false;
        say("Payment failed: " + ((r.error && r.error.description) || "please try again."), "err");
      });
      rz.open();
    }).catch(function () {
      btn.disabled = false;
      say("Couldn't load the payment window. Check your internet and try again.", "err");
    });
  });
})();
