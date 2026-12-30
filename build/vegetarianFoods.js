// Which foods a vegetarian eats. Every food of foodAllergens.js stands in one of these lists, and the build stops
// at one that does not. So a new food is never vegetarian only because nobody looked.
// Not sure, or only some brands are fine? Write it in NOT_VEGETARIAN: a recipe too few is better than a wrong one.

// Meat, fish, and what is made with them or often is.
export const NOT_VEGETARIAN = [
  ...['beef', 'stewing beef', 'minced beef', 'beef chuck', 'høyrygg', 'biffsnadder'],
  ...['biffstrimler', 'lamb', 'pork ribs', 'pork shoulder', 'neck', 'bacon', 'ham'],
  ...['chicken breast', 'chicken thigh', 'chicken thighs', 'lårfilet', 'drumsticks'],
  ...['chicken drumsticks', 'kyllingklubber', 'sucuk', 'garlic sausage'],
  ...['cod', 'cod fillet', 'fish', 'tuna', 'salmon', 'haddock', 'hyse', 'saithe', 'sei'],
  ...['shellfish', 'shrimps', 'prawns'],
  // Only the one of vegetables is fine, and bare "stock" does not say which one it is.
  ...['beef stock', 'chicken stock', 'stock', 'stock cubes'],
  // Fish or shrimps are in it, or in many brands.
  ...[
    'fish sauce',
    'oyster sauce',
    'Worcestershire sauce',
    'BBQ sauce',
    'burger sauce',
    'sriracha',
  ],
  ...['red curry paste', 'curry paste'],
  // Some are filled with anchovy. The ones with the stone in are not.
  'olives',
  // The filling can be meat or shrimps.
  ...['gyoza', 'börek'],
  // Often with beef or chicken in the powder, or a label that says only "flavor".
  ...['brown gravy', 'brun saus', 'brown gravy mix', 'brun saus med løk'],
  ...['taco seasoning', 'taco spice', 'spice mix', 'korma sauce', 'korma paste'],
  ...['tikka masala sauce', 'tikka masala paste'],
  // Some are fried in fat from beef.
  ...['oven fries', 'ovnsfrites'],
  // Some are made clear with gelatin or a part of fish.
  'red wine',
]

// Vegetarian, but many are made with rennet from the stomach of calves. The page says so.
export const CHEESE_WITH_RENNET = [
  ...['parmesan', 'hard cheese', 'cheese', 'yellow cheese', 'kaşar', 'kolot', 'white cheese'],
  ...['beyaz peynir', 'feta', 'cheddar', 'mozzarella', 'Jarlsberg', 'Norvegia', 'Gouda', 'Gruyère'],
  ...['cottage cheese', 'pesto'],
]

