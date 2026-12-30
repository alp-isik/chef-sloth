// Which food has which allergen. Every word of every ingredient must be in this file, so the build stops at a
// food that nobody has looked at yet. readFoods.js looks the words up in here.
// - `has`: it is in the food itself.
// - `check`: a bought product where it is often a real ingredient, so the label decides. The tile shows it.
// - `traces`: only what can get in by the way it is grown or packed ("may contain" on the label). It stands on
//   the page of the recipe, and gives no sign on the tile.
// Not sure? Write the stronger one: a warning too many is better than one that is missing.
// Not here from the EU list: sulphites and lupin. Offer them only after every food is looked at for them.

import { NUTS, TREE_NUTS } from '../src/allergens.js'

// Chocolate, nuts and many sweets are packed next to nuts.
const NUT_TRACES = NUTS

export const FOODS_WITH_ALLERGENS = [
  // Milk and eggs
  {
    names: ['milk', 'whole milk', 'butter', 'whipping cream', 'kremfløte', 'cream'],
    has: ['milk'],
  },
  { names: ['feta', 'cheddar', 'mozzarella', 'yoghurt', 'Greek yoghurt'], has: ['milk'] },
  {
    names: ['cheese', 'white cheese', 'beyaz peynir', 'yellow cheese', 'kaşar', 'kolot'],
    has: ['milk'],
  },
  {
    names: ['Jarlsberg', 'Norvegia', 'Gouda', 'Gruyère', 'mascarpone', 'kaymak', 'clotted cream'],
    has: ['milk'],
  },
  {
    names: ['sour cream', 'full-fat sour cream', 'rømme', 'seterrømme', 'crème fraîche'],
    has: ['milk'],
  },
  { names: ['cottage cheese', 'cream cheese', 'kremost'], has: ['milk'] },
  { names: ['sweetened condensed milk', 'søtet kondensert melk'], has: ['milk'] },
  // Hard cheese of the same kind can be made with a protein from eggs.
  { names: ['parmesan', 'hard cheese'], has: ['milk'], check: ['eggs'] },
  { names: ['egg', 'eggs', 'egg yolk', 'egg yolks', 'yolk', 'yolks'], has: ['eggs'] },
  { names: ['mayonnaise'], has: ['eggs', 'mustard'], check: ['milk'] },
  // Both are made with mayonnaise.
  { names: ['coleslaw', 'burger sauce'], has: ['eggs', 'mustard'], check: ['milk', 'celery'] },
  { names: ['mashed potatoes', 'ready mash'], has: ['milk'] },

  // Made from plants: the "milk" or "butter" in the name is not milk.
  { names: ['coconut milk'] },
  { names: ['coconut flakes'], traces: NUT_TRACES },
  // Some are mixed with soy drink.
  { names: ['coconut drink'], check: ['soy'], traces: TREE_NUTS },
  { names: ['oat drink', 'oat milk'], traces: ['wheat', 'soy', ...TREE_NUTS] },
  // Grown and milled next to wheat.
  { names: ['oats', 'havregryn', 'lettkokte havregryn'], traces: ['wheat'] },
  { names: ['soy drink', 'soy milk'], has: ['soy'], traces: TREE_NUTS },
  { names: ['almond drink', 'almond milk'], has: ['almonds'], traces: [...TREE_NUTS, 'soy'] },

  // Nuts and seeds
  { names: ['almond flakes', 'almonds', 'almond butter'], has: ['almonds'], traces: NUT_TRACES },
  { names: ['walnuts'], has: ['walnuts'], traces: NUT_TRACES },
  { names: ['hazelnuts'], has: ['hazelnuts'], traces: NUT_TRACES },
  { names: ['cashews'], has: ['cashews'], traces: NUT_TRACES },
  { names: ['pine nuts'], has: ['pine nuts'], traces: NUT_TRACES },
  { names: ['peanuts', 'peanut butter'], has: ['peanuts'], traces: TREE_NUTS },
  { names: ['sesame seeds', 'sesame oil', 'tahini'], has: ['sesame'], traces: NUT_TRACES },
  { names: ['chia seeds'], traces: [...NUT_TRACES, 'sesame', 'wheat'] },
  // The oil can be one of peanuts or soy.
  { names: ['dried tomatoes in oil', 'oil from the jar of tomatoes'], check: ['peanuts', 'soy'] },
  // Bare "oil" can be any oil of the kitchen, also one of peanuts or soy.
  { names: ['oil'], check: ['peanuts', 'soy'] },

  // Chocolate
  { names: ['cocoa powder'], traces: ['milk', ...TREE_NUTS] },
  // Most have lecithin of soy, and some dark ones have butterfat.
  {
    names: ['dark chocolate', 'dark chocolate chips', 'chocolate', 'plain chocolate'],
    check: ['milk', 'soy'],
    traces: [...NUT_TRACES, 'wheat'],
  },
  {
    names: ['white chocolate'],
    has: ['milk'],
    check: ['soy'],
    traces: [...NUT_TRACES, 'wheat'],
  },
  // Some big brands put a paste of hazelnuts in the plain one.
  {
    names: ['milk chocolate'],
    has: ['milk'],
    check: ['hazelnuts', 'soy'],
    traces: [...NUT_TRACES, 'wheat'],
  },
  // The label of bought chocolate with nuts names the other nuts too: almonds, walnuts, cashews and more.
  {
    names: ['Ferrero Rochers'],
    has: ['hazelnuts', 'milk', 'wheat', 'soy'],
    traces: NUT_TRACES,
  },
  { names: ['Nutella'], has: ['hazelnuts', 'milk', 'soy'], traces: [...NUT_TRACES, 'wheat'] },

  // Spices
  // A bought mix is often packed next to these two.
  { names: ['garam masala'], traces: ['mustard', 'celery'] },
  // Some have cheese or flour in them.
  {
    names: ['taco seasoning', 'taco spice', 'spice mix'],
    check: ['milk', 'wheat', 'mustard', 'celery', 'soy'],
    traces: ['sesame'],
  },
  // The plant is of the family of cashews and pistachios, and some people react to all three.
  { names: ['sumac', 'sumak'], check: ['cashews', 'pistachios'] },

  // Bought syrups and sauces, also for a recipe with "bought: yes". The same maker often has almond, hazelnut
  // and cream flavors too.
  { names: ['vanilla syrup', 'peach syrup'], traces: [...NUT_TRACES, 'milk'] },
  { names: ['gingerbread syrup'], traces: [...NUT_TRACES, 'milk', 'wheat'] },
  {
    names: ['caramel sauce', 'karamellsaus'],
    has: ['milk'],
    check: ['soy', 'wheat'],
    traces: [...NUT_TRACES, 'eggs'],
  },
  { names: ['pumpkin spice sauce'], check: ['milk', 'soy'], traces: NUT_TRACES },
  {
    names: ['chocolate sauce', 'white chocolate sauce'],
    check: ['milk', 'soy', 'wheat'],
    traces: NUT_TRACES,
  },

  // Sweets, biscuits and dried fruit
  // Many are made with egg yolks.
  {
    names: ['vanilla ice cream', 'ice cream'],
    has: ['milk'],
    check: ['eggs', 'soy'],
    traces: [...NUT_TRACES, 'wheat'],
  },
  {
    names: ['thick caramel', 'dulce de leche'],
    has: ['milk'],
    check: ['soy'],
    traces: NUT_TRACES,
  },
  {
    names: ['digestive biscuits', 'biscuits'],
    has: ['wheat'],
    check: ['milk', 'soy'],
    traces: [...NUT_TRACES, 'sesame', 'eggs'],
  },
  // The label of many brands warns for almonds and hazelnuts.
  {
    names: ['ladyfingers', 'savoiardi'],
    has: ['wheat', 'eggs'],
    check: ['milk', 'soy'],
    traces: NUT_TRACES,
  },
  // Packed next to nuts, and some are rolled in flour.
  { names: ['dates', 'dadler'], check: ['wheat'], traces: [...NUT_TRACES, 'sesame'] },

  // Flour, pasta and bread
  { names: ['flour', 'wheat', 'panko'], has: ['wheat'] },
  {
    names: ['breadcrumbs', 'strøkavring'],
    has: ['wheat'],
    check: ['milk', 'eggs', 'soy'],
    traces: ['sesame'],
  },
  { names: ['semolina', 'semulegryn', 'irmik', 'couscous', 'bulgur'], has: ['wheat'] },
  {
    names: ['bread', 'sandwich bread', 'baguette', 'loff', 'bun'],
    has: ['wheat'],
    check: ['milk', 'soy', 'sesame'],
  },
  { names: ['brioche', 'challah'], has: ['wheat', 'eggs'], check: ['milk', 'soy', 'sesame'] },
  {
    names: ['yufka', 'filo', 'filodeig', 'spring roll sheets'],
    has: ['wheat'],
    check: ['eggs', 'milk', 'soy'],
    traces: ['sesame'],
  },
  { names: ['börek'], has: ['wheat', 'milk', 'eggs'], check: ['sesame', 'soy'] },
  // Not wheat, but often ground or packed next to it.
  { names: ['corn flour', 'yellow corn flour', 'maismel'], traces: ['wheat'] },
  { names: ['corn starch', 'Maizena'], traces: ['wheat'] },
  // The starch inside can be from wheat.
  { names: ['baking powder'], check: ['wheat'] },
  { names: ['tortillas', 'tortilla'], has: ['wheat'], check: ['milk', 'soy'] },
  {
    names: ['flatbread', 'lavash', 'lavaş', 'pita', 'pita bread'],
    has: ['wheat'],
    check: ['milk', 'soy', 'sesame', 'eggs'],
  },
  // The bought ones are often made with milk powder or yoghurt.
  {
    names: ['naan', 'naan bread'],
    has: ['wheat', 'milk'],
    check: ['eggs', 'soy', 'sesame'],
    traces: NUT_TRACES,
  },
  {
    names: ['pasta', 'short pasta', 'spaghetti', 'penne', 'macaroni', 'orzo'],
    has: ['wheat'],
    check: ['eggs'],
    traces: ['soy', 'mustard'],
  },
  // Fresh ones are made with eggs, and some dry ones too.
  {
    names: ['wide pasta', 'pappardelle', 'tagliatelle'],
    has: ['wheat'],
    check: ['eggs'],
    traces: ['soy', 'mustard'],
  },
  // The filling is soy, meat or shrimps, and the label names more, also for the ones without shrimps.
  {
    names: ['gyoza'],
    has: ['wheat'],
    check: ['soy', 'sesame', 'shellfish', 'fish', 'eggs', 'celery'],
    traces: ['milk', 'mustard', ...NUT_TRACES],
  },
  // Often grown or packed next to wheat.
  { names: ['red lentils', 'white beans', 'black beans', 'chickpeas'], traces: ['wheat'] },

  // Vegetables
  { names: ['celery', 'celery stick', 'stangselleri'], has: ['celery'] },
  // Some have a crisp layer with flour on them.
  { names: ['oven fries', 'ovnsfrites'], check: ['wheat', 'milk'] },

  // Meat, fish and glasses from the shop
  {
    names: ['sucuk', 'garlic sausage'],
    check: ['milk', 'mustard', 'soy', 'wheat'],
    traces: ['celery'],
  },
  // Mostly only pork and salt, but the small ready pieces can have more.
  { names: ['bacon', 'ham'], check: ['milk', 'mustard', 'soy', 'wheat', 'celery'] },
  {
    names: ['cod', 'cod fillet', 'fish', 'tuna', 'salmon', 'haddock', 'hyse', 'saithe', 'sei'],
    has: ['fish'],
  },
  { names: ['shellfish', 'shrimps', 'prawns'], has: ['shellfish'] },
  // Green ones are often filled with almonds, and some with anchovy.
  { names: ['olives'], check: ['almonds', 'fish'] },
  // Nothing fits in these, but they can be packed next to the filled ones.
  { names: ['olives with the stone in'], traces: ['almonds', 'fish'] },
  { names: ['jam'], traces: NUT_TRACES },

  // Sauces and pastes
  // Most bought ones have cashews in place of pine nuts, and the hard cheese can have a protein from eggs.
  {
    names: ['pesto'],
    has: ['milk'],
    check: ['cashews', 'pine nuts', 'almonds', 'walnuts', 'eggs'],
    traces: NUT_TRACES,
  },
  // Thickened with ground almonds or cashews, and with cream.
  {
    names: ['korma sauce', 'korma paste'],
    check: ['almonds', 'cashews', 'milk', 'mustard'],
    traces: [...NUT_TRACES, 'celery', 'sesame'],
  },
  // Made with cream or yoghurt, and some with nuts. The label of many warns for almonds, cashews and peanuts.
  {
    names: ['tikka masala sauce', 'tikka masala paste'],
    has: ['milk'],
    check: ['almonds', 'cashews', 'mustard'],
    traces: [...NUT_TRACES, 'celery', 'sesame'],
  },
  // Many have shrimp paste.
  {
    names: ['red curry paste', 'curry paste'],
    check: ['shellfish', 'fish', 'soy', 'mustard', 'celery'],
    traces: NUT_TRACES,
  },
  { names: ['fish sauce'], has: ['fish'], check: ['wheat'], traces: ['shellfish'] },
  { names: ['soy sauce', 'dark soy sauce'], has: ['soy', 'wheat'] },
  { names: ['hoisin sauce'], has: ['soy', 'wheat'], check: ['sesame'], traces: NUT_TRACES },
  { names: ['oyster sauce'], has: ['shellfish'], check: ['wheat', 'soy', 'fish'] },
  { names: ['Worcestershire sauce'], has: ['fish'], check: ['wheat', 'soy', 'celery'] },
  { names: ['BBQ sauce'], check: ['mustard', 'celery', 'soy', 'wheat', 'fish'] },
  { names: ['tomato sauce'], check: ['celery', 'milk'] },
  { names: ['ketchup'], check: ['celery', 'mustard'] },
  { names: ['mustard', 'Dijon mustard'], has: ['mustard'] },
  // Some kinds have fish sauce or soy sauce in them.
  {
    names: ['sriracha'],
    check: ['fish', 'soy', 'wheat'],
    traces: ['eggs', 'milk', 'sesame', ...NUT_TRACES],
  },
  {
    names: ['brown gravy', 'brun saus'],
    has: ['wheat'],
    check: ['milk', 'celery', 'soy'],
    traces: ['eggs', 'mustard'],
  },
  {
    names: ['brown gravy mix', 'brun saus med løk'],
    has: ['wheat', 'milk'],
    check: ['celery', 'soy'],
    traces: ['eggs', 'mustard'],
  },
  { names: ['pickled cucumber'], check: ['mustard', 'celery'] },
  {
    names: ['pickled chili pepper', 'milde pepperoni', 'biber turşusu', 'pickle brine'],
    check: ['mustard', 'celery'],
  },
  {
    names: ['beef stock', 'chicken stock', 'vegetable stock', 'stock', 'stock cubes'],
    check: ['celery', 'wheat', 'milk', 'eggs', 'soy'],
    traces: ['mustard'],
  },

  // Drinks
  // Often made from wheat. Its label does not have to say so, because it is distilled.
  { names: ['vodka'], check: ['wheat'] },
  // Some are made clear with a protein of milk or eggs.
  { names: ['red wine'], check: ['milk', 'eggs'] },
]

