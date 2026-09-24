/* =========================================================
   CATALOG: исходные данные CS2 — официальные кейсы и их содержимое,
   ножи, перчатки, наклейки, агенты, брелки, ширпотреб.
   Формат кейса: id|Название|группа ножей|Тайное/Засекреченное/Запрещённое/Армейское
   Внутри редкости: "Оружие:Скин;Оружие:Скин"
   ========================================================= */
window.G = window.G || {};
G.RAW = {};

G.RAW.CASES = `
kilowatt|Kilowatt Case|kukri|AK-47:Inheritance;AWP:Chrome Cannon/M4A1-S:Black Lotus;Zeus x27:Olympus;USP-S:Jawbreaker/M4A4:Etch Lord;Glock-18:Block-18;Five-SeveN:Hybrid;MP7:Just Smile;Sawed-Off:Analog Input/Dual Berettas:Hideout;MAC-10:Light Box;Nova:Dark Sigil;SSG 08:Dezastre;Tec-9:Slag;UMP-45:Motorized;XM1014:Irezumi
gallery|Gallery Case|gamma|M4A1-S:Vaporwave;Glock-18:Gold Toof/AK-47:The Outsiders;P250:Epicenter;UMP-45:Neo-Noir/Desert Eagle:Calligraffiti;R8 Revolver:Tango;MAC-10:Saibā Oni;SSG 08:Rapid Transit;P90:Randy Rush/M4A4:Turbulence;AUG:Luxe Trim;Dual Berettas:Hydro Strike;M249:Hypnosis;SCAR-20:Trail Blazer;MP5-SD:Statics;USP-S:27
revolution|Revolution Case|gloves|M4A4:Temukau;AK-47:Head Shot/AWP:Duality;UMP-45:Wild Child;P2000:Wicked Sick/M4A1-S:Emphorosaur-S;Glock-18:Umbral Rabbit;MAC-10:Sakkaku;P90:Neoqueen;R8 Revolver:Banana Cannon/MP9:Featherweight;SG 553:Cyberforce;Tec-9:Rebel;SCAR-20:Fragments;MP5-SD:Liquidation;P250:Re.built;MAG-7:Insomnia
recoil|Recoil Case|gloves|AWP:Chromatic Aberration;USP-S:Printstream/AK-47:Ice Coaled;Sawed-Off:Kiss♥Love;P250:Visions/Dual Berettas:Flora Carnivora;R8 Revolver:Crazy 8;M249:Downtown;SG 553:Dragon Tech;P90:Vent Rush/Glock-18:Winterized;FAMAS:Meow 36;Galil AR:Destroyer;M4A4:Poly Mag;MAC-10:Monkeyflage;Negev:Drop Me;UMP-45:Roadblock
dreams|Dreams & Nightmares Case|gamma|AK-47:Nightwish;MP9:Starlight Protector/Dual Berettas:Melondrama;FAMAS:Rapid Eye Movement;MP7:Abyssal Apparition/USP-S:Ticket to Hell;XM1014:Zombie Offensive;G3SG1:Dream Glade;PP-Bizon:Space Cat;M4A1-S:Night Terror/Five-SeveN:Scrawl;MAC-10:Ensnared;MAG-7:Foresight;MP5-SD:Necro Jr.;P2000:Lifted Spirits;SCAR-20:Poultrygeist;Sawed-Off:Spirit Board
riptide|Operation Riptide Case|gamma|Desert Eagle:Ocean Drive;AK-47:Leet Museo/Glock-18:Snack Attack;SSG 08:Turbo Peek;MAC-10:Toybox/M4A4:Spider Lily;USP-S:Black Lotus;FAMAS:ZX Spectron;MP7:Guerrilla;XM1014:Watchdog/AUG:Plague;Dual Berettas:Tread;G3SG1:Keeping Tabs;MP9:Mount Fuji;PP-Bizon:Lumen;MAG-7:BI83 Spectrum;Five-SeveN:Boost Protocol
snakebite|Snakebite Case|gloves|M4A4:In Living Color;USP-S:The Traitor/XM1014:XOXO;Galil AR:Chromatic Aberration;MP9:Food Chain/AK-47:Slate;Desert Eagle:Trigger Discipline;MAC-10:Button Masher;P250:Cyber Shell;Negev:dev_texture/SG 553:Heavy Metal;CZ75-Auto:Circaetus;UMP-45:Oscillator;R8 Revolver:Junk Yard;Nova:Windblown;Glock-18:Clear Polymer;M249:O.S.I.P.R.
fang|Operation Broken Fang Case|gloves|M4A1-S:Printstream;Glock-18:Neo-Noir/Five-SeveN:Fairy Tale;M4A4:Cyber Security;USP-S:Monster Mashup/AWP:Exoskeleton;Dual Berettas:Dezastre;UMP-45:Gold Bismuth;Galil AR:Vandal;Nova:Clear Polymer/CZ75-Auto:Vendetta;P90:Cocoa Rampage;G3SG1:Digital Mesh;M249:Deep Relief;MP5-SD:Condition Zero;P250:Contaminant;SSG 08:Parallax
fracture|Fracture Case|fracture|Desert Eagle:Printstream;AK-47:Legion of Anubis/Glock-18:Vogue;M4A4:Tooth Fairy;XM1014:Entombed/Galil AR:Connexion;MP5-SD:Kitbash;MAG-7:Monster Call;Tec-9:Brother;MAC-10:Allure/Negev:Ultralight;P2000:Gnarled;SG 553:Ol' Rusty;SSG 08:Mainframe 001;P250:Cassette;P90:Freight;PP-Bizon:Runic
prisma2|Prisma 2 Case|chroma|M4A1-S:Player Two;Glock-18:Bullet Queen/MAC-10:Disco Tech;MAG-7:Justice;AWP:Capillary/SG 553:Darkwing;Sawed-Off:Apocalypto;SCAR-20:Enforcer;R8 Revolver:Bone Forged;Desert Eagle:Blue Ply/AUG:Tom Cat;CZ75-Auto:Distressed;Negev:Prototype;P2000:Acid Etched;SSG 08:Fever Dream;P250:Contaminant;MP5-SD:Desert Strike
cs20|CS20 Case|cs20|AWP:Wildfire;FAMAS:Commemoration/MP9:Hydra;AUG:Death by Puppy;P90:Nostalgia/MP5-SD:Agent;UMP-45:Plastique;Five-SeveN:Buddy;P250:Inferno;Glock-18:Sacrifice;M249:Aztec/Dual Berettas:Elite 1.6;Tec-9:Flash Out;SCAR-20:Assault;MAG-7:Popdog;MAC-10:Classic Crate;Desert Eagle:Bronze Deco
shattered|Shattered Web Case|fracture|AWP:Containment Breach;MAC-10:Stalker/SSG 08:Bloodshot;SG 553:Colony IV;Tec-9:Decimator/AK-47:Rat Rod;AUG:Arctic Wolf;MP7:Neon Ply;P2000:Obsidian;PP-Bizon:Embargo/Dual Berettas:Balance;G3SG1:Black Sand;M249:Warbird;MP5-SD:Acid Wash;Nova:Plume;R8 Revolver:Memento;SCAR-20:Torn
prisma|Prisma Case|chroma|M4A4:The Emperor;Five-SeveN:Angry Mob/AUG:Momentum;XM1014:Incinegator;R8 Revolver:Skull Crusher/AWP:Atheris;Desert Eagle:Light Rail;Tec-9:Bamboozle;MP5-SD:Gauss;UMP-45:Moonrise/FAMAS:Crypsis;AK-47:Uncharted;MAC-10:Whitefish;Galil AR:Akoben;MP7:Mischief;P250:Verdigris;P90:Off World
danger|Danger Zone Case|horizon|AK-47:Asiimov;AWP:Neo-Noir/Desert Eagle:Mecha Industries;UMP-45:Momentum;MP5-SD:Phosphor/USP-S:Flashback;P250:Nevermore;Galil AR:Signal;G3SG1:Scavenger;MAC-10:Pipe Down/Glock-18:Oxide Blaze;Nova:Wood Fired;M4A4:Magnesium;Sawed-Off:Black Sand;SG 553:Danger Close;Tec-9:Fubar;MP9:Modest Threat
horizon|Horizon Case|horizon|AK-47:Neon Revolution;Desert Eagle:Code Red/M4A1-S:Nightmare;Sawed-Off:Devourer;FAMAS:Eye of Athena/AWP:PAW;CZ75-Auto:Eco;G3SG1:High Seas;Nova:Toy Soldier;R8 Revolver:Survivalist/AUG:Amber Slipstream;Dual Berettas:Shred;Glock-18:Warhawk;MP9:Capillary;P90:Traction;Tec-9:Snek-9;MP7:Powercore
clutch|Clutch Case|gloves|M4A4:Neo-Noir;MP7:Bloodsport/USP-S:Cortex;AWP:Mortis;AUG:Stymphalian/Glock-18:Moonrise;MAG-7:SWAG-7;Negev:Lionfish;Nova:Wild Six;UMP-45:Arctic Wolf/PP-Bizon:Night Riot;Five-SeveN:Flame Test;MP9:Black Sand;P2000:Urban Hazard;R8 Revolver:Grip;SG 553:Aloha;XM1014:Oxide Blaze
spectrum2|Spectrum 2 Case|chroma|AK-47:The Empress;P250:See Ya Later/R8 Revolver:Llama Cannon;M4A1-S:Leaded Glass;PP-Bizon:High Roller/CZ75-Auto:Tacticat;MP9:Goo;SG 553:Phantom;UMP-45:Exposure;XM1014:Ziggy/AUG:Triqua;G3SG1:Hunter;Glock-18:Off World;MAC-10:Oceanic;Tec-9:Cracked Opal;SCAR-20:Jungle Slipstream;Sawed-Off:Morris
hydra|Operation Hydra Case|gloves|AWP:Oni Taiji;Five-SeveN:Hyper Beast/Galil AR:Sugar Rush;M4A4:Hellfire;Dual Berettas:Cobra Strike/M4A1-S:Briefing;SSG 08:Death's Head;Tec-9:Cut Out;UMP-45:Metal Flowers;P2000:Woodsman/FAMAS:Macabre;MAC-10:Aloha;MAG-7:Hard Water;P250:Red Rock;USP-S:Blueprint;AK-47:Orbit Mk01;P90:Death Grip
spectrum|Spectrum Case|chroma|AK-47:Bloodsport;USP-S:Neo-Noir/M4A1-S:Decimator;AWP:Fever Dream;CZ75-Auto:Xiangliu/Galil AR:Crimson Tsunami;XM1014:Seasons;MAC-10:Last Dive;UMP-45:Scaffold;M249:Emerald Poison Dart/Desert Eagle:Oxide Blaze;Five-SeveN:Capillary;MP7:Akoben;P250:Ripple;Sawed-Off:Zander;PP-Bizon:Jungle Slipstream;SCAR-20:Blueprint
glove|Glove Case|gloves|SSG 08:Dragonfire;M4A4:Buzz Kill/P90:Shallow Grave;FAMAS:Mecha Industries;Sawed-Off:Wasteland Princess/Dual Berettas:Royal Consorts;G3SG1:Stinger;M4A1-S:Flashback;Nova:Gila;USP-S:Cyrex/CZ75-Auto:Polymer;Glock-18:Ironwork;MP7:Cirrus;MP9:Sand Scale;MAG-7:Sonar;P2000:Turf;Galil AR:Black Sand
gamma2|Gamma 2 Case|gamma|AK-47:Neon Revolution;FAMAS:Roll Cage/Tec-9:Fuel Injector;MP9:Airlock;AUG:Syd Mead/Desert Eagle:Directive;Glock-18:Weasel;SCAR-20:Powercore;SG 553:Triarch;MAG-7:Petroglyph/CZ75-Auto:Imprint;Five-SeveN:Scumbria;G3SG1:Ventilator;Negev:Dazzle;P90:Grim;UMP-45:Briefing;XM1014:Slipstream
gamma|Gamma Case|gamma|M4A1-S:Mecha Industries;Glock-18:Wasteland Rebel/SCAR-20:Bloodsport;M4A4:Desolate Space;P2000:Imperial Dragon/AWP:Phobos;R8 Revolver:Reboot;SG 553:Aerial;Sawed-Off:Limelight;P90:Chopper/Five-SeveN:Violent Daimyo;MAC-10:Carnivore;Nova:Exo;P250:Iron Clad;PP-Bizon:Harvester;Tec-9:Ice Cap;AUG:Aristocrat
chroma3|Chroma 3 Case|chroma|M4A1-S:Chantico's Fire;PP-Bizon:Judgement of Anubis/AUG:Fleet Flock;P250:Asiimov;UMP-45:Primal Saber/CZ75-Auto:Red Astor;Galil AR:Firefight;SSG 08:Ghost Crusader;Tec-9:Re-Entry;XM1014:Black Tie/Dual Berettas:Ventilators;G3SG1:Orange Crash;M249:Spectre;MP9:Bioleak;P2000:Oceanic;Sawed-Off:Fubar;SG 553:Atlas
wildfire|Operation Wildfire Case|bowie|AK-47:Fuel Injector;M4A4:The Battlestar/AWP:Elite Build;Desert Eagle:Kumicho Dragon;Nova:Hyper Beast/MAG-7:Praetorian;FAMAS:Valence;Five-SeveN:Triumvirate;Glock-18:Royal Legion;MP7:Impire;PP-Bizon:Photic Zone/Dual Berettas:Cartel;MAC-10:Lapis Gator;SSG 08:Necropos;Tec-9:Jambiya;USP-S:Lead Conduit
revolver|Revolver Case|orig|R8 Revolver:Fade;M4A4:Royal Paladin/AK-47:Point Disarray;G3SG1:The Executioner;P90:Shapewood/Negev:Power Loader;SG 553:Tiger Moth;Tec-9:Avalanche;XM1014:Teclu Burner;Five-SeveN:Retrobution/AUG:Ricochet;Desert Eagle:Corinthian;P2000:Imperial;Sawed-Off:Yorick;SCAR-20:Outbreak;PP-Bizon:Fuel Rod;R8 Revolver:Crimson Web
shadow|Shadow Case|shadow|USP-S:Kill Confirmed;M4A1-S:Golden Coil/AK-47:Frontside Misty;G3SG1:Flux;SSG 08:Big Iron/Galil AR:Stone Cold;M249:Nebula Crusader;MAC-10:Rangeen;P250:Wingshot/Dual Berettas:Dualing Dragons;FAMAS:Survivor Z;Glock-18:Wraiths;MAG-7:Cobalt Core;MP7:Special Delivery;XM1014:Scumbria;SCAR-20:Green Marine
falchion|Falchion Case|falchion|AWP:Hyper Beast;AK-47:Aquamarine Revenge/SG 553:Cyrex;MP7:Nemesis;CZ75-Auto:Yellow Jacket/M4A4:Evil Daimyo;MP9:Ruby Poison Dart;Negev:Loudmouth;P2000:Handgun/Glock-18:Bunsen Burner;Nova:Ranger;P90:Elite Build;UMP-45:Riot;USP-S:Torque;FAMAS:Neural Net
chroma2|Chroma 2 Case|chroma|M4A1-S:Hyper Beast;MAC-10:Neon Rider/Galil AR:Eco;FAMAS:Djinn;Five-SeveN:Monkey Business/AWP:Worm God;MAG-7:Heat;CZ75-Auto:Pole Position;UMP-45:Grand Prix/AK-47:Elite Build;MP7:Armor Core;Desert Eagle:Bronze Deco;P250:Valence;Negev:Man-o'-war;Sawed-Off:Origami
chroma|Chroma Case|chroma|AWP:Man-o'-war;Galil AR:Chatterbox/AK-47:Cartel;M4A4:Dragon King;P250:Muertos/Dual Berettas:Urban Shock;Desert Eagle:Naga;MAC-10:Malachite;Sawed-Off:Serenity/Glock-18:Catacombs;M249:System Lock;MP9:Deadly Poison;SCAR-20:Grotto;XM1014:Quicksilver
vanguard|Operation Vanguard Case|orig|AK-47:Wasteland Rebel;P2000:Fire Elemental/SCAR-20:Cardiac;XM1014:Tranquility;P250:Cartel/M4A1-S:Basilisk;M4A4:Griffin;Sawed-Off:Highwayman;Glock-18:Grinder/MAG-7:Firestarter;MP9:Dart;Five-SeveN:Urban Hazard;UMP-45:Delusion;G3SG1:Murky
esports2014|eSports 2014 Summer Case|orig|AK-47:Jaguar;M4A4:Bullet Rain/AWP:Corticera;Desert Eagle:Crimson Web;AUG:Bengal Tiger/P90:Virus;MP7:Ocean Foam;Nova:Bloomstick;USP-S:Blood Tiger;CZ75-Auto:Hexane/SSG 08:Dark Water;MAC-10:Ultraviolet;Negev:Bratatat;XM1014:Red Python;PP-Bizon:Blue Streak;Glock-18:Steel Disruption
huntsman|Huntsman Weapon Case|huntsman|AK-47:Vulcan;M4A4:Desert-Strike/M4A1-S:Atomic Alloy;SCAR-20:Cyrex;USP-S:Caiman/MAC-10:Tatter;XM1014:Heaven Guard;AUG:Torque;PP-Bizon:Antique/CZ75-Auto:Twist;P90:Module;Galil AR:Kami;Tec-9:Isaac;SSG 08:Slashed;P2000:Pulse
breakout|Operation Breakout Weapon Case|butterfly|M4A1-S:Cyrex;P90:Asiimov/Desert Eagle:Conspiracy;Five-SeveN:Fowl Play;Glock-18:Water Elemental/Nova:Koi;P250:Supernova;PP-Bizon:Osiris;CZ75-Auto:Tigris/MP7:Urban Hazard;Negev:Desert-Strike;P2000:Ivory;SSG 08:Abyss;UMP-45:Labyrinth
phoenix|Operation Phoenix Weapon Case|orig|AWP:Asiimov;AUG:Chameleon/P90:Trigon;Nova:Antique;AK-47:Redline/MAC-10:Heat;SG 553:Pulse;FAMAS:Sergeant;USP-S:Guardian/Negev:Terrain;UMP-45:Corporal;Tec-9:Sandstorm;MAG-7:Heaven Guard
winter|Winter Offensive Weapon Case|orig|M4A4:Asiimov;Sawed-Off:The Kraken/AWP:Redline;M4A1-S:Guardian;P250:Mehndi/Nova:Rising Skull;Dual Berettas:Marina;Five-SeveN:Kami;PP-Bizon:Cobalt Halftone/Galil AR:Sandstorm;M249:Magma;MP9:Rose Iron;Tec-9:Titanium Bit;FAMAS:Pulse
esports2013|eSports 2013 Case|orig|P90:Death by Kitty/AWP:BOOM;AK-47:Red Laminate/Galil AR:Orange DDPAT;P250:Splash;Sawed-Off:Orange DDPAT/M4A4:Faded Zebra;MAG-7:Memento;FAMAS:Doomkitty
bravo|Operation Bravo Case|orig|AK-47:Fire Serpent;Desert Eagle:Golden Koi/P90:Emerald Dragon;AWP:Graphite;P2000:Ocean Foam/USP-S:Overgrowth;M4A1-S:Bright Water;M4A4:Zirka;MAC-10:Graven/Dual Berettas:Black Limba;SG 553:Wave Spray;Galil AR:Shattered;G3SG1:Demeter;Nova:Tempest;UMP-45:Bone Pile
weapon3|CS:GO Weapon Case 3|orig|CZ75-Auto:Victoria/P250:Undertow;CZ75-Auto:The Fuschia Is Now/Desert Eagle:Heirloom;Five-SeveN:Copper Galaxy;CZ75-Auto:Tread Plate/Glock-18:Blue Fissure;USP-S:Stainless;P2000:Red FragCam;Dual Berettas:Panther;CZ75-Auto:Crimson Web
weapon2|CS:GO Weapon Case 2|orig|SSG 08:Blood in the Water/P90:Cold Blooded;USP-S:Serum/Five-SeveN:Case Hardened;MP9:Hypnotic;Dual Berettas:Hemoglobin/Tec-9:Blue Titanium;M4A1-S:Blood Tiger;FAMAS:Hexane;P250:Hive;SCAR-20:Crimson Web
weapon1|CS:GO Weapon Case|orig|AWP:Lightning Strike/AK-47:Case Hardened;Desert Eagle:Hypnotic/Glock-18:Dragon Tattoo;M4A1-S:Dark Water;USP-S:Dark Water/SG 553:Ultraviolet;AUG:Wings;MP7:Skulls
`;

