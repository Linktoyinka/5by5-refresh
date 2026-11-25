/** Sample-data vocabulary. People, clinics and companies are fictional. */

export const FIRST_NAMES = [
  "Amanda", "Brittany", "Carmen", "Chelsea", "Dana", "Darlene", "Erin", "Gurpreet", "Hailey", "Ivana",
  "Jaspreet", "Jenna", "Joanne", "Kaitlyn", "Kendra", "Kim", "Krista", "Larissa", "Leah", "Lindsay",
  "Mackenzie", "Mai", "Marisol", "Megan", "Michelle", "Nadia", "Natasha", "Nicole", "Oksana", "Paige",
  "Priya", "Raelene", "Rochelle", "Sabrina", "Shauna", "Shelby", "Sonia", "Stacey", "Tamara", "Tanis",
  "Taylor", "Trina", "Vanessa", "Whitney", "Yolanda", "Zahra", "Angela", "Bernice", "Colleen", "Faith",
  "Aaron", "Brent", "Cody", "Derek", "Ethan", "Garrett", "Harpreet", "Jared", "Kyle", "Logan",
  "Marcus", "Nolan", "Omar", "Quinn", "Reid", "Tyson", "Vikram", "Wade", "Andile", "Minh",
];

export const LAST_NAMES = [
  "Andrychuk", "Bear", "Belanger", "Bergen", "Boechler", "Charbonneau", "Chen", "Cyr", "Danyluk", "Desjarlais",
  "Dueck", "Ermine", "Fehr", "Gamble", "Gillies", "Gonzales", "Halvorson", "Harder", "Hrycan", "Isbister",
  "Janzen", "Kaminski", "Klassen", "Kozakavich", "Laliberte", "Lavallee", "Lepage", "Lukiw", "MacPherson", "Makowsky",
  "McKay", "McLeod", "Morin", "Nguyen", "Olfert", "Ouellette", "Pankratz", "Patel", "Penner", "Pelletier",
  "Reimer", "Rempel", "Roberts", "Sandhu", "Schmidt", "Senger", "Sinclair", "Smyth", "Stang", "Thiessen",
  "Tkachuk", "Toews", "Unger", "Vandenberg", "Villanueva", "Wasylenko", "Yuzik", "Zacharias", "Zelinski", "Okanee",
  "Bighorn", "Fiddler", "Santos", "Reyes", "Dela Cruz", "Hassan", "Ahmadi", "Sidhu", "Grewal", "Mbeki",
];

export const CITIES = [
  ["Saskatoon", 34], ["Regina", 26], ["Prince Albert", 7], ["Moose Jaw", 6], ["Swift Current", 4],
  ["Yorkton", 4], ["North Battleford", 3], ["Estevan", 3], ["Weyburn", 2], ["Lloydminster", 3],
  ["Melfort", 2], ["Humboldt", 2], ["Meadow Lake", 1], ["La Ronge", 1], ["Kindersley", 1],
  ["Warman", 2], ["Martensville", 1], ["Nipawin", 1], ["Rosetown", 1], ["Outlook", 1],
] as const satisfies ReadonlyArray<readonly [string, number]>;

export const CLINIC_STEMS = [
  "Broadway", "Lakeview", "Riverbend", "Cathedral", "Wascana", "Nutana", "Eastgate", "Northridge", "Willowgrove",
  "Prairie Sky", "Aspen", "Harbour Landing", "Stonebridge", "Briarwood", "Sunset", "Parkside", "Heritage", "Lakeshore",
  "Crescent", "Central Avenue", "Market Square", "Hillcrest", "Evergreen", "Kensington", "Main Street", "Elmwood",
];

export const CLINIC_KINDS = [
  "Family Dental", "Dental Centre", "Dental Hygiene", "Smile Clinic", "Oral Health", "Dental Group", "Dental Care",
];

export const PROFESSIONS = [
  ["Registered dental hygienist", 48, "RDH"],
  ["Dental therapist", 9, "RDT"],
  ["Certified dental assistant", 22, "CDA"],
  ["Dentist", 15, "DDS"],
  ["Practice manager", 6, "PM"],
] as const satisfies ReadonlyArray<readonly [string, number, string]>;

export const EXHIBITORS = [
  "Prairie Dental Supply", "Northern Light Imaging", "Qu'Appelle Practice Software", "Clearwater Sterilization",
  "Bluestem Orthodontic Labs", "Kinetic Handpiece Repair", "Saskatoon Dental Laboratory", "Fjord Scanner Systems",
  "Riverside Uniforms", "Polar Ergonomics", "Meridian Practice Finance", "Highway 16 Mobile Dentistry",
  "True North Implant Systems", "Cypress Hills Dental Seating", "Ridgeline Air Polishing", "Thunder Creek Insurance",
  "Gemstone Composites", "Lumen Curing Lights", "Prairie Rose Recruitment",
];

export const DIETARY = ["Vegetarian", "Gluten-free", "Halal", "No pork", "Nut allergy", "Vegan", "Lactose-free"];
export const ACCESS_NEEDS = ["Wheelchair seating", "Hearing loop", "Aisle seat, mobility", "Reserved seat near the front"];