// Looked at: none of the allergens above. Each `...[ ]` only keeps the names of one kind together.
export const OTHER_FOODS = [
  // Meat
  ...[
    'beef',
    'stewing beef',
    'minced beef',
    'beef chuck',
    'høyrygg',
    'biffsnadder',
    'biffstrimler',
  ],
  ...['lamb', 'pork ribs', 'pork shoulder', 'neck'],
  ...['chicken breast', 'chicken thigh', 'chicken thighs', 'lårfilet'],
  ...['drumsticks', 'chicken drumsticks', 'kyllingklubber'],
  // Vegetables
  ...['tomato', 'tomatoes', 'cherry tomatoes', 'dried tomatoes', 'passata', 'silte tomater'],
  ...['garlic', 'onion', 'red onion', 'spring onion', 'shallot'],
  ...['potatoes', 'sweet potatoes', 'carrot', 'broccoli', 'peas', 'corn', 'mushrooms', 'avocado'],
  ...['lettuce', 'red cabbage', 'cucumber', 'chili', 'green chili pepper', 'ginger'],
  ...['bell pepper', 'red bell pepper', 'green bell pepper'],
  // Fresh herbs
  ...['basil', 'parsley', 'coriander', 'mint', 'dill', 'chives', 'gressløk'],
  // Fruit
  ...[
    'lemon',
    'lemon juice',
    'lime',
    'lime juice',
    'orange',
    'orange juice',
    'mango',
    'mango juice',
  ],
  ...['berries', 'strawberries', 'raspberries', 'sour cherry', 'fig', 'dragon fruit', 'peach'],
  ...['apples', 'Granny Smith', 'bananas', 'kiwi', 'pumpkin puree'],
  // Rice
  ...['rice', 'risotto rice', 'basmati rice', 'jasmine rice', 'baldo rice', 'rice noodles'],
  ...['porridge rice', 'grøtris'],
  // Spices and what stands on the shelf
  ...['salt', 'black pepper', 'black peppercorns', 'paprika', 'smoked paprika', 'chili flakes'],
  ...['pul biber', 'cumin', 'turmeric', 'bay leaves'],
  ...[
    'garlic powder',
    'onion powder',
    'thyme',
    'oregano',
    'cardamom',
    'cloves',
    'cinnamon',
    'star anise',
  ],
  ...[
    'cinnamon stick',
    'nutmeg',
    'vanilla',
    'vanilla extract',
    'vanilla sugar',
    'peppermint extract',
    'peppermint oil',
  ],
  ...['baking soda', 'natron', 'sugar', 'brown sugar', 'icing sugar', 'honey', 'maple syrup'],
  ...['light syrup', 'lys sirup', 'pekmez', 'grape syrup', 'raspberry syrup', 'bringebærsirup'],
  ...['olive oil', 'sunflower oil', 'apple cider vinegar', 'eplecidereddik', 'white wine vinegar'],
  ...['tomato paste', 'red pepper paste', 'biber salçası', 'biber salcasi'],
  // Drinks
  ...['water', 'sparkling water', 'ice cubes', 'espresso', 'coffee', 'instant coffee', 'black tea'],
  ...['matcha', 'apple juice', 'eplemost'],
]