/* Тип (архетип модели) по названию оружия */
G.RAW.WEAPON_ARCH = {
  'AK-47': 'ak', 'M4A4': 'm4', 'M4A1-S': 'm4s', 'AWP': 'awp', 'SSG 08': 'ssg', 'G3SG1': 'auto', 'SCAR-20': 'auto',
  'Galil AR': 'ak', 'FAMAS': 'famas', 'AUG': 'aug', 'SG 553': 'aug',
  'Desert Eagle': 'deagle', 'R8 Revolver': 'revolver', 'Glock-18': 'pistol', 'USP-S': 'usp', 'P2000': 'pistol', 'P250': 'pistol',
  'Five-SeveN': 'pistol', 'Tec-9': 'tec9', 'CZ75-Auto': 'pistol', 'Dual Berettas': 'duals', 'Zeus x27': 'zeus',
  'MP9': 'smg', 'MAC-10': 'mac10', 'MP7': 'smg', 'MP5-SD': 'smg', 'UMP-45': 'ump', 'P90': 'p90', 'PP-Bizon': 'bizon',
  'Nova': 'shotgun', 'XM1014': 'shotgun', 'MAG-7': 'mag7', 'Sawed-Off': 'sawed', 'M249': 'mg', 'Negev': 'mg'
};
G.RAW.WEAPON_POP = {
  'AK-47': 2.2, 'AWP': 2.4, 'M4A4': 1.7, 'M4A1-S': 1.7, 'Desert Eagle': 1.5, 'USP-S': 1.4, 'Glock-18': 1.3,
  'P250': 0.8, 'Five-SeveN': 0.8, 'Tec-9': 0.7, 'CZ75-Auto': 0.7, 'P2000': 0.8, 'Dual Berettas': 0.6, 'R8 Revolver': 0.6,
  'FAMAS': 0.8, 'Galil AR': 0.8, 'AUG': 0.8, 'SG 553': 0.7, 'SSG 08': 0.9, 'G3SG1': 0.5, 'SCAR-20': 0.5,
  'MP9': 0.7, 'MAC-10': 0.8, 'MP7': 0.7, 'MP5-SD': 0.7, 'UMP-45': 0.7, 'P90': 0.9, 'PP-Bizon': 0.5,
  'Nova': 0.5, 'XM1014': 0.6, 'MAG-7': 0.5, 'Sawed-Off': 0.5, 'M249': 0.4, 'Negev': 0.4, 'Zeus x27': 1.0
};
/* Особо дорогие скины (множитель к цене) */
G.RAW.FAMOUS = {
  'AK-47 | Fire Serpent': 6, 'AWP | Asiimov': 3, 'AWP | Lightning Strike': 3, 'AK-47 | Case Hardened': 3, 'M4A4 | Asiimov': 3,
  'AK-47 | Vulcan': 3, 'AWP | Hyper Beast': 2, 'Desert Eagle | Printstream': 2.5, 'M4A1-S | Printstream': 2.5,
  'USP-S | Kill Confirmed': 2.5, 'AK-47 | Asiimov': 2, 'AWP | Containment Breach': 2, 'Glock-18 | Fade': 3,
  'M4A1-S | Golden Coil': 2, 'AWP | Graphite': 2.5, 'Desert Eagle | Golden Koi': 2, 'M4A4 | The Emperor': 1.6,
  'AWP | Wildfire': 1.8, 'AK-47 | The Empress': 1.8, 'AWP | Oni Taiji': 2, 'R8 Revolver | Fade': 1.6,
  'P90 | Death by Kitty': 2.5, 'AWP | BOOM': 2.5, 'Sawed-Off | The Kraken': 1.5, 'AK-47 | Redline': 1.6
};

