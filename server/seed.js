/**
 * seed.js — run once to populate MongoDB with Crimson Pavilion's menu.
 * Usage: node seed.js
 */
require("dotenv").config();
const mongoose = require("mongoose");
const { MenuItem } = require("./models");

const MENU_DATA = [
  // Dim Sum & Starters
  { name: "Har Gow",            cn: "蝦餃",   price: 16, desc: "Steamed crystal shrimp dumplings, hand-folded with plump Taiwanese prawns and bamboo shoots.", tag: "Chef's Pick",   category: "Dim Sum & Starters" },
  { name: "Xiao Long Bao",      cn: "小籠包",  price: 18, desc: "Shanghai soup dumplings filled with heritage pork and house-made Shaoxing wine gelatin.", tag: "Signature",      category: "Dim Sum & Starters" },
  { name: "Char Siu Bao",       cn: "叉燒包",  price: 14, desc: "Baked BBQ pork buns, glazed with maltose and honey, filled with slow-roasted ibérico pork.", tag: null,           category: "Dim Sum & Starters" },
  { name: "Dan Dan Noodles",    cn: "擔擔麵",  price: 19, desc: "Hand-pulled noodles, Sichuan chilli oil, sesame paste, crispy pork, scallion, Sichuan peppercorn.", tag: "Spicy",   category: "Dim Sum & Starters" },
  { name: "Turnip Cake",        cn: "蘿蔔糕",  price: 13, desc: "Pan-fried lo bak go with daikon, dried shrimp, and XO sauce, crisp outside and silky within.", tag: null,          category: "Dim Sum & Starters" },
  { name: "Jellyfish & Cucumber", cn: "涼拌海蜇", price: 15, desc: "Chilled marinated jellyfish, smashed cucumber, black vinegar, sesame oil, ginger, toasted seeds.", tag: "Cold Starter", category: "Dim Sum & Starters" },

  // Mains
  { name: "Peking Duck",             cn: "北京烤鴨",  price: 88, desc: "Whole duck, air-dried 48 hours, roasted to lacquered perfection. Served with mandarin pancakes, hoisin, and spring onion. Serves 2–3.", tag: "Pre-order",    category: "Mains" },
  { name: "Mapo Tofu",               cn: "麻婆豆腐",  price: 32, desc: "Silken tofu, heritage pork mince, doubanjiang, Sichuan peppercorn oil, fermented black bean.", tag: "Spicy",          category: "Mains" },
  { name: "Cantonese Steamed Bass",  cn: "清蒸石斑魚", price: 54, desc: "Whole wild-caught black bass, ginger, scallion, hot oil finish, premium soy, cilantro.", tag: "Seasonal",         category: "Mains" },
  { name: "Red-Braised Pork Belly",  cn: "紅燒肉",    price: 38, desc: "Dong Po-style Berkshire pork belly, slow-braised 4 hours in Shaoxing wine, dark soy, and rock sugar.", tag: "Chef's Pick",  category: "Mains" },
  { name: "Kung Pao Lobster",        cn: "宮保龍蝦",  price: 65, desc: "Live Maine lobster, Sichuan peppercorns, dried chilies, peanuts, Shaoxing wine sauce.", tag: "Signature",        category: "Mains" },
  { name: "Mushroom Claypot",        cn: "砂鍋菌菇",  price: 34, desc: "King trumpet, maitake, enoki, beech mushrooms, fermented tofu, ginger, scallion, oyster sauce.", tag: "Vegetarian",   category: "Mains" },

  // Rice & Noodles
  { name: "Wok-Fried Jasmine Rice",  cn: "炒飯",    price: 12, desc: "Day-old jasmine rice, wok hei finish, egg, scallion, house soy, optional char siu add-on.", tag: null,           category: "Rice & Noodles" },
  { name: "Hand-Pulled Beef Noodles",cn: "牛肉拉麵", price: 26, desc: "Lanzhou-style hand-pulled noodles, 12-hour braised beef shank, clear bone broth, chilli oil.", tag: "Chef's Pick", category: "Rice & Noodles" },
  { name: "Garlic Spinach",          cn: "蒜炒菠菜", price: 14, desc: "Wok-tossed organic spinach with fermented garlic, crispy shallots, sesame oil.", tag: "Vegetarian",           category: "Rice & Noodles" },
  { name: "Egg Tart",                cn: "蛋撻",    price: 10, desc: "Flaky pastry shell, silky steamed egg custard, lightly sweetened with vanilla bean and osmanthus.", tag: "Dessert",  category: "Rice & Noodles" },

  // Tea & Drinks
  { name: "Dragon Well Tea",      cn: "龍井茶",    price: 12, desc: "Premium Longjing green tea from Hangzhou, first harvest. Clean, grassy, with a honeyed finish.", tag: "House Tea",          category: "Tea & Drinks" },
  { name: "Lychee Martini",       cn: "荔枝馬丁尼", price: 18, desc: "Vodka, lychee liqueur, fresh lychee juice, elderflower, a hint of rose water.", tag: null,                      category: "Tea & Drinks" },
  { name: "Baijiu Old Fashioned", cn: "白酒老式",   price: 22, desc: "Sauce-aroma baijiu, rock sugar syrup, aromatic bitters, dried tangerine peel, house ice sphere.", tag: "Signature",     category: "Tea & Drinks" },
  { name: "Pu-erh & Whisky",      cn: "普洱威士忌", price: 26, desc: "Aged single malt, cold-brew Yunnan pu-erh tea, honey, smoked lemon. Served over a single rock.", tag: "Sommelier's Pick", category: "Tea & Drinks" },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅  Connected to MongoDB");

    await MenuItem.deleteMany({});
    console.log("🗑   Cleared existing menu items");

    const inserted = await MenuItem.insertMany(MENU_DATA);
    console.log(`🌱  Seeded ${inserted.length} menu items`);

    await mongoose.disconnect();
    console.log("✅  Done — database disconnected");
  } catch (err) {
    console.error("❌  Seed failed:", err);
    process.exit(1);
  }
}

seed();
