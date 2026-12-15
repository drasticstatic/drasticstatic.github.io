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
      lead: "This address also serves other projects, each under its own path, such as the full portfolio at /resume/. Each is its own site, with its own pages. Two of them keep things on this device, in this same storage, and each has its own cookie and its own button; what they keep is listed below. The rest keep nothing on this list.",
    },
    {
      title: "The Carport (a wrap shop's site, built as a gift)",
      lead: "Kept under names that start tw-.",
      items: [
        {
          key: "tw-theme",
          shown: false,
          name: "Light or dark",
          text: "As chosen there.",
        },
        {
          key: "tw-lang",
          shown: false,
          name: "The language",
          text: "English or Spanish, as chosen at its door.",
        },
        {
          key: "tw-psyclone",
          shown: false,
          name: "Psyclone",
          text: "Whether that look is on.",
        },
        {
          key: "tw-trail",
          shown: false,
          name: "The trail",
          text: "Whether it follows the pointer.",
        },
        {
          key: "tw-toolbox",
          shown: false,
          name: "The toolbox",
          text: "Whether it is open.",
        },
        {
          key: "tw-visits",
          shown: false,
          name: "Visits",
          text: "How many times its pages were opened here.",
        },
        {
          key: "tw-ratecard",
          shown: false,
          name: "The rate card",
          text: "Kept only if its proposal sheet is asked to remember it.",
        },
        {
          key: "tw-viz",
          store: "session",
          shown: false,
          name: "The visualizer",
          text: "The van being built. In the tab only.",
        },
        {
          key: "tw-workorder",
          store: "session",
          shown: false,
          name: "The work order",
          text: "The order being filled in. In the tab only.",
        },
        {
          key: "tw-remember",
          shown: false,
          name: "Its answer",
          text: "Kept only if the Carport is asked not to remember.",
        },
      ],
    },
    {
      title: "The Car Show (its hand-built sister)",
      lead: "Kept under names that start tw_.",
      items: [
        {
          key: "tw_theme",
          shown: false,
          name: "Light or dark",
          text: "As chosen there.",
        },
        {
          key: "tw_psy",
          shown: false,
          name: "The psychedelic light",
          text: "Whether it is on.",
        },
        {
          key: "tw_trail",
          shown: false,
          name: "The trail",
          text: "Whether it follows the pointer.",
        },
        {
          key: "tw_visits",
          shown: false,
          name: "Visits",
          text: "How many times its front page was opened here.",
        },
        {
          key: "tw_arcade",
          shown: false,
          name: "Best scores",
          text: "One for each arcade cabinet.",
        },
        {
          key: "tw_ticket",
          store: "session",
          shown: false,
          name: "The ticket number",
          text: "From its quote funnel. In the tab only.",
        },
        {
          key: "tw_remember",
          shown: false,
          name: "Its answer",
          text: "Kept only if the Car Show is asked not to remember.",
        },
      ],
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