/* Ножи: группы (как в кейсах) */
G.RAW.KNIFE_FINISH = {
  classic: ['Vanilla', 'Fade', 'Slaughter', 'Crimson Web', 'Case Hardened', 'Blue Steel', 'Night', 'Forest DDPAT', 'Safari Mesh', 'Boreal Forest', 'Stained', 'Scorched', 'Urban Masked'],
  chroma: ['Doppler', 'Marble Fade', 'Tiger Tooth', 'Damascus Steel', 'Ultraviolet', 'Rust Coat'],
  gamma: ['Gamma Doppler', 'Lore', 'Autotronic', 'Black Laminate', 'Bright Water', 'Freehand']
};
G.RAW.KNIFE_TYPES = {
  'Bayonet': ['bayonet', 1.4], 'Flip Knife': ['flip', 1.0], 'Gut Knife': ['gut', 0.6], 'Karambit': ['karambit', 2.3],
  'M9 Bayonet': ['bayonet', 1.9], 'Huntsman Knife': ['bowie', 0.9], 'Falchion Knife': ['falchion', 0.8], 'Bowie Knife': ['bowie', 0.8],
  'Butterfly Knife': ['butterfly', 2.3], 'Shadow Daggers': ['daggers', 0.5], 'Navaja Knife': ['flip', 0.5], 'Stiletto Knife': ['stiletto', 1.2],
  'Talon Knife': ['karambit', 1.6], 'Ursus Knife': ['bowie', 0.9], 'Classic Knife': ['classic', 1.1], 'Paracord Knife': ['classic', 0.8],
  'Survival Knife': ['bowie', 0.7], 'Nomad Knife': ['flip', 0.9], 'Skeleton Knife': ['classic', 1.5], 'Kukri Knife': ['kukri', 1.0]
};
G.RAW.KNIFE_GROUPS = {
  orig: [['Bayonet', 'Flip Knife', 'Gut Knife', 'Karambit', 'M9 Bayonet'], ['classic']],
  chroma: [['Bayonet', 'Flip Knife', 'Gut Knife', 'Karambit', 'M9 Bayonet'], ['chroma']],
  gamma: [['Bayonet', 'Flip Knife', 'Gut Knife', 'Karambit', 'M9 Bayonet'], ['gamma']],
  huntsman: [['Huntsman Knife'], ['classic']],
  falchion: [['Falchion Knife'], ['classic']],
  shadow: [['Shadow Daggers'], ['classic']],
  butterfly: [['Butterfly Knife'], ['classic']],
  bowie: [['Bowie Knife'], ['classic']],
  horizon: [['Navaja Knife', 'Stiletto Knife', 'Talon Knife', 'Ursus Knife'], ['classic', 'chroma']],
  fracture: [['Skeleton Knife', 'Nomad Knife', 'Survival Knife', 'Paracord Knife'], ['classic']],
  cs20: [['Classic Knife'], ['classic']],
  kukri: [['Kukri Knife'], ['classic']]
};
G.RAW.FINISH_POP = {
  'Vanilla': 1.1, 'Fade': 1.8, 'Slaughter': 1.3, 'Crimson Web': 1.3, 'Case Hardened': 1.2, 'Blue Steel': 0.9, 'Night': 0.8,
  'Forest DDPAT': 0.55, 'Safari Mesh': 0.5, 'Boreal Forest': 0.55, 'Stained': 0.7, 'Scorched': 0.55, 'Urban Masked': 0.6,
  'Doppler': 1.6, 'Marble Fade': 1.6, 'Tiger Tooth': 1.4, 'Damascus Steel': 0.9, 'Ultraviolet': 0.9, 'Rust Coat': 0.6,
  'Gamma Doppler': 1.8, 'Lore': 1.7, 'Autotronic': 1.2, 'Black Laminate': 0.9, 'Bright Water': 0.8, 'Freehand': 0.8
};

