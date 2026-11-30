import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const DEMO_USER_ID = "demo-user";

const dbPath = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "dev.db");

function ensureDir() {
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

ensureDir();

let _db: Database.Database | null = null;

function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(dbPath);
    _db.pragma("journal_mode = WAL");
  }
  return _db;
}

export function db() {
  return getDb();
}

// Seed data - 30+ mock profiles with some pre-liked the demo user
const PROFILES = [
  { id: 1, name: "Aarohi", age: 23, bio: "Coffee, books and weekend hikes.", city: "Bengaluru", interests: ["Books", "Hiking", "Coffee"], photo: "/images/profile-01.svg", likedMe: true },
  { id: 2, name: "Marcus", age: 26, bio: "Photography enthusiast and midnight coder.", city: "Austin", interests: ["Photography", "Coding", "Jazz"], photo: "/images/profile-02.svg", likedMe: false },
  { id: 3, name: "Zara", age: 24, bio: "Urban explorer with a film camera.", city: "London", interests: ["Travel", "Film", "Street Art"], photo: "/images/profile-03.svg", likedMe: false },
  { id: 4, name: "Diego", age: 27, bio: "Salsa dancer and taco aficionado.", city: "Mexico City", interests: ["Dancing", "Cooking", "Latin Music"], photo: "/images/profile-04.svg", likedMe: true },
  { id: 5, name: "Mei Lin", age: 25, bio: "Ceramicist and tea ceremony practitioner.", city: "Taipei", interests: ["Ceramics", "Tea", "Meditation"], photo: "/images/profile-05.svg", likedMe: false },
  { id: 6, name: "Luca", age: 29, bio: "Architect who loves brutalism and espresso.", city: "Milan", interests: ["Architecture", "Espresso", "Design"], photo: "/images/profile-06.svg", likedMe: false },
  { id: 7, name: "Sofia", age: 22, bio: "Ballet student and vintage clothing collector.", city: "Barcelona", interests: ["Ballet", "Vintage", "Art"], photo: "/images/profile-07.svg", likedMe: true },
  { id: 8, name: "Kwame", age: 28, bio: "Afrobeat DJ and record digger.", city: "Accra", interests: ["Music", "DJing", "Vinyl"], photo: "/images/profile-08.svg", likedMe: false },
  { id: 9, name: "Elena", age: 26, bio: "Marine biologist who surfs at dawn.", city: "Lisbon", interests: ["Ocean", "Surfing", "Science"], photo: "/images/profile-09.svg", likedMe: false },
  { id: 10, name: "Raj", age: 30, bio: "Startup founder and board game night host.", city: "Mumbai", interests: ["Entrepreneurship", "Board Games", "Chai"], photo: "/images/profile-10.svg", likedMe: true },
  { id: 11, name: "Camila", age: 24, bio: "Poet and midnight walker.", city: "Buenos Aires", interests: ["Poetry", "Walking", "Literature"], photo: "/images/profile-11.svg", likedMe: false },
  { id: 12, name: "Omar", age: 27, bio: "Calligrapher and chess player.", city: "Marrakech", interests: ["Calligraphy", "Chess", "Mint Tea"], photo: "/images/profile-12.svg", likedMe: false },
  { id: 13, name: "Yuki", age: 25, bio: "Ramen chef and onsen hopper.", city: "Kyoto", interests: ["Cooking", "Onsen", "Anime"], photo: "/images/profile-13.svg", likedMe: false },
  { id: 14, name: "Amara", age: 23, bio: "Afrobeats dancer and shea butter maker.", city: "Lagos", interests: ["Dance", "Skincare", "Music"], photo: "/images/profile-14.svg", likedMe: true },
  { id: 15, name: "Felix", age: 29, bio: "Watch collector and vintage car restorer.", city: "Stuttgart", interests: ["Watches", "Cars", "Engineering"], photo: "/images/profile-15.svg", likedMe: false },
  { id: 16, name: "Imani", age: 26, bio: "Astrophysics grad student and stargazer.", city: "Cape Town", interests: ["Space", "Physics", "Night Sky"], photo: "/images/profile-16.svg", likedMe: false },
  { id: 17, name: "Ren", age: 24, bio: "Streetwear designer and sneakerhead.", city: "Seoul", interests: ["Fashion", "Sneakers", "K-Pop"], photo: "/images/profile-17.svg", likedMe: false },
  { id: 18, name: "Leila", age: 28, bio: "Archivist and Persian poetry reader.", city: "Tehran", interests: ["Archives", "Poetry", "Calligraphy"], photo: "/images/profile-18.svg", likedMe: true },
  { id: 19, name: "Theo", age: 27, bio: "Craft brewer and hop farmer.", city: "Portland", interests: ["Beer", "Farming", "Hiking"], photo: "/images/profile-19.svg", likedMe: false },
  { id: 20, name: "Nina", age: 25, bio: "Illustrator and zine publisher.", city: "Berlin", interests: ["Illustration", "Zines", "Printmaking"], photo: "/images/profile-20.svg", likedMe: false },
  { id: 21, name: "Arjun", age: 29, bio: "Tabla player and yoga instructor.", city: "Delhi", interests: ["Music", "Yoga", "Ayurveda"], photo: "/images/profile-21.svg", likedMe: false },
  { id: 22, name: "Clara", age: 23, bio: "Marine biology undergrad and freediver.", city: "Sydney", interests: ["Diving", "Ocean", "Biology"], photo: "/images/profile-22.svg", likedMe: true },
  { id: 23, name: "Julien", age: 31, bio: "Sommelier and fromage lover.", city: "Paris", interests: ["Wine", "Cheese", "Cycling"], photo: "/images/profile-23.svg", likedMe: false },
  { id: 24, name: "Aisha", age: 26, bio: "Robotics engineer and drone racer.", city: "Nairobi", interests: ["Robotics", "Drones", "Engineering"], photo: "/images/profile-24.svg", likedMe: false },
  { id: 25, name: "Mateo", age: 25, bio: "Graffiti artist and skateboarder.", city: "Mexico City", interests: ["Graffiti", "Skateboarding", "Street Culture"], photo: "/images/profile-25.svg", likedMe: false },
  { id: 26, name: "Ines", age: 28, bio: "Flamenco guitarist and olive oil taster.", city: "Seville", interests: ["Guitar", "Flamenco", "Food"], photo: "/images/profile-26.svg", likedMe: false },
  { id: 27, name: "Darius", age: 30, bio: "Coffee roaster and bean-to-bar chocolate maker.", city: "Melbourne", interests: ["Coffee", "Chocolate", "Roasting"], photo: "/images/profile-27.svg", likedMe: false },
  { id: 28, name: "Lena", age: 24, bio: "Nordic noir novelist and sauna lover.", city: "Stockholm", interests: ["Writing", "Sauna", "Cold Water"], photo: "/images/profile-28.svg", likedMe: false },
  { id: 29, name: "Osei", age: 27, bio: "Kente weaver and Adinkra symbol researcher.", city: "Kumasi", interests: ["Weaving", "Symbols", "Textiles"], photo: "/images/profile-29.svg", likedMe: true },
  { id: 30, name: "Suki", age: 25, bio: "Matcha sommelier and calligrapher.", city: "Uji", interests: ["Matcha", "Calligraphy", "Tea"], photo: "/images/profile-30.svg", likedMe: false },
];

