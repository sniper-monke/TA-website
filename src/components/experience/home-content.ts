export const timberStore = "https://www.timberacoustics.com";
export const expertAdvice = `${timberStore}/pages/contact`;

export type HomeSeriesId = "absorption" | "diffusion" | "art";

export const homeRange = [
  { name: "Absorption panels", image: "absorption-panels", family: "absorption" },
  { name: "Wood diffusers", image: "wood-diffusers", family: "diffusion" },
  { name: "Acoustic art", image: "acoustic-art", range: "acoustic-art" },
  { name: "Studio accessories", image: "studio-accessories", range: "studio-accessories" },
  { name: "Bass traps", image: "bass-traps", family: "bass-traps" },
  { name: "Room kits", image: "room-kits", family: "room-kits" },
  { name: "Studio furniture", image: "studio-furniture", family: "racks-and-tables" },
] as const;

export const latestProducts = [
  {
    name: "TimberSlat Soffit Bass Traps",
    image: "bass-natural",
    slug: "low-frequency-absorption-timberslat-soffit-bass-traps",
  },
  {
    name: "AcousTiles",
    image: "tiles",
    slug: "acoustiles-acoustic-wall-tiles-sound-absorbing-echo-reduction-wall-panels-for-home-living-room-bedroom-office-commercial-spaces-1-x-1-set-of-8",
  },
  {
    name: "Starlit Acoustic Panel",
    image: "starlit",
    slug: "starlit-acoustic-panel-starry-sky-acoustic-ceiling-cloud-wall-panel",
  },
];

export const homeSpaces = [
  { name: "Music studios", image: "studio", path: "music-studio" },
  { name: "Listening rooms", image: "listening", path: "2-channel-listening-room" },
  { name: "Podcast setups", image: "podcast", path: "podcasting-setup" },
];

export const homeClients = [
  { name: "Amazon", image: "amazon" },
  { name: "Flipkart", image: "flipkart" },
  { name: "WeWork", image: "wework" },
  { name: "Tata", image: "tata" },
  { name: "ROCKWOOL", image: "rockwool" },
  { name: "IKEA", image: "ikea" },
  { name: "Policybazaar", image: "policybazaar" },
  { name: "Larsen & Toubro", image: "larsen-and-toubro" },
  { name: "HCL", image: "hcl" },
  { name: "Thales", image: "thales" },
  { name: "British High Commission New Delhi", image: "british-high-commission" },
  { name: "Haryana Police", image: "haryana-police" },
  { name: "Ebco", image: "ebco" },
  { name: "Circle", image: "circle" },
  { name: "Delhi Sound Store", image: "delhi-sound-store" },
  { name: "TT Consultants", image: "tt-consultants" },
  { name: "Hughes Precision", image: "hughes-precision" },
  { name: "First Oil & Gas Services", image: "first-oil-and-gas" },
  { name: "LILA", image: "lila" },
  { name: "o2h Technology", image: "o2h-technology" },
];

export const homePhoto = (image: string) => `/images/home/${image}.webp`;