export const VEGETARIAN = [
  // Milk and eggs
  ...['milk', 'whole milk', 'butter', 'whipping cream', 'kremfløte', 'cream', 'yoghurt'],
  ...['Greek yoghurt', 'mascarpone', 'kaymak', 'clotted cream', 'sour cream'],
  ...['full-fat sour cream', 'rømme', 'seterrømme', 'crème fraîche', 'cream cheese', 'kremost'],
  ...['sweetened condensed milk', 'søtet kondensert melk'],
  ...['egg', 'eggs', 'egg yolk', 'egg yolks', 'yolk', 'yolks', 'mayonnaise', 'coleslaw'],
  // Drinks from plants, nuts, seeds and oil
  ...['coconut milk', 'coconut flakes', 'coconut drink', 'oat drink', 'oat milk', 'soy drink'],
  ...['soy milk', 'almond drink', 'almond milk', 'almond flakes', 'almonds', 'almond butter'],
  ...['walnuts', 'hazelnuts', 'cashews', 'pine nuts', 'peanuts', 'peanut butter'],
  ...['sesame seeds', 'sesame oil', 'tahini', 'chia seeds', 'oil', 'olive oil', 'sunflower oil'],
  // Chocolate, syrups and sweets
  ...['cocoa powder', 'dark chocolate', 'dark chocolate chips', 'chocolate', 'plain chocolate'],
  ...['white chocolate', 'milk chocolate', 'Ferrero Rochers', 'Nutella'],
  ...['vanilla syrup', 'peach syrup', 'gingerbread syrup', 'caramel sauce', 'karamellsaus'],
  ...['pumpkin spice sauce', 'chocolate sauce', 'white chocolate sauce', 'thick caramel'],
  ...['dulce de leche', 'vanilla ice cream', 'ice cream', 'digestive biscuits', 'biscuits'],
  ...['ladyfingers', 'savoiardi', 'dates', 'dadler', 'jam', 'sugar', 'brown sugar', 'icing sugar'],
  ...['honey', 'maple syrup', 'light syrup', 'lys sirup', 'pekmez', 'grape syrup'],
  ...['raspberry syrup', 'bringebærsirup'],
  // Flour, bread, pasta, rice and beans
  ...['oats', 'havregryn', 'lettkokte havregryn', 'flour', 'wheat', 'panko', 'breadcrumbs'],
  ...['strøkavring', 'semolina', 'semulegryn', 'irmik', 'couscous', 'bulgur', 'bread'],
  ...['sandwich bread', 'baguette', 'loff', 'bun', 'brioche', 'challah', 'yufka', 'filo'],
  ...['filodeig', 'spring roll sheets', 'corn flour', 'yellow corn flour', 'maismel'],
  ...['corn starch', 'Maizena', 'baking powder', 'baking soda', 'natron', 'tortillas', 'tortilla'],
  ...[
    'flatbread',
    'lavash',
    'lavaş',
    'pita',
    'pita bread',
    'naan',
    'naan bread',
    'pasta',
    'short pasta',
    'spaghetti',
  ],
  ...['penne', 'macaroni', 'orzo', 'wide pasta', 'pappardelle', 'tagliatelle', 'rice'],
  ...['risotto rice', 'basmati rice', 'jasmine rice', 'baldo rice', 'rice noodles'],
  ...['porridge rice', 'grøtris', 'red lentils', 'white beans', 'black beans', 'chickpeas'],
  // Vegetables, herbs and fruit
  ...['celery', 'celery stick', 'stangselleri', 'mashed potatoes', 'ready mash', 'tomato'],
  ...['tomatoes', 'cherry tomatoes', 'dried tomatoes', 'dried tomatoes in oil'],
  ...['oil from the jar of tomatoes', 'passata', 'silte tomater', 'garlic', 'onion', 'red onion'],
  ...['spring onion', 'shallot', 'potatoes', 'sweet potatoes', 'carrot', 'broccoli', 'peas'],
  ...['corn', 'mushrooms', 'avocado', 'lettuce', 'red cabbage', 'cucumber', 'chili'],
  'olives with the stone in',
  ...['green chili pepper', 'ginger', 'bell pepper', 'red bell pepper', 'green bell pepper'],
  ...['basil', 'parsley', 'coriander', 'mint', 'dill', 'chives', 'gressløk', 'lemon'],
  ...['lemon juice', 'lime', 'lime juice', 'orange', 'orange juice', 'mango', 'mango juice'],
  ...['berries', 'strawberries', 'raspberries', 'sour cherry', 'fig', 'dragon fruit', 'peach'],
  ...['apples', 'Granny Smith', 'bananas', 'kiwi', 'pumpkin puree'],
  // Spices, sauces and what stands on the shelf
  ...['garam masala', 'sumac', 'sumak', 'salt', 'black pepper', 'black peppercorns', 'paprika'],
  ...['smoked paprika', 'chili flakes', 'pul biber', 'cumin', 'turmeric', 'bay leaves'],
  ...['garlic powder', 'onion powder', 'thyme', 'oregano', 'cardamom', 'cloves', 'cinnamon'],
  ...['star anise', 'cinnamon stick', 'nutmeg', 'vanilla', 'vanilla extract', 'vanilla sugar'],
  ...['peppermint extract', 'peppermint oil', 'apple cider vinegar', 'eplecidereddik'],
  ...['white wine vinegar', 'tomato paste', 'red pepper paste', 'biber salçası', 'biber salcasi'],
  ...['soy sauce', 'dark soy sauce', 'hoisin sauce', 'tomato sauce', 'ketchup', 'mustard'],
  ...['Dijon mustard', 'pickled cucumber', 'pickled chili pepper', 'milde pepperoni'],
  ...['biber turşusu', 'pickle brine', 'vegetable stock'],
  // Drinks
  ...['vodka', 'water', 'sparkling water', 'ice cubes', 'espresso', 'coffee', 'instant coffee'],
  ...['black tea', 'matcha', 'apple juice', 'eplemost'],
]