// Words that only say how much, how it looks or what it is for. Never a word that can be a food, and never one
// that changes what a food has in it, such as "sauce", "drink", "spread" or "filled".
export const OTHER_WORDS = [
  ...['g', 'kg', 'ml', 'cl', 'dl', 'l', 'oz', 'lb', 'tsp', 'tbsp', 'cm', 'c'],
  ...['decilitres', 'one', 'two', 'four', 'all', 'each', 'enough', 'about', 'up', 'top'],
  ...['a', 'of', 'the', 'is', 'in', 'with', 'without', 'from', 'for', 'and', 'or', 'not', 'no'],
  ...['another', 'same', 'size', 'kind', 'such', 'ones', 'very', 'if you can'],
  ...['jar', 'tin', 'packet', 'carton', 'pot', 'bag', 'block', 'racks', 'cubes', 'slice', 'pieces'],
  ...['piece', 'strips', 'loaf', 'crust', 'head', 'pinch', 'handful', 'shot', 'scoop', 'pods'],
  ...['fillet', 'skin', 'bone', 'rind', 'no stones'],
  ...['for the tin', 'for the bowls', 'for the sauce', 'for the dough', 'for the mash'],
  ...['for the meat', 'for the rice', 'for the water', 'for the top', 'for frying', 'to dip'],
  ...['from the jar of peppers', 'fridge', 'soaking', 'optional'],
  ...['fresh', 'frozen', 'thawed', 'dry', 'dried', 'raw', 'cooked', 'ready', 'whole', 'ground'],
  ...['coarse', 'grated', 'crushed', 'chopped', 'sliced', 'whipped', 'melted', 'torn'],
  ...['big', 'small', 'thin', 'thick', 'short', 'round', 'long', 'wide', 'old', 'day', 'good'],
  ...['firm', 'soft', 'loose', 'fine', 'smooth', 'tender', 'mealy', 'melne', 'ripe', 'cloudy'],
  ...['plain', 'mild', 'strong', 'tart', 'lean', 'full fat', 'unsweetened', 'tatli', 'tatlı'],
  ...['hot', 'warm', 'cold', 'boiling', 'red', 'black', 'white', 'green', 'dark'],
  ...['Turkish', 'Norwegian'],
]

// Every name by its entry, for the test that each one stands here once.
export const NAME_GROUPS = [
  OTHER_WORDS,
  OTHER_FOODS,
  ...FOODS_WITH_ALLERGENS.map(({ names }) => names),
]