/* Перчатки */
G.RAW.GLOVES = {
  'Sport Gloves': ["Pandora's Box", 'Hedge Maze', 'Superconductor', 'Vice', 'Amphibious', 'Omega', 'Arid', 'Bronze Morph', 'Slingshot', 'Big Game', 'Scarlet Shamagh', 'Nocts'],
  'Driver Gloves': ['Crimson Weave', 'King Snake', 'Imperial Plaid', 'Overtake', 'Lunar Weave', 'Diamondback', 'Racing Green', 'Convoy', 'Snow Leopard', 'Black Tie', 'Queen Jaguar', 'Rezan the Red'],
  'Specialist Gloves': ['Crimson Kimono', 'Emerald Web', 'Fade', 'Mogul', 'Foundation', 'Forest DDPAT', 'Buckshot', 'Crimson Web', 'Marble Fade', 'Tiger Strike', 'Field Agent', 'Lt. Commander'],
  'Moto Gloves': ['Spearmint', 'Cool Mint', 'POW!', 'Polygon', 'Turtle', 'Eclipse', 'Transport', 'Boom!', 'Blood Pressure', 'Finish Line', 'Smoke Out', '3rd Commando Company'],
  'Hand Wraps': ['Cobalt Skulls', 'Slaughter', 'Leather', 'Badlands', 'Overprint', 'Duct Tape', 'Arboreal', 'Spruce DDPAT', 'CAUTION!', 'Giraffe', 'Constrictor', 'Desert Shamagh'],
  'Hydra Gloves': ['Case Hardened', 'Emerald', 'Rattler', 'Mangrove'],
  'Broken Fang Gloves': ['Jade', 'Yellow-banded', 'Needle Point', 'Unhinged'],
  'Bloodhound Gloves': ['Charred', 'Snakebite', 'Bronzed', 'Guerrilla']
};
G.RAW.GLOVE_POP = { 'Sport Gloves': 1.8, 'Specialist Gloves': 1.4, 'Driver Gloves': 1.1, 'Moto Gloves': 1.1, 'Hand Wraps': 0.9, 'Hydra Gloves': 0.8, 'Broken Fang Gloves': 0.8, 'Bloodhound Gloves': 0.9 };

