// The menu the app starts with. Once the admin saves a change, the saved copy in Vercel Blob is used instead.
// d: v veg, e egg, n non-veg. k/p/c = kcal / protein g / carbs g. img = file name in public/img (without .webp).
export const DEFAULT_MENU = {
  phone: "+918147434443",
  sections: [
    {"id":"power-bowls","layer":"Signature","name":"Root Fuel power bowls","note":"Quinoa + brown rice base · 40 g protein","items":[
      {"id":"power-bowls-0","n":"Soya power bowl","pr":279,"d":"v","p":40,"img":"gA2"},
      {"id":"power-bowls-1","n":"Egg chicken bowl","pr":299,"d":"n","p":40,"img":"gA3"},
      {"id":"power-bowls-2","n":"Chicken monster bowl","pr":319,"d":"n","p":40,"img":"monster"},
      {"id":"power-bowls-3","n":"Paneer power bowl","pr":329,"d":"v","p":40,"img":"paneerbowl"}
    ]},
    {"id":"smoothie-bowls","layer":"Signature","name":"Smoothie bowls","items":[
      {"id":"smoothie-bowls-0","n":"Dragon fruit super bowl","pr":189,"d":"v","k":500,"p":11,"c":70,"img":"dragon","x":"Dragon fruit and banana base, topped with granola, fresh berries, coconut flakes and chia seeds."},
      {"id":"smoothie-bowls-1","n":"Peanut banana bowl","pr":210,"d":"v","k":550,"p":13,"c":60,"x":"Banana smoothie blended with peanut butter, topped with banana slices, oats, granola and chia seeds.","img":"gA4"},
      {"id":"smoothie-bowls-2","n":"Avocado bliss smoothie bowl","pr":265,"d":"v","k":550,"p":8,"c":70,"x":"Creamy avocado and banana base, topped with kiwi, banana, chocolate granola and chia seeds.","img":"gA5"},
      {"id":"smoothie-bowls-3","n":"Strawberry dream bowl","pr":265,"d":"v","k":459,"p":10,"c":75,"img":"strawbowl","x":"Strawberry and banana base, topped with fresh strawberry slices, granola, coconut flakes and chia seeds."},
      {"id":"smoothie-bowls-4","n":"Berry blast bowl","pr":285,"d":"v","k":500,"p":11,"c":70,"x":"Strawberry, blueberry and banana base, topped with granola, fresh berries, coconut flakes and chia seeds.","img":"gA6"},
      {"id":"smoothie-bowls-5","n":"Root Fuel power bowl","pr":319,"d":"v","k":650,"p":30,"c":65,"img":"redvelvet","x":"Red velvet smoothie blended with berries, banana and protein, topped with granola, fresh apple, mixed seeds and nuts.","sig":1},
      {"id":"smoothie-bowls-6","n":"Blueberry almond power bowl","pr":349,"d":"v","k":650,"p":15,"c":65,"img":"blueberrybowl","x":"Blueberries, banana and organic almond butter whipped with chilled milk, topped with almond granola, wild blueberries, almonds, coconut, cocoa bits and chia."}
    ]},
    {"id":"high-protein","layer":"Protein","name":"High protein platter","note":"200 g portions","items":[
      {"id":"high-protein-0","n":"Thai grilled chicken","pr":189,"d":"n","img":"thai"},
      {"id":"high-protein-1","n":"Chicken barbeque (air fried)","pr":199,"d":"n","img":"gA7"},
      {"id":"high-protein-2","n":"Chicken breast","pr":205,"d":"n","img":"gA8"},
      {"id":"high-protein-3","n":"Boneless boiled chicken","pr":205,"d":"n","img":"gA9"},
      {"id":"high-protein-4","n":"Protein platter mushroom","pr":205,"d":"v","img":"gA10"},
      {"id":"high-protein-5","n":"Paneer, chicken & egg","pr":225,"d":"n","img":"gA11"}
    ]},
    {"id":"wraps","layer":"Protein","name":"Protein wraps","note":"Multigrain · 20 g protein","items":[
      {"id":"wraps-0","n":"Chicken wrap","pr":189,"d":"n","p":20,"img":"gA12"},
      {"id":"wraps-1","n":"Egg chicken wrap","pr":199,"d":"n","p":20,"img":"gA13"},
      {"id":"wraps-2","n":"Paneer wrap","pr":199,"d":"v","p":20,"img":"gA14"},
      {"id":"wraps-3","n":"Paneer tikka wrap","pr":209,"d":"v","p":20,"img":"gA15"},
      {"id":"wraps-4","n":"Grilled chicken wrap","pr":209,"d":"n","p":20,"img":"wrap"},
      {"id":"wraps-5","n":"Keema chicken wrap","pr":219,"d":"n","p":20,"img":"gB2"},
      {"id":"wraps-6","n":"Paneer burji wrap","pr":220,"d":"v","p":20,"img":"gB3"}
    ]},
    {"id":"salted-platter","layer":"Protein","name":"Salted platter","items":[
      {"id":"salted-platter-0","n":"Protein platter with chicken & paneer","pr":139,"d":"n","img":"gB4"},
      {"id":"salted-platter-1","n":"Sautéed veggies","pr":145,"d":"v","img":"gB5"},
      {"id":"salted-platter-2","n":"Sautéed veggies with paneer","pr":219,"d":"v","img":"gB6"},
      {"id":"salted-platter-3","n":"Sautéed chicken with veggies","pr":225,"d":"n","img":"gB7"},
      {"id":"salted-platter-4","n":"Sautéed chicken","pr":225,"d":"n","img":"gB8"},
      {"id":"salted-platter-5","n":"Mushroom and egg","pr":229,"d":"e","img":"gB9"},
      {"id":"salted-platter-6","n":"Sautéed veggies with paneer & mushroom","pr":230,"d":"v","img":"gB10"}
    ]},
    {"id":"eggs","layer":"Protein","name":"Egg creation","note":"2 eggs","items":[
      {"id":"eggs-0","n":"Extra egg","pr":25,"d":"e","img":"gB11"},
      {"id":"eggs-1","n":"Boiled egg","pr":35,"d":"e","img":"gB12"},
      {"id":"eggs-2","n":"Classic egg fold","pr":55,"d":"e","img":"gB13"},
      {"id":"eggs-3","n":"Egg scrambled","pr":55,"d":"e","img":"gB14"},
      {"id":"eggs-4","n":"Sunny side up","pr":55,"d":"e","img":"gB15"},
      {"id":"eggs-5","n":"Egg tornado","pr":55,"d":"e","img":"tornado"},
      {"id":"eggs-6","n":"Oats omelette","pr":125,"d":"e","img":"gC2"},
      {"id":"eggs-7","n":"Broccoli omelette","pr":169,"d":"e","img":"gC3"}
    ]},
    {"id":"veg-combo","layer":"Meals","name":"Veg combo meals","items":[
      {"id":"veg-combo-0","n":"Rajma curry & brown rice","pr":190,"d":"v","img":"rajma"},
      {"id":"veg-combo-1","n":"Rajma curry & multigrain roti (4)","pr":190,"d":"v","img":"gC4"},
      {"id":"veg-combo-2","n":"Chole chana & brown rice","pr":190,"d":"v","img":"gC5"},
      {"id":"veg-combo-3","n":"Chole chana & multigrain roti (4)","pr":190,"d":"v","img":"gC6"},
      {"id":"veg-combo-4","n":"Paneer masala & brown rice","pr":210,"d":"v","img":"gC7"},
      {"id":"veg-combo-5","n":"Paneer masala & multigrain roti (4)","pr":210,"d":"v","img":"gC8"}
    ]},
    {"id":"nonveg-combo","layer":"Meals","name":"Non-veg combo meals","items":[
      {"id":"nonveg-combo-0","n":"Egg curry & brown rice","pr":195,"d":"e","img":"gC9"},
      {"id":"nonveg-combo-1","n":"Egg curry & multigrain roti (4)","pr":195,"d":"e","img":"gC10"},
      {"id":"nonveg-combo-2","n":"Chicken millet pulao","pr":195,"d":"n","x":"Foxtail millet with chicken and veggies.","img":"gC11"},
      {"id":"nonveg-combo-3","n":"Chicken curry & brown rice","pr":229,"d":"n","img":"gC12"},
      {"id":"nonveg-combo-4","n":"Chicken curry & multigrain roti (4)","pr":229,"d":"n","img":"chickencurry"},
      {"id":"nonveg-combo-5","n":"Muscle gain bowl","pr":299,"d":"n","x":"Chicken, rice and veggies.","img":"gC13"}
    ]},
    {"id":"curry","layer":"Meals","name":"Curry","note":"Veg + non-veg","items":[
      {"id":"curry-0","n":"Dal","pr":169,"d":"v","img":"gC14"},
      {"id":"curry-1","n":"Egg curry","pr":169,"d":"e","img":"gC15"},
      {"id":"curry-2","n":"Rajma curry","pr":179,"d":"v","img":"gD2"},
      {"id":"curry-3","n":"Chole chana curry","pr":190,"d":"v","img":"gD3"},
      {"id":"curry-4","n":"Paneer masala curry","pr":190,"d":"v","img":"gD4"},
      {"id":"curry-5","n":"Mushroom masala","pr":190,"d":"v","img":"gD5"},
      {"id":"curry-6","n":"Chicken curry","pr":200,"d":"n","img":"gD6"}
    ]},
    {"id":"roti","layer":"Meals","name":"Roti","note":"₹30 each","items":[
      {"id":"roti-0","n":"Multigrain roti","pr":30,"d":"v","img":"gD7"},
      {"id":"roti-1","n":"Wheat roti","pr":30,"d":"v","img":"gD8"},
      {"id":"roti-2","n":"Ragi roti","pr":30,"d":"v","img":"gD9"},
      {"id":"roti-3","n":"Jowar roti","pr":30,"d":"v","img":"gD10"},
      {"id":"roti-4","n":"Bajra roti","pr":30,"d":"v","img":"gD11"}
    ]},
    {"id":"toast","layer":"Light","name":"Toasted table","items":[
      {"id":"toast-0","n":"Mushroom cream toast","pr":179,"d":"v","k":290,"p":11,"c":30,"img":"mushtoast","x":"Sautéed mushrooms in creamy garlic sauce on toasted whole wheat, with herbs and cracked pepper."},
      {"id":"toast-1","n":"Avocado & cherry tomato toast","pr":205,"d":"v","k":240,"p":7,"c":28,"img":"avotoast","x":"Smashed avocado with juicy cherry tomatoes and herbs on toasted bread."},
      {"id":"toast-2","n":"Avocado & mushroom toast","pr":220,"d":"v","x":"Smashed avocado with mushrooms on toasted bread.","img":"gD12"},
      {"id":"toast-3","n":"Avocado creamy egg scrambled toast","pr":345,"d":"e","k":320,"img":"eggtoast","x":"Smashed avocado topped with creamy scrambled egg."}
    ]},
    {"id":"sandwiches","layer":"Light","name":"Sandwiches","items":[
      {"id":"sandwiches-0","n":"Veg sandwich","pr":80,"d":"v","img":"gD13"},
      {"id":"sandwiches-1","n":"Cheese corn sandwich","pr":90,"d":"v","img":"gD14"},
      {"id":"sandwiches-2","n":"Egg and corn sandwich","pr":115,"d":"e","img":"gD15"},
      {"id":"sandwiches-3","n":"Paneer sandwich","pr":115,"d":"v","img":"gE2"},
      {"id":"sandwiches-4","n":"Scrambled egg sandwich","pr":115,"d":"e","img":"gE3"},
      {"id":"sandwiches-5","n":"Bread omelette","pr":115,"d":"e","img":"gE4"},
      {"id":"sandwiches-6","n":"Mushroom sandwich","pr":135,"d":"v","img":"gE5"},
      {"id":"sandwiches-7","n":"Chicken sandwich","pr":139,"d":"n","img":"gE6"},
      {"id":"sandwiches-8","n":"Chicken peri peri sandwich","pr":145,"d":"n","img":"gE7"},
      {"id":"sandwiches-9","n":"Egg chicken sandwich","pr":149,"d":"n","img":"gE8"},
      {"id":"sandwiches-10","n":"Avocado sandwich","pr":159,"d":"v","img":"gE9"}
    ]},
    {"id":"sprouts","layer":"Light","name":"Sprouts & small plates","items":[
      {"id":"sprouts-0","n":"Mixed sprouts","pr":85,"d":"v","k":180,"p":12,"c":28,"x":"Steamed mixed sprouts tossed with lemon, salt and mild spices.","img":"gE10"},
      {"id":"sprouts-1","n":"Sautéed sprouts","pr":100,"d":"v","x":"Crunchy moong sprouts flash-sautéed with light spices and a zing of lemon.","img":"gE11"},
      {"id":"sprouts-2","n":"Corn chaat","pr":105,"d":"v","k":96,"p":3.1,"c":21,"img":"chaat","x":"Sweet corn tossed with tangy spices, fresh lime and herbs."},
      {"id":"sprouts-3","n":"Sprouts chilla","pr":125,"d":"v","k":250,"p":14,"c":32,"x":"Savoury chilla made from ground sprouts, served with chutney.","img":"gE12"},
      {"id":"sprouts-4","n":"Sprouts salad","pr":125,"d":"v","k":150,"p":5,"c":22,"x":"Sprouts with cucumber, tomato, onion and a tangy dressing.","img":"gF13"},
      {"id":"sprouts-5","n":"Makhana bowl (lightly roasted)","pr":135,"d":"v","img":"makhana"},
      {"id":"sprouts-6","n":"Fruit salad (fresh cut)","pr":160,"d":"v","k":200,"p":4,"c":45,"x":"Topped with seeds, nuts and a light honey drizzle.","img":"gE14"}
    ]},
    {"id":"soups","layer":"Light","name":"Soups delight","items":[
      {"id":"soups-0","n":"Drumstick soup","pr":85,"d":"v","img":"gDRUM"},
      {"id":"soups-1","n":"Vegetable soup","pr":90,"d":"v","img":"gF2"},
      {"id":"soups-2","n":"Veg corn soup","pr":99,"d":"v","img":"gF3"},
      {"id":"soups-3","n":"Mushroom corn soup","pr":99,"d":"v","img":"mushsoup"},
      {"id":"soups-4","n":"Egg soup","pr":105,"d":"e","img":"gF4"},
      {"id":"soups-5","n":"Chicken soup","pr":139,"d":"n","img":"chicksoup"},
      {"id":"soups-6","n":"Drumstick soup with chicken","pr":139,"d":"n","img":"gF5"},
      {"id":"soups-7","n":"Chicken and egg soup","pr":149,"d":"n","img":"gF6"}
    ]},
    {"id":"oats","layer":"Morning","name":"Oats bowl","items":[
      {"id":"oats-0","n":"Oatmeal (served hot)","pr":210,"d":"v","k":280,"p":10,"c":42,"x":"Warm oats cooked with milk, lightly sweetened and topped with seeds.","img":"gF7"},
      {"id":"oats-1","n":"Overnight banana oats","pr":215,"d":"v","k":300,"p":8,"c":45,"img":"oats","x":"Soaked oats with banana, milk and chia seeds, served chilled."},
      {"id":"oats-2","n":"Berry protein oat bowl","pr":260,"d":"v","img":"gF8"},
      {"id":"oats-3","n":"Chocolate protein oat bowl","pr":270,"d":"v","img":"gF9"}
    ]},
    {"id":"pancakes","layer":"Morning","name":"Pancakes","items":[
      {"id":"pancakes-0","n":"Oats pancake","pr":169,"d":"v","img":"gF10"},
      {"id":"pancakes-1","n":"Millets pancake","pr":169,"d":"v","img":"gF11"},
      {"id":"pancakes-2","n":"Protein pancake","pr":249,"d":"v","img":"pancake"},
      {"id":"pancakes-3","n":"Chocolate protein pancake","pr":269,"d":"v","img":"gF12"}
    ]},
    {"id":"chia","layer":"Morning","name":"Chia pudding","items":[
      {"id":"chia-0","n":"Strawberry chia pudding","pr":150,"d":"v","img":"chiastraw"},
      {"id":"chia-1","n":"Mango chia pudding","pr":160,"d":"v","img":"chiamango"},
      {"id":"chia-2","n":"Blueberry chia pudding","pr":175,"d":"v","img":"chiablue"}
    ]},
    {"id":"protein-shakes","layer":"Sip","name":"Protein shakes","note":"1 scoop","items":[
      {"id":"protein-shakes-0","n":"Add-on: 1 scoop protein","pr":120,"d":"v","img":"gG2"},
      {"id":"protein-shakes-1","n":"Protein shake with water","pr":170,"d":"v","img":"gG3"},
      {"id":"protein-shakes-2","n":"Protein shake with milk","pr":179,"d":"v","img":"gG4"},
      {"id":"protein-shakes-3","n":"Protein shake with milk & banana","pr":189,"d":"v","img":"gG5"},
      {"id":"protein-shakes-4","n":"Protein shake with fruit & nut","pr":239,"d":"v","img":"gG6"}
    ]},
    {"id":"smoothies","layer":"Sip","name":"Smoothies","note":"350 ml","items":[
      {"id":"smoothies-0","n":"Avocado smoothie","pr":185,"d":"v","k":280,"p":8,"c":22,"img":"avosmoothie","x":"Creamy avocado blended with almond milk and honey."},
      {"id":"smoothies-1","n":"Blueberry smoothie","pr":210,"d":"v","k":180,"p":6,"c":28,"x":"Classic strawberry blend with milk and natural sweetener.","img":"gG7"},
      {"id":"smoothies-2","n":"Blueberry smoothie","pr":235,"d":"v","k":210,"p":7,"c":30,"img":"bluesmoothie","x":"Fresh blueberries blended with yogurt and milk."},
      {"id":"smoothies-3","n":"Whey protein smoothie","pr":240,"d":"v","k":320,"p":30,"c":26,"img":"whey","x":"Fruit and nut with whey protein and peanut butter. The gym favourite."}
    ]},
    {"id":"shakes","layer":"Sip","name":"Classic shakes","items":[
      {"id":"shakes-0","n":"Banana shake","pr":90,"d":"v","k":260,"p":9,"c":42,"x":"Smooth banana blended with chilled milk and natural sweetness.","img":"gG8"},
      {"id":"shakes-1","n":"Apple shake","pr":125,"d":"v","k":240,"p":7,"c":28,"img":"gG9"},
      {"id":"shakes-2","n":"Peanut butter banana shake","pr":125,"d":"v","k":380,"p":15,"c":40,"img":"pbshake","x":"Banana blended with peanut butter and milk for a rich energy boost."},
      {"id":"shakes-3","n":"Avocado shake","pr":145,"d":"v","k":240,"p":8,"c":28,"x":"Rich avocado blended with milk and a hint of honey.","img":"gG10"},
      {"id":"shakes-4","n":"Fruit and nut medley shake","pr":155,"d":"v","k":285,"p":8.2,"c":34,"x":"A creamy blend of seasonal fruits and wholesome nuts.","img":"gG11"}
    ]},
    {"id":"cold-press","layer":"Sip","name":"Cold press juices","items":[
      {"id":"cold-press-0","n":"Cucumber splash","pr":85,"d":"v","img":"cucumber"},
      {"id":"cold-press-1","n":"Ash gourd juice","pr":95,"d":"v","img":"gG12"},
      {"id":"cold-press-2","n":"Bottle gourd juice","pr":95,"d":"v","img":"gG13"},
      {"id":"cold-press-3","n":"Amla juice","pr":105,"d":"v","img":"gG14"},
      {"id":"cold-press-4","n":"Beetroot lemon juice","pr":119,"d":"v","img":"gG15"},
      {"id":"cold-press-5","n":"Beetroot carrot juice","pr":129,"d":"v","img":"gH2"},
      {"id":"cold-press-6","n":"ABC juice","pr":160,"d":"v","img":"abc","x":"Apple, beetroot, carrot."}
    ]},
    {"id":"juice","layer":"Sip","name":"Fresh juice","items":[
      {"id":"juice-0","n":"Lime juice","pr":60,"d":"v","img":"gH3"},
      {"id":"juice-1","n":"Lime soda","pr":60,"d":"v","img":"gH4"},
      {"id":"juice-2","n":"Watermelon juice","pr":95,"d":"v","img":"watermelon"},
      {"id":"juice-3","n":"Mosambi juice","pr":105,"d":"v","img":"gH5"},
      {"id":"juice-4","n":"Pineapple juice","pr":105,"d":"v","img":"gH6"},
      {"id":"juice-5","n":"Orange juice","pr":105,"d":"v","img":"gH7"}
    ]},
    {"id":"tea","layer":"Sip","name":"Tea & coffee","items":[
      {"id":"tea-0","n":"Ginger tea","pr":25,"d":"v","img":"gH8"},
      {"id":"tea-1","n":"Lemon tea","pr":25,"d":"v","img":"gH9"},
      {"id":"tea-2","n":"Normal coffee","pr":25,"d":"v","img":"gH10"},
      {"id":"tea-3","n":"Black tea / coffee","pr":25,"d":"v","img":"gH11"},
      {"id":"tea-4","n":"Green tea","pr":35,"d":"v","img":"gH12"}
    ]}
  ],
};
