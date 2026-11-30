import "dotenv/config";
import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import mongoose from "mongoose";
import { pathToFileURL } from "node:url";
import { User, Swipe, Match } from "./models.js";

const PEOPLE = [
  [
    "Aanya Sharma",
    19,
    "Miranda House, DU",
    "B.A. (Hons) English, 2nd year",
    "Library by day, Hauz Khas by night. Will trade playlists for chai.",
    ["Books", "Chai", "Indie music"],
  ],
  [
    "Rohan Malhotra",
    21,
    "SRCC, DU",
    "B.Com (Hons), 3rd year",
    "Placement season survivor. Momos fix everything.",
    ["Momos", "Finance", "Cricket"],
  ],
  [
    "Myra Dabas",
    20,
    "IIT Delhi",
    "B.Tech Electrical, 2nd year",
    "Building robots and bad puns.",
    ["Robotics", "Puns", "Badminton"],
  ],
  [
    "Kabir Khanna",
    22,
    "Hindu College, DU",
    "B.A. (Hons) Economics, 3rd year",
    "North Campus regular. Open-mic every Friday.",
    ["Open mics", "Coffee", "Startups"],
  ],
  [
    "Ishita Verma",
    19,
    "Lady Shri Ram College, DU",
    "B.A. (Hons) Psychology, 1st year",
    "Kathak dancer who also loves heavy metal.",
    ["Kathak", "Metal", "Cooking"],
  ],
  [
    "Arjun Bhatia",
    21,
    "St. Stephen's College, DU",
    "B.A. (Hons) History, 3rd year",
    "Debating society. Terrible at losing arguments.",
    ["Debate", "History", "Football"],
  ],
  [
    "Sana Khan",
    20,
    "Jamia Millia Islamia",
    "B.A. Mass Media, 2nd year",
    "Kebabs in Jamia Nagar and photo walks around Old Delhi.",
    ["Photography", "Street food", "Film"],
  ],
  [
    "Vikram Chauhan",
    22,
    "Delhi Technological University",
    "B.Tech Computer Engineering, 4th year",
    "Hackathons, filter coffee, old Rahman songs.",
    ["Hackathons", "Music", "Cycling"],
  ],
  [
    "Tara Kapoor",
    19,
    "College of Art, Delhi",
    "B.F.A. Painting, 2nd year",
    "Sketchbook in my bag, always.",
    ["Sketching", "Thrifting", "Sarojini Nagar"],
  ],
  [
    "Dev Rawat",
    20,
    "Kirori Mal College, DU",
    "B.Sc. (Hons) Physics, 2nd year",
    "Gym at 6am, memes at 6:05.",
    ["Fitness", "Memes", "Gaming"],
  ],
  [
    "Nisha Gupta",
    21,
    "Gargi College, DU",
    "B.A. (Hons) Political Science, 3rd year",
    "Rooftop poetry and paranthas in Chandni Chowk.",
    ["Poetry", "Street food", "Metro rides"],
  ],
  [
    "Karan Singh",
    22,
    "Ramjas College, DU",
    "B.A. (Hons) Sociology, 3rd year",
    "Weekend road trips to Rishikesh.",
    ["Road trips", "Guitar", "Dogs"],
  ],
  [
    "Riya Mehra",
    20,
    "Hansraj College, DU",
    "B.Sc. (Hons) Mathematics, 2nd year",
    "Maths major who will absolutely split the bill exactly.",
    ["Puzzles", "Yoga", "Podcasts"],
  ],
  [
    "Aditya Jain",
    21,
    "NSUT, Dwarka",
    "B.Tech Information Technology, 3rd year",
    "Baking sourdough in a hostel kitchen.",
    ["Baking", "Coding", "Chess"],
  ],
  [
    "Navya Choudhary",
    20,
    "Ambedkar University Delhi",
    "B.A. (Hons) Psychology, 2nd year",
    "Shayari, chai, and long walks in Lodhi Garden.",
    ["Poetry", "Walking", "Cinema"],
  ],
  [
    "Yash Agarwal",
    23,
    "FMS Delhi, DU",
    "MBA, 1st year",
    "Case-study survivor. Garba enthusiast.",
    ["Garba", "Business", "Running"],
  ],
  [
    "Pooja Yadav",
    21,
    "Sri Venkateswara College, DU",
    "B.Sc. (Hons) Botany, 3rd year",
    "Plant mom to 23 and counting.",
    ["Plants", "Baking", "Reading"],
  ],
  [
    "Nikhil Choudhary",
    23,
    "St. Stephen's College, DU",
    "M.A. English, 1st year",
    "Guitarist in a college band. Ask me about Hauz Khas Village gigs.",
    ["Guitar", "Live music", "Writing"],
  ],
  [
    "Kavya Sharma",
    19,
    "Daulat Ram College, DU",
    "B.A. (Hons) English, 1st year",
    "Dramatics society kid, forever.",
    ["Theatre", "Singing", "Fashion"],
  ],
  [
    "Ritvik Saxena",
    21,
    "IIIT Delhi",
    "B.Tech CSE, 3rd year",
    "Ask me about F1 or filter coffee.",
    ["F1", "Coffee", "Podcasts"],
  ],
  [
    "Simran Kaur",
    20,
    "Khalsa College, DU",
    "B.A. Programme, 2nd year",
    "Bhangra team lead. Chole kulche loyalist.",
    ["Bhangra", "Food", "Travel"],
  ],
  [
    "Harsh Tiwari",
    20,
    "MAIT, Rohini",
    "B.Tech Electronics, 2nd year",
    "Hackathon winner, sleep loser.",
    ["Hackathons", "Gaming", "Anime"],
  ],
  [
    "Diya Bansal",
    22,
    "Shaheed Sukhdev College of Business Studies",
    "BBA (FIA), 3rd year",
    "Case competitions and bad karaoke.",
    ["Karaoke", "Case comps", "Cooking"],
  ],
  [
    "Manav Arora",
    19,
    "Bhagat Singh College, DU",
    "B.A. (Hons) Political Science, 1st year",
    "Chole bhature and pickleball on weekends.",
    ["Pickleball", "Debate", "Food"],
  ],
  [
    "Anika Joshi",
    21,
    "Jesus and Mary College, DU",
    "B.A. (Hons) Economics, 3rd year",
    "Film society. Will cast you in my next short.",
    ["Film", "Writing", "Coffee"],
  ],
  [
    "Samar Bedi",
    23,
    "JNU",
    "M.A. International Relations, 1st year",
    "Dhaba nights, board games and bouldering.",
    ["Board games", "Climbing", "Dhaba trips"],
  ],
  [
    "Luv Sharma",
    20,
    "Indraprastha College for Women, DU",
    "B.A. (Hons) Sociology, 2nd year",
    "Bengali in Delhi, so: strong opinions about fish and CR Park.",
    ["Food", "Debate", "Music"],
  ],
  [
    "Aarav Mishra",
    21,
    "Dyal Singh College, DU",
    "B.Sc. (Hons) Physics, 3rd year",
    "Cyclist and amateur astronomer.",
    ["Cycling", "Astronomy", "Tea"],
  ],
  [
    "Mira Rathore",
    22,
    "Delhi School of Economics, DU",
    "M.A. Economics, 1st year",
    "Mountains are my gym. Six Himalayan treks and counting.",
    ["Trekking", "Camping", "Photography"],
  ],
  [
    "Ishaan Chopra",
    20,
    "Hansraj College, DU",
    "B.Sc. (Hons) Mathematics, 2nd year",
    "Tabla player with a soft spot for lo-fi.",
    ["Tabla", "Lo-fi", "Chess"],
  ],
  [
    "Naina Sethi",
    19,
    "School of Planning and Architecture",
    "B.Arch, 1st year",
    "Architecture student. Yes, I noticed your font.",
    ["Design", "Typography", "Sketching"],
  ],
];

