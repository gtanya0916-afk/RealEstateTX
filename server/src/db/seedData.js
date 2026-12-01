// Seed data ported exactly from the design prototype (Tanya Gehani Realty.dc.html).
// Same ids, copy, and numbers — do not "improve" these without updating the prototype too.

export const LISTINGS = [
  { id: 'r1', type: 'residential', own: true, address: 'Sample Listing — Overlook Ridge Way', city: 'Lago Vista', county: 'Travis', priceValue: 675000, priceLabel: '$675,000', specSummary: '4 bd · 3 ba · 3,200 sqft', beds: 4, baths: 3, sqft: 3200, hoa: 85, stripe: 0,
    homeType: 'house', listingType: 'for-sale', amenities: ['pool', 'waterfront'], lotAcres: 0.6, daysOnMarket: 12, hasOpenHouse: true, has3dTour: true,
    rows: [{ l: 'Beds', v: '4' }, { l: 'Baths', v: '3' }, { l: 'Sq Ft', v: '3,200' }, { l: 'HOA', v: '$85/mo' }],
    description: 'Placeholder listing — replace with a real Lago Vista property. A light-filled Hill Country home minutes from Lake Travis with an open-concept kitchen and covered patio built for Austin summers.' },
  { id: 'r2', type: 'residential', own: true, address: 'Sample Listing — Rustling Oaks Trail', city: 'Georgetown', county: 'Williamson', priceValue: 520000, priceLabel: '$520,000', specSummary: '3 bd · 2 ba · 2,400 sqft', beds: 3, baths: 2, sqft: 2400, hoa: 0, stripe: 1,
    homeType: 'house', listingType: 'new-construction', amenities: ['ac', 'basement'], lotAcres: 0.3, daysOnMarket: 3, hasOpenHouse: true, has3dTour: false,
    rows: [{ l: 'Beds', v: '3' }, { l: 'Baths', v: '2' }, { l: 'Sq Ft', v: '2,400' }, { l: 'HOA', v: 'None' }],
    description: 'Placeholder listing — replace with a real Georgetown property. No-HOA single-story close to historic downtown and the new Williamson County employment corridor.' },
  { id: 'r3', type: 'residential', own: false, source: 'Zillow', address: 'Sample Listing — Sunset Ridge Court', city: 'Buda', county: 'Hays', priceValue: 410000, priceLabel: '$410,000', specSummary: '3 bd · 2.5 ba · 2,100 sqft', beds: 3, baths: 2.5, sqft: 2100, hoa: 45, stripe: 2,
    homeType: 'townhome', listingType: 'for-sale', amenities: ['laundry'], lotAcres: 0.15, daysOnMarket: 45, hasOpenHouse: false, has3dTour: true,
    rows: [{ l: 'Beds', v: '3' }, { l: 'Baths', v: '2.5' }, { l: 'Sq Ft', v: '2,100' }, { l: 'HOA', v: '$45/mo' }],
    description: 'Placeholder listing — replace with a real Buda property found via Zillow/MLS import. Shown here as an example of a buyer-representation opportunity.' },
  { id: 'c1', type: 'commercial', own: true, address: 'Sample Listing — Congress Ave Retail Suite', city: 'Austin', county: 'Travis', priceValue: 1250000, priceLabel: '$1,250,000', specSummary: 'Retail · 3,200 sqft · Sale', commercialType: 'retail', leaseOrSale: 'sale', sqft: 3200, capRate: '6.2%', zoningC: 'CS', stripe: 3,
    rows: [{ l: 'Type', v: 'Retail' }, { l: 'Sq Ft', v: '3,200' }, { l: 'Zoning', v: 'CS' }, { l: 'Cap Rate', v: '6.2%' }],
    description: 'Placeholder listing — replace with a real downtown Austin retail property. Ground-floor suite with high foot traffic and an existing build-out.' },
  { id: 'c2', type: 'commercial', own: true, address: 'Sample Listing — Innovation Blvd Office Suite', city: 'Round Rock', county: 'Williamson', priceValue: 238000, priceLabel: '$28/sqft/yr', specSummary: 'Office · 8,500 sqft · Lease', commercialType: 'office', leaseOrSale: 'lease', sqft: 8500, capRate: null, zoningC: 'O', stripe: 0,
    rows: [{ l: 'Type', v: 'Office' }, { l: 'Sq Ft', v: '8,500' }, { l: 'Zoning', v: 'O' }, { l: 'Rate', v: '$28/sqft/yr' }],
    description: 'Placeholder listing — replace with a real Round Rock office property. Class A space near the tech corridor, move-in ready.' },
  { id: 'c3', type: 'commercial', own: false, source: 'MLS', address: 'Sample Listing — Industrial Park Way', city: 'Kyle', county: 'Hays', priceValue: 2100000, priceLabel: '$2,100,000', specSummary: 'Industrial · 15,000 sqft · Sale', commercialType: 'industrial', leaseOrSale: 'sale', sqft: 15000, capRate: '7.1%', zoningC: 'I', stripe: 1,
    rows: [{ l: 'Type', v: 'Industrial' }, { l: 'Sq Ft', v: '15,000' }, { l: 'Zoning', v: 'I' }, { l: 'Cap Rate', v: '7.1%' }],
    description: 'Placeholder listing — replace with a real Kyle industrial property found via MLS import, shown as a buyer-representation example.' },
  { id: 'l1', type: 'land', own: true, address: 'Sample Listing — Hill Country Tract', city: 'Dripping Springs', county: 'Hays', priceValue: 895000, priceLabel: '$895,000', specSummary: '12.4 acres · Ag Exempt', acreage: 12.4, zoning: 'agricultural', utilities: 'Well & septic needed', roadFrontage: '400 ft', agExempt: true, stripe: 2,
    rows: [{ l: 'Acreage', v: '12.4 ac' }, { l: 'Zoning', v: 'Agricultural' }, { l: 'Utilities', v: 'Well/septic needed' }, { l: 'Road Frontage', v: '400 ft' }, { l: 'Ag Exempt', v: 'Yes' }],
    description: 'Placeholder listing — replace with a real Dripping Springs tract. Gently sloping acreage with mature oaks and an active agricultural exemption.' },
  { id: 'l2', type: 'land', own: true, address: 'Sample Listing — Highway Frontage Parcel', city: 'Georgetown', county: 'Williamson', priceValue: 340000, priceLabel: '$340,000', specSummary: '5.0 acres · Residential', acreage: 5.0, zoning: 'residential', utilities: 'At road', roadFrontage: '250 ft', agExempt: false, stripe: 3,
    rows: [{ l: 'Acreage', v: '5.0 ac' }, { l: 'Zoning', v: 'Residential' }, { l: 'Utilities', v: 'At road' }, { l: 'Road Frontage', v: '250 ft' }, { l: 'Ag Exempt', v: 'No' }],
    description: 'Placeholder listing — replace with a real Georgetown parcel. A build-ready homesite lot with utilities available at the road.' },
  { id: 'l3', type: 'land', own: false, source: 'MLS', address: 'Sample Listing — County Road Lot', city: 'Liberty Hill', county: 'Williamson', priceValue: 1450000, priceLabel: '$1,450,000', specSummary: '40 acres · Ag Exempt', acreage: 40, zoning: 'agricultural', utilities: 'None', roadFrontage: '600 ft', agExempt: true, stripe: 0,
    rows: [{ l: 'Acreage', v: '40 ac' }, { l: 'Zoning', v: 'Agricultural' }, { l: 'Utilities', v: 'None' }, { l: 'Road Frontage', v: '600 ft' }, { l: 'Ag Exempt', v: 'Yes' }],
    description: 'Placeholder listing — replace with a real Liberty Hill tract found via MLS import, shown as a buyer-representation example.' },
];