/* Ширпотреб (белые) и промышленное качество (голубые) */
G.RAW.CONSUMER = 'P250:Sand Dune;Nova:Predator;MAG-7:Sand Dune;SCAR-20:Sand Mesh;G3SG1:Desert Storm;PP-Bizon:Sand Dashed;Negev:Army Sheen;SSG 08:Sand Dune;MP9:Sand Dashed;Tec-9:Army Mesh;Galil AR:Sage Spray;AUG:Contractor;UMP-45:Urban DDPAT;M249:Gator Mesh;P90:Sand Spray;Nova:Sand Dune;Sawed-Off:Sage Spray;XM1014:Blue Spruce;MP7:Forest DDPAT;Five-SeveN:Forest Night;Glock-18:Groundwater;USP-S:Forest Leaves;P2000:Grassland;Dual Berettas:Contractor;CZ75-Auto:Army Sheen;FAMAS:Colony;AWP:Safari Mesh;AK-47:Safari Mesh;M4A4:Urban DDPAT;Desert Eagle:Mudder';
G.RAW.INDUSTRIAL = 'MAC-10:Candy Apple;Glock-18:Night;P250:Boreal Forest;Nova:Polar Mesh;UMP-45:Carbon Fiber;MP9:Storm;SSG 08:Mayan Dreams;AUG:Storm;Galil AR:Winter Forest;FAMAS:Cyanospatter;M4A4:Jungle Tiger;AWP:Snake Camo;AK-47:Jungle Spray;Desert Eagle:Night;USP-S:Night Ops;P2000:Granite Marbleized;Five-SeveN:Candy Apple;Tec-9:Tornado;MP7:Olive Plaid;P90:Storm;SG 553:Waves Perforated;XM1014:Grassland;M4A1-S:Boreal Forest;CZ75-Auto:Crimson Web;Dual Berettas:Stained';

