import manifest from "../public/assets/smoothies/manifest.json";

export const asset = "/assets/smoothies/";
export const brandMark = manifest.brand.mark;

const details = {
  "peach-ginger": {
    description: "Velvety peach with a bright little kick of ginger. Soft, juicy and gently spiced.",
    ingredientNames: ["Peach", "Ginger root"],
    tastingNotes: ["Juicy", "Mellow", "Gently spiced"],
    featuredImage: 2,
    featuredName: 1,
  },
  "strawberry-hibiscus": {
    description: "Ripe strawberries meet tart hibiscus. Juicy and bright, with a lightly floral finish.",
    ingredientNames: ["Strawberries", "Hibiscus"],
    tastingNotes: ["Ripe", "Tart", "Floral"],
    featuredImage: 2,
    featuredName: 1,
  },
  "pineapple-passionfruit": {
    description: "Sweet pineapple meets tangy passionfruit in a golden tropical blend.",
    ingredientNames: ["Pineapple", "Passionfruit"],
    tastingNotes: ["Tropical", "Tangy", "Bright"],
    featuredImage: 0,
    featuredName: 1,
  },
  "blackberry-vanilla": {
    description: "Deep, tangy blackberry mellowed by soft vanilla. Creamy with a ripe berry finish.",
    ingredientNames: ["Blackberries", "Vanilla bean"],
    tastingNotes: ["Creamy", "Tart", "Vanilla finish"],
    featuredImage: 2,
    featuredName: 1,
  },
};

export const flavors = manifest.flavors.map((flavor) => {
  const [fruit, pairing] = flavor.name.split(" & ");
  return { ...flavor, ...details[flavor.id], fruit, pairing };
});
