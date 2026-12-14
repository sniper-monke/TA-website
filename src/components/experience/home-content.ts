export const timberStore = "https://www.timberacoustics.com";
export const expertAdvice = `${timberStore}/pages/contact`;

export type HomeSeriesId = "absorption" | "diffusion" | "art";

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
