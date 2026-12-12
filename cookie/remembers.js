/*
 * What this site remembers: the one list of everything drasticstatic.github.io keeps on a visitor's device. It
 * keeps nothing, so the list is empty and the card says so in one sentence, with no button. The cookie in the
 * corner of every page shows it. The pattern, and the two rules: my-template patterns/the-cookie/README.md.
 *
 * Before this site keeps anything at all, the name goes here first, with an answer (drasticstatic-remember), and
 * python3 -I cookie/check-remembers.py . must still print ok.
 */
window.REMEMBERS = {
  prefix: "drasticstatic-",
  address: "drasticstatic.github.io",

  items: [],

  /* This address also serves Christopher's other projects, each at drasticstatic.github.io/<name>/. They share
     the browser's storage for the address, but each is its own site with its own pages. */
  beside: [
    {
      title: "Other sites at this address",
      lead: "This address also serves other projects, each under its own path, such as the full portfolio at /resume/. Each is its own site, with its own pages, and nothing they keep is on this list.",
    },
  ],

  /* Nothing here touches the browser's storage. */
  writers: {},

  /* Every file these pages need comes from this address. */
  loadsFrom: [],

  words: {
    label: "What this site remembers",
    title: "What this site remembers",
    none: "This site keeps nothing on your device: nothing in the browser's storage, and no cookies.",
    sent: "Nothing is sent anywhere. Every file these pages need comes from this address: there are no trackers, no forms and no cookies. The cookie in the corner is a drawing.",
  },
};