/* Наклейки, агенты, брелки (редкость: m=армейское/высшая, r=запрещённое/примечательная, c=засекреченное/экзотич., v=тайное/экстраорд.) */
G.RAW.STICKERS = 'Crown (Foil):v;Howling Dawn:v;Headhunter (Foil):c;Flammable (Foil):c;Natus Vincere (Holo):c;Team Spirit (Holo):c;Vitality (Holo):c;FaZe Clan (Holo):r;G2 Esports (Holo):r;Virtus.Pro (Holo):r;Astralis (Holo):r;Cloud9 (Holo):r;Natus Vincere:m;Team Spirit:m;Vitality:m;FaZe Clan:m;G2 Esports:m;MOUZ:m;Heroic:m;Eternal Fire:m;Bish, Bash, Bosh:m;Chabo:m;Blood Boiler:r;Drug War Veteran:m;Nelu the Bear:m;Winona:m;Hello AWP:m;Hello AK-47:m;Stupid Banana (Foil):c;Bomb Code:r';
G.RAW.AGENTS = "Sir Bloody Miami Darryl | The Professionals:v;Special Agent Ava | FBI:v;Cmdr. Mae 'Dead Cold' Jamison | SWAT:v;The Elite Mr. Muhlik | Elite Crew:v;Number K | The Professionals:c;'The Doctor' Romanov | Sabre:c;Lt. Commander Ricksaw | NSWC SEAL:c;Vypa Sista of the Revolution | Guerrilla Warfare:c;3rd Commando Company | KSK:r;Rezan The Ready | Sabre:r;Chef d'Escadron Rouchard | Gendarmerie Nationale:r;Crasswater The Forgotten | Guerrilla Warfare:c;Dragomir | Sabre:r;Blackwolf | Sabre:r;Operator | FBI SWAT:m;Enforcer | Phoenix:m;Soldier | Phoenix:m;Ground Rebel | Elite Crew:m;Markus Delrow | FBI HRT:r;Michael Syfers | FBI Sniper:c";
G.RAW.CHARMS = "Hot Howl:v;Baby Karat T:v;Baby Karat CT:c;Semi-Precious:c;Titeenium AWP:c;Die-cast AK:r;Lil' Squirt:r;Hot Wurst:r;Lil' Cap Gun:r;Pinch O' Salt:m;Lil' Teacup:m;Whittle Knife:m;Lil' Crass:m;Lil' Sandy:m;That's Bananas:m;Lil' Whiskers:r;Big Kev:c;Lil' Monster:m;Glamour Shot:r;Lil' Squatch:m";

