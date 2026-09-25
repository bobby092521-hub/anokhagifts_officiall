export type Product = {
  id: string;
  name: string;
  slug: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviewCount: number;
  personalizable: boolean;
  image: string;
  category: string;
};

export type Category = {
  id: string;
  name: string;
  href: string;
  image: string;
  description: string;
};

export type Occasion = {
  id: string;
  name: string;
  href: string;
  image: string;
};

export type Recipient = {
  id: string;
  name: string;
  href: string;
  image: string;
};

export type Testimonial = {
  id: string;
  name: string;
  location: string;
  rating: number;
  quote: string;
  isMock?: boolean;
};

export type TrustBenefit = {
  id: string;
  title: string;
  description: string;
  icon: "personalize" | "print" | "secure" | "delivery" | "support";
};

export type ProcessStep = {
  id: string;
  step: number;
  title: string;
  description: string;
};

export const CATEGORIES: Category[] = [
  {
    id: "cat-1",
    name: "Personalized Photo Frames",
    href: "/photo-frames",
    image: "/placeholders/category-frames.svg",
    description: "Frame memories with custom finishes",
  },
  {
    id: "cat-2",
    name: "LED Frames",
    href: "/personalized-gifts",
    image: "/placeholders/category-led.svg",
    description: "Glow-lit keepsakes for special nights",
  },
  {
    id: "cat-3",
    name: "Mugs",
    href: "/personalized-gifts",
    image: "/placeholders/category-mugs.svg",
    description: "Sip-worthy gifts with personal touches",
  },
  {
    id: "cat-4",
    name: "Cushions",
    href: "/personalized-gifts",
    image: "/placeholders/category-cushions.svg",
    description: "Soft comfort with custom prints",
  },
  {
    id: "cat-5",
    name: "Nameplates",
    href: "/personalized-gifts",
    image: "/placeholders/category-nameplates.svg",
    description: "Welcome doors with elegant names",
  },
  {
    id: "cat-6",
    name: "Gift Hampers",
    href: "/personalized-gifts",
    image: "/placeholders/category-hampers.svg",
    description: "Curated boxes for every celebration",
  },
];

export const OCCASIONS: Occasion[] = [
  {
    id: "occ-1",
    name: "Birthday",
    href: "/occasions#birthday",
    image: "/placeholders/occasion-birthday.svg",
  },
  {
    id: "occ-2",
    name: "Anniversary",
    href: "/occasions#anniversary",
    image: "/placeholders/occasion-anniversary.svg",
  },
  {
    id: "occ-3",
    name: "Wedding",
    href: "/occasions#wedding",
    image: "/placeholders/occasion-wedding.svg",
  },
  {
    id: "occ-4",
    name: "Baby",
    href: "/occasions#baby",
    image: "/placeholders/occasion-baby.svg",
  },
  {
    id: "occ-5",
    name: "Housewarming",
    href: "/occasions#housewarming",
    image: "/placeholders/occasion-housewarming.svg",
  },
  {
    id: "occ-6",
    name: "Festivals",
    href: "/occasions#festivals",
    image: "/placeholders/occasion-festivals.svg",
  },
];

export const RECIPIENTS: Recipient[] = [
  {
    id: "rec-1",
    name: "For Her",
    href: "/recipients#for-her",
    image: "/placeholders/recipient-her.svg",
  },
  {
    id: "rec-2",
    name: "For Him",
    href: "/recipients#for-him",
    image: "/placeholders/recipient-him.svg",
  },
  {
    id: "rec-3",
    name: "Couples",
    href: "/recipients#couples",
    image: "/placeholders/recipient-couples.svg",
  },
  {
    id: "rec-4",
    name: "Parents",
    href: "/recipients#parents",
    image: "/placeholders/recipient-parents.svg",
  },
  {
    id: "rec-5",
    name: "Kids",
    href: "/recipients#kids",
    image: "/placeholders/recipient-kids.svg",
  },
  {
    id: "rec-6",
    name: "Friends",
    href: "/recipients#friends",
    image: "/placeholders/recipient-friends.svg",
  },
];