const FEMALE = new Set([
  "You",
  "Aanya",
  "Myra",
  "Ishita",
  "Sana",
  "Tara",
  "Nisha",
  "Riya",
  "Navya",
  "Pooja",
  "Kavya",
  "Simran",
  "Diya",
  "Anika",
  "Mira",
  "Naina",
]);
const HAIR = {
  f: "bob,bun,curly,curvy,frida,fro,longButNotTooLong,miaWallace,straight01,straight02,straightAndStrand,bigHair",
  m: "shortCurly,shortFlat,shortRound,shortWaved,sides,theCaesar,theCaesarAndSidePart,frizzle,shaggy,dreads01",
};
const photo = (name) => {
  const female = FEMALE.has(name.split(" ")[0]);
  const query = new URLSearchParams({
    seed: name,
    backgroundColor: "ffd5dc,d1d4f9,c0aede,ffdfbf,b6e3f4",
    skinColor: "edb98a,d08b5b,ae5d29",
    hairColor: "2c1b18,4a312c,724133",
    top: HAIR[female ? "f" : "m"],
    facialHair: "beardLight,beardMedium,moustacheFancy",
    facialHairProbability: female ? "0" : "35",
    eyes: "default,happy,wink,side",
    mouth: "smile,default,twinkle",
    eyebrows: "defaultNatural,raisedExcitedNatural,default",
    accessories: "round,prescription01,prescription02,wayfarers",
    accessoriesProbability: "20",
  });
  return `https://api.dicebear.com/9.x/avataaars/svg?${query}`;
};

export async function seed({ force = false } = {}) {
  if (force)
    await Promise.all([
      User.deleteMany({}),
      Swipe.deleteMany({}),
      Match.deleteMany({}),
    ]);
  if (await User.estimatedDocumentCount()) return false;

  const me = await User.create({
    name: "You",
    age: 20,
    photo: photo("You"),
    bio: "",
    location: "Delhi University",
    course: "",
    interests: [],
    isMe: true,
  });
  const people = await User.insertMany(
    PEOPLE.map(([name, age, location, course, bio, interests]) => ({
      name,
      age,
      location,
      course,
      bio,
      interests,
      photo: photo(name),
    })),
  );

  const likers = people.filter((_, i) => i % 3 === 1);
  await Swipe.insertMany(
    likers.map((p) => ({ from: p._id, to: me._id, direction: "like" })),
  );
  console.log(
    `Seeded ${people.length} profiles (${likers.length} have already liked you).`,
  );
  return true;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await mongoose.connect(
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/coy-discover",
  );
  await seed({ force: process.argv.includes("--force") });
  await mongoose.disconnect();
}