export const AMENITY_LIST = [
  { key: 'pool', label: 'Pool' },
  { key: 'ac', label: 'Air Conditioning' },
  { key: 'basement', label: 'Basement' },
  { key: 'waterfront', label: 'Waterfront' },
  { key: 'laundry', label: 'In-Unit Laundry' },
];

export const COMMUNITIES = [
  { id: 'travisso', name: 'Travisso', city: 'Leander', tagline: 'Hill Country masterplan in Leander', highlight: 'Hill Country masterplan', median: '$650K', county: 'Williamson', stripe: 0 },
  { id: 'tessera', name: 'Tessera on Lake Travis', city: 'Spicewood', tagline: 'Lakeside living near Lake Travis', highlight: 'Lakeside, resort feel', median: '$1.1M', county: 'Travis', stripe: 1 },
  { id: 'lagovista', name: 'Lago Vista', city: 'Lago Vista', tagline: 'Lake Travis waterfront community', highlight: 'Waterfront living', median: '$675K', county: 'Travis', stripe: 2 },
  { id: 'georgetown', name: 'Georgetown', city: 'Georgetown', tagline: 'Historic charm, fast-growing Williamson County', highlight: 'Historic downtown, fast growth', median: '$520K', county: 'Williamson', stripe: 3 },
];

