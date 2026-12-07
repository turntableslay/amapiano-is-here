/* ============================================================
   AMAPIANO IS HERE — 2027 SIGN-UP PAGE CONTENT
   Links and form settings. Names, photos and FAQ answers live in index.html,
   so search engines and AI tools can read them.
   ============================================================ */

window.AIH = {
  /* ---------- Links ---------- */
  links: {
    instagram: "https://www.instagram.com/amapianoishere/",
    presenter: "https://www.globalbouncepresents.com",
    email: "info@globalbouncepresents.com"      // bookings and partnerships
  },

  /* ---------- Spotify ---------- */
  spotifyPlaylistUrl: "https://open.spotify.com/playlist/4maK1El66HhKIRw3vQvmN6",

  /* ---------- Sign-up form ----------
     "/api/subscribe" = the Worker in /src/worker.js.
     Or paste a Formspree / other form endpoint URL.
     listTag is sent with every sign-up so you can segment the 2027 list in your CRM. */
  formEndpoint: "/api/subscribe",       // not used while Cymbal collects sign-ups
  listTag: "aih-2027-interest",

  /* ---------- Cymbal sign-up form ----------
     From the Cymbal embed code. Change these if you swap to a different Cymbal form. */
  cymbal: { pageId: 130661, atomFormId: 1700, elementId: "cymbal-form-widget-74591773" }
};