// Profiles that pre-liked the demo user (private, never exposed in feed)
const PRE_LIKED_IDS = PROFILES.filter((p) => p.likedMe).map((p) => p.id);

export function initDb() {
  const d = getDb();

  d.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      age INTEGER NOT NULL,
      bio TEXT NOT NULL,
      city TEXT NOT NULL,
      interests TEXT NOT NULL,
      photo TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS swipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      profile_id INTEGER NOT NULL,
      action TEXT NOT NULL CHECK(action IN ('like','pass')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, profile_id)
    );

    CREATE TABLE IF NOT EXISTS incoming_likes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      from_profile_id INTEGER NOT NULL,
      to_user_id TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(from_profile_id, to_user_id)
    );

    CREATE TABLE IF NOT EXISTS matches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      profile_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, profile_id)
    );
  `);

  // Seed profiles if empty
  const countRow = d
    .prepare("SELECT COUNT(*) AS c FROM profiles")
    .get() as { c: number };
  const count = countRow.c;
  if (count === 0) {
    const insert = d.prepare(
      "INSERT INTO profiles (id, name, age, bio, city, interests, photo) VALUES (?, ?, ?, ?, ?, ?, ?)"
    );
    const tx = d.transaction(() => {
      for (const p of PROFILES) {
        insert.run(p.id, p.name, p.age, p.bio, p.city, JSON.stringify(p.interests), p.photo);
      }
    });
    tx();
  }

  // Seed incoming likes if empty
  const likeCountRow = d
    .prepare("SELECT COUNT(*) AS c FROM incoming_likes")
    .get() as { c: number };
  const likeCount = likeCountRow.c;
  if (likeCount === 0) {
    const insert = d.prepare(
      "INSERT INTO incoming_likes (from_profile_id, to_user_id) VALUES (?, ?)"
    );
    const tx = d.transaction(() => {
      for (const pid of PRE_LIKED_IDS) {
        insert.run(pid, DEMO_USER_ID);
      }
    });
    tx();
  }
}

export function getDemoUserId() {
  return DEMO_USER_ID;
}

export function getPreLikedIds() {
  return PRE_LIKED_IDS;
}

export { PROFILES };