export const BEST_SELLERS: Product[] = [
  {
    id: "p1",
    name: "Classic Wooden Photo Frame",
    slug: "classic-wooden-photo-frame",
    price: 799,
    originalPrice: 1199,
    rating: 4.8,
    reviewCount: 124,
    personalizable: true,
    image: "/placeholders/product-1.svg",
    category: "Photo Frames",
  },
  {
    id: "p2",
    name: "LED Glow Memory Frame",
    slug: "led-glow-memory-frame",
    price: 1499,
    originalPrice: 1999,
    rating: 4.9,
    reviewCount: 89,
    personalizable: true,
    image: "/placeholders/product-2.svg",
    category: "LED Frames",
  },
  {
    id: "p3",
    name: "Heartfelt Message Mug",
    slug: "heartfelt-message-mug",
    price: 449,
    originalPrice: 699,
    rating: 4.7,
    reviewCount: 210,
    personalizable: true,
    image: "/placeholders/product-3.svg",
    category: "Mugs",
  },
  {
    id: "p4",
    name: "Cozy Couple Cushion",
    slug: "cozy-couple-cushion",
    price: 699,
    originalPrice: 999,
    rating: 4.6,
    reviewCount: 76,
    personalizable: true,
    image: "/placeholders/product-4.svg",
    category: "Cushions",
  },
  {
    id: "p5",
    name: "Elegant Family Nameplate",
    slug: "elegant-family-nameplate",
    price: 899,
    originalPrice: 1299,
    rating: 4.8,
    reviewCount: 54,
    personalizable: true,
    image: "/placeholders/product-5.svg",
    category: "Nameplates",
  },
  {
    id: "p6",
    name: "Festive Celebration Hamper",
    slug: "festive-celebration-hamper",
    price: 2499,
    originalPrice: 3299,
    rating: 4.9,
    reviewCount: 41,
    personalizable: false,
    image: "/placeholders/product-6.svg",
    category: "Gift Hampers",
  },
  {
    id: "p7",
    name: "Anniversary Duo Frame Set",
    slug: "anniversary-duo-frame-set",
    price: 1299,
    originalPrice: 1799,
    rating: 4.8,
    reviewCount: 67,
    personalizable: true,
    image: "/placeholders/product-7.svg",
    category: "Photo Frames",
  },
  {
    id: "p8",
    name: "Baby First Smile Frame",
    slug: "baby-first-smile-frame",
    price: 999,
    originalPrice: 1399,
    rating: 4.7,
    reviewCount: 93,
    personalizable: true,
    image: "/placeholders/product-8.svg",
    category: "Photo Frames",
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "t1",
    name: "Aisha R.",
    location: "Bengaluru",
    rating: 5,
    quote:
      "Anniversary wale frame ne toh dil jeet liya! Packaging premium thi aur print bilkul clear aaya.",
  },
  {
    id: "t2",
    name: "Rohan M.",
    location: "Pune",
    rating: 5,
    quote:
      "Photo upload karna super easy tha. LED frame diwali pe ghar mein sabse zyada compliments mila.",
  },
  {
    id: "t3",
    name: "Neha S.",
    location: "Jaipur",
    rating: 5,
    quote:
      "Mug pe naam aur photo dono perfect print hue. Gift dene mein bohot khushi mili honestly.",
  },
  {
    id: "t4",
    name: "Vikram P.",
    location: "Ahmedabad",
    rating: 5,
    quote:
      "Corporate hamper timely aa gaya aur look professional tha. Clients ko bohot pasand aaya.",
  },
  {
    id: "t5",
    name: "Priya K.",
    location: "Hyderabad",
    rating: 5,
    quote:
      "Baby ke pehle birthday ke liye cushion order kiya. Soft feel + cute print, bilkul worth it!",
  },
  {
    id: "t6",
    name: "Arjun D.",
    location: "Delhi",
    rating: 4,
    quote:
      "Delivery thoda late hua festival rush mein, lekin product quality ne sab compensate kar diya.",
  },
  {
    id: "t7",
    name: "Meera J.",
    location: "Chennai",
    rating: 5,
    quote:
      "Nameplate ghar ke entrance pe lagaya — guests pehle hi notice karte hain. Classy design hai.",
  },
  {
    id: "t8",
    name: "Sanjay T.",
    location: "Indore",
    rating: 5,
    quote:
      "Preview dekh ke confirm kiya, isliye final product expectation se better nikla. Full trust!",
  },
  {
    id: "t9",
    name: "Fatima H.",
    location: "Lucknow",
    rating: 5,
    quote:
      "Parents ke 25th anniversary pe personalized frame diya. Maa-papa emotional ho gaye, sach mein.",
  },
  {
    id: "t10",
    name: "Karan S.",
    location: "Chandigarh",
    rating: 5,
    quote:
      "Support team WhatsApp pe jaldi reply karti hai. Custom message change bhi smoothly ho gaya.",
  },
  {
    id: "t11",
    name: "Ananya B.",
    location: "Kolkata",
    rating: 5,
    quote:
      "Wedding gift ke liye couple frame liya. Finish premium aur packaging gift-ready thi.",
  },
  {
    id: "t12",
    name: "Imran Q.",
    location: "Mumbai",
    rating: 4,
    quote:
      "Photo thodi dark thi pehle, unhone guidance di cropping ke liye. Final print mast nikla.",
  },
  {
    id: "t13",
    name: "Sneha V.",
    location: "Nagpur",
    rating: 5,
    quote:
      "Best sellers se mug liya husband ke birthday pe. Roz use karta hai — practical + emotional gift.",
  },
  {
    id: "t14",
    name: "Rahul N.",
    location: "Surat",
    rating: 5,
    quote:
      "Bulk order office farewell ke liye kiya. Sab items consistent quality ke aaye, no complaints.",
  },
  {
    id: "t15",
    name: "Kavita L.",
    location: "Bhopal",
    rating: 5,
    quote:
      "Housewarming gift ke liye nameplate perfect choice raha. Colour aur font dono elegant hain.",
  },
  {
    id: "t16",
    name: "Devansh G.",
    location: "Noida",
    rating: 5,
    quote:
      "LED desk frame night light jaisa feel deta hai. Room ka vibe hi change ho gaya!",
  },
  {
    id: "t17",
    name: "Pooja M.",
    location: "Vadodara",
    rating: 5,
    quote:
      "Tracking updates clear the aur packaging safe thi. Frame scratch-free mila, bohot khush hoon.",
  },
  {
    id: "t18",
    name: "Nikhil R.",
    location: "Gurugram",
    rating: 4,
    quote:
      "Price thoda premium lagta hai, lekin personalization aur finish dekh ke paisa vasool feel hota hai.",
  },
  {
    id: "t19",
    name: "Shreya C.",
    location: "Coimbatore",
    rating: 5,
    quote:
      "Friends ke couple gift ke liye cushion + mug combo banaya. Unhone story Instagram pe daali!",
  },
  {
    id: "t20",
    name: "Aman K.",
    location: "Patna",
    rating: 5,
    quote:
      "Pehli baar online personalized gift order kiya. Experience smooth tha — next festival pe phir lunga.",
  },
];

