/** AMAGOON storefront copy — Amazon-parody terminology wired through shop UI. */

export const terms = {
  amazonsChoice: "EBK Certified",
  bestSeller: "Currently in Rotation",
  customerRating: "4.8/5 W Chews",
  ratingScore: "4.8",
  ratingLabel: "W Chews",
  negativeReviews: "L Nibbles",
  verifiedPurchase: "Verified Ball Knower",
  limitedStock: (units: number) => `${units} Pleccative Units Remaining`,
  outOfStock: "It's Fucking Over",
  addToCart: "Secure the Yams",
  buyNow: "Lock In",
  subscribeAndSave: "Huss & Save",
  productCondition: "Product condition",
  temperature: "Temperature",
  deliveryWindow: "Delivery window",
  orderLostInTransit: "O Algo Incident",
  frequentlyBoughtTogether: "Known Pipeline",
  sponsored: "Paid for by the Slut Truck",
  recentlyViewed: "Permanent Digital Footprint",
  accept: "Accept",
  decline: "Decline",
  sicnorp: "Sicnorp",
  searchPlaceholder: "Search the full rotation",
  proceedCheckout: "Lock In at checkout",
  placeOrderPay: "Lock In & pay",
  continueShopping: "Back to the rotation",
  emptyCart: "No yams secured yet.",
  emptyCartHint: "Browse the catalog and secure items before they are over.",
  quantity: "Units",
  sponsoredListing: "Paid for by the Slut Truck",
  limitedEdition: "Limited",
} as const;

export type ProductCondition = "New" | "Used" | "Possessed";
export type ProductTemperature = "Hot" | "Cold" | "Pord";
export type DeliveryWindow = "Morning" | "Afternoon" | "Trian";

export const conditionLabels: Record<ProductCondition, string> = {
  New: "New",
  Used: "Used",
  Possessed: "Possessed",
};

export const temperatureLabels: Record<ProductTemperature, string> = {
  Hot: "Hot",
  Cold: "Cold",
  Pord: "Pord",
};

export const deliveryLabels: Record<DeliveryWindow, string> = {
  Morning: "Morning",
  Afternoon: "Afternoon",
  Trian: "Trian",
};