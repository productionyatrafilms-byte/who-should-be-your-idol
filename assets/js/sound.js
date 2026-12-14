(function () {
  const base = "./assets/audio/";
  const files = {
    pop: "pop.mp3",
    swiper: "swiper.mp3",
    topic: "topic.mp3",
    pranam: "pranam.mp3",
  };
  const audios = {};
  let cutTimer = null;

  Object.keys(files).forEach((name) => {
    const audio = new Audio(base + files[name]);
    audio.preload = "auto";
    audios[name] = audio;
  });

  function stopAll(except) {
    clearTimeout(cutTimer);
    Object.keys(audios).forEach((key) => {
      if (audios[key] !== except) {
        audios[key].pause();
        audios[key].currentTime = 0;
      }
    });
  }

  /* play one sound (others stop); `limit` cuts it after that many ms */
  function play(name, limit) {
    const audio = audios[name];
    if (!audio) return null;

    stopAll(audio);
    audio.currentTime = 0;
    audio.play().catch(() => {});

    if (limit) {
      cutTimer = setTimeout(() => {
        audio.pause();
        audio.currentTime = 0;
      }, limit);
    }
    return audio;
  }

  /* let the sound be heard, then open the link */
  function goAfter(href, audio, wait) {
    let done = false;
    const go = () => {
      if (!done) {
        done = true;
        window.location.href = href;
      }
    };
    if (audio) audio.addEventListener("ended", go, { once: true });
    setTimeout(go, wait);
  }

  window.SiteSound = { play, goAfter };

  document.addEventListener(
    "click",
    (event) => {
      const t = event.target;

      /* the language buttons have their own sounds in app.js */
      if (t.closest(".english, .hindi, .gujrati")) return;

      /* slide arrows */
      if (t.closest(".nav-btn, .examples-link")) {
        play("swiper");
        return;
      }

      /* Pranam arrow on the last slide */
      const pLink = t.closest(".pranam-link");
      if (pLink) {
        const audio = play("swiper");
        event.preventDefault();
        goAfter(pLink.getAttribute("href"), audio, 700);
        return;
      }

      /* home / back = pop, then leave the page */
      const nav = t.closest(".home-btn, .home-btn-1, .back-btn");
      if (nav) {
        const audio = play("pop");
        const href = nav.getAttribute("href");
        if (href && href !== "#") {
          event.preventDefault();
          goAfter(href, audio, 1000);
        }
        return;
      }

      /* topic buttons and the 1-2-3 side tabs: 1 second of the topic sound */
      const topic = t.closest("a.topic[href], a.page[href]");
      if (topic) {
        const audio = play("topic", 1000);
        event.preventDefault();
        goAfter(topic.getAttribute("href"), audio, 1000);
      }
    },
    true,
  );

  /* the pranam page plays its sound as soon as it opens */
  if (document.body && document.body.hasAttribute("data-load-sound")) {
    const name = document.body.getAttribute("data-load-sound");
    const audio = audios[name];
    if (audio) {
      audio.play().catch(() => {
        ["click", "keydown", "touchstart"].forEach((type) =>
          document.addEventListener(type, () => play(name), { once: true }),
        );
      });
    }
  }
})();
