#!/usr/bin/env python3
"""Meme-targeted sources for Food + Drinks catalog IDs (exact id → sources)."""
from __future__ import annotations

# Each entry: (human meme/query label, [url fallbacks...])
MEME_SOURCES: dict[str, tuple[str, list[str]]] = {
    "chester-hot-fries-possessed-edition": (
        "Chester Cheetah mascot + Flamin' Hot / possessed snack bag",
        [
            "https://upload.wikimedia.org/wikipedia/en/9/9c/Cheetos_logo.png",
            "https://upload.wikimedia.org/wikipedia/commons/3/36/Cheetos.jpg",
        ],
    ),
    "extra-cheese-extra-please-burger": (
        "Shamone / extra cheese overload burger (literal triple cheese sells the bit)",
        [
            "https://upload.wikimedia.org/wikipedia/commons/4/4d/Cheeseburger.jpg",
            "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200&q=80",
        ],
    ),
    "stalin-mbapp-dictator-wrap": (
        "Stalin × Kylian Mbappé dictator meme (both faces — wrap listing joke)",
        [
            "COMPOSITE:stalin_mbappe",
        ],
    ),
    "vice-city-butcher-special": (
        "GTA Vice City / Miami violence era butcher meat",
        [
            "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/Miami_skyline_at_night.jpg/1280px-Miami_skyline_at_night.jpg",
            "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Grand_Theft_Auto_VI_logo.svg/1280px-Grand_Theft_Auto_VI_logo.svg.png",
        ],
    ),
    "slut-truck-meal": (
        "Nettspend / Slut Truck food-truck rapper meal",
        [
            "WIKI:Nettspend performance.png",
            "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Food_truck%2C_Portland%2C_Oregon.jpg/1280px-Food_truck%2C_Portland%2C_Oregon.jpg",
        ],
    ),
    "ebk-everybody-plate": (
        "EBK (EveryBodyKilla) Stockton street plate spread",
        [
            "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&q=80",
            "https://images.unsplash.com/photo-1544025162-d76694265947?w=1200&q=80",
        ],
    ),
    "carti-red-cup-wings": (
        "Playboi Carti red cup era + wings",
        [
            "WIKI:Playboi Carti, Clout Festival 2024 05 (cropped).jpg",
            "COMPOSITE:carti_cup_wings",
        ],
    ),
    "huss-huss-huss-locked-in-nuggets": (
        "December 3rd Huss / locked-in basketball focus + nuggets",
        [
            "https://images.pexels.com/photos/2097090/pexels-photo-2097090.jpeg?auto=compress&cs=tinysrgb&w=1200",
            "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Chicken_nuggets.jpg/1280px-Chicken_nuggets.jpg",
        ],
    ),
    "third-option-pord-sandwich": (
        "Sicnorp third option · lukewarm Pord sandwich",
        [
            "https://images.pexels.com/photos/376464/pexels-photo-376464.jpeg?auto=compress&cs=tinysrgb&w=1200",
        ],
    ),
    "sicnorp-button-tenders": (
        "Sicnorp emergency red button + tenders",
        [
            "COMPOSITE:button_tenders",
            "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Push_button.jpg/1280px-Push_button.jpg",
        ],
    ),
    "pleccative-number-fries": (
        "Pleccative number / calculator meme + fries",
        [
            "COMPOSITE:calc_fries",
        ],
    ),
    "mini-producer-w-chews": (
        "Producer tag W / win chew candy",
        [
            "https://images.pexels.com/photos/699953/pexels-photo-699953.jpeg?auto=compress&cs=tinysrgb&w=1200",
        ],
    ),
    "l-nibbles": (
        "L / loss snack nibbles meme",
        [
            "https://images.pexels.com/photos/1624485/pexels-photo-1624485.jpeg?auto=compress&cs=tinysrgb&w=1200",
        ],
    ),
    "frutiger-aero-yams": (
        "Frutiger Aero wallpaper aesthetic + yams",
        [
            "WIKI:Frutiger Aero Bubbles And Grass-Square.jpg",
            "COMPOSITE:frutiger_yams",
        ],
    ),
    "2slimey-side-profile-sub": (
        "2Slimey side-profile face meme · sub sandwich",
        [
            "https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg?auto=compress&cs=tinysrgb&w=1200",
        ],
    ),
    "yanito932-deep-fried-808s": (
        "Yanito932 distorted 808 / fried food producer meme",
        [
            "https://images.pexels.com/photos/115740/pexels-photo-115740.jpeg?auto=compress&cs=tinysrgb&w=1200",
            "https://images.pexels.com/photos/1386109/pexels-photo-1386109.jpeg?auto=compress&cs=tinysrgb&w=1200",
        ],
    ),
    "blow-your-shit-smoove-off-fiber-plate": (
        "Fiber / smooth move psyllium bit (health meme plate)",
        [
            "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1200&q=80",
        ],
    ),
    "jason-duvals-two-apples": (
        "GTA VI Jason Duval two-apples trailer beat",
        [
            "COMPOSITE:gta_apples",
            "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Grand_Theft_Auto_VI_logo.svg/1280px-Grand_Theft_Auto_VI_logo.svg.png",
        ],
    ),
    "lucia-will-appreciate-these-groceries": (
        "GTA VI Lucia groceries beat",
        [
            "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&q=80",
        ],
    ),
    "about-to-lose-my-tempura-shrimp": (
        "Emotional tempura shrimp · about-to-lose-my mind energy",
        [
            "https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Tempura_prawns.jpg/1280px-Tempura_prawns.jpg",
        ],
    ),
    "talking-john-dog-mystery-meat": (
        "Talking John dog viral clip / mystery hot dog",
        [
            "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=1200&q=80",
            "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Hot_dog_with_mustard.png/1280px-Hot_dog_with_mustard.png",
        ],
    ),
    "trian-breakfast-sandwich": (
        "Trian brand breakfast sandwich (straight food)",
        [
            "https://images.pexels.com/photos/4050388/pexels-photo-4050388.jpeg?auto=compress&cs=tinysrgb&w=1200",
        ],
    ),
    "chud-fatigue-microwave-dinner": (
        "Chud fatigue · sad microwave dinner",
        [
            "https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/TV_dinner.jpg/1280px-TV_dinner.jpg",
        ],
    ),
    "o-algo-key-shaped-nuggets": (
        "O Algo haunted key-shaped nuggets",
        [
            "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Chicken_nuggets.jpg/1280px-Chicken_nuggets.jpg",
            "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Key_Skeleton_(PSF).png/800px-Key_Skeleton_(PSF).png",
        ],
    ),
    "odyssey-9-emergency-rations": (
        "Odyssey 9 sci-fi emergency MRE rations",
        [
            "https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/MRE_package.jpg/1280px-MRE_package.jpg",
        ],
    ),
    "code-rot-yams": (
        "Code rot / decayed yams dev meme",
        [
            "https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Sweet_potatoes.jpg/1280px-Sweet_potatoes.jpg",
        ],
    ),
    "polar-bear-expired-potato-chips": (
        "Polar bear on expired chips collector meme",
        [
            "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Polar_bear_%28Ursus_maritimus%29.jpg/1280px-Polar_bear_%28Ursus_maritimus%29.jpg",
            "COMPOSITE:polar_chips",
        ],
    ),
    "i-got-so-mad-toothpaste-oreos": (
        "I got so mad · toothpaste-filled Oreo prank",
        [
            "WIKI:Stack of two oreo cookies.jpg",
            "COMPOSITE:oreo_toothpaste",
        ],
    ),
    "nickeh30-family-friendly-butcher-plate": (
        "NickEh30 Fortnite streamer · family friendly butcher plate joke",
        [
            "COMPOSITE:nickeh30_butcher",
            "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200&q=80",
        ],
    ),
    "osamason-gucci-man-meal": (
        "OsamaSon underground rapper meal spread",
        [
            "WIKI:OsamaSon, NY (cropped).jpg",
            "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200&q=80",
        ],
    ),
    "slut-truck-fountain-drink": (
        "Nettspend Slut Truck · fountain drink in hand",
        [
            "WIKI:Nettspend performance.png",
            "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=1200&q=80",
        ],
    ),
    "carti-red-cup": (
        "Playboi Carti iconic red solo cup",
        [
            "WIKI:Playboi Carti, Clout Festival 2024 05 (cropped).jpg",
            "WIKI:Solo cup.jpg",
            "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1200&q=80",
        ],
    ),
    "huss-huss-huss-energy": (
        "Huss locked-in / December 3rd energy drink bit",
        [
            "https://images.pexels.com/photos/21014/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=1200",
        ],
    ),
    "pord-temperature-water": (
        "Pord temperature · lukewarm room-temp water meme",
        [
            "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1200&q=80",
        ],
    ),
    "its-fucking-over-smoothie-theo-von": (
        "Theo Von · it's fucking over smoothie",
        [
            "WIKI:Theo Von Comedian (cropped).jpg",
            "https://images.pexels.com/photos/7932261/pexels-photo-7932261.jpeg?auto=compress&cs=tinysrgb&w=1200",
        ],
    ),
    "ebk-elite-ball-knowledge-juice": (
        "EBK elite ball knowledge · basketball IQ juice",
        [
            "https://images.pexels.com/photos/21014/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=1200",
            "https://images.unsplash.com/photo-1621506289937-a8e4df240d0e?w=1200&q=80",
        ],
    ),
    "ice-cold-cola-extra-please": (
        "Ice cold cola extra please · iced Coke",
        [
            "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/Coca-Cola_bottle.jpg/1280px-Coca-Cola_bottle.jpg",
        ],
    ),
    "early-life-crisis-lean": (
        "Early life crisis · purple double-cup lean aesthetic",
        [
            "https://images.unsplash.com/photo-1617791160505-6f00504e3519?w=1200&q=80",
        ],
    ),
    "washington-water": (
        "Washington (George) · founding father water meme",
        [
            "WIKI:George Washington Portrait (Gilbert Stuart).jpg",
            "COMPOSITE:washington_water",
        ],
    ),
    "mini-producer-w-juice": (
        "Mini producer W win juice box",
        [
            "https://images.pexels.com/photos/699953/pexels-photo-699953.jpeg?auto=compress&cs=tinysrgb&w=1200",
        ],
    ),
    "yanito932-distorted-baja-blast": (
        "Yanito932 distorted Baja Blast",
        [
            "WIKI:Mountain Dew Baja Blast Can.jpg",
            "COMPOSITE:baja_distort",
        ],
    ),
    "frutiger-aero-aquarium-water": (
        "Frutiger Aero aquarium / bliss water aesthetic",
        [
            "WIKI:Frutiger Aero Bubbles And Grass-Square.jpg",
            "WIKI:Bliss wallpaper.jpg",
        ],
    ),
    "2slimey-slush": (
        "2Slimey neon green slush",
        [
            "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=1200&q=80",
        ],
    ),
    "trian-afternoon-coffee": (
        "Trian afternoon coffee (straight latte)",
        [
            "https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/A_small_cup_of_coffee.JPG/1280px-A_small_cup_of_coffee.JPG",
        ],
    ),
    "chud-fatigue-relief-drink": (
        "Chud fatigue relief drink · gamer fuel parody",
        [
            "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Monster_Energy_drink.jpg/1280px-Monster_Energy_drink.jpg",
        ],
    ),
    "o-algo-mystery-fanta": (
        "O Algo haunted mystery Fanta",
        [
            "WIKI:Fanta Orange Glass Bottle.jpg",
        ],
    ),
    "europa-moon-water": (
        "Europa moon ice water · space ice",
        [
            "WIKI:Europa-moon.jpg",
            "https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Ice_cubes.jpg/1280px-Ice_cubes.jpg",
        ],
    ),
    "general-grant-room-temperature-cola": (
        "General Grant Ulysses S. · room temp cola meme",
        [
            "COMPOSITE:grant_cola",
        ],
    ),
    "osamason-nocturnal-energy": (
        "OsamaSon nocturnal energy drink",
        [
            "WIKI:OsamaSon, NY (cropped).jpg",
            "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Monster_Energy_drink.jpg/1280px-Monster_Energy_drink.jpg",
        ],
    ),
    "all-red-gatorade": (
        "All red Gatorade · Carti all-red everything",
        [
            "WIKI:Gatorade (14762383038) (Fruit Punch).jpg",
            "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Plastic_cups.jpg/1280px-Plastic_cups.jpg",
        ],
    ),
}