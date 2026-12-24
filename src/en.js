/* English. The games are written in Arabic; this file turns every phrase they say or show into English.
   App.EN.tr(gameId, arabic)      → { ok, text, runs }   (runs = separate spoken sentences)
   App.EN.clauses(gameId, arabic) → the English clips to play, in order
   App.EN.show(gameId, text)      → text for the screen (emoji and other characters are kept)
   App.EN.apply()                 → switches the page to the current language (App.lang)

   Dictionary lines are «arabic = english». Marks at the end of an English word: + plural (grapes+),
   ~ uncountable (milk~), * no article (red*, Layla*). An English value that starts with # is only shown, never spoken.
   {} in the Arabic catches a known word; in the English {1} {2} is the word, {a1} «a lion / an owl / grapes»,
   {A1} the same even for words marked * («a red ball»), {t1} «the lion», {d1} «the lion» when the Arabic word has ال,
   else like {a1}; plain {} {a} {t} {d} mean the first word. The most specific pattern wins.
   [is|are] picks by the first word: singular | plural | uncountable.
   ¦ marks a place where a long sentence may be cut into two voice clips. «@id» starts the lines of one game. */
(() => {
  const App = window.App;
  const TXT = `
@*
صفر = zero*
واحد = one*
واحدا = one*
اثنان = two*
اثنين = two*
ثلاثة = three*
أربعة = four*
خمسة = five*
ستة = six*
سبعة = seven*
ثمانية = eight*
تسعة = nine*
عشرة = ten*
أحسنت! = Well done!
رائع! = Great!
ممتاز! = Excellent!
شاطر! = Good job!
برافو! = Bravo!
يا سلام! = Wow!
أنت بطل! = You're a star!
عمل جميل! = Nice work!
رائعة! = Amazing!
ممتازة! = Excellent!
شاطرة! = Good job!
أنت بطلة! = You're a star!
ما أجمل هذا! = How beautiful!
نعم! = Yes!
لا! = No!
أوه! = Oh!
واو! = Wow!
هيا نلعب! = Let's play!
حاول مرة ثانية = Try again!
حاولي مرة ثانية = Try again!
مرحبا! = Hello!
انتهيت = Done
لوحة جديدة! = A new page!
دورك! = Your turn!
استمع! = Listen!
انظر! = Look!
انطلق! = Go!
اقفز! = Jump!
هذه = this*
هذا = this*
ال = the*
عالم الصغار = Kids World
هيا نلعب بالعربية! = Let's play in English!

سكويشي = Squishy*
الكاميرا = Camera*
ألعاب بنات = Girls*
ألوان وفن = Art*
أرقام = Numbers*
حروف وكلمات = Letters*
حيوانات وطبيعة = Animals*
ذكاء وألغاز = Puzzles*
موسيقى وحركة = Music*
أهلا يا بطل! اختر لعبة = Hello, superstar! Pick a game!
الصوت يعمل = Sound is on!
لمسة أخرى للعودة = Tap again to go back!
لمسة أخرى لإيقاف الصوت = Tap again to turn the sound off!
لمسة أخرى للإنجليزية = Tap again for English!
لمسة أخرى للعربية = Tap again for Arabic!
الصوت مغلق. المسوا هنا لتشغيله = #The sound is off. Tap here to turn it on
للأهل: ارفعوا الصوت وأوقفوا الوضع الصامت، وأضيفوا الصفحة إلى الشاشة الرئيسية لتعمل كتطبيق بملء الشاشة. = #For parents: turn the volume up, switch silent mode off, and add this page to the Home Screen to use it as a full-screen app.

أحمر = red*
حمراء = red*
أصفر = yellow*
صفراء = yellow*
أزرق = blue*
زرقاء = blue*
أخضر = green*
خضراء = green*
برتقالي = orange*
برتقالية = orange*
بنفسجي = purple*
بنفسجية = purple*
وردي = pink*
وردية = pink*
بني = brown*
أبيض = white*
سماوي = light blue*
أصفر فاتح = light yellow*
الأصفر الفاتح = light yellow*
بنفسجي فاتح = light purple*
أخضر فاتح = light green*
برتقالي فاتح = light orange*
لون = color

قطة = cat
القط = cat
كلب = dog
بقرة = cow
أسد = lion
خروف = sheep
بطة = duck
دجاجة = chicken
ضفدع = frog
فيل = elephant
حصان = horse
قرد = monkey
نحلة = bee
بومة = owl
نمر = tiger
أرنب = rabbit
زرافة = giraffe
بطريق = penguin
سلحفاة = turtle
سمكة = fish
جمل = camel
دب = bear
الحمار الوحشي = zebra
تمساح = crocodile
فراشة = butterfly
صوص = chick
كتكوت = chick
دعسوقة = ladybug
باندا = panda
كوالا = koala
سلطعون = crab
أخطبوط = octopus
حلزون = snail
ديناصور = dinosaur
حوت = whale
قنفذ = hedgehog
ديك = rooster
ببغاء = parrot
طائر الفلامنغو = flamingo
طائر فلامنغو = flamingo
دلفين = dolphin
فأر = mouse
سنجاب = squirrel
عصفور = bird
نسر = eagle
فقمة = seal
دودة = caterpillar
جرو = puppy
حصان سحري = unicorn
طاووس = peacock

مياو مياو = meow, meow*
مياو = meow*
هاو هاو = woof, woof*
مووو = moo*
غرررر = roar*
غرر = growl*
مااااء = baa*
ماااء = baa*
كواك كواك = quack, quack*
كاك كاك = cluck, cluck*
نق نق = ribbit, ribbit*
بووووو = toot*
هيهيهي = neigh*
أو أو آ آ = ooh ooh, ah ah*
بززززز = buzz*
هوو هوو = hoo, hoo*
بلب بلب = blub, blub*
صو صو = cheep, cheep*

تفاحة = apple
موزة = banana
موز = banana
عنب = grapes+
فراولة = strawberry
بطيخ = watermelon
بطيخة = watermelon
برتقالة = orange
برتقال = orange
كرز = cherries+
ليمونة = lemon
ليمون = lemon
كيوي = kiwi
خوخة = peach
خوخ = peach
كمثرى = pear
إجاص = pear
إجاصة = pear
أناناس = pineapple
مانجو = mango
توت = blueberries+
جزرة = carrot
جزر = carrot
طماطم = tomato
خيار = cucumber
خيارة = cucumber
ذرة = corn~
بطاطا = potato
بروكلي = broccoli~
باذنجان = eggplant
باذنجانة = eggplant
فلفل = pepper
بصل = onion
بصلة = onion
ثوم = garlic~
خس = lettuce~

سيارة = car
حافلة = bus
شاحنة = truck
دراجة = bike
قطار = train
طائرة = airplane
سفينة = ship
قارب = boat
مروحية = helicopter
طائرة مروحية = helicopter
الطائرة المروحية = helicopter
جرار = tractor
سيارة إطفاء = fire truck
سيارة الإطفاء = fire truck
سيارة إسعاف = ambulance
سيارة الإسعاف = ambulance
سيارة الشرطة = police car
صاروخ = rocket

قميص = shirt
بنطال = pants+
فستان = dress
حذاء = shoe
قبعة = hat
جوارب = socks+
قفازات = gloves+
وشاح = scarf
معطف = coat
نظارة = glasses+
حقيبة = bag
كرسي = chair
سرير = bed
باب = door
نافذة = window
ساعة = clock
مصباح = lamp
مفتاح = key
تلفاز = television
هاتف = phone
كنبة = sofa
مرآة = mirror
مكنسة = broom
صابون = soap~
خبز = bread~
جبن = cheese~
جبنة = cheese~
بيضة = egg
حليب = milk~
أرز = rice~
عسل = honey~
بيتزا = pizza~
كعكة = cake
بسكويت = cookie
آيس كريم = ice cream~
الآيس كريم = ice cream~
معكرونة = pasta~
عصير = juice~
سلطة = salad
حساء = soup~

دائرة = circle
مربع = square
مثلث = triangle
نجمة = star
قلب = heart
هلال = crescent moon
معين = diamond
زهرة = flower
بالون = balloon
كرة = ball
قوس قزح = rainbow
قمر = moon
شمس = sun
غيمة = cloud
دبدوب = teddy bear
طائرة ورقية = kite
الطائرة الورقية = kite
مظلة = umbrella
هدية = present
شجرة = tree
كتاب = book
فطر = mushroom
دونات = donut
قلوب = hearts+
نجوم = stars+
نعسان = sleepy*
تاج = crown

أين {}؟ = Where [is|are] {t}?
هذا {} = [This is|These are|This is] {a}
هذه {} = [This is|These are|This is] {a}
نعم! {}! = Yes! {d}!
نعم، {}! = Yes, {d}!
نعم! هذا {}! = Yes! [This is|These are|This is] {a}!
نعم! هذه {}! = Yes! [This is|These are|This is] {a}!
صورة {} = #Picture of {a}

العربية = #العربية
ع = #ع
خبزة = bun
قطرة = drop
جيلي = Jelly
تهتز! = It wobbles!
يهتز! = It wobbles!
ما أنعمها! = So soft!
ما أنعمه! = So soft!
طرية جدا! = So squishy!
طري جدا! = So squishy!
اضغطني! = Squish me!

هيا نلعب بالكاميرا! = Let's play with the camera!
للأهل: ضعوا الجهاز على حامل أو طاولة. الكاميرا ترى حركة الطفل فقط، والصورة تبقى على الجهاز ولا تُرسل ولا تُحفظ. = #For parents: put the device on a stand or a table. The camera only follows your child's movement. The picture stays on this device and is never sent or saved.
ابدأ = Start
لحظة… أجهز السحر = One moment… getting the magic ready!
الكاميرا مغلقة = #The camera is off
للأهل: اسمحوا للكاميرا من الإعدادات ← Safari ← الكاميرا، ثم اضغطوا «حاول مرة ثانية». أو العبوا باللمس. = #For parents: allow the camera in Settings → Safari → Camera, then tap “Try again”. Or play by touch.
العب باللمس = #Play by touch
لا توجد كاميرا = #No camera found
يمكنكم اللعب باللمس. = #You can play by touch.
لا توجد كاميرا — هذه اللعبة تحتاج الكاميرا = #No camera found — this game needs the camera
يمكنكم اللعب باللمس. — هذه اللعبة تحتاج الكاميرا = #This game needs the camera.
هذه اللعبة تحتاج الكاميرا = #this game needs the camera
قف أمام الكاميرا! = Stand in front of the camera!
ارجع للخلف قليلا حتى أرى قدميك = Step back a little so I can see your feet!
ارفع يديك لأراهما! = Lift your hands up so I can see them!
أحتاج الإنترنت أول مرة = #I need the internet the first time
للأهل: هذه اللعبة تحمّل أداة تتبّع الحركة مرة واحدة (حوالي ١٥ ميغابايت)، ثم تعمل بدون إنترنت. = #For parents: this game downloads a motion-tracking tool once (about 15 MB). After that it works offline.
ارجع للخلف قليلا! = Step back a little!

ليلى = Layla*
نور = Noor*
سلمى = Salma*
جود = Jood*
مريم = Maryam*
فستان الأميرة! = A princess dress!
فستان الثلج! = A snow dress!
فستان الزهور! = A flower dress!
فستان حورية البحر! = A mermaid dress!
فستان النجوم! = A starry dress!
فستان الجنية! = A fairy dress!
فستان منقط! = A polka-dot dress!
قفطان ذهبي! = A golden kaftan!
فستان قوس قزح! = A rainbow dress!
فستان الباليه! = A ballet dress!
حذاء وردي! = Pink shoes!
حذاء من زجاج! = Glass slippers!
حذاء طويل! = Tall boots!
حذاء ذهبي! = Golden shoes!
خف الأرنب! = Bunny slippers!
حذاء الباليه! = Ballet shoes!
حذاء التزلج! = Roller skates!
تاج ذهبي! = A golden crown!
ربطة شعر! = A hair bow!
تاج الزهور! = A flower crown!
أذنا قطة! = Cat ears!
تاج من ألماس! = A diamond tiara!
قرن اليونيكورن! = A unicorn horn!
قبعة جميلة! = A pretty hat!
طرحة العروس! = A bridal veil!
أجنحة الفراشة! = Butterfly wings!
أجنحة الجنية! = Fairy wings!
أجنحة بيضاء! = White wings!
عباءة الملكة! = The queen's cape!
عصا سحرية! = A magic wand!
حقيبة صغيرة! = A little bag!
باقة ورد! = A bunch of flowers!
مصاصة! = A lollipop!

@names
balloons = Color Balloons
animals = Find the Animal
count = Let's Count
shapes = Shapes
memory = Memory Game
shadows = Shadows
letters = Magic Letters
xylo = Rainbow Piano
draw = Magic Drawing
feed = Feed the Animals
coloring = Coloring
mixing = Color Mixing
colorsort = Color Sorting
bubbles = Bubbles
fireworks = Fireworks
mirror = Mirror Drawing
cake = Decorate a Cake
numtrace = Color Numbers
fishing = Number Fishing
moreless = Which Has More?
train = Number Train
pick = Fruit Picking
dice = Dice and Frog
phone = Telephone
letterfind = Find the Letter
firstletter = First Letter
words = Word Cards
body = Body Parts
opposites = Opposites
feelings = Feelings
lettermatch = Match Letters
homes = Animal Homes
peekaboo = Peekaboo!
garden = Plant a Flower
bath = Puppy Bath
weather = Weather Clothes
fruitveg = Fruit or Veggie?
aquarium = Fish Tank
jigsaw = Jigsaw Puzzle
patterns = What's Next?
sizes = Small to Big
oddone = Odd One Out
ispy = I Spy
maze = Maze
cups = Find the Chick
drums = Drums
vehicles = Vehicles
stars = Catch the Stars
simon = Copy the Colors
connect = Connect
squishy = Squishy
slime = Slime
popit = Pop It
bubblewrap = Open the Gift
dough = Play Dough
mochi = Jelly
maker = Make a Squishy
cambubbles = Magic Bubbles
camwindow = Foggy Window
cammirror = Magic Mirror
cambells = Singing Animals
camfrog = Jump with Frog
camanimals = Copy the Animals
camfreeze = Freeze Dance
cambody = Touch Your Nose
camhurdles = Jump the Hurdles
camrace = Running Race
camrocket = Space Rocket
camfruit = Catch the Fruit
salon = Hair Salon
dressup = Dress the Princess
nails = Nail Salon
necklace = Bead Necklace
unicorn = Magic Unicorn
baby = Baby Care
tea = Tea Party
ballet = Ballerina
cinderella = Cinderella
icecream = Ice Cream Shop
cupcake = Cupcake Bakery
designer = Fashion Designer
teddy = Teddy Bear Factory
mermaid = Mermaid
ice = Ice Princess
vet = Animal Doctor
dollhouse = Dollhouse

@balloons
بالونات الألوان = Color Balloons
فرقع البالون {}! = Pop the {} balloon!
البالون {} = #The {} balloon
{}! رائع = {}! Great!

@animals
أين الحيوان؟ = Where is the animal?
{}! نعم، {}! = {1}! Yes, {d2}!
هذا {}، {} = This is {a1}. {2}!
هذه {}، {} = This is {a1}. {2}!

@count
التفاحات = apples+
الفراولات = strawberries+
الصيصان = chicks+
البالونات = balloons+
الدونات = donuts+
الفراشات = butterflies+
الأسماك = fish+
الزهور = flowers+
الكعكات = cupcakes+
السيارات = cars+
السلاحف = turtles+
البرتقالات = oranges+
الخنافس = ladybugs+
الحلويات = candies+
لنعد معا = Let's count together!
هيا نعد {}! = Let's count the {}!
كم العدد؟ = How many?
هذا {}. عد مرة ثانية = That's {}. Count again!
اضغط على {} لنعدها = Tap the {} to count them!

@shapes
الأشكال = Shapes
ضع كل شكل في مكانه! = Put each shape in its place!
هذا مكان {}. حاول مرة ثانية = That place is for the {}. Try again!
أين مكان {}؟ = Where does the {} go?

@memory
لعبة الذاكرة = Memory Game
بطاقة = #Card
انظر جيدا إلى الصور! = Look carefully at the pictures!
أين الصور المتشابهة؟ = Where are the matching pictures?
اقلب بطاقتين! = Flip two cards!

@shadows
جيتار = guitar
صبار = cactus
بوق = trumpet
الظلال = Shadows
ضع كل صورة على ظلها! = Put each picture on its shadow!
ليس هذا الظل. حاول مرة ثانية = Not this shadow. Try again!
أين ظل {}؟ = Where is the {}'s shadow?

@xylo
نجمة صغيرة = Twinkle, Twinkle, Little Star*
الخروف الصغير = Mary Had a Little Lamb*
الأجراس = Jingle Bells*
نشيد الفرح = Ode to Joy*
البيانو الملون = Rainbow Piano
عزف حر = Free play
اعزف أي لون تحبه! = Play any color you like!
لنعزف {}! استمع أولا = Let's play {}! Listen first!
دورك! اتبع الضوء = Your turn! Follow the light!
عزف رائع! = Great playing!
اعزف على الألوان! أو اختر أغنية من الأعلى = Play the colors! Or pick a song at the top!

@draw
الرسم السحري = Magic Drawing
نجوم لامعة = #Sparkly stars
ملصق = #Sticker
امسح الرسم = #Clear the drawing
ارسم شيئا جميلا أولا! = Draw something pretty first!
رسمة رائعة! = What a great drawing!
ارسم بإصبعك! جرب الألوان والنجوم = Draw with your finger! Try the colors and the stars!
ارسم بإصبعك! الألوان تلمع وتغني = Draw with your finger! The colors sparkle and sing!

@feed
الجزر = carrots+
الموز = bananas+
العظمة = bones+
السمك = fish~
الزهور = flowers+
البندق = nuts+
العشب = grass~
الخيزران = bamboo~
أطعم الحيوان = Feed the animals!
تأكل = #eats
يأكل = #eats
تحب = #loves
يحب = #loves
جائعة = #hungry
جائع = #hungry
{} جائع! ماذا يأكل {}؟ = The {1} is hungry! What does the {2} eat?
{} جائعة! ماذا تأكل {}؟ = The {1} is hungry! What does the {2} eat?
{} جائع! ماذا تأكل {}؟ = The {1} is hungry! What does the {2} eat?
{} جائعة! ماذا يأكل {}؟ = The {1} is hungry! What does the {2} eat?
ممم! {} يحب {}! = Yum! The {1} loves {2}!
ممم! {} تحب {}! = Yum! The {1} loves {2}!
لا! {} لا يأكل {} = No! The {1} doesn't eat {2}!
لا! {} لا تأكل {} = No! The {1} doesn't eat {2}!
أنا جائعة! = I'm hungry!
أنا جائع! = I'm hungry!

@coloring
البيت = house
بيت جميل! = What a pretty house!
سمكة جميلة! = What a pretty fish!
فراشة جميلة! = What a pretty butterfly!
سيارة رائعة! = What a cool car!
زهرة جميلة! = What a pretty flower!
صاروخ رائع! = What a great rocket!
آيس كريم لذيذ! = Yummy ice cream!
قارب جميل! = What a nice boat!
لون الصورة = Color the picture!
الصورة السابقة = #Previous picture
الصورة التالية = #Next picture
لون {}! اختر لونا، ثم المس الصورة = Color the {}! Pick a color, then tap the picture!
لون {}! = Color the {}!
رائع! أكمل = Great! Keep going!
جميل! أكمل التلوين = Beautiful! Keep coloring!
أحسنت! أكمل = Well done! Keep going!
لون الأجزاء البيضاء! = Color the white parts!

@mixing
خلط الألوان = Color Mixing
اخلط لونين لتكتشفه! = Mix two colors to find it!
{} و{} يصنعان {} = {1} and {2} make {3}!
أي لونين يصنعان {}؟ = Which two colors make {}?
اسكب لونين في الوعاء! = Pour two colors into the bowl!
{} و{}… يبقى {}! = {1} and {2}… still {3}!
{} و{}… يصبح {}! = {1} and {2}… make {3}!
يبقى {}! = Still {}!
يصبح {}! = Make {}!
{} و{}… = {1} and {2}…
نعم! {} و{} يصنعان {}! = Yes! {1} and {2} make {3}!
هذا {}! نريد {} = That's {1}! We want {2}!
جرب لونين مختلفين! = Try two different colors!
ألوان رائعة! = Wonderful colors!
جاء اللون الأبيض! جربه = Here comes white! Try it!
{}! اسكب لونا آخر = {}! Pour another color!
اسكب الألوان هنا! = #Pour the colors here!
اسكب لونا آخر! = Pour another color!
اختر لونين واسكبهما في الوعاء! = Pick two colors and pour them into the bowl!

@colorsort
فرز الألوان = Color Sorting
ضع كل شيء في سلة لونه! = Put everything in the basket of its color!
السلة {} = The {} basket
السلة = #Basket

@bubbles
الفقاعات = Bubbles
فقاعات كثيرة! = So many bubbles!
فرقع الفقاعات! = Pop the bubbles!
فرقع الفقاعات! وحرك إصبعك لتصنع فقاعات جديدة = Pop the bubbles! And move your finger to make new ones!

@fireworks
ألعاب نارية = Fireworks
قلب {}! = {} heart!
نجمة {}! = {} star!
ما أجملها! = How beautiful!
المس السماء! = Touch the sky!
المس السماء لتطلق الألعاب النارية! = Touch the sky to launch the fireworks!

@mirror
الرسم المرآة = Mirror Drawing
امسح = #Clear
ارسم أكثر قليلا! = Draw a little more!
لوحة سحرية! = A magic picture!
ارسم بإصبعك، وشاهد المرآة السحرية! = Draw with your finger, and watch the magic mirror!
ارسم بإصبعك، والمرآة ترسم معك! = Draw with your finger, and the mirror draws with you!

@cake
شوكولاتة = chocolate~
الشوكولاتة = chocolate
حلوى = candy~
الفستق = pistachio
التوت = blueberry
الفانيلا = vanilla
زين الكعكة = Decorate the cake!
انفخ! = Blow!
أضف شمعة = Add a candle!
رشة ملونة = Colorful sprinkles!
ضعها على الكعكة! = Put it on the cake!
خمس شموع تكفي! انفخ = Five candles are enough! Blow!
هييه! = Hooray!
كعكة رائعة! = What a great cake!
يم! كعكة رائعة! = Yum! What a great cake!
يم! = Yum!
كعكة {}! زينها = {} cake! Decorate it!
كعكة {}! زين الكعكة = {} cake! Decorate the cake!
انفخ الشموع! = Blow out the candles!
اسحب الفراولة إلى الكعكة! = Drag the strawberry onto the cake!

@numtrace
لون الأرقام = Color the Numbers
الرقم السابق = #Previous number
الرقم التالي = #Next number
رقم {}. لون الرقم! = Number {}. Color the number!
لون الرقم بإصبعك! = Color the number with your finger!
رقم {} = Number {}

@fishing
صيد الأرقام = Number Fishing
اصطد السمكة = Catch fish number
اصطد السمكة رقم {}! = Catch fish number {}!
هذه السمكة رقم {} = That's fish number {}
رقم {}! = Number {}!
صياد ماهر! = You're great at fishing!

@moreless
أين الأكثر؟ = Which side has more?
أين الأقل؟ = Which side has less?
{} أكثر من {}! = {1} is more than {2}!
{} أقل من {}! = {1} is less than {2}!
لنعد! = Let's count!
هذا أقل! لنعد معا = This side has less! Let's count together!
هذا أكثر! لنعد معا = This side has more! Let's count together!

@train
قطار الأرقام = Number Train
رتب العربات = Line up the wagons!
رتب العربات من واحد إلى {}! = Line up the wagons from one to {}!
هذا مكان رقم {} = That's the place for number {}
توت توت! هيا بنا! = Choo, choo! Let's go!
قطار رائع! = What a great train!
ضع العربة رقم {} في مكانها = Put wagon number {} in its place!

@pick
اجمع الفاكهة = Fruit Picking
ضع {} في السلة = Put {} in the basket!
كثير! نحتاج {} فقط = Too many! We only need {}!
ضع = #Put
في السلة = #in the basket
في السلة {} = {} in the basket!
السلة فارغة = The basket is empty!

@dice
النرد والضفدع = Dice and Frog
اضغط على النرد = Tap the dice!
النرد = #Dice
اضغط على النرد مرة أخرى! = Tap the dice again!
مرة أخرى! اضغط على النرد = One more time! Tap the dice!
وصل الضفدع إلى الزهرة! = The frog reached the flower!
وصل الضفدع! = The frog made it!

@phone
الهاتف = Telephone
الأرقام = Numbers
اتصل بصديق = Call a friend
اتصال = #Call
إنهاء = #Hang up
{}! مرحبا! = {}! Hello!
اتصل ب{}! اضغط {} = Call the {1}! Press {2}!
{}! اضغط الزر الأخضر = {}! Press the green button!
هذا {}. اضغط {} = That's {1}. Press {2}!
اضغط {} أولا = Press {} first!
اضغط رقما أولا = Press a number first!
مكالمات رائعة! = Great phone calls!
اتصلت بأصدقائك! = You called your friends!
{}، رقم {} = The {1}, number {2}!
اضغط على الأرقام! = Press the numbers!
هيا نتصل بصديق! اضغط على الكلب = Let's call a friend! Tap the dog!
هاتف الأرقام! اضغط على الأرقام = The number phone! Press the numbers!

@letters,letterfind,firstletter,lettermatch
الحروف السحرية = Magic Letters
الحرف السابق = #Previous letter
الحرف التالي = #Next letter
لون الحرف بإصبعك! = Color the letter with your finger!
أين الحرف؟ = Where is the letter?
طابق الحروف = Match Letters
ضع الحرف في مكانه = Put the letter in its place!
ضع كل حرف في مكانه! = Put each letter in its place!

@words
الفواكه = Fruits*
الخضار = Vegetables*
المركبات = Vehicles*
الملابس = Clothes*
في البيت = At Home*
الطعام = Food*
بطاقات الكلمات = Word Cards
المجموعات = #Groups
السابق = #Previous
التالي = #Next
اختر صورة = Pick a picture!
ماذا نتعلم اليوم؟ اختر صورة! = What shall we learn today? Pick a picture!
هيا إلى الصورة التالية! = On to the next picture!

@body
عين = eye
أنف = nose
فم = mouth
أذن = ear
شعر = hair~
يد = hand
قدم = foot
بطن = tummy
خد = cheek
وجه = face
أجزاء الجسم = Body Parts
المسني! = Touch me!
مرحبا! أنا سامي. المسني! = Hello! I'm Sami. Touch me!
المسني مرة ثانية! = Touch me again!
هيا نلعب لعبة! = Let's play a game!
أين {}؟ = Where is my {}?
هذه {} = This is my {}
هذا {} = This is my {}
نعم! هذه {}! = Yes! This is my {}!
نعم! هذا {}! = Yes! This is my {}!
المس عيني، أو أنفي، أو يدي! = Touch my eye, or my nose, or my hand!

@opposites
كبير = big*
صغير = small*
طويل = long*
قصير = short*
فوق = on top*
تحت = under*
حار = hot*
بارد = cold*
نهار = day*
ليل = night*
سعيد = happy*
حزين = sad*
مفتوح = open*
مغلق = closed*
ممتلئ = full*
فارغ = empty*
سريع = fast*
بطيء = slow*
أين القلم الطويل؟ = Where is the long pencil?
أين القلم القصير؟ = Where is the short pencil?
أين القطة فوق الطاولة؟ = Where is the cat on top of the table?
أين القطة تحت الطاولة؟ = Where is the cat under the table?
هذه تحت = This one is under
هذه فوق = This one is on top
أين الباب المفتوح؟ = Where is the open door?
أين الباب المغلق؟ = Where is the closed door?
أين الكوب الممتلئ؟ = Where is the full cup?
أين الكوب الفارغ؟ = Where is the empty cup?
السلحفاة بطيئة = The turtle is slow
الأرنب سريع = The rabbit is fast
أين {}؟ = Which one is {}?
هذا {} = This one is {}
هذه فوق، وهذه تحت = This one is on top, and this one is under
هذه تحت، وهذه فوق = This one is under, and this one is on top
الأرنب سريع، والسلحفاة بطيئة = The rabbit is fast, and the turtle is slow
السلحفاة بطيئة، والأرنب سريع = The turtle is slow, and the rabbit is fast
هذا {}، وهذا {} = This one is {1}, and this one is {2}
الأضداد = Opposites

@feelings
سعيد = happy*
حزين = sad*
غاضب = angry*
متفاجئ = surprised*
يضحك = laughing*
الضاحك = laughing*
يا سلام! = Hooray!
لا تحزن، نحن نحبك! = Don't be sad, we love you!
اهدأ، وخذ نفسا عميقا. = Calm down, and take a deep breath.
تصبح على خير! = Good night!
ها ها ها! = Ha, ha, ha!
سقط الآيس كريم… = The ice cream fell…
أوه! سقط الآيس كريم. كيف يشعر؟ = Oh! The ice cream fell. How does he feel?
جاءته هدية! = He got a present!
جاءته هدية جميلة! كيف يشعر؟ = He got a lovely present! How does he feel?
حان وقت النوم… = It's bedtime…
حان وقت النوم. كيف يشعر؟ = It's bedtime. How does he feel?
أخذوا لعبته! = They took his toy!
أخذ أحدهم لعبته! كيف يشعر؟ = Someone took his toy! How does he feel?
بوم! انفجر البالون! = Boom! The balloon popped!
بوم! انفجر البالون! كيف يشعر؟ = Boom! The balloon popped! How does he feel?
دغدغة دغدغة! = Tickle, tickle!
دغدغة، دغدغة! كيف يشعر؟ = Tickle, tickle! How does he feel?
يلعب مع صديقه! = He's playing with his friend!
يلعب الكرة مع صديقه! كيف يشعر؟ = He's playing ball with his friend! How does he feel?
طار البالون بعيدا… = The balloon flew away…
طار البالون بعيدا. كيف يشعر؟ = The balloon flew away. How does he feel?
كيف يشعر؟ = How does he feel?
المشاعر = Feelings
أين الوجه {}؟ = Where is the {} face?
نعم! هو {}. = Yes! He's {}.
نعم! هذا الوجه {}. = Yes! This is the {} face.
هذا الوجه {} = This is the {} face

@homes
العش = nest
العصفور يعيش في العش = The bird lives in a nest
الخلية = beehive
النحلة تعيش في الخلية = The bee lives in a beehive
حوض الماء = fish tank
السمكة تعيش في الماء = The fish lives in water
بيت الكلب = doghouse
الكلب يعيش في بيته الصغير = The dog lives in its little house
الجحر = burrow
الأرنب يعيش في الجحر = The rabbit lives in a burrow
القرد يعيش في الشجرة = The monkey lives in a tree
الكهف = cave
الدب يعيش في الكهف = The bear lives in a cave
الجليد = ice~
البطريق يعيش على الجليد = The penguin lives on the ice
الحظيرة = barn
البقرة تعيش في الحظيرة = The cow lives in a barn
تعيش = #lives
يعيش = #lives
بيوت الحيوانات = Animal Homes
خذ كل حيوان إلى بيته! = Take each animal to its home!
أين تعيش {}؟ = Where does the {} live?
أين يعيش {}؟ = Where does the {} live?
كل حيوان في بيته! = Every animal is home!

@peekaboo
من المختبئ؟ = Who is hiding?
فراشة! لا شيء هنا = A butterfly! Nothing here!
بالون! ليس هنا = A balloon! Not here!
كرة! ليس هنا = A ball! Not here!
لا شيء هنا! = Nothing here!
جورب! ليس هنا = A sock! Not here!
أوراق! لا شيء هنا = Leaves! Nothing here!
من يختبئ؟ = Who is hiding?
وجدتني! = You found me!
وجدتني! أنا {}! = You found me! I'm the {}!
وجدت كل الحيوانات! = You found all the animals!
سأختبئ مرة أخرى! = I'll hide again!

@garden
زهرة عباد الشمس = sunflower
زهرة التوليب = tulip
شجرة تفاح = apple tree
التفاح = apples+
وردة حمراء = red rose
زهرة صفراء = yellow flower
شجرة برتقال = orange tree
البرتقال = oranges+
زهرة الكركديه = hibiscus
احفر حفرة = Dig a hole!
اضغط على التراب لنحفر حفرة! = Tap the soil to dig a hole!
ضع البذرة = Plant the seed!
اسحب البذرة إلى الحفرة! = Drag the seed into the hole!
اسق البذرة = Water the seed!
اسق البذرة بالماء! = Water the seed!
ناد الشمس = Call the sun!
نحتاج الشمس! اضغط على الشمس = We need the sun! Tap the sun!
ازرع زهرة = Plant a Flower
احفر = #Dig
البذرة = #Seed
الماء = #Water
الشمس = #Sun
هيا نزرع! = Let's plant!
حفرة رائعة! = What a great hole!
البذرة في التراب! = The seed is in the soil!
البذرة شربت الماء! شكرا = The seed drank the water! Thank you!
الشمس دافئة! انظر، البذرة تكبر = The sun is warm! Look, the seed is growing!
انظر! إنها تكبر = Look! It's growing!
واو! {}! = Wow! {a}!
{} جميلة! = What a pretty {}!
اقطف {} = Pick the {}!
واو! {}! اقطف {} وعده = Wow! {a1}! Pick the {2} and count them!
{}! كل {} في السلة! = {1}! All the {2} are in the basket!
فراشة! = A butterfly!
هيا نزرع شيئا جديدا! = Let's plant something new!

@bath
افرك بالإسفنجة = Scrub with the sponge!
افرك الطين بالإسفنجة! = Scrub off the mud with the sponge!
اشطف بالماء = Rinse with water!
اشطف الرغوة بالماء! = Rinse off the bubbles with water!
جفف بالمنشفة = Dry with the towel!
حمام الجرو = Puppy Bath
أوه! {} لعب في الطين! هيا نحممه. = Oh! The {} played in the mud! Let's give it a bath.
أوه! {} لعبت في الطين! هيا نحممها. = Oh! The {} played in the mud! Let's give it a bath.
أوه! {} لعب في الطين! هيا نحممها. = Oh! The {} played in the mud! Let's give it a bath.
أوه! {} لعبت في الطين! هيا نحممه. = Oh! The {} played in the mud! Let's give it a bath.
لعبت = #played
لعب = #played
نحممها = #bathe her
نحممه = #bathe him
رغوة كثيرة! = So many bubbles!
ما أجمل الماء! = The water feels lovely!
النظافة حلوة! = It feels great to be clean!
{} نظيف! = The {} is clean!
{} نظيفة! = The {} is clean!
نظيفة = #clean
نظيف = #clean
رائع! استمر = Great! Keep going!
أحسنت! أكثر = Well done! A little more!

@weather
النظارة الشمسية = sunglasses+
قبعة الشمس = sun hat
القبعة = warm hat
القفازات = gloves+
الصندل = sandals+
السروال القصير = shorts+
الجو مشمس! = It's sunny!
ماذا نلبس؟ = What should we wear?
للشمس = #for the sun
لا! الجو حار = No! It's hot outside!
الجو ممطر! = It's raining!
ماذا نأخذ؟ = What should we take?
للمطر = #for the rain
لا! سنبتل بالمطر = No! We'll get wet in the rain!
الجو مثلج! = It's snowing!
للبرد = #for the cold
لا! الجو بارد جدا = No! It's too cold!
الجو عاصف! = It's windy!
للريح = #for the wind
لا! الريح قوية = No! The wind is strong!
الطقس والملابس = Weather Clothes
نعم! {} للشمس! = Yes! The {} [is|are] for the sun!
نعم! {} للمطر! = Yes! The {} [is|are] for the rain!
نعم! {} للبرد! = Yes! The {} [is|are] for the cold!
نعم! {} للريح! = Yes! The {} [is|are] for the wind!
أنت تعرف الطقس! = You know the weather!
الريح قوية! ستطير {}! = The wind is strong! The {} will fly away!

@fruitveg
{} فاكهة! = [The {} is a fruit|{} are fruits|{} is a fruit]!
{} من الخضار! = [The {} is a vegetable|{} are vegetables|{} is a vegetable]!
فواكه وخضار = Fruits and Vegetables
فاكهة أم خضار؟ = Fruit or vegetable?
فواكه = Fruits*
سلة الفواكه = The fruit basket
خضار = Vegetables*
سلة الخضار = The vegetable basket
{}! فاكهة أم خضار؟ = {}! Fruit or vegetable?
رتبت كل الفواكه والخضار! = You sorted all the fruits and vegetables!

@aquarium
سمكة ملونة = colorful fish
سمكة زرقاء = blue fish
سمكة منتفخة = puffer fish
حوت صغير = little whale
روبيان = shrimp
حبار = squid
حوض السمك = Fish Tank
أطعم السمك! = Feed the fish!
أضف سمكة = Add a fish!
شبعنا! = We're full!
كل السمك أكل! شكرا = All the fish have eaten! Thank you!
وقت الطعام! = Time to eat!
الحوض ممتلئ! عشر سمكات = The tank is full! Ten fish!
أهلا {}! = Hello, {}!
عشر سمكات! الحوض ممتلئ = Ten fish! The tank is full!
أنا {}! = I'm {a}!
أنا سلطعون! = I'm a crab!
أطعم السمك! اضغط على زر الطعام = Feed the fish! Tap the food button!
أضف سمكة جديدة! = Add a new fish!
السمك جائع! أطعم السمك = The fish are hungry! Feed the fish!
مرحبا! هذا حوض السمك. أطعم السمك! = Hello! This is the fish tank. Feed the fish!

@jigsaw
البازل = Jigsaw Puzzle
ركب الصورة = Build the picture!
صورة {}! هيا نركبها = {a} picture! Let's build it!
ليس هنا = Not here!
مكان آخر! = Another place!
جرب مكانا آخر = Try another place!
اسحب القطعة إلى مكانها = Drag the piece to its place!
ركب الصورة! اسحب كل قطعة إلى مكانها = Build the picture! Drag each piece to its place!

@patterns
ما التالي؟ = What comes next?
انظر إلى الصف. ما التالي؟ = Look at the row. What comes next?
هذه {} {} = This is {A2} {1}
هذا {} {} = This is {A2} {1}
{} {} = {2} {1}
هذه {} = [This is|These are|This is] {a}
هذا {} = [This is|These are|This is] {a}

@sizes
صغير = small*
أكبر = bigger*
الأكبر = biggest*
صغيرة = small*
الكبرى = biggest*
من الصغير للكبير = Small to Big
ضع كل واحد في مكانه، من الصغير إلى الكبير! = Put each one in its place, from small to big!
من الصغير إلى الكبير! = From small to big!
كبيرة جدا هنا! = Too big for here!
صغيرة جدا هنا! = Too small for here!
كبير جدا هنا! = Too big for here!
صغير جدا هنا! = Too small for here!
اسحب كل واحد إلى مكانه = Drag each one to its place!

@oddone
تفاح = apples+
موز = bananas+
فراولة = strawberries+
الفراولة = strawberry
برتقال = oranges+
بطيخ = watermelons+
كمثرى = pears+
الكمثرى = pear
كلاب = dogs+
قطط = cats+
أرانب = rabbits+
ضفادع = frogs+
صيصان = chicks+
أسود = lions+
أبقار = cows+
قرود = monkeys+
فيلة = elephants+
سلاحف = turtles+
سيارات = cars+
حافلات = buses+
طائرات = airplanes+
قطارات = trains+
دراجات = bikes+
صواريخ = rockets+
قوارب = boats+
كرات = balls+
الكرات = balls+
بالونات = balloons+
البالونات = balloons+
دباديب = teddy bears+
القلوب = hearts+
النجوم = stars+
فواكه = fruits+
حيوانات = animals+
مركبات = vehicles+
ألعاب = toys+
أيها مختلف؟ = Which one is different?
مختلفة = #different
مختلف = #different
{} مختلف، والباقي {} = The {1} [is|are] different,¦ the rest are {2}
{} مختلفة، والباقي {} = The {1} [is|are] different,¦ the rest are {2}
{} {} مختلفة، و{} الأخرى {} = The {2} {1} is different,¦ the other {3} are {4}
{} {} مختلف، و{} الأخرى {} = The {2} {1} is different,¦ the other {3} are {4}
هذه {} {} = This is {A2} {1}
هذا {} {} = This is {A2} {1}

@ispy
زهرة الشمس = sunflower
زهرة شمس = sunflower
السلة = basket
الصدفة = seashell
النخلة = palm tree
الدلو = bucket
المقلاة = frying pan
الملعقة = spoon
الإبريق = jug
الكرواسون = croissant
الكوكب = planet
الصحن الطائر = flying saucer
صحن طائر = flying saucer
الأرض = Earth~
القمر الصناعي = satellite
قمر صناعي = satellite
رائد الفضاء = astronaut
رائد فضاء = astronaut
التلسكوب = telescope
الروبوت = robot
الشهاب = shooting star
البوصلة = compass
الصخرة = rock
الجوهرة = gem
ابحث وجد = I Spy

@maze
المتاهة = Maze
ساعد النحلة = Help the bee!
النحلة تريد الزهرة! اسحب النحلة إلى الزهرة = The bee wants the flower! Drag the bee to the flower!
ساعد النحلة لتصل إلى الزهرة! = Help the bee reach the flower!
وصلت النحلة إلى الزهرة! = The bee reached the flower!
اسحب النحلة بإصبعك = Drag the bee with your finger!
اسحب النحلة إلى الزهرة! = Drag the bee to the flower!

@cups
أين الصوص؟ = Where is the chick?
هذا الصوص! سيختبئ تحت الكوب = This is the chick! It will hide under the cup!
هذا الصوص! = This is the chick!
راقب جيدا! = Watch carefully!
راقب الكوب! = Watch the cup!
وجدت الصوص! = You found the chick!
فارغ! = Empty!
الصوص هنا! = The chick is here!
أين الصوص؟ اضغط على كوب = Where is the chick? Tap a cup!
راقب الصوص! = Watch the chick!

@drums
الطبول = Drums
اضرب على الطبول! = Play the drums!
قلدني = Copy me!
عزف حر = Free play!
اعزف كما تحب! = Play any way you like!
استمع، ثم قلدني! = Listen, then copy me!
استمع مرة ثانية! = Listen again!
هل تقلد الببغاء؟ اضغطه! = Can you copy the parrot? Tap it!
عازف رائع! = Great drumming!
واو! أنت عازف رائع! = Wow! You're a great drummer!
أنت عازف رائع! = You're a great drummer!

@vehicles
المركبات = Vehicles
المس أي مركبة! = Touch any vehicle!
انظر إلى المركبات! المس أي مركبة = Look at the vehicles! Touch any one!

@stars
التقط النجوم = Catch the Stars
حرك الدب ليلتقط النجوم! = Move the bear to catch the stars!
{}! التقط النجوم بالسلة! = {}! Catch the stars in the basket!
التقط النجوم بالسلة! = Catch the stars in the basket!
حرك الدب والتقط النجوم! = Move the bear and catch the stars!

@simon
تذكر الألوان = Copy the Colors
انظر واسمع = Look and listen!
انظر مرة ثانية = Look again!

@connect
عظمة = bone
الكلب والعظمة! = The dog and the bone!
النحلة والزهرة! = The bee and the flower!
قفل = lock
المفتاح والقفل! = The key and the lock!
الدجاجة والبيضة! = The hen and the egg!
مطر = rain~
المظلة والمطر! = The umbrella and the rain!
فرشاة الأسنان = toothbrush
سن = tooth
الفرشاة والأسنان! = The toothbrush and the tooth!
جورب = sock
جورب وجورب! زوج جوارب! = A sock and a sock! A pair of socks!
مرمى = goal
الكرة والمرمى! = The ball and the goal!
القرد والموز! = The monkey and the banana!
وصل الخطوط = Connect
وصل كل صورة بصاحبتها! = Connect each picture to its partner!
{}؟ حاول مرة ثانية! = {a}? Try again!

@slime
السلايم = Slime
لمعة = #Glitter
زينة = #Decorations
سلايم جديد = #New slime
لمعة! = Glitter!
سلايم جديد! = New slime!
صار {}! = It turned {}!
سلايم رائع! = Awesome slime!
اضغط على السلايم واسحبه! = Press the slime and pull it!
جرب لونا جديدا! = Try a new color!
سلايم! اضغطه واسحبه = Slime! Press it and pull it!

@popit
دائرة! افقع الفقاعات = A circle! Pop the bubbles!
قلب! افقع الفقاعات = A heart! Pop the bubbles!
نجمة! افقع الفقاعات = A star! Pop the bubbles!
مربع! افقع الفقاعات = A square! Pop the bubbles!
مثلث! افقع الفقاعات = A triangle! Pop the bubbles!
بوب إت = Pop It
{}! افقع الفقاعات، وعد معي! = {a}! Pop the bubbles, and count with me!
بقيت فقاعات! افقعها = Some bubbles are left! Pop them!
اضغط على الفقاعات! = Press the bubbles!

@bubblewrap
بطة = rubber duck
افتح الهدية = Open the Gift
ماذا في الهدية؟ = What's in the present?
هدية جديدة! افقع الفقاعات = A new present! Pop the bubbles!
هدية! افقع كل الفقاعات لتفتحها = A present! Pop all the bubbles to open it!
نصف الطريق! أكمل = Halfway there! Keep going!
رائع! أكمل = Great! Keep going!
بقيت فقاعات! افقعها = Some bubbles are left! Pop them!
افقع الفقاعات لتفتح الهدية! = Pop the bubbles to open the present!
ماذا في الهدية؟ افقع الفقاعات! = What's in the present? Pop the bubbles!

@dough
هلال = crescent
هذه نجمة! = This is a star!
اصنع نجمتين! = Make two stars!
اصنع ثلاث نجوم! = Make three stars!
اصنع أربع نجوم! = Make four stars!
اصنع خمس نجوم! = Make five stars!
هذا قلب! = This is a heart!
اصنع قلبين! = Make two hearts!
اصنع ثلاثة قلوب! = Make three hearts!
اصنع أربعة قلوب! = Make four hearts!
اصنع خمسة قلوب! = Make five hearts!
هذه دائرة! = This is a circle!
اصنع دائرتين! = Make two circles!
اصنع ثلاث دوائر! = Make three circles!
اصنع أربع دوائر! = Make four circles!
اصنع خمس دوائر! = Make five circles!
هذا هلال! = This is a crescent!
اصنع هلالين! = Make two crescents!
اصنع ثلاثة أهلة! = Make three crescents!
اصنع أربعة أهلة! = Make four crescents!
اصنع خمسة أهلة! = Make five crescents!
هذا مثلث! = This is a triangle!
اصنع مثلثين! = Make two triangles!
اصنع ثلاثة مثلثات! = Make three triangles!
اصنع أربعة مثلثات! = Make four triangles!
اصنع خمسة مثلثات! = Make five triangles!
هذا مربع! = This is a square!
اصنع مربعين! = Make two squares!
اصنع ثلاثة مربعات! = Make three squares!
اصنع أربعة مربعات! = Make four squares!
اصنع خمسة مربعات! = Make five squares!
عجينة {}! = {} dough!
عجين الصلصال = Play Dough
اختر قالبا من الأسفل! = Pick a cutter from below!

@maker
ابتسامة = smile
وجه قطة = cat face
عيون لامعة = sparkly eyes+
بلا زينة = no decorations*
حلوى ملونة = colorful candy~
نقاط = dots+
اصنع سكويشي = Make a squishy!
الشكل = Shape*
اللون = Color*
الوجه = Face*
الزينة = Decorations*
سكويشي جميل! = What a cute squishy!
اصنع سكويشي! اختر الشكل واللون = Make a squishy! Pick the shape and the color!
اضغط على السكويشي! = Squish the squishy!

@cambubbles
فقاعات سحرية = Magic Bubbles
فرقع الفقاعات بيديك! = Pop the bubbles with your hands!
فرقع الفقاعات {}! = Pop the {} bubbles!
الفقاعات {} = The {} bubbles

@camwindow
النافذة الضبابية = Foggy Window
امسح النافذة بيديك! = Wipe the window with your hands!
نافذة نظيفة! = A clean window!
رائع! نظفت النافذة = Great! You cleaned the window!
نافذة جديدة! = A new window!
من يختبئ هنا؟ = Who is hiding here?

@cammirror
أذنا أرنب = bunny ears+
وجه قطة = cat face
نظارة شمسية = sunglasses+
إكليل زهور = flower crown
قبعة حفلة = party hat
شارب = mustache
خوذة فضاء = space helmet
المرآة السحرية = Magic Mirror
ارفع يدك! = Raise your hand!
المس الشاشة لتغير! = Touch the screen to change!
انظر إلى المرآة السحرية! ارفع يدك = Look in the magic mirror! Raise your hand!

@cambells
الحيوانات المغنية = Singing Animals
المس الحيوانات لتغني! = Touch the animals to make them sing!
المس الحيوان الذي يلمع! = Touch the glowing animal!
المس الحيوانات بيديك لتغني! = Touch the animals with your hands to make them sing!
غناء رائع! = Great singing!
لنغن أغنية! المس الحيوان الذي يلمع = Let's sing a song! Touch the glowing animal!
تعال إلى الوسط! = Come to the middle!

@camfrog
اقفز مع الضفدع = Jump with the Frog
المس الضفدع ليقفز! = Touch the frog to make it jump!
اقفز ليقفز الضفدع! = Jump to make the frog jump!
وصل الضفدع! = The frog made it!
رائع! وصل الضفدع إلى الزهرة = Great! The frog reached the flower!
اقفز بقدميك… هوب، هوب! = Jump with both feet… hop, hop!

@camanimals
اقفز مثل الأرنب! = Hop like a rabbit!
اقفز بقدميك… هوب، هوب! = Jump with both feet… hop, hop!
رفرف بجناحيك مثل العصفور! = Flap your wings like a bird!
حرك يديك للأعلى وللأسفل! = Move your arms up and down!
ارفع يديك عاليا مثل الزرافة! = Reach up high like a giraffe!
ارفع يديك فوق رأسك! = Put your hands up over your head!
كن صغيرا مثل الفأر! = Be small like a mouse!
انزل للأسفل واجلس صغيرا! = Crouch down low and be small!
افتح جناحيك مثل النسر! = Open your wings like an eagle!
افتح يديك للجانبين! = Stretch your arms out wide!
صفق مثل القرد! = Clap like a monkey!
صفق بيديك أمامك! = Clap your hands in front of you!
الدب نائم… لا تتحرك! = The bear is sleeping… don't move!
قف مثل التمثال… ششش! = Stand still like a statue… shh!
اقفز مثل الضفدع! = Jump like a frog!
قلد الحيوانات = Copy the Animals
المس البطاقة! = Touch the card!
ششش… لا تتحرك! = Shh… don't move!
هيا… تحرك، أنت تستطيع! = Come on… move, you can do it!

@camfreeze
لعبة التمثال = Freeze Dance
ارقص! = Dance!
قف! لا تتحرك = Freeze! Don't move!
قف كالتمثال! = Stand still like a statue!
قف! كالتمثال = Freeze! Like a statue!
قف! = Freeze!
أنت تمثال رائع! = You're a great statue!
حرك يديك وارقص! = Move your arms and dance!

@cambody
المس رأسك! = Touch your head!
رأسك = #your head
المس أنفك! = Touch your nose!
أنفك = #your nose
المس أذنك! = Touch your ear!
أذنك = #your ear
المس كتفك! = Touch your shoulder!
كتفك = #your shoulder
المس بطنك! = Touch your tummy!
بطنك = #your tummy
المس ركبتك! = Touch your knee!
ركبتك = #your knee
ارفع يديك! = Put your hands up!
صفق! = Clap!

@camhurdles
اقفز فوق الحواجز = Jump over the hurdles!
المس الشاشة لتقفز! = Touch the screen to jump!
اقفز عندما يقترب منك! = Jump when it gets close!
انزل للأسفل! = Duck down!
اقفز عاليا! = Jump high!
بطل القفز! = Jumping champion!
أنت بطل القفز! = You're a jumping champion!
الآن تأتي الطيور… انزل للأسفل! = Here come the birds… duck down!
هيا مرة أخرى… أسرع! = One more time… faster!
المس الشاشة لتقفز فوق الحواجز! = Touch the screen to jump over the hurdles!
انزل! = Duck!

@camrace
فاز {}! = The {} wins!
فازت {}! = The {} wins!
سباق الجري = Running Race
اركض في مكانك! = Run on the spot!
المس الشاشة بسرعة لتركض! = Tap the screen fast to run!
اركض في مكانك… بسرعة! = Run on the spot… fast!
بسرعة! = Fast!
استعد… = Get ready…
بطل السباق! = Race champion!
لنحاول مرة أخرى! = Let's try again!
أنت بطل السباق! = You're the race champion!
هيا نحاول مرة أخرى! = Let's try again!
اركض في مكانك ليركض حيوانك! = Run on the spot to make your animal run!
اقفز فوق الحاجز! = Jump over the hurdle!
المس الشاشة بسرعة! = Tap the screen fast!
اركض في مكانك… هيا! = Run on the spot… come on!
أسرع! أسرع! = Faster! Faster!

@camrocket
هيا نطير إلى القمر! = Let's fly to the moon!
وصلنا إلى القمر! = We made it to the moon!
هيا نطير إلى المريخ! = Let's fly to Mars!
وصلنا إلى المريخ! = We made it to Mars!
هيا نطير إلى زحل! = Let's fly to Saturn!
وصلنا إلى زحل! = We made it to Saturn!
هيا نطير إلى النجوم! = Let's fly to the stars!
وصلنا إلى النجوم! = We made it to the stars!
صاروخ الفضاء = Space Rocket
انزل للأسفل لتملأ الوقود! = Crouch down to fill the tank!
المس الشاشة لتملأ الوقود! = Touch the screen to fill the tank!
الوقود ممتلئ! = The tank is full!
انطلق! = Blast off!
المس النجوم! = Touch the stars!
اجمع النجوم بيديك! = Collect the stars with your hands!
انزل للأسفل واجلس صغيرا! = Crouch down low and be small!
هيا… تحرك، أنت تستطيع! = Come on… move, you can do it!
استعد للانطلاق! = Get ready for blast-off!
المس الشاشة لتنطلق! = Touch the screen to blast off!
اقفز عاليا! = Jump high!

@camfruit
التقط الفواكه = Catch the fruit!
المس الفواكه لتلتقطها! = Touch the fruit to catch it!
التقط الفواكه بالسلة أو بيديك! = Catch the fruit in the basket or with your hands!
مطر الفواكه! = It's raining fruit!
سلة مليئة! = A full basket!
سلة مليئة بالفواكه! = A basket full of fruit!
هيا نقطف المزيد! = Let's catch some more!
المس الفاكهة بيدك! = Touch the fruit with your hand!

@salon
الشامبو! = Shampoo!
الماء! = Water!
مجفف الشعر! = The hair dryer!
الفرشاة! = The brush!
المقص! = The scissors!
دواء سحري يطيل الشعر! = A magic potion that makes hair grow!
اختاري لونا! = Pick a color!
هيا نجعد الشعر! = Let's curl the hair!
اختاري زينة! = Pick something for her hair!
شعرها يحتاج إلى غسيل! ضعي الشامبو! = Her hair needs a wash! Put on the shampoo!
رغوة كثيرة! اغسليها بالماء! = So many bubbles! Rinse them with water!
شعرها مبلل! جففيه بالهواء! = Her hair is wet! Dry it with the hair dryer!
الآن مشطي شعرها بالفرشاة! = Now brush her hair!
والآن اختاري لونا جميلا، أو تسريحة جديدة! = Now pick a pretty color, or a new hairstyle!
واو! ما أجمل شعرها! = Wow! What beautiful hair!
يا لها من تسريحة رائعة! = What a great hairstyle!
أنت مصففة شعر رائعة! = You're an amazing hairdresser!
شعرها جميل جدا! = Her hair is so pretty!
صالون الشعر = Hair Salon
صورة = #Photo
@salon,dressup
ألوان قوس قزح! = Rainbow colors!
شعر مفتوح! = Long, loose hair!
ذيلان! = Pigtails!
ذيل الحصان! = A ponytail!
ضفيرتان! = Braids!
كعكتان! = Two buns!
اختاري تسريحة! = Pick a hairstyle!

@dressup
لبسي الأميرة = #Dress the Princess
العرض = #The show
اليوم مطر = #Rainy day
اليوم ثلج = #Snowy day
اليوم مشمس = #Sunny day
عرض الباليه = #Ballet show
الغابة السحرية = #Magic forest
إلى البحر = #To the sea
عيد ميلاد سعيد! = Happy birthday!
عيد مبارك! = Eid Mubarak!
حفلة في القصر! = A party at the palace!
السماء تمطر! = It's raining!
الثلج يتساقط! = It's snowing!
الشمس ساطعة! = The sun is shining!
اليوم عيد ميلادها! = It's her birthday!
اليوم العيد! = Today is Eid!
اليوم عرض الباليه! = It's ballet day!
سنذهب إلى الغابة السحرية! = We're going to the magic forest!
سنذهب إلى البحر! = We're going to the sea!
ماذا ستلبس {}؟ = What will {1} wear?
المظلة تحمينا من المطر! = An umbrella keeps us dry!
هذا الحذاء مناسب للمطر! = Boots are great in the rain!
فستان دافئ للثلج! = A warm dress for the snow!
هيا نتزلج على الجليد! = Let's go ice skating!
العباءة تدفئها! = The cape keeps her warm!
القبعة تحمينا من الشمس! = A hat keeps the sun away!
فستان جميل للصيف! = A pretty summer dress!
فستان الأميرة للحفلة! = A princess dress for the party!
تاج لصاحبة العيد! = A crown for the birthday girl!
بالون لعيد الميلاد! = A birthday balloon!
قفطان جديد للعيد! = A new kaftan for Eid!
حذاء جديد للعيد! = New shoes for Eid!
حقيبة للعيدية! = A bag for her Eid gifts!
هذا للباليه! = That's perfect for ballet!
تاج جميل للعرض! = A pretty crown for the show!
مثل جنية الغابة! = Just like a forest fairy!
الآن يمكنها أن تطير! = Now she can fly!
عصا سحرية للجنية! = A magic wand for the fairy!
مثل اليونيكورن! = Just like a unicorn!
زهور من الغابة! = Flowers from the forest!
مثل حورية البحر! = Just like a mermaid!
فستان لامع مثل النجوم! = It sparkles like the stars!
حذاء جميل للرقص! = Pretty shoes for dancing!
تاج يلمع في الليل! = It shines in the night!
مثل العروس! = Just like a bride!
الفساتين! = Dresses!
الأحذية! = Shoes!
التيجان والقبعات! = Crowns and hats!
أشياء جميلة ليدها! = Pretty things to hold!
الأجنحة! = Wings!
الشعر! = Hair!
اختاري لها فستانا جميلا! = Pick a pretty dress for her!
والآن اختاري الحذاء! = Now pick her shoes!
ماذا تلبس على رأسها؟ = What will she wear on her head?
ماذا تحمل في يدها؟ = What will she hold in her hand?
اختاري لها أجنحة! = Pick some wings for her!
هذه الأميرة {}! = This is Princess {1}!
والآن يبدأ العرض! = And now, the show begins!
ارمي لها الورود! = Throw her some flowers!
هي جاهزة! = She's ready!
اضغطي على النجمة! = Tap the star!
ما أجملها! = She's so beautiful!
أميرة رائعة! = A wonderful princess!
يا لها من أميرة جميلة! = What a beautiful princess!
@salon,nails,necklace,unicorn,baby,tea,ballet,cinderella
أهلا يا {}! = Hello, {}!
جميلة جدا! اضغطي على الكاميرا! = So pretty! Tap the camera!
اضغطي على الكاميرا! = Tap the camera!
شكرا لك! = Thank you!

@nails
صالون الأظافر = #Nail Salon
صورة = #Photo
الإسفنجة! = The sponge!
ضعي الملصق على الظفر! = Put the sticker on a nail!
ضعي الخاتم في إصبعها! = Put the ring on her finger!
ارسمي الحناء على يدها! = Draw henna on her hand!
يدها متسخة! نظفيها بالإسفنجة! = Her hand is dirty! Clean it with the sponge!
يدها نظيفة! هيا لوني أظافرها! = Her hand is clean! Let's paint her nails!
والآن زيني الأظافر بالملصقات! = Now decorate the nails with stickers!
اختاري لها خاتما جميلا! = Pick a pretty ring for her!
هيا نرسم الحناء على يدها! = Let's draw henna on her hand!
خمسة! كل الأظافر ملونة! = Five! All the nails are painted!
لامع! = Sparkly!
اختاري لونا! = Pick a color!
ألوان قوس قزح! = Rainbow colors!
فراولة! = A strawberry!
ربطة! = A bow!
جوهرة! = A jewel!
خاتم القلب! = A heart ring!
خاتم الجوهرة! = A jewel ring!
خاتم الزهرة! = A flower ring!
خاتم النجمة! = A star ring!
خاتم الفراشة! = A butterfly ring!
حناء الزهور! = Flower henna!
حناء القمر! = Moon henna!
حناء القلوب! = Heart henna!
حناء الأوراق! = Leaf henna!
أظافر رائعة! = Beautiful nails!
يا لها من يد جميلة! = What a pretty hand!
ما أجمل هذه الألوان! = What lovely colors!

@necklace
عقد الخرز = #Bead Necklace
هيا نصنع لها عقدا كما تحبين! = Let's make her a necklace, any way you like!
انظري إلى الخرز! = Look at the beads!
ما الخرزة التالية؟ = Which bead comes next?
اختاري خرزة! = Pick a bead!
عقد رائع! = A wonderful necklace!
يا له من عقد جميل! = What a pretty necklace!
ما أجمل هذا العقد! = This necklace is so lovely!

@unicorn
اليونيكورن السحري = #Magic Unicorn
أهلا! هذا يونيكورن صغير! = Hello! This is a little unicorn!
شعره متشابك! مشطيه بالفرشاة! = Its mane is all tangled! Brush it with the brush!
هيا نلون شعره وذيله! = Let's color its mane and tail!
اختاري له زينة جميلة! = Choose something pretty for it!
إنه جائع! أطعميه! = It's hungry! Feed it!
الفرشاة = The brush
اختاري لونا = Pick a color
الزينة = Decorations
الطعام = Food
تاج الزهور = A flower crown
عقد القلب = A heart necklace
غطاء النجوم = A starry blanket
ربطة للذيل = A bow for the tail
قلوب ونجوم = Hearts and stars
أجنحة سحرية = Magic wings
ألوان قوس قزح = Rainbow colors
كعكة = Cake
مصاصة = A lollipop
لذيذ! = Yummy!
شكرا! لقد شبعت! = Thank you! I'm full!
هيا نطير = Let's fly
هيا نطير فوق قوس قزح! = Let's fly over the rainbow!
هيا نطير! اسحبي إصبعك إلى الأعلى والأسفل! = Let's fly! Slide your finger up and down!
اجمعي النجوم! = Catch the stars!
عشر نجوم! رائع! = Ten stars! Wonderful!
يونيكورن رائع! = What a wonderful unicorn!
ما أجمل هذا اليونيكورن! = This unicorn is so beautiful!

@baby
العناية بالبيبي = #Baby Care
أهلا! هذا البيبي يحتاج إليك! = Hello! This baby needs you!
البيبي جائع! ماذا نعطيه؟ = The baby is hungry! What shall we give it?
قربي الرضاعة من فمه! = Bring the bottle to its mouth!
شبع البيبي! = The baby is full!
البيبي يريد أن يلعب! = The baby wants to play!
اختاري لعبة وهزيها! = Pick a toy and shake it!
البيبي سعيد جدا! = The baby is so happy!
البيبي متسخ! حان وقت الحمام! = The baby is all dirty! It's bath time!
نظفيه بالإسفنجة! = Wash the baby with the sponge!
والآن اشطفي الصابون بالماء! = Now rinse off the soap with water!
صار نظيفا ولامعا! = All clean and shiny!
البيبي بردان! لبسيه البيجاما! = The baby is cold! Put the pajamas on!
اختاري البيجاما! = Choose the pajamas!
ما أجمل البيجاما! = What lovely pajamas!
البيبي نعسان! نوميه في سريره! = The baby is sleepy! It's time for bed!
هزي السرير يمينا ويسارا! = Rock the cradle from side to side!
هدوء! نام البيبي! = Shhh! The baby is asleep!
أحلام سعيدة! = Sweet dreams!
لا! انظري ماذا يريد البيبي! = No! Look what the baby wants!
خشخيشة = A rattle
يونيكورن = A unicorn
الرضاعة = The bottle
الألعاب = The toys
الحمام = The bath
البيجاما = The pajamas
السرير = The cradle

@tea
حفلة الشاي = #Tea Party
أهلا بالضيوف! هيا نقدم لهم الشاي والحلوى! = Welcome, everyone! Let's serve tea and treats!
أريد شايا من فضلك! = Some tea, please!
أريد حليبا من فضلك! = Some milk, please!
أريد عصيرا من فضلك! = Some juice, please!
أريد قطعة سكر واحدة! = One sugar cube, please!
أريد قطعتي سكر! = Two sugar cubes, please!
أريد ثلاث قطع سكر! = Three sugar cubes, please!
أريد أربع قطع سكر! = Four sugar cubes, please!
أريد خمس قطع سكر! = Five sugar cubes, please!
أريد الكعكة من فضلك! = The cake, please!
أريد الكب كيك من فضلك! = The cupcake, please!
أريد الدونات من فضلك! = The donut, please!
أريد البسكويت من فضلك! = The cookie, please!
أريد الكرواسون من فضلك! = The croissant, please!
أريد البوظة من فضلك! = The ice cream, please!
لا! اسمعي جيدا! = No! Listen carefully!
هذا يكفي! = That's enough!
شكرا! هذا لذيذ! = Thank you! This is yummy!
اسحبي الإبريق إلى الكأس! = Bring the jug to the glass!
اضغطي على السكر وعدي! = Tap the sugar and count!
اضغطي على الحلوى! = Tap the treat!
بالهناء والشفاء! = Enjoy your tea, everyone!
حفلة شاي رائعة! = What a wonderful tea party!

@ballet
راقصة الباليه = #Ballerina
أهلا! اختاري تنورة الراقصة! = Hello! Choose a tutu for the dancer!
بحيرة البجع! = Swan Lake!
أرض الحلوى! = The Land of Sweets!
حديقة الزهور! = The Flower Garden!
اضغطي على النجوم لترقص! = Tap the stars to make her dance!
قفزة رائعة! = What a great leap!
والآن دوريها! حركي إصبعك بسرعة! = Now make her spin! Move your finger fast!
الجمهور سعيد! اضغطي لترمي لها الزهور! = Everyone is cheering! Tap to throw her flowers!
راقصة رائعة! = What a wonderful dancer!

@cinderella
سندريلا = #Cinderella
كان يا ما كان، فتاة طيبة اسمها سندريلا. = Once upon a time, there was a kind girl called Cinderella.
البيت مليء بالغبار! ساعديها في التنظيف! = The house is full of dust! Help her clean it!
البيت نظيف! شكرا لك! = The house is clean! Thank you!
تريد سندريلا أن تذهب إلى حفلة القصر. = Cinderella wants to go to the palace party.
لكن فستانها قديم! = But her dress is old!
جاءت الجنية الطيبة، وأعطتك العصا السحرية! = The good fairy came, and she gave you the magic wand!
حركي العصا فوق اليقطينة! = Wave the wand over the pumpkin!
صارت اليقطينة عربة ذهبية! = The pumpkin is now a golden carriage!
والآن حركي العصا فوق الفئران! = Now wave the wand over the mice!
صارت الفئران خيولا بيضاء! = The mice are now white horses!
والآن سندريلا! اختاري لون فستانها! = Now Cinderella! Choose the color of her dress!
حركي العصا فوق سندريلا! = Wave the wand over Cinderella!
يا له من فستان رائع! = What a wonderful dress!
ذهبي! = Gold!
فضي! = Silver!
هيا إلى القصر! = Off to the palace!
وصلت سندريلا إلى القصر! = Cinderella is at the palace!
حركي إصبعك لترقص! = Move your finger to make her dance!
دقت الساعة! اضغطي على الساعة وعدي! = The clock is striking! Tap the clock and count!
أحد عشر = Eleven
اثنا عشر = Twelve
انتصف الليل! أسرعي إلى البيت يا سندريلا! = It's midnight! Hurry home, Cinderella!
لقد نسيت حذاءها! = She left her shoe behind!
أي حذاء يشبه حذاء سندريلا؟ = Which shoe is the same as Cinderella's?
ليس هذا! حاولي مرة ثانية! = Not this one! Try again!
هذا هو حذاؤها! = That's her shoe!
وعاشت سندريلا في القصر سعيدة! = And Cinderella lived happily in the palace!
النهاية السعيدة! = A happy ending!

@icecream
محل الآيس كريم = #Ice Cream Shop
أهلا بك في محل الآيس كريم! = Welcome to the ice cream shop!
أريد الفراولة! = I'd like strawberry!
أريد الشوكولاتة! = I'd like chocolate!
أريد الفانيليا! = I'd like vanilla!
أريد الليمون! = I'd like lemon!
أريد الفستق! = I'd like pistachio!
أريد التوت! = I'd like blueberry!
ثم الفراولة! = Then strawberry!
ثم الشوكولاتة! = Then chocolate!
ثم الفانيليا! = Then vanilla!
ثم الليمون! = Then lemon!
ثم الفستق! = Then pistachio!
ثم التوت! = Then blueberry!
فراولة! = Strawberry!
شوكولاتة! = Chocolate!
فانيليا! = Vanilla!
ليمون! = Lemon!
فستق! = Pistachio!
توت! = Blueberry!
كرة واحدة! = One scoop!
كرتان! = Two scoops!
ثلاث كرات! = Three scoops!
أربع كرات! = Four scoops!
صلصة الشوكولاتة! = Chocolate sauce!
صلصة الفراولة! = Strawberry sauce!
حبيبات ملونة! = Rainbow sprinkles!
كرزة! = A cherry!
حبة فراولة! = A strawberry!
بسكويت! = A crunchy wafer!
قلب! = A heart!
نجمة! = A star!
مظلة صغيرة! = A little umbrella!
فاجئيني! = Surprise me!
اختاري ما تحبين! = Pick anything you like!
اضغطي على العلبة لتأخذي كرة! = Tap a tub to get a scoop!
اضغطي على السهم لتقدميها! = Tap the arrow to serve it!
زينيها كما تحبين! = Decorate it any way you like!
والآن زينيها كما تحبين! = Now decorate it any way you like!
تفضل! = Here you go!
شكرا لك! = Thank you!
لذيذ جدا! = So yummy!
كل الأصدقاء سعداء! = All the friends are happy!
أحلى محل آيس كريم! = The best ice cream shop ever!

@cupcake
مخبز الكب كيك = #Cupcake Bakery
أهلا! = Hello!
اليوم عيد ميلاد ليلى! = It's Layla's birthday today!
اليوم عيد ميلاد نور! = It's Noor's birthday today!
اليوم عيد ميلاد سلمى! = It's Salma's birthday today!
اليوم عيد ميلاد جود! = It's Jood's birthday today!
اليوم عيد ميلاد مريم! = It's Maryam's birthday today!
هيا نخبز لها الكب كيك! = Let's bake cupcakes for her!
ضعي المكونات في الوعاء! = Put everything in the bowl!
بيضة! = An egg!
دقيق! = Flour!
حليب! = Milk!
زبدة! = Butter!
فراولة! = Strawberry!
شوكولاتة! = Chocolate!
ليمون! = Lemon!
توت! = Blueberry!
والآن اخلطي! = Now mix it!
دوري المضرب! = Stir it round and round!
أسرع! = Faster!
اضغطي على البيضة لتكسريها! = Tap the egg to crack it!
اضغطي على الأكواب لتملئيها! = Tap the cups to fill them!
إلى الفرن! = Into the oven!
هم! = Yum!
اضغطي على الأنف الأحمر! = Tap the red nose!
نضج الكب كيك! = The cupcakes are ready!
اختاري لونا واضغطي على الكب كيك! = Pick a color and tap a cupcake!
والآن زينيه كما تحبين! = Now decorate it any way you like!
قوس قزح! = Rainbow!
حبيبات ملونة! = Rainbow sprinkles!
كرزة! = A cherry!
حبة فراولة! = A strawberry!
نجمة! = A star!
قلب! = A heart!
ربطة! = A bow!
فراشة! = A butterfly!
كب كيك اليونيكورن! = A unicorn cupcake!
اضغطي على الشموع لتطفئيها! = Tap the candles to blow them out!
عيد ميلاد سعيد! = Happy birthday!
أمهر خبازة! = The best baker ever!

@designer
مصممة الأزياء = #Fashion Designer
أهلا! = Hello!
اصنعي لي فستانا جميلا! = Please make me a beautiful dress!
اختاري شكل الفستان! = Choose the shape of the dress!
والآن اختاري القماش! = Now choose the fabric!
قصي على الخط المنقط! = Cut along the dotted line!
اختاري لون الخيط! = Pick a color for the thread!
اضغطي على الدواسة لتخيطي! = Press the pedal to sew!
اضغطي على الفستان لتضعي الزينة! = Tap the dress to decorate it!
اضغطي لتلتقطي الصور! = Tap to take pictures!
فستان الربيع! = A spring dress!
فستان بأكمام واسعة! = A dress with wide sleeves!
قماش القلوب! = Heart fabric!
قماش النجوم! = Star fabric!
قماش الزهور! = Flower fabric!
قماش الفراولة! = Strawberry fabric!
قماش منقط! = Polka-dot fabric!
قماش لامع! = Sparkly fabric!
قماش قوس قزح! = Rainbow fabric!
قماش الثلج! = Snowflake fabric!
ذهبي! = Gold!
قوس قزح! = Rainbow!
زهرة! = A flower!
قلب! = A heart!
نجمة! = A star!
فراشة! = A butterfly!
جوهرة! = A jewel!
ربطة! = A bow!
أكمام! = Sleeves!
تاج! = A crown!
أكمام منفوخة! = Puffy sleeves!
أكمام واسعة! = Wide sleeves!
أكمام كالزهرة! = Petal sleeves!
أكمام طويلة! = Long sleeves!
أكمام صغيرة! = Short sleeves!
استمري! = Keep going!
هيا إلى العرض! = Time for the show!
أهلا بكم في عرض الأزياء! = Welcome to the fashion show!
عشرة على عشرة! = Ten out of ten!
أمهر مصممة أزياء! = The best fashion designer ever!

@teddy
مصنع الدباديب = #Teddy Bear Factory
أهلا بك في مصنع الدباديب! = Welcome to the teddy bear factory!
اختاري دبدوبا لنصنعه! = Pick a cuddly toy to make!
دبدوب! = A teddy bear!
أرنب! = A bunny!
قطة! = A kitty!
باندا! = A panda!
ثعلب! = A fox!
كوالا! = A koala!
اضغطي على الزر لنملأه بالقطن! = Press the button to fill it with fluff!
أصبح ناعما وكبيرا! = Now it's big and soft!
اختاري له قلبا! = Choose a heart for it!
قلب الحب! = A heart full of love!
قلب الفرح! = A heart full of joy!
قلب الشجاعة! = A brave heart!
قلب الأحلام! = A heart full of dreams!
قلب طيب! = A kind heart!
قلب سحري! = A magic heart!
اضغطي على القلب ليدق! = Tap the heart to make it beat!
اسحبي الإبرة لتخيطي بطنه! = Drag the needle to sew up its tummy!
انظري! = Look!
لقد فتح عينيه! = It opened its eyes!
مشطي الفرو الناعم! = Brush the soft fur!
هذا يدغدغني! = That tickles!
ألبسيه أجمل الملابس! = Dress it up in pretty clothes!
ملابس! = Clothes!
قبعة! = A hat!
وشاح! = A scarf!
نظارة! = Glasses!
بالون! = A balloon!
فستان وردي! = A pink dress!
بدلة زرقاء! = Blue overalls!
قميص مخطط! = A striped shirt!
بطل خارق! = A superhero!
كنزة دافئة! = A warm sweater!
تنورة الباليه! = A ballet tutu!
قبعة دافئة! = A warm hat!
قبعة الحفلة! = A party hat!
ربطة عنق! = A bow tie!
قلادة القلب! = A heart necklace!
ميدالية! = A medal!
نظارة القلوب! = Heart glasses!
نظارة النجوم! = Star glasses!
بندق = Hazel*
سكر = Sugar*
لولو = Lulu*
عسل = Honey*
كوكو = Coco*
توتة = Berry*
فستق = Pistachio*
مشمش = Peaches*
اسمي {}! = My name is {1}!
احضنيه بقوة! = Give it a big hug!
أنا أحبك! = I love you!
اضغطي عليهم ليرقصوا! = Tap them to make them dance!

@mermaid
حورية البحر = #Mermaid
أهلا بك على شاطئ البحر! = Welcome to the beach!
اضغطي على الصدفة السحرية! = Tap the magic shell!
انظري! = Look!
أصبحت حورية! = She's a mermaid now!
اختاري ذيل الحورية! = Pick a tail for the mermaid!
ذيل فيروزي! = A turquoise tail!
ذيل وردي! = A pink tail!
ذيل بنفسجي! = A purple tail!
ذيل ذهبي! = A golden tail!
ذيل أزرق! = A blue tail!
ذيل أخضر! = A green tail!
ذيل أحمر! = A red tail!
ذيل قوس قزح! = A rainbow tail!
هيا نسبح! = Let's swim!
اسحبي إصبعك لتسبح الحورية! = Slide your finger to make the mermaid swim!
اتبعي السهم! = Follow the arrow!
أم السمكات تبحث عن صغارها! = Mommy fish is looking for her babies!
ابحثي عن السمكات الصغيرة! = Find the little fish!
شكرا لك! = Thank you!
السلحفاة عالقة في الأعشاب! = The turtle is stuck in the seaweed!
اسحبي الأعشاب عن السلحفاة! = Pull the seaweed off the turtle!
أنقذت السلحفاة! = You saved the turtle!
هذه الأصداف تخبئ اللؤلؤ! = These shells are hiding pearls!
افتحي الأصداف! = Open the shells!
لؤلؤة! = A pearl!
قلادة من اللؤلؤ! = A pearl necklace!
الأخطبوط يريد أن يعزف! = The octopus wants to play music!
اضغطي على الصدفة المضيئة! = Tap the glowing shell!
صندوق الكنز! = A treasure chest!
افتحي صندوق الكنز! = Open the treasure chest!
تاج ملكة البحر! = The sea queen's crown!
كل الأصدقاء سعداء! = All the friends are happy!
أنت ملكة البحر! = You are the queen of the sea!

@ice
أميرة الجليد = #Ice Princess
أهلا بك في بحيرة الجليد! = Welcome to the frozen lake!
اسحبي إصبعك لتتزلج الأميرة! = Slide your finger to make the princess skate!
مري على النجوم بالترتيب! = Skate over the stars in order!
نجمة! = A star!
قلب! = A heart!
فراشة! = A butterfly!
زهرة! = A flower!
تاج! = A crown!
ارسمي ندفة ثلج! = Draw a snowflake!
ذهبي! = Gold!
قوس قزح! = Rainbow!
ندفة رائعة! = What a lovely snowflake!
اضغطي على النجوم لتبني القصر! = Tap the stars to build the castle!
قصر من الجليد! = An ice castle!
كل الأصدقاء سعداء! = All the friends are happy!
أنت أميرة الجليد! = You are the ice princess!

@vet
طبيبة الحيوانات = #Animal Doctor
أهلا بك يا دكتورة! = Welcome, Doctor!
وصلت سيارة الإسعاف! = The ambulance is here!
اضغطي على سيارة الإسعاف! = Tap the ambulance!
رأسي ساخن! = My head feels hot!
آخ! = Ouch!
الشوك يؤلمني! = These thorns hurt!
ساقي تؤلمني! = My leg hurts!
بطني يؤلمني! = My tummy hurts!
أذني تؤلمني! = My ear hurts!
أسناني تؤلمني! = My teeth hurt!
ميزان الحرارة! = The thermometer!
كيس الثلج! = The ice pack!
الدواء! = The medicine!
الملقط! = The tweezers!
القطن! = The cotton ball!
اللاصقة! = The sticky bandage!
جهاز الأشعة! = The X-ray machine!
العظمة! = The bone!
الضمادة! = The bandage!
السماعة! = The stethoscope!
الريشة! = The feather!
المصباح! = The flashlight!
القطرة! = The ear drops!
المرآة الصغيرة! = The little mirror!
فرشاة الأسنان! = The toothbrush!
كوب الماء! = The cup of water!
وسام الشجاعة! = The bravery medal!
ضعي ميزان الحرارة في الفم! = Put the thermometer in the mouth!
ضعي الثلج على الرأس! = Put the ice on the head!
قربي الملعقة من الفم! = Bring the spoon to the mouth!
اسحبي الشوك! = Pull out the thorns!
نظفي الجروح بالقطن! = Clean the scratches with cotton!
ضعي اللاصقات الجميلة! = Put on the pretty bandages!
حركي الجهاز لنرى العظام! = Move the machine to see the bones!
ركبي العظمة! = Put the bone back in place!
لفي الضمادة! = Wrap the bandage around!
زيني الجبيرة! = Decorate the cast!
ضعي السماعة على البطن! = Put the stethoscope on the tummy!
حركي الجهاز لنرى البطن! = Move the machine to look inside the tummy!
دغدغي البطن بالريشة! = Tickle the tummy with the feather!
أضيئي الأذن بالمصباح! = Shine the light into the ear!
دغدغي الأذن بالريشة! = Tickle the ear with the feather!
ضعي ثلاث قطرات في الأذن! = Put three drops in the ear!
اضغطي على الفم ليفتحه! = Tap the mouth to open it!
نظفي الأسنان بالفرشاة! = Brush the teeth!
قربي كوب الماء من الفم! = Bring the cup of water to the mouth!
أعطيه وسام الشجاعة! = Now give a medal for being so brave!
الحرارة عالية! = That's a high fever!
ذهبت الحرارة! = The fever is gone!
هم! = Gulp!
ستصبح بخير! = You'll feel better soon!
خرج الشوك! = The thorns are out!
الجروح نظيفة! = The scratches are clean!
وجدت العظمة المكسورة! = You found the broken bone!
عادت العظمة كما كانت! = The bone is all fixed!
ما أجمل الجبيرة! = What a beautiful cast!
صوت غريب! = What a funny sound!
انظري! = Look!
لعبة في البطن! = There's a toy in the tummy!
خرجت اللعبة! = The toy is out!
خنفساء صغيرة! = A little ladybug!
طارت الخنفساء! = The ladybug flew away!
جراثيم! = Germs!
هربت الجراثيم! = The germs ran away!
أسنان لامعة! = Shiny teeth!
أنا بخير! = I feel great!
شكرا يا دكتورة! = Thank you, Doctor!
كل الأصدقاء بخير! = All the friends feel better!
أمهر طبيبة! = The best doctor ever!

@dollhouse
بيت الدمى = #Dollhouse
أهلا بك في بيت الدمى! = Welcome to the dollhouse!
اضغطي على الباب! = Tap the door!
أريد أن أنام! = I want to sleep!
أريد أن أستحم! = I want to take a bath!
أنا جائعة! = I'm hungry!
أريد أن أرقص! = I want to dance!
أريد فستانا جميلا! = I want a pretty dress!
أريد أن ألعب في الحديقة! = I want to play in the garden!
خذيها إلى غرفة النوم! = Take her to the bedroom!
خذيها إلى الحمام! = Take her to the bathroom!
خذيها إلى المطبخ! = Take her to the kitchen!
خذيها إلى غرفة الجلوس! = Take her to the living room!
خذيها إلى غرفة الملابس! = Take her to the dressing room!
خذيها إلى الحديقة! = Take her to the garden!
غرفة النوم! = The bedroom!
الحمام! = The bathroom!
المطبخ! = The kitchen!
غرفة الجلوس! = The living room!
غرفة الملابس! = The dressing room!
الحديقة! = The garden!
المصباح! = The lamp!
الدبدوب! = The teddy bear!
النافذة! = The window!
البطة! = The duck!
المرآة! = The mirror!
الدش! = The shower!
الفرن! = The oven!
المقلاة! = The frying pan!
البيانو! = The piano!
القطة! = The cat!
الساعة! = The clock!
الخزانة! = The closet!
الشجرة! = The tree!
العصفور! = The bird!
الزهور! = The flowers!
اسحبي الغطاء! = Pull up the blanket!
أطفئي المصباح! = Turn off the lamp!
تصبحين على خير! = Good night!
صباح الخير! = Good morning!
نظفي وجهها بالإسفنجة! = Wash her face with the sponge!
اضغطي على الدش! = Tap the shower!
أنا نظيفة الآن! = I'm all clean now!
اضغطي على المقلاة لتقلبي الفطيرة! = Tap the pan to flip the pancake!
اضغطي على العسل! = Tap the honey!
هم! = Yum!
لذيذ جدا! = So yummy!
اضغطي على المفتاح المضيء! = Tap the glowing key!
ما أجمل رقصتك! = What a beautiful dance!
اختاري لها ملابس جميلة! = Pick some pretty clothes for her!
ادفعي الأرجوحة! = Push the swing!
هذا ممتع جدا! = This is so much fun!
حل المساء! = Night is here!
أضيئي البيت! = Light up the house!
كل الصديقات سعيدات! = All the friends are happy!
أحلى بيت! = Home sweet home!
تم! = Done!
`;

  // ---------- normalisation (same rules as App.vnorm in core.js) ----------
  const norm = (s) => String(s)
    .replace(/[ً-ْٰـ]/g, '')
    .replace(/[^؀-ۿ\s!?.…]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const LETTER = /[ء-ي]/, ARABIC = /[؀-ۿ]/;
  const DIG = '٠١٢٣٤٥٦٧٨٩';
  const digits = (s) => s.replace(/[٠-٩]/g, (d) => DIG.indexOf(d));
  const cut = (s) => { const m = /^([\s\S]*?)([!?.…؟،\s]*)$/.exec(s); return [m[1], m[2].replace(/\s/g, '')]; };
  const TAIL = { '؟': '?', '،': ',' };
  const cap = (s) => s.replace(/^(["“(]?)([a-z])/, (m, a, b) => a + b.toUpperCase());

  let T = null; // parsed on first use: { section: { s: Map(base → entry), p: [pattern…] } }
  function parse() {
    T = { '*': { s: new Map(), p: [] }, names: {} };
    let secs = [T['*']], names = false;
    for (let line of TXT.split('\n')) {
      line = line.trim();
      if (!line) continue;
      if (line[0] === '@') {
        names = line === '@names';
        secs = line.slice(1).split(',').map((id) => T[id] || (T[id] = { s: new Map(), p: [] }));
        continue;
      }
      const i = line.indexOf(' = ');
      const ar = line.slice(0, i), raw = line.slice(i + 3);
      if (names) { T.names[ar] = raw; continue; }
      const shown = raw[0] === '#';
      let en = shown ? raw.slice(1) : raw;
      const key = cut(norm(ar.replace(/\{\}/g, '٭')))[0];
      if (key.includes('٭')) {
        const re = new RegExp('^' + key.split('٭').map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)') + '$');
        secs.forEach((s) => s.p.push({ re, en: cut(en)[0], tail: cut(en)[1], shown }));
      } else {
        const f = /[+~*]$/.test(en) ? en.slice(-1) : '';
        if (f) en = en.slice(0, -1);
        secs.forEach((s) => s.s.set(key, { en: cut(en)[0], tail: cut(en)[1], f, shown }));
      }
    }
    const size = (p) => p.re.source.replace(/\(\.\+\?\)/g, '').length;
    for (const s of Object.values(T)) if (s.p) s.p.sort((a, b) => size(b) - size(a));
  }
  const secsOf = (id) => [T[id], T['*']].filter(Boolean);

  // one word (or a fixed phrase): exact, then with or without ال
  function word(id, w) {
    if (/^[٠-٩]+$/.test(w)) return { en: digits(w), f: '*' };
    const def = /^ال/.test(w);
    for (const s of secsOf(id)) for (const k of [w, def ? w.slice(2) : 'ال' + w]) { const e = s.s.get(k); if (e) return { en: e.en, f: e.f, def, shown: e.shown }; }
    return null;
  }
  const article = (w) => (/^(?:[aeio]|u(?!ni|ku))/i.test(w.en) ? 'an ' : 'a ') + w.en;
  const an = (w) => (w.f ? w.en : article(w));
  const the = (w) => (w.f === '*' ? w.en : 'the ' + w.en);
  const FORM = { '': (w) => w.en, a: an, A: article, t: the, d: (w) => (w.def ? the(w) : an(w)) };
  function fill(en, ws) {
    const w0 = ws[0];
    return en
      .replace(/\[([^\]]*)\]/g, (m, x) => { const o = x.split('|'); return w0.f === '+' ? o[1] : w0.f === '~' && o[2] != null ? o[2] : o[0]; })
      .replace(/\{([aAtd]?)(\d?)\}/g, (m, k, n) => FORM[k](ws[n ? n - 1 : 0]));
  }
  function pattern(id, b) {
    for (const s of secsOf(id)) for (const p of s.p) {
      const m = p.re.exec(b);
      if (!m) continue;
      const ws = m.slice(1).map((x) => word(id, x));
      if (ws.every(Boolean)) return { en: fill(p.en, ws), tail: p.tail, shown: p.shown };
    }
    return null;
  }
  // a run of clauses → its English, or null
  function find(id, run) {
    const [b, t] = cut(run);
    if (!b) return null;
    const e = word(id, b) || pattern(id, b);
    if (!e) return null;
    const own = e.tail || (T[id] && T[id].s.get(b) || T['*'].s.get(b) || {}).tail || '';
    return { en: (e.shown ? e.en : sentence(e.en)) + (t.replace(/[؟،]/g, (c) => TAIL[c]) || own), shown: e.shown, bare: !t && !own };
  }
  const sentence = (s) => cap(s).replace(/([!?.]\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase());

  const memo = new Map();
  function tr(id, text) {
    if (!T) parse();
    const mk = id + '|' + text;
    if (memo.has(mk)) return memo.get(mk);
    const cl = (norm(text).match(/[^!?.…؟،]+[!?.…؟،]*/g) || []).map((c) => c.trim()).filter((c) => LETTER.test(c) || /[٠-٩]/.test(c));
    const runs = [], miss = [];
    for (let i = 0; i < cl.length;) {
      let j = Math.min(cl.length, i + 8), hit = null;
      for (; j > i; j--) { hit = find(id, cl.slice(i, j).join(' ')); if (hit) break; }
      if (hit) { runs.push(hit); i = j; } else { miss.push(cl[i]); i++; }
    }
    const r = { ok: !miss.length && runs.length > 0, runs, miss, text: runs.map((x) => x.en).join(' ').replace(/¦/g, '') };
    if (memo.size > 3000) memo.clear();
    memo.set(mk, r);
    return r;
  }

  // ---------- speech ----------
  const missing = new Set();
  const split = (en) => (en.match(/[^!?.…]+[!?.…]*/g) || []).map((s) => cap(s.trim())).filter((s) => /[a-z0-9]/i.test(s))
    .map((s) => (/[!?.…,]$/.test(s) ? s : s + '.')).flatMap((s) => s.split('¦').map((x) => x.trim()));
  function clauses(id, text) {
    text = String(text);
    if (!LETTER.test(text)) return split(digits(text));
    // «A is for apple! أحسنت!»: English from the game, then an Arabic cheer
    if (/[a-z]/i.test(text)) {
      const c = text.match(/[^!?.…؟]+[!?.…؟]*/g) || [];
      if (c.length > 1) return c.flatMap((x) => clauses(id, x));
    }
    const r = tr(id, text);
    r.miss.forEach((m) => missing.add(id + ': ' + m));
    return r.runs.filter((x) => !x.shown).flatMap((x) => split(x.en));
  }

  // ---------- screen ----------
  function show(id, s) {
    if (!ARABIC.test(s)) return s;
    if (!LETTER.test(s)) return digits(s).replace(/[؟،]/g, (c) => TAIL[c]);
    const a = s.search(/[؀-ۿ«]/);
    let z = s.length; while (z > a && !/[؀-ۿ!?.…»)]/.test(s[z - 1])) z--;
    const whole = tr(id, s.slice(a, z));
    if (whole.ok) return s.slice(0, a) + whole.text + s.slice(z);
    return s.replace(/[؀-ۿ][؀-ۿ\s!?.…]*/g, (m) => {
      const t = m.trim(), r = LETTER.test(t) ? tr(id, t) : null;
      if (r && !r.ok) r.miss.forEach((x) => missing.add(id + ' (screen): ' + x));
      return (r && r.ok ? r.text : digits(t)) + (/\s$/.test(m) ? ' ' : '');
    });
  }

  // ---------- the page ----------
  const gameId = () => (App.current && App.current.def ? App.current.def.id : '*');
  let obs = null;
  const originals = new Map(); // text nodes of the fixed page, to restore Arabic
  function text(n, keep) {
    const v = n.nodeValue;
    if (!v || !ARABIC.test(v) || (n.parentElement && n.parentElement.closest('[data-raw]'))) return;
    const en = show(gameId(), v);
    if (en === v) return;
    if (keep) originals.set(n, v);
    n.nodeValue = en;
  }
  function walk(n, keep) {
    if (n.nodeType === 3) return text(n, keep);
    if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') return;
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    const all = []; while (w.nextNode()) all.push(w.currentNode);
    all.forEach((t) => text(t, keep));
  }
  // English is longer: shrink a question bubble that would pass the screen's edges
  const BUBBLE = '.q-bubble,.mo-ask';
  function fit(b) {
    b.style.fontSize = '';
    b.style.maxWidth = 'none';
    const w = b.offsetWidth, max = innerWidth * 0.91;
    b.style.maxWidth = '';
    if (w > max) b.style.fontSize = (parseFloat(getComputedStyle(b).fontSize) * max) / w + 'px';
  }
  const fitAll = () => { if (App.lang === 'en') document.querySelectorAll(BUBBLE).forEach(fit); };
  window.addEventListener('resize', () => requestAnimationFrame(fitAll));

  // words drawn on a canvas
  const CTX = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (CTX) for (const k of ['fillText', 'strokeText', 'measureText']) {
    const real = CTX[k];
    CTX[k] = function (t, ...a) { return real.call(this, App.lang === 'en' && ARABIC.test(t) ? show(gameId(), String(t)) : t, ...a); };
  }
  function apply() {
    const en = App.lang === 'en';
    document.documentElement.lang = App.lang;
    document.documentElement.dir = en ? 'ltr' : 'rtl';
    const app = document.getElementById('app');
    if (app) { app.lang = App.lang; app.dir = en ? 'ltr' : 'rtl'; }
    document.title = en ? 'Kids World' : 'عالم الصغار';
    // labels of the fixed buttons, for screen readers
    document.querySelectorAll('[data-en]').forEach((n) => {
      if (!n.dataset.ar) n.dataset.ar = n.getAttribute('aria-label');
      n.setAttribute('aria-label', en ? n.dataset.en : n.dataset.ar);
    });
    if (en) {
      if (app) walk(app, true);
      if (!obs) {
        obs = new MutationObserver((list) => {
          const bubbles = new Set();
          for (const m of list) {
            if (m.type === 'characterData') text(m.target);
            else m.addedNodes.forEach((n) => walk(n));
            const at = m.target.nodeType === 1 ? m.target : m.target.parentElement;
            const b = at && at.closest(BUBBLE);
            if (b) bubbles.add(b);
            m.addedNodes.forEach((n) => { if (n.nodeType === 1 && n.isConnected) { if (n.matches(BUBBLE)) bubbles.add(n); else n.querySelectorAll(BUBBLE).forEach((x) => bubbles.add(x)); } });
          }
          bubbles.forEach(fit);
        });
        obs.observe(document.body, { subtree: true, childList: true, characterData: true });
      }
    } else {
      if (obs) { obs.disconnect(); obs = null; }
      originals.forEach((v, n) => { if (n.isConnected) n.nodeValue = v; });
      originals.clear();
    }
  }
  const name = (def) => { if (!T) parse(); return T.names[def.id] || show('*', def.name); };

  // is this exact text in the game's own section? (tools/english.mjs)
  const own = (id, t) => { if (!T) parse(); return !!(T[id] && T[id].s.has(cut(norm(t))[0])); };

  App.EN = { tr, clauses, show, apply, name, split, own, missing };
})();