export const TRUST_BENEFITS: TrustBenefit[] = [
  {
    id: "tb1",
    title: "Easy Personalization",
    description: "Upload photos and add names in a guided few-step flow.",
    icon: "personalize",
  },
  {
    id: "tb2",
    title: "High-Quality Printing",
    description: "Vibrant colours and durable finishes made for keepsakes.",
    icon: "print",
  },
  {
    id: "tb3",
    title: "Secure Payment",
    description: "Checkout will support trusted payment options in later phases.",
    icon: "secure",
  },
  {
    id: "tb4",
    title: "Pan-India Delivery",
    description: "Nationwide shipping foundation planned for logistics integration.",
    icon: "delivery",
  },
  {
    id: "tb5",
    title: "Damage Replacement Support",
    description: "Clear replacement guidance for transit issues when live.",
    icon: "support",
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    id: "ps1",
    step: 1,
    title: "Choose Product",
    description: "Pick a frame, mug, cushion or curated gift.",
  },
  {
    id: "ps2",
    step: 2,
    title: "Upload Photo",
    description: "Add your favourite moment in high resolution.",
  },
  {
    id: "ps3",
    step: 3,
    title: "Personalize",
    description: "Add names, dates and thoughtful messages.",
  },
  {
    id: "ps4",
    step: 4,
    title: "Preview",
    description: "Review the design before confirming your order.",
  },
  {
    id: "ps5",
    step: 5,
    title: "Order and Deliver",
    description: "We craft and ship your Anokha gift with care.",
  },
];

export const GALLERY_PLACEHOLDERS = [
  "/placeholders/gallery-1.svg",
  "/placeholders/gallery-2.svg",
  "/placeholders/gallery-3.svg",
  "/placeholders/gallery-4.svg",
  "/placeholders/gallery-5.svg",
  "/placeholders/gallery-6.svg",
] as const;