/* v4: дополнительная косметика */
G.RAW.MUSIC = "Daniel Sadowski — Crimson Assault:r;Noisia — Sharpened:r;Robert Allaire — Insurgency:r;Sean Murray — A*D*8:r;Feed Me — High Noon:r;Dren — Death's Head Demolition:r;Austin Wintory — Desert Fire:r;Sasha — LNOE:r;Skog — Metal:r;Matt Lange — IsoRhythm:r;Mateo Messina — For No Mankind:r;Damjan Mravunac — The Talos Principle:r;Kelly Bailey — Hazardous Environments:c;Hotline Miami — Various Artists:c;Beartooth — Disgusting:c;Scarlxrd — King, Scar:c;Sarah Schachner — KOLIBRI:c;Neck Deep — Life's Not Out To Get You:c;The Verkkars — EZ4ENCE:v;Amon Tobin — All For Dust:c;Mord Fustang — Diamonds:c;Ki:Theory — MOLOTOV:c;Troels Folmann — Uber Blasto Phone:r;Midnight Riders — All I Want for Christmas:v";
G.RAW.PATCHES = "Bayonet Frog:m;Crazy Banana:m;Easy Peasy:m;Howl:v;Longevity:m;Rage:r;Hard Carry:r;Vigilance:m;Aces High:r;Dragon:c;Wildfire:c;Welcome to the Clutch:r;Metal Skull:r;Chicken Lover:m;Bloodhound:c;Dust II:m;Nuke:m;Inferno:m;Mirage:m;Anubis:r";
G.RAW.TEAM_PATCHES = "Natus Vincere:c;Team Vitality:c;FaZe Clan:r;G2 Esports:r;Team Spirit:c;MOUZ:r;Heroic:m;Cloud9:r;Complexity:m;Astralis:r;ENCE:m;Fnatic:m;Ninjas in Pyjamas:r;Virtus.pro:r;Eternal Fire:m;The MongolZ:m";
G.RAW.PINS = "Dust II:m;Guardian:r;Tactics:m;Howl:v;Nuke:m;Inferno:r;Mirage:m;Cobblestone:r;Bravo:m;Phoenix:r;Victory:c;Valeria Phoenix:c;Canals:m;Chroma:m;Easy Peasy:m;Guardian Elite:c;Welcome to the Clutch:r;Aces High:c;Hydra:c;Death Sentence:v;Brigadier General:c";
G.RAW.GRAFFITI = "Popdog:m;GGWP:m;EZ:m;Clutch King:r;Rage Mode:r;Nice Shot:m;Worry:m;Toasted:m;Headshot:r;Ace:c;Bomb Planted:m;Noob:m;Eco Rush:m;Chicken:r;Dragon:c;Ninja:r;Crown:v;Karambit:c";