export const SERVICES = [
  { num: '01', title: 'Buyer Representation', desc: 'From first tour to closing day — strategy, negotiation, and honest guidance so you buy with confidence, on any property type.' },
  { num: '02', title: 'Seller Marketing', desc: 'Professional photography, staging guidance, and a marketing plan built to reach the right buyer, fast.' },
  { num: '03', title: 'Commercial & Land Advisory', desc: 'Cap rates, zoning, lease vs. sale — clear guidance for investors and landowners across the Austin metro.' },
  { num: '04', title: 'Relocation Guidance', desc: "Moving to Austin from out of state? I make the transition smooth, from neighborhood fit to closing." },
];

export const TESTIMONIALS = [
  { quote: 'Tanya helped us find our home in a matter of weeks and made a stressful process feel completely manageable.', author: 'Atika, Georgetown' },
  { quote: 'Responsive, sharp, and honest about the numbers — exactly what you want from an agent when it comes to commercial property.', author: 'Radha, Austin' },
  { quote: 'We were relocating from out of state and Tanya guided us through every step, from neighborhoods to closing day.', author: 'Manmeet, Round Rock' },
  { quote: 'Sold our land parcel faster than we expected, with clear guidance on zoning and ag exemption paperwork the whole way through.', author: 'Chris, Dripping Springs' },
];

export const SCHOOLS = {
  'Lago Vista': [{ name: 'Lago Vista Elementary', level: 'Elementary', rating: 7 }, { name: 'Lago Vista Middle School', level: 'Middle', rating: 6 }, { name: 'Lago Vista High School', level: 'High', rating: 8 }],
  'Georgetown': [{ name: 'Wolf Ranch Elementary', level: 'Elementary', rating: 8 }, { name: 'James Tippit Middle School', level: 'Middle', rating: 7 }, { name: 'East View High School', level: 'High', rating: 7 }],
  'Buda': [{ name: 'Elm Grove Elementary', level: 'Elementary', rating: 6 }, { name: 'R.C. Barton Middle School', level: 'Middle', rating: 6 }, { name: 'Johnson High School', level: 'High', rating: 7 }],
  'Round Rock': [{ name: 'Union Elementary', level: 'Elementary', rating: 7 }, { name: 'Ridgeview Middle School', level: 'Middle', rating: 7 }, { name: 'Round Rock High School', level: 'High', rating: 8 }],
};

export const CITY_ZIPS = { 'Lago Vista': '78645', 'Georgetown': '78628', 'Buda': '78610', 'Austin': '78701', 'Round Rock': '78664', 'Kyle': '78640', 'Dripping Springs': '78620', 'Liberty Hill': '78642' };

export const TEMPLATES = [
  { id: 't1', category: 'flyer', type: 'residential', name: 'Classic Listing Flyer', desc: 'Hero photo, price banner, bed/bath/sqft strip, agent contact block, QR slot.' },
  { id: 't2', category: 'flyer', type: 'residential', name: 'Open House Flyer', desc: 'Date/time banner, photo grid, directions QR code.' },
  { id: 't3', category: 'flyer', type: 'commercial', name: 'Offering Memorandum Flyer', desc: 'Cap rate & lease/sale callouts, sqft, zoning badge.' },
  { id: 't4', category: 'flyer', type: 'land', name: 'Land Tract Flyer', desc: 'Acreage hero stat, zoning, utilities, road frontage, ag-exempt badge.' },
  { id: 't5', category: 'video', type: 'residential', name: 'Just Listed Reel', desc: 'Vertical reel — photo pan-ins, price + address end card.' },
  { id: 't6', category: 'video', type: 'commercial', name: 'Space Tour Reel', desc: 'Sqft & zoning lower-third, cap rate end card.' },
  { id: 't7', category: 'video', type: 'land', name: 'Drone Flyover Reel', desc: 'Aerial-style pans, acreage + zoning overlay.' },
];

export const SOCIAL_THREADS_SEED = [
  { id: 't1', platform: 'Instagram', name: 'Radha', messages: [
    { role: 'them', text: 'Hi! Is the Georgetown listing still available?' },
    { role: 'me', text: 'Yes, it is — want to schedule a showing this week?' },
    { role: 'them', text: 'That works, does Saturday morning work?' },
  ] },
  { id: 't2', platform: 'Facebook', name: 'Chris', messages: [
    { role: 'them', text: 'Do you have anything with land near Dripping Springs?' },
  ] },
];
