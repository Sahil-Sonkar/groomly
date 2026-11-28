import { portrait, covers } from "./media";
import type { GenderFocus, Hours, Review, Salon, Service, ServiceCategory, Staff } from "../types";

type ServiceDraft = {
  slug: string;
  name: string;
  category: ServiceCategory;
  durationMin: number;
  priceInr: number;
  detail: string;
};

type StaffDraft = {
  name: string;
  role: string;
  years: number;
  rating: number;
  kind: "men" | "women";
  photo: number;
  specialties: string[];
};

type ReviewDraft = {
  author: string;
  rating: number;
  date: string;
  text: string;
};

type SalonDraft = {
  id: string;
  name: string;
  focus: GenderFocus;
  tagline: string;
  about: string;
  rating: number;
  reviewCount: number;
  areaId: string;
  address: string;
  lat: number;
  lng: number;
  hours: Hours;
  cover: string;
  gallery: string[];
  amenities: string[];
  services: ServiceDraft[];
  staff: StaffDraft[];
  reviews: ReviewDraft[];
};

const daily = (open = "10:00", close = "21:00"): Hours => ({
  open,
  close,
  closedWeekdays: [],
});

function slug(value: string) {
  return value
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function build(draft: SalonDraft): Salon {
  const services: Service[] = draft.services.map((service) => ({
    id: `${draft.id}-${service.slug}`,
    name: service.name,
    category: service.category,
    durationMin: service.durationMin,
    priceInr: service.priceInr,
    detail: service.detail,
  }));
  const staff: Staff[] = draft.staff.map((person) => ({
    id: `${draft.id}-${slug(person.name)}`,
    name: person.name,
    role: person.role,
    years: person.years,
    rating: person.rating,
    photo: portrait(person.kind, person.photo),
    specialties: person.specialties,
  }));
  const reviews: Review[] = draft.reviews.map((review, index) => ({
    id: `${draft.id}-review-${index + 1}`,
    ...review,
  }));
  return { ...draft, services, staff, reviews };
}

const drafts: SalonDraft[] = [
  {
    id: "atelier-north",
    name: "Atelier North",
    focus: "men",
    tagline: "Fades, scissor cuts, and beard work in a quiet Bandra room.",
    about: "A two-chair barbershop on 14th Road. Consultations happen before the cape goes on, and the price on the screen is the price at the chair.",
    rating: 4.8,
    reviewCount: 186,
    areaId: "bandra-west",
    address: "14th Road, Bandra West, Mumbai 400050",
    lat: 19.0548,
    lng: 72.8352,
    hours: daily(),
    cover: covers.cut,
    gallery: [covers.cut, covers.tools, covers.beard],
    amenities: ["Sanitised tools", "Hot towel", "UPI and cards"],
    services: [
      { slug: "signature", name: "Signature cut", category: "cut", durationMin: 45, priceInr: 899, detail: "Scissor cut, neck tidy, and a styled finish." },
      { slug: "fade", name: "Skin fade", category: "cut", durationMin: 45, priceInr: 749, detail: "Low or mid fade, with the length you keep on top." },
      { slug: "beard", name: "Beard sculpt", category: "beard", durationMin: 30, priceInr: 499, detail: "Shape, cheek line, and a hot towel." },
      { slug: "shave", name: "Hot towel shave", category: "beard", durationMin: 40, priceInr: 699, detail: "Straight razor, hot towel, and a cool finish." },
      { slug: "grey", name: "Grey blend", category: "colour", durationMin: 75, priceInr: 2490, detail: "A soft grey blend with a patch test first." },
      { slug: "ritual", name: "North ritual", category: "package", durationMin: 90, priceInr: 1890, detail: "Cut, beard sculpt, and a short scalp massage." },
    ],
    staff: [
      { name: "Kabir Sethi", role: "Senior barber", years: 11, rating: 4.9, kind: "men", photo: 0, specialties: ["Skin fades", "Scissor cuts"] },
      { name: "Imran Qureshi", role: "Master barber", years: 14, rating: 4.8, kind: "men", photo: 1, specialties: ["Straight razor", "Beard shape"] },
      { name: "Rohan D'Souza", role: "Barber", years: 6, rating: 4.6, kind: "men", photo: 2, specialties: ["Classic cuts", "Grey blend"] },
    ],
    reviews: [
      { author: "Vikram Shah", rating: 5, date: "2026-11-12", text: "The fade was even and they finished when they said they would. I booked Kabir again the same week." },
      { author: "Neel Joshi", rating: 4, date: "2026-10-28", text: "Clean shop, clear prices, and nobody tried to add a treatment at the chair." },
    ],
  },
  {
    id: "house-of-razor",
    name: "House of Razor",
    focus: "men",
    tagline: "Classic cuts and straight-razor shaves in Khar.",
    about: "A narrow shop off 2nd Road with a proper hot-towel setup. Good if you want a traditional cut without a club playlist.",
    rating: 4.6,
    reviewCount: 142,
    areaId: "khar-west",
    address: "2nd Road, Khar West, Mumbai 400052",
    lat: 19.0684,
    lng: 72.8391,
    hours: daily("10:00", "20:30"),
    cover: covers.classic,
    gallery: [covers.classic, covers.shop, covers.cape],
    amenities: ["Hot towel", "Sanitised tools", "Quiet room"],
    services: [
      { slug: "classic", name: "Classic cut", category: "cut", durationMin: 40, priceInr: 650, detail: "A neat scissor cut with a tapered neck." },
      { slug: "scissor", name: "Scissor cut", category: "cut", durationMin: 50, priceInr: 890, detail: "Longer on top, with a proper consultation." },
      { slug: "lineup", name: "Beard line-up", category: "beard", durationMin: 20, priceInr: 350, detail: "Cheek and neck line, no full reshape." },
      { slug: "facial", name: "Charcoal facial", category: "facial", durationMin: 50, priceInr: 1290, detail: "Cleanse, charcoal mask, and a short massage." },
      { slug: "head", name: "Head massage", category: "spa", durationMin: 25, priceInr: 450, detail: "Oil massage at the bowl, then a towel." },
    ],
    staff: [
      { name: "Aditya Menon", role: "Senior barber", years: 9, rating: 4.7, kind: "men", photo: 3, specialties: ["Classic cuts", "Line-ups"] },
      { name: "Farhan Ali", role: "Barber", years: 7, rating: 4.6, kind: "men", photo: 4, specialties: ["Razor shave", "Beard"] },
      { name: "Nikhil Rao", role: "Barber", years: 5, rating: 4.5, kind: "men", photo: 5, specialties: ["Scissor work", "Facials"] },
    ],
    reviews: [
      { author: "Devansh Kapoor", rating: 4, date: "2026-11-04", text: "Straight razor was careful. Hot towel first, then a clean finish." },
      { author: "Rohit Bansal", rating: 4, date: "2026-09-19", text: "I waited about ten minutes past the slot. The cut itself was tidy." },
    ],
  },
  {
    id: "sable-studio",
    name: "Sable Studio",
    focus: "unisex",
    tagline: "Cuts and colour for men and women, near Juhu beach.",
    about: "A bright studio on Juhu Tara Road. The floor is shared, with separate styling chairs and a clear price list at reception.",
    rating: 4.7,
    reviewCount: 221,
    areaId: "juhu",
    address: "Juhu Tara Road, Juhu, Mumbai 400049",
    lat: 19.1038,
    lng: 72.8268,
    hours: daily(),
    cover: covers.floor,
    gallery: [covers.floor, covers.mirrors, covers.colour],
    amenities: ["Patch test", "UPI and cards", "Complimentary chai"],
    services: [
      { slug: "mens-cut", name: "Men's cut", category: "cut", durationMin: 45, priceInr: 800, detail: "Cut and style, including a fade if you want one." },
      { slug: "womens-cut", name: "Women's cut", category: "cut", durationMin: 60, priceInr: 1400, detail: "Cut with a wash, and the length you agree on." },
      { slug: "blowdry", name: "Blow dry", category: "cut", durationMin: 45, priceInr: 750, detail: "Wash and blow dry, straight or with a bend." },
      { slug: "beard", name: "Beard trim", category: "beard", durationMin: 25, priceInr: 400, detail: "Trim and shape. Bring a photo if you have one." },
      { slug: "colour", name: "Global colour", category: "colour", durationMin: 120, priceInr: 4200, detail: "All-over colour with a patch test a day prior if it is your first visit." },
      { slug: "spa", name: "Hair spa", category: "spa", durationMin: 60, priceInr: 1800, detail: "Mask, steam, and a blow dry." },
    ],
    staff: [
      { name: "Meera Krishnan", role: "Senior stylist", years: 12, rating: 4.9, kind: "women", photo: 0, specialties: ["Colour", "Women's cuts"] },
      { name: "Ananya Iyer", role: "Colourist", years: 8, rating: 4.7, kind: "women", photo: 1, specialties: ["Global colour", "Blow dry"] },
      { name: "Joseph Mathew", role: "Barber", years: 9, rating: 4.6, kind: "men", photo: 6, specialties: ["Men's cuts", "Beard"] },
    ],
    reviews: [
      { author: "Tanya Bose", rating: 5, date: "2026-11-08", text: "The blow dry held through a humid evening in Juhu. That is the test that matters." },
      { author: "Aisha Rahman", rating: 5, date: "2026-10-16", text: "Colour sat close to the reference photo. It ran about fifteen minutes past the slot." },
    ],
  },
  {
    id: "the-groom-room",
    name: "The Groom Room",
    focus: "men",
    tagline: "Office-ready cuts before a Lower Parel meeting.",
    about: "A compact grooming room in a commercial block on Senapati Bapat Marg. Appointments run to the clock.",
    rating: 4.5,
    reviewCount: 98,
    areaId: "lower-parel",
    address: "Senapati Bapat Marg, Lower Parel, Mumbai 400013",
    lat: 18.9944,
    lng: 72.8286,
    hours: daily("09:30", "21:00"),
    cover: covers.portrait,
    gallery: [covers.portrait, covers.fade, covers.chairs],
    amenities: ["UPI and cards", "Sanitised tools", "Quiet room"],
    services: [
      { slug: "executive", name: "Executive cut", category: "cut", durationMin: 40, priceInr: 1200, detail: "A sharp cut that still looks right in a meeting." },
      { slug: "beard", name: "Beard finish", category: "beard", durationMin: 25, priceInr: 550, detail: "Shape and a light oil. No heavy fragrance." },
      { slug: "face", name: "Face ritual", category: "facial", durationMin: 50, priceInr: 1600, detail: "Cleanse, scrub, and a mask suited to your skin." },
      { slug: "camo", name: "Colour camo", category: "colour", durationMin: 60, priceInr: 2800, detail: "Scattered grey, blended rather than blocked in." },
      { slug: "wedding", name: "Wedding morning", category: "package", durationMin: 100, priceInr: 4500, detail: "Cut, beard, facial, and a timed start." },
    ],
    staff: [
      { name: "Harsh Singh", role: "Senior barber", years: 10, rating: 4.7, kind: "men", photo: 7, specialties: ["Executive cuts", "Beard"] },
      { name: "Vivek Iyer", role: "Barber", years: 8, rating: 4.6, kind: "men", photo: 0, specialties: ["Colour camo", "Fades"] },
      { name: "Armaan Kapoor", role: "Barber", years: 4, rating: 4.5, kind: "men", photo: 1, specialties: ["Facials", "Cuts"] },
    ],
    reviews: [
      { author: "Varun Sethi", rating: 4, date: "2026-11-18", text: "Solid cut before a meeting in Lower Parel. I was out on time." },
      { author: "Parth Trivedi", rating: 5, date: "2026-08-30", text: "They talked me out of a colour I did not need. I trusted them more after that." },
    ],
  },
  {
    id: "mirah-and-co",
    name: "Mirah & Co.",
    focus: "women",
    tagline: "Colour, blow drys, and facials in a Pali Hill studio.",
    about: "A calm studio with long appointments and a written note of what was done, so the next visit matches.",
    rating: 4.9,
    reviewCount: 264,
    areaId: "bandra-west",
    address: "Pali Hill, Bandra West, Mumbai 400050",
    lat: 19.0622,
    lng: 72.8274,
    hours: daily("11:00", "20:30"),
    cover: covers.colour,
    gallery: [covers.colour, covers.studio, covers.basin],
    amenities: ["Patch test", "Quiet room", "UPI and cards"],
    services: [
      { slug: "cut", name: "Cut and style", category: "cut", durationMin: 75, priceInr: 1800, detail: "Consultation, cut, and a blow dry." },
      { slug: "blowout", name: "Blowout", category: "cut", durationMin: 45, priceInr: 1100, detail: "Wash and finish for the evening." },
      { slug: "balayage", name: "Balayage", category: "colour", durationMin: 180, priceInr: 7200, detail: "Hand-painted colour. A patch test is booked first." },
      { slug: "brow", name: "Brow shape", category: "facial", durationMin: 20, priceInr: 450, detail: "Shape and tidy. Mapping is included." },
      { slug: "glass", name: "Glass facial", category: "facial", durationMin: 70, priceInr: 2800, detail: "A hydrating facial with a patch test for actives." },
      { slug: "bridal", name: "Bridal trial", category: "package", durationMin: 150, priceInr: 6500, detail: "Hair and a makeup trial, with notes for the wedding day." },
    ],
    staff: [
      { name: "Sana Qureshi", role: "Senior stylist", years: 13, rating: 4.9, kind: "women", photo: 2, specialties: ["Balayage", "Cuts"] },
      { name: "Diya Kapoor", role: "Colourist", years: 9, rating: 4.8, kind: "women", photo: 3, specialties: ["Colour", "Blowouts"] },
      { name: "Rhea Nair", role: "Facialist", years: 7, rating: 4.8, kind: "women", photo: 4, specialties: ["Facials", "Brows"] },
    ],
    reviews: [
      { author: "Nisha Dutta", rating: 5, date: "2026-11-02", text: "The bridal trial was organised. They wrote the style down so the wedding day can match." },
      { author: "Sneha Kulkarni", rating: 5, date: "2026-10-09", text: "They listened when I said I wanted to keep the length. That is rarer than it should be." },
    ],
  },
  {
    id: "strand-barbers",
    name: "Strand Barbers",
    focus: "men",
    tagline: "A Colaba barbershop for a straight cut and a clean shave.",
    about: "An old shop near SBS Road. The chairs are simple, the prices are low, and the barbers move quickly.",
    rating: 4.4,
    reviewCount: 77,
    areaId: "colaba",
    address: "Shahid Bhagat Singh Road, Colaba, Mumbai 400005",
    lat: 18.9224,
    lng: 72.8312,
    hours: daily("09:00", "20:00"),
    cover: covers.window,
    gallery: [covers.window, covers.classic, covers.tools],
    amenities: ["Sanitised tools", "UPI and cards", "Walk-in friendly"],
    services: [
      { slug: "army", name: "Army cut", category: "cut", durationMin: 25, priceInr: 400, detail: "Short, even, and done without a long consult." },
      { slug: "regular", name: "Regular cut", category: "cut", durationMin: 30, priceInr: 500, detail: "A straightforward cut and a neck shave." },
      { slug: "shave", name: "Shave", category: "beard", durationMin: 25, priceInr: 280, detail: "Razor shave with a hot towel." },
      { slug: "beard", name: "Beard trim", category: "beard", durationMin: 20, priceInr: 300, detail: "Trim to the shape you already wear." },
      { slug: "colour", name: "Hair colour", category: "colour", durationMin: 45, priceInr: 1500, detail: "A basic all-over colour. Ask for a patch test." },
    ],
    staff: [
      { name: "Siddharth Jain", role: "Master barber", years: 18, rating: 4.6, kind: "men", photo: 2, specialties: ["Classic cuts", "Shave"] },
      { name: "Pranav Kulkarni", role: "Barber", years: 11, rating: 4.4, kind: "men", photo: 3, specialties: ["Army cuts", "Beard"] },
    ],
    reviews: [
      { author: "Joseph D'Souza", rating: 5, date: "2026-10-22", text: "Old-school shave, modern timing. I will be back on my next trip to Colaba." },
      { author: "Abdul Kareem", rating: 4, date: "2026-09-02", text: "Easy to find from the station. Tools looked clean and the chair was fine." },
    ],
  },
  {
    id: "noor-salon",
    name: "Noor Salon",
    focus: "women",
    tagline: "Cuts, spa, and party styling in Lokhandwala.",
    about: "A busy neighbourhood salon. Book a slot if you can. Evenings fill up, especially before weekends.",
    rating: 4.3,
    reviewCount: 119,
    areaId: "andheri-west",
    address: "Lokhandwala Complex, Andheri West, Mumbai 400053",
    lat: 19.1432,
    lng: 72.8248,
    hours: daily("10:00", "21:00"),
    cover: covers.long,
    gallery: [covers.long, covers.studio, covers.makeup],
    amenities: ["UPI and cards", "Patch test", "Complimentary chai"],
    services: [
      { slug: "cut", name: "Haircut", category: "cut", durationMin: 45, priceInr: 700, detail: "Cut and a basic finish." },
      { slug: "spa", name: "Hair spa", category: "spa", durationMin: 60, priceInr: 1500, detail: "Mask and steam, then a blow dry." },
      { slug: "cleanup", name: "Cleanup", category: "facial", durationMin: 40, priceInr: 850, detail: "A short facial for a weekday." },
      { slug: "party", name: "Party makeup", category: "package", durationMin: 90, priceInr: 3500, detail: "Makeup and a styled finish for the evening." },
      { slug: "colour", name: "Colour", category: "colour", durationMin: 90, priceInr: 2500, detail: "Root touch-up or an all-over shade." },
    ],
    staff: [
      { name: "Tara Fernandes", role: "Senior stylist", years: 10, rating: 4.5, kind: "women", photo: 5, specialties: ["Cuts", "Party hair"] },
      { name: "Ishita Banerjee", role: "Stylist", years: 6, rating: 4.4, kind: "women", photo: 6, specialties: ["Hair spa", "Colour"] },
      { name: "Nayantara Shah", role: "Facialist", years: 8, rating: 4.6, kind: "women", photo: 7, specialties: ["Cleanups", "Facials"] },
    ],
    reviews: [
      { author: "Zoya Merchant", rating: 4, date: "2026-11-11", text: "Reception in Andheri was busy, but my stylist started close to the booked time." },
      { author: "Aditi Rao", rating: 4, date: "2026-09-27", text: "The hair spa left my hair softer, without a heavy fragrance." },
    ],
  },
  {
    id: "velour-men",
    name: "Velour Men",
    focus: "men",
    tagline: "Longer appointments, scalp care, and beard design in Powai.",
    about: "A quieter room in Hiranandani. Slots are an hour or more, which suits colour and scalp work.",
    rating: 4.7,
    reviewCount: 154,
    areaId: "powai",
    address: "Hiranandani Gardens, Powai, Mumbai 400076",
    lat: 19.1194,
    lng: 72.9112,
    hours: daily("11:00", "21:00"),
    cover: covers.fade,
    gallery: [covers.fade, covers.beard, covers.basin],
    amenities: ["Quiet room", "Patch test", "UPI and cards"],
    services: [
      { slug: "cut", name: "Velour cut", category: "cut", durationMin: 50, priceInr: 1600, detail: "A measured cut with time for the consultation." },
      { slug: "beard", name: "Beard design", category: "beard", durationMin: 35, priceInr: 900, detail: "Design from a photo, or a refine of your current beard." },
      { slug: "scalp", name: "Scalp treatment", category: "spa", durationMin: 45, priceInr: 1900, detail: "Scalp cleanse and a treatment mask." },
      { slug: "facial", name: "Men's facial", category: "facial", durationMin: 55, priceInr: 2100, detail: "Cleanse, extractions if needed, and a mask." },
      { slug: "colour", name: "Colour", category: "colour", durationMin: 70, priceInr: 3200, detail: "Grey coverage or a tone change, patch tested." },
    ],
    staff: [
      { name: "Neil D'Silva", role: "Senior barber", years: 12, rating: 4.8, kind: "men", photo: 4, specialties: ["Beard design", "Cuts"] },
      { name: "Omar Shaikh", role: "Colourist", years: 9, rating: 4.7, kind: "men", photo: 5, specialties: ["Colour", "Scalp"] },
      { name: "Karan Bedi", role: "Barber", years: 6, rating: 4.6, kind: "men", photo: 6, specialties: ["Facials", "Fades"] },
    ],
    reviews: [
      { author: "Nikhil Bhatt", rating: 5, date: "2026-11-15", text: "The Powai room is calm, and the scalp treatment was worth the price." },
      { author: "Harshvardhan Patil", rating: 4, date: "2026-10-03", text: "Beard line was sharp. They asked before taking length off the top." },
    ],
  },
  {
    id: "copper-comb",
    name: "Copper Comb",
    focus: "unisex",
    tagline: "A Worli floor for cuts, beard work, and blow drys.",
    about: "Street-level studio on Dr Annie Besant Road. Men and women are booked on the same floor, with stylists marked on each service.",
    rating: 4.6,
    reviewCount: 133,
    areaId: "worli",
    address: "Dr Annie Besant Road, Worli, Mumbai 400018",
    lat: 19.0146,
    lng: 72.8178,
    hours: daily("10:00", "21:00"),
    cover: covers.mirrors,
    gallery: [covers.mirrors, covers.chairs, covers.stylist],
    amenities: ["UPI and cards", "Sanitised tools", "Gender-split chairs"],
    services: [
      { slug: "cut", name: "Cut", category: "cut", durationMin: 45, priceInr: 950, detail: "Cut and finish for men or women." },
      { slug: "beard", name: "Beard", category: "beard", durationMin: 25, priceInr: 450, detail: "Trim, line, and a tonic." },
      { slug: "blowdry", name: "Blow dry", category: "cut", durationMin: 40, priceInr: 650, detail: "Wash and blow dry." },
      { slug: "gloss", name: "Gloss", category: "colour", durationMin: 75, priceInr: 2800, detail: "A shine treatment that shifts the tone slightly." },
      { slug: "recovery", name: "Recovery spa", category: "spa", durationMin: 60, priceInr: 1700, detail: "For hair that has had colour recently." },
    ],
    staff: [
      { name: "Pooja Reddy", role: "Senior stylist", years: 11, rating: 4.7, kind: "women", photo: 0, specialties: ["Cuts", "Blow dry"] },
      { name: "Alina D'Souza", role: "Colourist", years: 8, rating: 4.6, kind: "women", photo: 1, specialties: ["Gloss", "Spa"] },
      { name: "Yusuf Khan", role: "Barber", years: 7, rating: 4.6, kind: "men", photo: 7, specialties: ["Beard", "Men's cuts"] },
    ],
    reviews: [
      { author: "Rhea Kapoor", rating: 4, date: "2026-10-30", text: "The floor is shared but the booking named my stylist. I did not feel rushed." },
      { author: "Karan Malhotra", rating: 4, date: "2026-09-14", text: "Good beard trim and an honest time estimate. I was back at the office by four." },
    ],
  },
  {
    id: "atria-grooming",
    name: "Atria Grooming",
    focus: "unisex",
    tagline: "Neighbourhood cuts and hair spa on the Versova link road.",
    about: "A practical salon for a regular cut. Prices stay in a narrow band, which makes it easy to compare.",
    rating: 4.2,
    reviewCount: 64,
    areaId: "versova",
    address: "Juhu Versova Link Road, Versova, Mumbai 400061",
    lat: 19.1318,
    lng: 72.8164,
    hours: daily("10:00", "20:30"),
    cover: covers.chairs,
    gallery: [covers.chairs, covers.wash, covers.floor],
    amenities: ["UPI and cards", "Sanitised tools", "Complimentary chai"],
    services: [
      { slug: "cut", name: "Cut", category: "cut", durationMin: 35, priceInr: 600, detail: "A regular cut for men or women." },
      { slug: "beard", name: "Beard trim", category: "beard", durationMin: 20, priceInr: 350, detail: "A quick, even trim." },
      { slug: "cleanup", name: "Cleanup", category: "facial", durationMin: 35, priceInr: 900, detail: "A short cleanup before an evening out." },
      { slug: "spa", name: "Hair spa", category: "spa", durationMin: 50, priceInr: 1200, detail: "Mask and a blow dry." },
      { slug: "colour", name: "Colour", category: "colour", durationMin: 70, priceInr: 1800, detail: "Root colour or a simple all-over shade." },
    ],
    staff: [
      { name: "Kavya Menon", role: "Stylist", years: 6, rating: 4.4, kind: "women", photo: 2, specialties: ["Cuts", "Spa"] },
      { name: "Dev Malhotra", role: "Barber", years: 5, rating: 4.3, kind: "men", photo: 1, specialties: ["Cuts", "Beard"] },
    ],
    reviews: [
      { author: "Fatima Sheikh", rating: 4, date: "2026-11-06", text: "They explained the package before I paid. The total matched the booking." },
      { author: "Maya Krishnan", rating: 4, date: "2026-08-18", text: "Straightforward cut, no upsell. I would book the same slot again." },
    ],
  },
  {
    id: "fort-and-blade",
    name: "Fort & Blade",
    focus: "men",
    tagline: "Heritage cuts and a straight razor beside Fort station.",
    about: "A first-floor room on DN Road. Closed on Sundays. The shave is the reason most people come back.",
    rating: 4.8,
    reviewCount: 91,
    areaId: "fort",
    address: "Dadabhai Naoroji Road, Fort, Mumbai 400001",
    lat: 18.9322,
    lng: 72.8334,
    hours: { open: "11:00", close: "20:00", closedWeekdays: [0] },
    cover: covers.cape,
    gallery: [covers.cape, covers.tools, covers.classic],
    amenities: ["Hot towel", "Quiet room", "UPI and cards"],
    services: [
      { slug: "heritage", name: "Heritage cut", category: "cut", durationMin: 45, priceInr: 1100, detail: "A classic cut with scissors and a comb finish." },
      { slug: "razor", name: "Straight razor", category: "beard", durationMin: 40, priceInr: 750, detail: "A full shave with two hot towels." },
      { slug: "moustache", name: "Moustache groom", category: "beard", durationMin: 15, priceInr: 300, detail: "Trim and a little wax, nothing more." },
      { slug: "grey", name: "Grey coverage", category: "colour", durationMin: 50, priceInr: 2100, detail: "Coverage at the temples and crown." },
      { slug: "visit", name: "Fort visit", category: "package", durationMin: 80, priceInr: 2100, detail: "Heritage cut and a straight-razor shave." },
    ],
    staff: [
      { name: "Aaron Fernandes", role: "Master barber", years: 16, rating: 4.9, kind: "men", photo: 2, specialties: ["Straight razor", "Classic cuts"] },
      { name: "Mohit Agarwal", role: "Barber", years: 8, rating: 4.7, kind: "men", photo: 3, specialties: ["Moustache", "Grey coverage"] },
    ],
    reviews: [
      { author: "Lionel Pereira", rating: 5, date: "2026-11-09", text: "The razor shave is the real thing. They take their time and it shows." },
      { author: "Sameer Qadri", rating: 4, date: "2026-07-21", text: "Closed on Sunday, which I missed once. The Saturday cut was excellent." },
    ],
  },
  {
    id: "meher-salon",
    name: "Meher Salon",
    focus: "women",
    tagline: "Colour and hair spa on Juhu Church Road. Closed Saturdays.",
    about: "A small salon with long colour slots. The team does not take Saturday appointments, so plan the week around that.",
    rating: 4.5,
    reviewCount: 108,
    areaId: "juhu",
    address: "Juhu Church Road, Juhu, Mumbai 400049",
    lat: 19.0996,
    lng: 72.8279,
    hours: { open: "10:00", close: "20:00", closedWeekdays: [6] },
    cover: covers.basin,
    gallery: [covers.basin, covers.colour, covers.studio],
    amenities: ["Patch test", "Quiet room", "UPI and cards"],
    services: [
      { slug: "cut", name: "Cut", category: "cut", durationMin: 50, priceInr: 850, detail: "Cut with a wash and a simple finish." },
      { slug: "blowdry", name: "Blow dry", category: "cut", durationMin: 40, priceInr: 600, detail: "Wash and blow dry." },
      { slug: "spa", name: "Hair spa", category: "spa", durationMin: 60, priceInr: 1400, detail: "Treatment mask and steam." },
      { slug: "facial", name: "Facial", category: "facial", durationMin: 55, priceInr: 1600, detail: "A classic facial, with products named before they are used." },
      { slug: "colour", name: "Colour", category: "colour", durationMin: 100, priceInr: 3000, detail: "All-over colour. First visits include a patch test." },
    ],
    staff: [
      { name: "Shreya Iyer", role: "Senior stylist", years: 12, rating: 4.7, kind: "women", photo: 3, specialties: ["Colour", "Cuts"] },
      { name: "Amrita Bose", role: "Stylist", years: 7, rating: 4.5, kind: "women", photo: 4, specialties: ["Hair spa", "Blow dry"] },
    ],
    reviews: [
      { author: "Leela Krishnamurthy", rating: 5, date: "2026-11-17", text: "The facial was thorough. They tested the product on my wrist before the mask." },
      { author: "Hana Qureshi", rating: 4, date: "2026-09-08", text: "Colour was even. Remember they are closed on Saturday. I learned that the hard way." },
    ],
  },
  {
    id: "barber-and-co",
    name: "Barber & Co.",
    focus: "men",
    tagline: "Indiranagar barbers for fades, beard work, and grey coverage.",
    about: "A first-floor shop on 100 Feet Road. Most clients book a fade or a beard reshape before the weekend.",
    rating: 4.6,
    reviewCount: 88,
    areaId: "indiranagar",
    address: "100 Feet Road, Indiranagar, Bengaluru 560038",
    lat: 12.9789,
    lng: 77.6402,
    hours: daily("10:00", "21:00"),
    cover: covers.shop,
    gallery: [covers.shop, covers.fade, covers.beard],
    amenities: ["Sanitised tools", "UPI and cards", "Hot towel"],
    services: [
      { slug: "fade", name: "Fade", category: "cut", durationMin: 40, priceInr: 700, detail: "Skin, low, or mid fade." },
      { slug: "cut", name: "Scissor cut", category: "cut", durationMin: 45, priceInr: 850, detail: "A longer cut finished with scissors." },
      { slug: "beard", name: "Beard reshape", category: "beard", durationMin: 30, priceInr: 450, detail: "A full reshape, not just a line." },
      { slug: "grey", name: "Grey coverage", category: "colour", durationMin: 50, priceInr: 1800, detail: "Temple and crown coverage." },
      { slug: "friday", name: "Friday package", category: "package", durationMin: 70, priceInr: 1400, detail: "Fade, beard, and a head massage." },
    ],
    staff: [
      { name: "Rahul Nair", role: "Senior barber", years: 9, rating: 4.7, kind: "men", photo: 4, specialties: ["Fades", "Beard"] },
      { name: "Ankit Sharma", role: "Barber", years: 5, rating: 4.5, kind: "men", photo: 5, specialties: ["Scissor cuts", "Grey coverage"] },
    ],
    reviews: [
      { author: "Armaan Gill", rating: 5, date: "2026-11-20", text: "The fade matched the photo I sent. Easy to reach from 100 Feet Road." },
      { author: "Prakash Nair", rating: 4, date: "2026-10-11", text: "Beard reshape was careful. I would book a longer slot next time." },
    ],
  },
  {
    id: "indigo-room",
    name: "Indigo Room",
    focus: "unisex",
    tagline: "Unisex cuts and colour on 80 Feet Road, Koramangala.",
    about: "A corner studio with good daylight. Colour slots are longer, so the calendar blocks them properly.",
    rating: 4.4,
    reviewCount: 73,
    areaId: "koramangala",
    address: "80 Feet Road, Koramangala, Bengaluru 560095",
    lat: 12.9344,
    lng: 77.6228,
    hours: daily("10:30", "20:30"),
    cover: covers.stylist,
    gallery: [covers.stylist, covers.mirrors, covers.colour],
    amenities: ["Patch test", "UPI and cards", "Quiet room"],
    services: [
      { slug: "cut", name: "Cut", category: "cut", durationMin: 45, priceInr: 900, detail: "Cut and style for men or women." },
      { slug: "beard", name: "Beard trim", category: "beard", durationMin: 20, priceInr: 400, detail: "Trim and a clean neck line." },
      { slug: "colour", name: "Colour", category: "colour", durationMin: 110, priceInr: 3600, detail: "All-over colour or a root shadow." },
      { slug: "facial", name: "Facial", category: "facial", durationMin: 50, priceInr: 1500, detail: "A hydrating facial." },
      { slug: "spa", name: "Hair spa", category: "spa", durationMin: 55, priceInr: 1600, detail: "Mask, steam, and finish." },
    ],
    staff: [
      { name: "Lavanya Rao", role: "Colourist", years: 10, rating: 4.6, kind: "women", photo: 5, specialties: ["Colour", "Cuts"] },
      { name: "Zara Khan", role: "Stylist", years: 6, rating: 4.4, kind: "women", photo: 6, specialties: ["Facials", "Spa"] },
      { name: "Rehan Merchant", role: "Barber", years: 7, rating: 4.5, kind: "men", photo: 6, specialties: ["Beard", "Men's cuts"] },
    ],
    reviews: [
      { author: "Ishita Menon", rating: 4, date: "2026-11-01", text: "Good light in the Koramangala studio, and a fair price for colour." },
      { author: "Farhan Qureshi", rating: 4, date: "2026-08-25", text: "Beard trim was quick and even. The studio is easy to spot from 80 Feet Road." },
    ],
  },
  {
    id: "defence-room",
    name: "Defence Room",
    focus: "men",
    tagline: "A Defence Colony barbershop for a sharp, quiet cut.",
    about: "Above the market lane. The room stays quiet even when the colony is busy outside.",
    rating: 4.7,
    reviewCount: 121,
    areaId: "defence-colony",
    address: "Defence Colony Market, New Delhi 110024",
    lat: 28.5721,
    lng: 77.2314,
    hours: daily("10:00", "20:30"),
    cover: covers.chair2,
    gallery: [covers.chair2, covers.cut, covers.shop],
    amenities: ["Quiet room", "Sanitised tools", "UPI and cards"],
    services: [
      { slug: "cut", name: "Room cut", category: "cut", durationMin: 45, priceInr: 1100, detail: "A precise cut with time to talk through the shape." },
      { slug: "fade", name: "Fade", category: "cut", durationMin: 40, priceInr: 900, detail: "A clean fade and a styled top." },
      { slug: "beard", name: "Beard", category: "beard", durationMin: 30, priceInr: 550, detail: "Shape and hot towel." },
      { slug: "facial", name: "Facial", category: "facial", durationMin: 50, priceInr: 1700, detail: "A men's facial with a short massage." },
      { slug: "visit", name: "Colony visit", category: "package", durationMin: 80, priceInr: 1900, detail: "Cut, beard, and a head massage." },
    ],
    staff: [
      { name: "Omar Qureshi", role: "Senior barber", years: 13, rating: 4.8, kind: "men", photo: 0, specialties: ["Cuts", "Beard"] },
      { name: "Adil Kapoor", role: "Barber", years: 6, rating: 4.6, kind: "men", photo: 1, specialties: ["Fades", "Facials"] },
    ],
    reviews: [
      { author: "Varun Malhotra", rating: 5, date: "2026-11-21", text: "Started on time and the fade was tidy. The market downstairs is loud. The room is not." },
      { author: "Abhay Khanna", rating: 4, date: "2026-09-29", text: "Clear prices and a proper beard shape. I will book before the weekend next time." },
    ],
  },
  {
    id: "naima-studio",
    name: "Naima Studio",
    focus: "women",
    tagline: "Colour, facials, and bridal trials in Greater Kailash.",
    about: "A high-touch studio in M Block. Appointments are long, and the lowest service still sits above a neighbourhood cut.",
    rating: 4.8,
    reviewCount: 146,
    areaId: "greater-kailash",
    address: "M Block Market, Greater Kailash II, New Delhi 110048",
    lat: 28.5338,
    lng: 77.2436,
    hours: { open: "11:00", close: "19:30", closedWeekdays: [1] },
    cover: covers.makeup,
    gallery: [covers.makeup, covers.studio, covers.colour],
    amenities: ["Patch test", "Quiet room", "Valet on request"],
    services: [
      { slug: "cut", name: "Atelier cut", category: "cut", durationMin: 75, priceInr: 2400, detail: "A long consultation, then the cut and finish." },
      { slug: "facial", name: "Signature facial", category: "facial", durationMin: 75, priceInr: 3200, detail: "A full facial with products agreed before they start." },
      { slug: "colour", name: "Colour session", category: "colour", durationMin: 160, priceInr: 6800, detail: "Colour planned in advance, with a patch test." },
      { slug: "bridal", name: "Bridal trial", category: "package", durationMin: 180, priceInr: 9000, detail: "Hair and makeup trial, with a written plan." },
    ],
    staff: [
      { name: "Amira Khan", role: "Senior stylist", years: 15, rating: 4.9, kind: "women", photo: 7, specialties: ["Bridal", "Colour"] },
      { name: "Nayantara Bose", role: "Facialist", years: 9, rating: 4.8, kind: "women", photo: 1, specialties: ["Facials", "Skin"] },
    ],
    reviews: [
      { author: "Tanya Malhotra", rating: 5, date: "2026-11-13", text: "The trial notes were specific. I know what we are repeating on the day." },
      { author: "Ritu Kapoor", rating: 4, date: "2026-10-07", text: "Expensive, and the facial was worth it. Closed on Monday, which is on the profile." },
    ],
  },
  {
    id: "banjara-grooming",
    name: "Banjara Grooming",
    focus: "unisex",
    tagline: "Cuts, beard work, and hair spa in Banjara Hills.",
    about: "A neighbourhood studio on Road No. 12. Useful if you want one place for a cut and a spa without crossing the city.",
    rating: 4.5,
    reviewCount: 57,
    areaId: "banjara-hills",
    address: "Road No. 12, Banjara Hills, Hyderabad 500034",
    lat: 17.4152,
    lng: 78.4488,
    hours: daily("10:00", "21:00"),
    cover: covers.wash,
    gallery: [covers.wash, covers.floor, covers.beard],
    amenities: ["UPI and cards", "Sanitised tools", "Complimentary chai"],
    services: [
      { slug: "cut", name: "Cut", category: "cut", durationMin: 40, priceInr: 750, detail: "Cut and finish for men or women." },
      { slug: "beard", name: "Beard design", category: "beard", durationMin: 30, priceInr: 500, detail: "Shape from a photo or a tidy of the current line." },
      { slug: "spa", name: "Hair spa", category: "spa", durationMin: 55, priceInr: 1400, detail: "Mask, steam, and a blow dry." },
      { slug: "facial", name: "Facial", category: "facial", durationMin: 50, priceInr: 1300, detail: "Cleanse, scrub, and mask." },
      { slug: "colour", name: "Colour", category: "colour", durationMin: 80, priceInr: 2200, detail: "Root touch-up or all-over colour." },
    ],
    staff: [
      { name: "Sana Reddy", role: "Stylist", years: 8, rating: 4.6, kind: "women", photo: 4, specialties: ["Spa", "Colour"] },
      { name: "Imran Ali", role: "Barber", years: 9, rating: 4.5, kind: "men", photo: 3, specialties: ["Beard", "Cuts"] },
    ],
    reviews: [
      { author: "Armaan Sheikh", rating: 5, date: "2026-11-19", text: "The chair was clean and the beard design matched the photo I brought." },
      { author: "Keerthi Rao", rating: 4, date: "2026-09-23", text: "Hair spa was relaxing and the price did not change at the desk." },
    ],
  },
];

export const catalog: Salon[] = drafts.map(build);

export function getCatalogSalon(id: string) {
  return catalog.find((salon) => salon.id === id) ?? null;
}
