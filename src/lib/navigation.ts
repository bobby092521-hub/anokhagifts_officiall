export type NavItem = {
  label: string;
  href: string;
  children?: NavItem[];
};

export const PRIMARY_NAV: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "Shop",
    href: "/shop",
    children: [
      { label: "Personalized Gifts", href: "/personalized-gifts" },
      { label: "Photo Frames", href: "/photo-frames" },
      { label: "LED Photo Frames", href: "/category/led-frames" },
      { label: "Mugs", href: "/category/mugs" },
      {
        label: "Customized Magic Photo Mug",
        href: "/category/customized-magic-photo-mug",
      },
      { label: "Cushions", href: "/category/cushions" },
      { label: "Chit-Chat Book", href: "/category/chit-chat-book" },
      { label: "Gift Hampers", href: "/category/gift-hampers" },
      { label: "Nameplates", href: "/category/nameplates" },
    ],
  },
  {
    label: "Occasions",
    href: "/occasions",
    children: [
      { label: "Birthday", href: "/occasions/birthday" },
      { label: "Anniversary", href: "/occasions/anniversary" },
      { label: "Wedding", href: "/occasions/wedding" },
      { label: "Baby", href: "/occasions/baby" },
      { label: "Housewarming", href: "/occasions/housewarming" },
      { label: "Festivals", href: "/occasions/festivals" },
    ],
  },
  {
    label: "Recipients",
    href: "/recipients",
    children: [
      { label: "For Her", href: "/recipients/for-her" },
      { label: "For Him", href: "/recipients/for-him" },
      { label: "Couples", href: "/recipients/couples" },
      { label: "Parents", href: "/recipients/parents" },
      { label: "Kids", href: "/recipients/kids" },
      { label: "Friends", href: "/recipients/friends" },
    ],
  },
  { label: "New Arrivals", href: "/new-arrivals" },
  { label: "Best Sellers", href: "/best-sellers" },
  { label: "Corporate Gifts", href: "/corporate-gifts" },
  { label: "Track Order", href: "/track-order" },
];

export const FOOTER_LINKS = {
  shop: [
    { label: "Photo Frames", href: "/photo-frames" },
    { label: "LED Frames", href: "/category/led-frames" },
    { label: "Mugs", href: "/category/mugs" },
    { label: "Cushions", href: "/category/cushions" },
    { label: "Chit-Chat Book", href: "/category/chit-chat-book" },
    { label: "Gift Hampers", href: "/category/gift-hampers" },
    { label: "Nameplates", href: "/category/nameplates" },
    { label: "Best Sellers", href: "/best-sellers" },
  ],
  occasions: [
    { label: "Birthday", href: "/occasions/birthday" },
    { label: "Anniversary", href: "/occasions/anniversary" },
    { label: "Wedding", href: "/occasions/wedding" },
    { label: "Baby", href: "/occasions/baby" },
    { label: "Housewarming", href: "/occasions/housewarming" },
    { label: "Festivals", href: "/occasions/festivals" },
  ],
  help: [
    { label: "Track Order", href: "/track-order" },
    { label: "FAQ", href: "/faq" },
    { label: "Contact Us", href: "/contact" },
    { label: "About Us", href: "/about" },
    { label: "Book an Appointment", href: "/book-an-appointment" },
    { label: "Shipping Policy", href: "/shipping-policy" },
    { label: "Return Policy", href: "/replacement-policy" },
  ],
  company: [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms & Conditions", href: "/terms" },
    { label: "Return Policy", href: "/replacement-policy" },
    { label: "Shipping Policy", href: "/shipping-policy" },
    { label: "Book an Appointment", href: "/book-an-appointment" },
  ],
} as const;

export const ANNOUNCEMENTS = [
  "Free Shipping",
  "Secure Payments",
  "Cash On Delivery",
] as const;
