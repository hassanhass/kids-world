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
نتعلم ونلعب = Learn and Play*
ألعاب التنظيف = Cleaning Games*
صنع الكيك = Baking Cakes*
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

رحلة اليوم = Today's Trip*
نلعب معا = Play Together*
قصص = Stories*
أعمالي = My Album*
ملصقاتي = My Stickers*
اختر لعبة = Pick a game!
أهلا! = Hello!
أهلا يا بطل! = Hello, superstar!
أهلا! من يلعب هنا؟ = Hello! Who is playing here?
من سيلعب؟ = Who is going to play?
هل أنت ولد أم بنت؟ = Are you a boy or a girl?
ولد = Boy*
بنت = Girl*
أيهم يشبهك؟ = Which one looks like you?
أيهن تشبهك؟ = Which one looks like you?
للأهل: يمكنكم كتابة الاسم وتسجيل صوتكم في صفحة الأهل. = #For parents: you can enter the name and record your voice on the parents' page.
هيا إلى رحلة اليوم! المس صورة، ونبدأ اللعب! = Time for today's trip! Touch a picture, and let's play!
المس صورة، ونبدأ اللعب! = Touch a picture, and let's play!
عندما تنتهي، المس السهم ونكمل الرحلة! = When you're done, touch the arrow, and we'll go on!
رائع! بقيت محطتان. = Great! Two more stops.
رائع! بقيت محطة واحدة. = Great! One more stop.
وصلنا إلى الحديقة! = Here we are in the garden!
هذه أرض حديقتك. المسها، وستنمو زهرة! = This is your garden. Touch the ground, and a flower will grow!
ازرع زهرتك! = Plant your flower!
ما أجمل زهرتك! ستبقى في حديقتك. = What a beautiful flower! It will stay in your garden.
أحسنت! أنهيت رحلة اليوم. = Well done! You finished today's trip.
أنهيت رحلة اليوم! = You finished today's trip!
أنهيت رحلة اليوم! رحلة جديدة غدا. = You finished today's trip! There's a new trip tomorrow.
رحلة جديدة غدا = A new trip tomorrow
بعد قليل نقول: إلى اللقاء! = Soon it will be time to say goodbye!
انتهى وقت اللعب اليوم = Playtime is over for today
انتهى وقت اللعب اليوم. كان يوما رائعا! = Playtime is over for today. What a wonderful day!
والآن نترك الشاشة = Now let's put the screen away
إلى اللقاء! = Goodbye!
إلى اللقاء! أراك غدا. = Goodbye! See you tomorrow.
هيا نرسم شجرة على الورق! = Let's draw a tree on paper!
هيا نقفز مثل الأرنب عشر قفزات! = Let's hop like a bunny ten times!
هيا نعيد الألعاب إلى صندوقها! = Let's put the toys back in their box!
هيا نشرب كأسا من الماء! = Let's drink a glass of water!
هيا نقرأ قصة معا! = Let's read a story together!
هيا نسقي النبتة! = Let's water the plant!
هيا نلعب بالكرة! = Let's play with a ball!
هيا نلعب الغميضة! = Let's play hide and seek!
هيا نعانق من نحب! = Let's hug someone we love!
هيا نغني أغنية معا! = Let's sing a song together!
هيا نرقص معا! = Let's dance together!
هيا نبني برجا عاليا! = Let's build a tall tower!
هيا نساعد في ترتيب المائدة! = Let's help set the table!
هيا نخرج ونبحث عن ورقة شجر جميلة! = Let's go outside and find a pretty leaf!
انظر جيدا! = Look carefully!
على مهلك! = Take your time!
اسمع جيدا! = Listen carefully!
ارسم شيئا، وستجده هنا! = Draw something, and you'll find it here!
العب، واربح الملصقات! = Play and win stickers!
اسحب الملصق إلى الصورة! = Drag the sticker onto the picture!
ما أجمل هذه الصورة! = What a beautiful picture!
افتح الكتاب! = Open the book!
المس الكتاب لنبدأ الحكاية! = Touch the book to start the story!
تمت الحكاية! = The end!
تمت الحكاية! هل أعجبتك؟ = The end! Did you like the story?
حكاية ذات الشعر الذهبي والدببة الثلاثة! المس الكتاب لنبدأ! = The story of Goldilocks and the Three Bears! Touch the book to start!
حكاية ليلى والذئب! المس الكتاب لنبدأ! = The story of Little Red Riding Hood! Touch the book to start!
حكاية الأرنب والسلحفاة! المس الكتاب لنبدأ! = The story of the rabbit and the turtle! Touch the book to start!
حكاية الأسد والفأر! المس الكتاب لنبدأ! = The story of the lion and the mouse! Touch the book to start!

الحديقة = Garden*
المزرعة = Farm*
الغابة = Forest*
البحر = Sea*
الفضاء = Space*
المدينة = City*
القلعة = Castle*
الحفلة = Party*
الدكان = Shop*
الثلج = Snow*
ألماسة = diamond
أمير = prince
أميرة = princess
إشارة المرور = traffic light
بوق = trumpet
بيت = house
تنين = dragon
ثعبان = snake
ثعلب = fox
جنية = fairy
حبار = squid
حمار وحشي = zebra
رائد فضاء = astronaut
رجل آلي = robot
رجل الثلج = snowman
زلاجة = sled
سمكة منفوخة = pufferfish
سيارة شرطة = police car
صحن طائر = flying saucer
صدفة = seashell
طبل = drum
غزال = deer
فرس النهر = hippo
قرش = shark
قلعة = castle
قمر صناعي = satellite
كائن فضائي = alien
كب كيك = cupcake
كوكب الأرض = planet Earth*
كوكب زحل = planet Saturn*
ماعز = goat
مذنب = comet
مفرقعات الحفلة = party popper
نخلة = palm tree
ندفة ثلج = snowflake
وردة = rose
يونيكورن = unicorn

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
parrot = Talking Parrot
ball = Pass the Ball
lift = Lift Together
wings = Butterfly for Two
missions = Superstar Missions
bears = The Three Bears
hood = Little Red Riding Hood
hare = Rabbit and Turtle
lion = Lion and Mouse
myname = Write My Name
market = Supermarket
floats = Float or Sink?
dino = Dinosaur Dig
build = Build with Shapes
traffic = Traffic Light
planets = Trip to the Planets
carwash = Car Wash
dishes = Wash the Dishes
laundry = Washing Machine
tidy = Tidy the Room
trunk = Elephant Vacuum
teeth = Brush the Teeth
bigcake = My Big Cake
tower = Cake Tower
cakeshop = Cake Shop
share = Cake for Everyone
donut = Donut Factory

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
انفخ على الشموع بقوة! = Blow hard on the candles!
انفخ أقوى! = Blow harder!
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
@labels
رجوع = #Back
التالي = #Next
السابق = #Previous
أحبها = #I love it
صورني = #Take my picture
مهمة أخرى = #Another mission
أضف شمعة = #Add a candle
انفخ = #Blow
رشة ملونة = #Sprinkles
اتصل بصديق = #Call a friend
الأرقام = #Numbers
الحرف التالي = #Next letter
الحرف السابق = #Previous letter
الرقم التالي = #Next number
الرقم السابق = #Previous number
الصورة التالية = #Next picture
الصورة السابقة = #Previous picture
المجموعات = #Groups
النرد = #Dice
امسح = #Clear
امسح الرسم = #Clear the drawing
بطاقة = #Card
زينة = #Decorations
سلايم جديد = #New slime
عزف حر = #Free play
قلدني = #Copy me
قوس قزح = #Rainbow
لمعة = #Glitter
ملصق = #Sticker
نجوم لامعة = #Sparkling stars
السلة {} = #The {} basket

@parrot
الببغاء = Talking Parrot
أنا الببغاء! المسني وتكلم، وسأعيد كلامك! = I'm the parrot! Touch me and talk, and I'll repeat what you say!
المس الببغاء وتكلم! = Touch the parrot and talk!
المس صورة، وسأقول اسمها! = Touch a picture, and I'll say its name!
صوت الببغاء = Parrot voice
صوت الفأر = Mouse voice
صوت الدب = Bear voice
صوت الروبوت = Robot voice
صوت الكهف = Cave voice
قل: مرحبا! = Say: hello!
قل: أحبك! = Say: I love you!
قل: بطة! = Say: duck!
قل: سيارة! = Say: car!
قل: موزة! = Say: banana!
قل: مياو! = Say: meow!
قل: فيل كبير! = Say: big elephant!
قل: واحد، اثنان، ثلاثة! = Say: one, two, three!
ما اسمك؟ = What's your name?
اصنع صوت الأسد! = Roar like a lion!
اضحك بصوت عال! = Laugh out loud!
غن لي أغنية! = Sing me a song!

@ball
الكرة بيننا = Pass the Ball
الثعلب = fox
الدور لك! المس {}! = Your turn! Touch the {}!
هدية! ماذا في داخلها؟ نعد إلى عشرة لنفتحها! = A present! What's inside? Let's count to ten to open it!
ارميا الكرة، ونعد معا إلى عشرة! = Throw the ball, and let's count to ten together!
بالون! يكبر مع كل رمية! = A balloon! It gets bigger with every throw!
بيضة! ارمياها بلطف، فقد يخرج منها أحد! = An egg! Throw it gently, somebody may come out!
عشر رميات! أنتما فريق رائع! = Ten throws! You two are a great team!
خرج كتكوت صغير! = A little chick came out!
بوم! كل هذه المفاجآت لكما! = Pop! All these surprises are for you two!
مفاجأة! هدية لكما! = Surprise! A present for you two!
فريق رائع! = Great team!

@lift
ارفعا معا = Lift Together
الثعلب = fox
هيا إلى القمر! اضغطا معا لترتفع السلة! = Let's go to the moon! Press together to lift the basket!
هيا إلى قصر الغيوم! اضغطا معا لترتفع السلة! = Let's go to the castle in the clouds! Press together to lift the basket!
اضغطا معا لترتفع السلة! = Press together to lift the basket!
ساعد صديقك! اضغط أنت أيضا! = Help your friend! You press, too!
السلة مائلة! ارفعا معا! = The basket is tilting! Lift together!
هيا، ارفعا معا! = Come on, lift together!
اقتربنا! ارفعا معا! = Almost there! Lift together!
وصلنا إلى القمر! أنتما فريق رائع! = We made it to the moon! You two are a great team!
وصلنا إلى قصر الغيوم! أنتما فريق رائع! = We made it to the castle in the clouds! You two are a great team!
فريق رائع! = Great team!
ركب {} معنا! = The {} is riding with us!
ركبت {} معنا! = The {} is riding with us!

@wings
جناح لك وجناح لي = Butterfly for Two
فراشة بلا ألوان! لونا الجناحين معا، جناح لك وجناح لي! = A butterfly without colors! Color the wings together, one wing for you and one wing for me!
فراشة جديدة! لونا الجناحين معا! = A new butterfly! Color the wings together!
لونا الجناحين معا! = Color the wings together!
مرر إصبعك على الجناح لتلونه! = Slide your finger over a wing to color it!
كل رسمة على جناح تظهر على الجناح الآخر! = What you draw on one wing shows up on the other wing!
والآن الجناح الآخر! = Now the other wing!
فراشة رائعة! المس الزر لتطير! = What a wonderful butterfly! Touch the button to let it fly!
المس الزر لتطير الفراشة! = Touch the button to let the butterfly fly!
طيري يا فراشة! = Fly, butterfly!
فراشتنا! = Our butterfly!
ما أجمل فراشتكما! حفظتها في الألبوم. = Your butterfly is beautiful! I saved it in the album.

@missions
مهمات الأبطال = Superstar Missions
أنا الثعلب! عندي لك مهمات. هيا يا بطل! = I'm Fox! I have missions for you. Let's go, superstar!
وجدته! = I found it!
فعلتها! = I did it!
هل وجدته؟ المس الزر! = Did you find it? Touch the button!
هل فعلتها؟ المس الزر! = Did you do it? Touch the button!
خمس مهمات! = Five missions!
أتممت خمس مهمات! أنت بطل! = You finished five missions! You're a superstar!
أحضر شيئا لونه {}! = Bring something {}!
أحضر جوربين! = Bring two socks!
أحضر حذاءك! = Bring your shoes!
أحضر كتابا تحبه! = Bring a book you love!
أحضر ملعقة! = Bring a spoon!
أحضر شيئا صغيرا جدا! = Bring something very small!
أحضر شيئا كبيرا! = Bring something big!
أحضر شيئا مستديرا! = Bring something round!
أحضر شيئا ناعما! = Bring something soft!
ارقص معي! = Dance with me!
اقفز خمس مرات! = Jump five times!
اقفز مثل الضفدع! = Jump like a frog!
امش مثل الفيل! = Walk like an elephant!
امش مثل البطة! = Walk like a duck!
در حول نفسك! = Turn around in a circle!
صفق خمس مرات! = Clap five times!
قف على قدم واحدة! = Stand on one foot!
المس الأرض، ثم المس السماء! = Touch the ground, then reach for the sky!
المس أنفك، ثم المس أذنيك! = Touch your nose, then touch your ears!
عد أصابع يدك! = Count the fingers on your hand!
أغمض عينيك واسمع! ماذا تسمع؟ = Close your eyes and listen! What can you hear?
انظر من النافذة! ماذا ترى؟ = Look out of the window! What can you see?
اشرب قليلا من الماء! = Drink a little water!
ضع لعبة واحدة في مكانها! = Put one toy back in its place!
عانق من بجانبك! = Give a hug to somebody near you!
اضرب كفك بكف من بجانبك! = Give a high five to somebody near you!
أرسل قبلة لمن تحبه! = Blow a kiss to somebody you love!
أضحك من بجانبك! = Make somebody near you laugh!
قل شكرا لمن ساعدك اليوم! = Say thank you to somebody who helped you today!
قل لمن بجانبك: أنا أحبك! = Say to somebody near you: I love you!

@bears
الدببة الثلاثة = The Three Bears
ذات الشعر الذهبي والدببة الثلاثة = Goldilocks and the Three Bears
في بيت صغير في الغابة عاشت ثلاثة دببة. المس الدببة لتسلم عليك! = Three bears lived in a little house in the forest. Touch the bears to say hello!
المس الدببة! = Touch the bears!
أنا بابا دب! = I'm Papa Bear!
أنا ماما دبة! = I'm Mama Bear!
وأنا الدب الصغير! = And I'm Baby Bear!
كان الحساء ساخنا جدا، فخرجت الدببة إلى الغابة حتى يبرد. المس الباب! = The porridge was too hot, so the bears went for a walk in the forest. Touch the door!
المس الباب! = Touch the door!
هيا بنا نتمشى! = Let's go for a walk!
ثم جاءت بنت اسمها ذهبية، ودخلت البيت، وكانت جائعة. أي حساء يعجبها؟ = Then a girl called Goldilocks came into the house, and she was hungry. Which porridge will she like?
المس الأطباق! = Touch the bowls!
آه! هذا الحساء ساخن جدا! = Ouch! This porridge is too hot!
أوه! هذا الحساء بارد جدا! = Oh! This porridge is too cold!
هذا الحساء لذيذ! = This porridge is just right!
يم! ما ألذ هذا الحساء! = Yum! This porridge is just right!
وأكلت ذهبية حساء الدب الصغير كله! = And Goldilocks ate all of Baby Bear's porridge!
تعبت ذهبية، وأرادت أن تجلس. أي كرسي يناسبها؟ = Goldilocks was tired and wanted to sit down. Which chair is right for her?
المس الكراسي! = Touch the chairs!
هذا الكرسي كبير جدا! = This chair is too big!
وهذا الكرسي قاس جدا! = And this chair is too hard!
هذا الكرسي مناسب تماما! = This chair is just right!
آه! انكسر الكرسي! = Oh no! The chair broke!
صعدت ذهبية إلى غرفة النوم، ووجدت ثلاثة أسرة. أين تنام؟ = Goldilocks went up to the bedroom and found three beds. Where will she sleep?
المس الأسرة! = Touch the beds!
هذا السرير قاس جدا! = This bed is too hard!
وهذا السرير طري جدا! = And this bed is too soft!
هذا السرير مريح! = This bed is just right!
ونامت ذهبية نوما عميقا. = And Goldilocks fell fast asleep.
عادت الدببة إلى البيت، ورأت كل شيء! ماذا تقول الدببة؟ = The bears came home and saw everything! What do the bears say?
من جلس على الكراسي؟ = Who has been sitting on our chairs?
من أكل من حسائي؟ = Who has been eating my porridge?
ومن ينام في سريري؟ = And who is sleeping in my bed?
استيقظت ذهبية، ورأت الدببة! = Goldilocks woke up and saw the bears!
خجلت ذهبية، وقالت: أنا آسفة! ثم أصلحت الكرسي. المس المطرقة لتساعدها! = Goldilocks was sorry. She said: I'm sorry! Then she fixed the chair. Touch the hammer to help her!
المس المطرقة! = Touch the hammer!
صار الكرسي جديدا! شكرا! = The chair is as good as new! Thank you!
ومنذ ذلك اليوم صارت ذهبية صديقة الدببة، وأكلوا الحساء معا! المس الأصدقاء! = From that day on, Goldilocks was the bears' friend, and they ate their porridge together! Touch the friends!
المس الأصدقاء! = Touch the friends!
أهلا بك في بيتنا! = Welcome to our home!
هيا نلعب معا بعد الطعام! = Let's play together after we eat!
شكرا يا أصدقائي! = Thank you, my friends!

@hood
ليلى والذئب = Little Red Riding Hood
أعدت أم ليلى كعكا لذيذا للجدة. المس الكعكات الثلاث لتضعها في السلة! = Red Riding Hood's mom made yummy cakes for Grandma. Touch the three cakes to put them in the basket!
المس الكعكات! = Touch the cakes!
مع السلامة يا ليلى! سلمي على جدتك! = Goodbye, Red Riding Hood! Say hello to Grandma!
مشت ليلى في الغابة، ورأت أزهارا جميلة. اقطف خمس زهرات للجدة! = Red Riding Hood walked through the forest and saw beautiful flowers. Pick five flowers for Grandma!
المس الأزهار! = Touch the flowers!
ششش! من يختبئ خلف الشجرة؟ المس الشجرة! = Shh! Who is hiding behind the tree? Touch the tree!
المس الشجرة! = Touch the tree!
مرحبا يا ليلى! إلى أين؟ = Hello, Red Riding Hood! Where are you going?
إلى بيت جدتي! معي كعك لذيذ! = To my grandma's house! I have yummy cakes!
يم! أنا أحب الكعك! = Yum! I love cakes!
ركض الذئب إلى بيت الجدة، والجدة في الحديقة! لبس ثيابها ليأخذ الكعك. المس القبعة، والنظارة، والسرير! = The wolf ran to Grandma's house, but Grandma was in the garden! He put on her clothes to get the cakes. Touch the cap, the glasses and the bed!
المس القبعة والنظارة والسرير! = Touch the cap, the glasses and the bed!
لبس القبعة! = He put on the cap!
ولبس النظارة! = He put on the glasses!
ونام في سرير الجدة! = And he got into Grandma's bed!
دخلت ليلى، وقالت: ما أكبر أذنيك يا جدتي! المس أذني الذئب، ثم عينيه، ثم فمه! = Red Riding Hood came in and said: Grandma, what big ears you have! Touch the wolf's ears, then his eyes, then his mouth!
المس الذئب! = Touch the wolf!
حتى أسمعك جيدا! = So I can hear you better!
وما أكبر عينيك! = And what big eyes you have!
حتى أراك جيدا! = So I can see you better!
وما أكبر فمك! = And what a big mouth you have!
حتى آكل الكعك! = So I can eat the cakes!
أنت لست جدتي! أنت الذئب! = You're not my grandma! You're the wolf!
عادت الجدة، وقالت: يا ذئب، الكعك نطلبه بأدب! خجل الذئب، وقال: أنا آسف، أنا جائع. المس السلة لتعطيه كعكة! = Grandma came back and said: Wolf, we ask for cakes nicely! The wolf was sorry. He said: I'm sorry, I'm hungry. Touch the basket to give him a cake!
المس السلة! = Touch the basket!
شكرا! ما ألذ هذا الكعك! = Thank you! This cake is so yummy!
شربوا الشاي معا، وصار الذئب صديقا مؤدبا. المس الأصدقاء! = They all had tea together, and the wolf became a polite friend. Touch the friends!
المس الأصدقاء! = Touch the friends!
أهلا بكم في حديقتي! = Welcome to my garden!
من فضلكم، كعكة أخرى! = Another cake, please!
ما أجمل هذا اليوم! = What a lovely day!
ومنذ ذلك اليوم تمشي ليلى في الغابة مع أمها، لا وحدها. = From that day on, Red Riding Hood walks in the forest with her mom, never alone.

@hare
الأرنب والسلحفاة = The Rabbit and the Turtle
كان الأرنب سريعا جدا، وكانت السلحفاة بطيئة جدا. المس الأرنب، ثم المس السلحفاة! = The rabbit was very fast, and the turtle was very slow. Touch the rabbit, then touch the turtle!
المس الأرنب والسلحفاة! = Touch the rabbit and the turtle!
الأرنب يركض بسرعة! = The rabbit runs fast!
السلحفاة تمشي ببطء. = The turtle walks slowly.
قال الأرنب: أنا أسرع منك! فقالت السلحفاة: هيا نتسابق! المس العلم ثلاث مرات ليبدأ السباق! = The rabbit said: I'm faster than you! The turtle said: Let's have a race! Touch the flag three times to start the race!
المس العلم! = Touch the flag!
واحد! انطلقا! = One! Go!
سبق الأرنب السلحفاة، وصار بعيدا جدا. ثم قال: سأنام قليلا تحت الشجرة! المس الأرنب لينام! = The rabbit ran far ahead of the turtle. Then he said: I'll take a little nap under the tree! Touch the rabbit to put him to sleep!
المس الأرنب! = Touch the rabbit!
نام الأرنب! = The rabbit fell asleep!
أما السلحفاة فلم تتوقف. خطوة، ثم خطوة، ثم خطوة! المسها لتمشي، ولا توقظ الأرنب! = But the turtle did not stop. Step by step by step! Touch her to help her walk, but don't wake the rabbit!
المس السلحفاة لتمشي! = Touch the turtle to help her walk!
المس السلحفاة! = Touch the turtle!
ششش! الأرنب نائم! = Shh! The rabbit is sleeping!
استيقظ الأرنب، وركض بسرعة! لكن السلحفاة قريبة من خط النهاية. المسها لتصل! = The rabbit woke up and ran fast! But the turtle is close to the finish line. Touch her to help her get there!
وصلت السلحفاة أولا! فازت السلحفاة! = The turtle got there first! The turtle won!
فازت السلحفاة لأنها لم تتوقف! المس الميدالية لتلبسها السلحفاة! = The turtle won because she never stopped! Touch the medal to give it to the turtle!
المس الميدالية! = Touch the medal!
مبارك يا سلحفاة! = Congratulations, turtle!
أحسنت يا صديقتي! لن أنام في السباق مرة أخرى! = Well done, my friend! I will never sleep in a race again!
النهاية = #FINISH

@lion
الأسد والفأر = The Lion and the Mouse
كان الأسد الكبير نائما تحت الشجرة. جاء فأر صغير يلعب فوقه! المس الفأر! = The big lion was sleeping under the tree. A little mouse came to play on top of him! Touch the mouse!
المس الفأر! = Touch the mouse!
على رأس الأسد! = On the lion's head!
على بطن الأسد! = On the lion's tummy!
على ذيل الأسد! = On the lion's tail!
استيقظ الأسد، وأمسك الفأر! المس الأسد لتسمع صوته! = The lion woke up and caught the mouse! Touch the lion to hear his voice!
المس الأسد! = Touch the lion!
أرجوك، اتركني! وسأساعدك يوما ما! = Please, let me go! One day I will help you!
ضحك الأسد، وقال: أنت صغير جدا! كيف تساعدني؟ لكنه كان طيبا. المس يده ليترك الفأر! = The lion laughed and said: You are so little! How can you help me? But he was kind. Touch his paw to let the mouse go!
المس يد الأسد! = Touch the lion's paw!
شكرا أيها الأسد الطيب! = Thank you, kind lion!
وبعد أيام وقع الأسد في شبكة الصياد! زأر الأسد، فسمعه الفأر. المس الفأر ليأتي بسرعة! = Some days later, the lion fell into a hunter's net! The lion roared, and the mouse heard him. Touch the mouse to make him come quickly!
أنا قادم يا صديقي! = I'm coming, my friend!
قال الفأر: سأقطع الحبال بأسناني! المس العقد، وعد معي! = The mouse said: I'll cut the ropes with my teeth! Touch the knots, and count with me!
المس العقد! = Touch the knots!
صار الأسد حرا! = The lion is free!
قال الأسد: شكرا يا صديقي الصغير! الصغير يساعد الكبير أيضا. المس الأسد ليعانق الفأر! = The lion said: Thank you, my little friend! Little ones can help big ones, too. Touch the lion to make him hug the mouse!
أنت أفضل صديق! = You're the best friend ever!
وعاش الأسد والفأر صديقين. = And the lion and the mouse were friends forever.

@bigcake
اختر ثلاثة ألوان للكعكة! = Pick three colors for your cake!
إلى الفرن! = Into the oven!
ضع الطبقات فوق بعضها! = Stack up the layers!
ادهن الكعكة بالكريمة! = Spread the frosting all over the cake!
كعكة ناعمة وجميلة! = Smooth and beautiful!
صب الصلصة فوق الكعكة! = Pour the sauce over the cake!
زين الكعكة كما تحب! = Decorate the cake any way you like!
ضع الشموع على الكعكة! = Put the candles on the cake!
انفخ على الشموع! = Blow out the candles!
يا سلام! كل الشموع انطفأت! = Wow! You blew out all the candles!
والآن اقطع الكعكة! = Now cut the cake!
انظر إلى ألوان الكعكة! = Look at all the colors inside!
ما أجمل كعكتك! شكرا يا أمهر خباز! = What a beautiful cake! Thank you, best baker ever!
كعكتي الكبيرة = My Big Cake
كعكة رائعة! = What a wonderful cake!
فراولة! = Strawberry!
شوكولاتة! = Chocolate!
كراميل! = Caramel!
كرزة! = A cherry!
كيوي! = Kiwi!
برتقال! = An orange slice!
توت! = Blueberries!
نجمة! = A star!
قلب! = A heart!
كريمة! = Whipped cream!
زهرة! = A flower!
حلوى! = Candy!

@tower
اضغط لتنزل الطبقة فوق الكعكة! = Tap to drop the layer onto the cake!
والآن الكرزة فوق القمة! = And now the cherry on top!
برج الكيك = Cake Tower
برج الكيك! = A cake tower!
نم نم! لذيذة! = Yum, yum! Delicious!
شكرا! أحب الكيك! = Thank you! I love cake!
عشر طبقات! وصلت الكعكة إلى القمر! = Ten layers! The cake reached the moon!
ما أعلى هذا البرج! أحسنت البناء! = What a tall tower! Great building!

@cakeshop
محل الكيك = Cake Shop
بيضاء = white*
بنية = brown*
أريد كعكة {}! = I'd like {A1} cake, please!
ضع عليها زهرة واحدة! = Put one flower on it!
ضع عليها زهرتين! = Put two flowers on it!
ضع عليها فراولة واحدة! = Put one strawberry on it!
ضع عليها فراولتين! = Put two strawberries on it!
ضع عليها كرزة واحدة! = Put one cherry on it!
ضع عليها كرزتين! = Put two cherries on it!
ضع عليها نجمة واحدة! = Put one star on it!
ضع عليها نجمتين! = Put two stars on it!
ضع عليها قلبا واحدا! = Put one heart on it!
ضع عليها قلبين! = Put two hearts on it!
ضع عليها ثلاث زهور! = Put three flowers on it!
ضع عليها أربع زهور! = Put four flowers on it!
ضع عليها خمس زهور! = Put five flowers on it!
ضع عليها ثلاث فراولات! = Put three strawberries on it!
ضع عليها أربع فراولات! = Put four strawberries on it!
ضع عليها خمس فراولات! = Put five strawberries on it!
ضع عليها ثلاث كرزات! = Put three cherries on it!
ضع عليها أربع كرزات! = Put four cherries on it!
ضع عليها خمس كرزات! = Put five cherries on it!
ضع عليها ثلاث نجمات! = Put three stars on it!
ضع عليها أربع نجمات! = Put four stars on it!
ضع عليها خمس نجمات! = Put five stars on it!
ضع عليها ثلاثة قلوب! = Put three hearts on it!
ضع عليها أربعة قلوب! = Put four hearts on it!
ضع عليها خمسة قلوب! = Put five hearts on it!
أعط الكعكة للزبون! = Give the cake to the customer!
نم نم! شكرا لك! = Yum, yum! Thank you!
شكرا! ما ألذها! = Thank you! It's so yummy!
هذه أطيب كعكة في العالم! = This is the best cake in the world!
شكرا! سآتي غدا أيضا! = Thank you! I'll come back tomorrow!
خمس كعكات لخمسة أصدقاء! أحسنت! = Five cakes for five friends! Well done!
أمهر بائع كيك! = The best cake seller ever!

@share
كعكة للجميع = Cake for Everyone
اقطع الكعكة لصديقين! = Cut the cake for two friends!
اقطع الكعكة لثلاثة أصدقاء! = Cut the cake for three friends!
اقطع الكعكة لأربعة أصدقاء! = Cut the cake for four friends!
اقطع الكعكة لخمسة أصدقاء! = Cut the cake for five friends!
اقطع الكعكة لستة أصدقاء! = Cut the cake for six friends!
قطعتان متساويتان! = Two equal pieces!
ثلاث قطع متساوية! = Three equal pieces!
أربع قطع متساوية! = Four equal pieces!
خمس قطع متساوية! = Five equal pieces!
ست قطع متساوية! = Six equal pieces!
قطعة لكل صديق! = One piece for each friend!
عندي قطعة! شكرا! = I have a piece! Thank you!
كل صديق أخذ قطعة! هذا عدل! = Every friend got a piece! That's fair!
ما أجمل أن نتقاسم الكعكة مع الأصدقاء! = It's so nice to share cake with friends!
ما أجمل المشاركة! = Sharing is fun!

@donut
مصنع الدونات = Donut Factory
مرر إصبعك حول الدونات! = Move your finger around the donut!
ما أجمل لمعانها! = Look how shiny it is!
رش السكر الملون! = Shake on the sprinkles!
والآن واحدة جديدة! = Now let's make a new one!
أربع دونات لأربعة أصدقاء! = Four donuts for four friends!
نم نم! لذيذة! = Yum, yum! Delicious!
يا لها من دونات لذيذة! أحسنت يا أمهر خباز! = What delicious donuts! Well done, best baker ever!
أطيب دونات! = The yummiest donuts!
شوكولاتة! = Chocolate!

@carwash
مغسلة السيارات = Car Wash
جاءت السيارة الحمراء! = Here comes the red car!
جاءت الحافلة! = Here comes the bus!
جاءت سيارة الإطفاء! = Here comes the fire truck!
جاءت سيارة الشرطة! = Here comes the police car!
جاءت سيارة الإسعاف! = Here comes the ambulance!
جاء الجرار! = Here comes the tractor!
رش الماء على الطين! = Spray water on the mud!
افرك بالإسفنجة والصابون! = Scrub with the sponge and soap!
والآن جفف بالمنشفة! = Now dry it with the towel!
صارت نظيفة ولامعة! = It's clean and shiny!
صار نظيفا ولامعا! = It's clean and shiny!
اشطف الرغوة بالماء! = Rinse off the foam with water!
كل السيارات نظيفة! أنت بطل النظافة! = All the cars are clean! You're a cleaning superstar!
بطل النظافة! = Cleaning superstar!
الماء = #Water
الإسفنجة = #Sponge
المنشفة = #Towel

@dishes
غسل الصحون = Wash the Dishes
افرك الصحن بالإسفنجة! = Scrub the plate with the sponge!
افتح الماء! = Turn on the water!
هيا نعزف على الصحون! = Let's play music on the dishes!
كل الصحون نظيفة! = All the dishes are clean!
كل الصحون نظيفة! شكرا لك يا بطل! = All the dishes are clean! Thank you, superstar!

@laundry
غسالة الملابس = Washing Machine
هذه ملابس متسخة! = These clothes are dirty!
ضع الملابس في الغسالة! = Put the clothes into the washing machine!
أضف الصابون! = Add the soap!
اضغط الزر الأخضر! = Press the green button!
دور الملابس بإصبعك! = Spin the clothes with your finger!
انشر الملابس على الحبل! = Hang the clothes on the line!
ضع كل جورب بجانب أخيه! = Put each sock next to its twin!
هذا الجورب لا يشبهه! = That sock doesn't match!
أحسنت! الجوربان متشابهان! = Well done! The socks match!
الملابس نظيفة! = The clothes are clean!
الملابس نظيفة ورائحتها جميلة! = The clothes are clean and smell so nice!

@tidy
رتب الغرفة = Tidy the Room
الغرفة ليست مرتبة! هيا نرتبها! = The room is messy! Let's tidy it up!
ضع كل شيء في مكانه! = Put everything in its place!
أين مكان الكرة؟ = Where does the ball go?
الكرة في صندوق الألعاب! = The ball goes in the toy box!
أين مكان السيارة؟ = Where does the car go?
السيارة في صندوق الألعاب! = The car goes in the toy box!
أين مكان الدب؟ = Where does the teddy bear go?
الدب في صندوق الألعاب! = The teddy bear goes in the toy box!
أين مكان المكعبات؟ = Where do the blocks go?
المكعبات في صندوق الألعاب! = The blocks go in the toy box!
أين مكان البطة؟ = Where does the duck go?
البطة في صندوق الألعاب! = The duck goes in the toy box!
أين مكان الكتاب؟ = Where does the book go?
الكتاب على رف الكتب! = The book goes on the bookshelf!
أين مكان القميص؟ = Where does the shirt go?
القميص في سلة الملابس! = The shirt goes in the laundry basket!
أين مكان الجورب؟ = Where does the sock go?
الجورب في سلة الملابس! = The sock goes in the laundry basket!
أين مكان السروال؟ = Where do the shorts go?
السروال في سلة الملابس! = The shorts go in the laundry basket!
أين مكان القبعة؟ = Where does the hat go?
القبعة في سلة الملابس! = The hat goes in the laundry basket!
أين مكان الورقة؟ = Where does the paper go?
الورقة في سلة المهملات! = The paper goes in the trash can!
أين مكان قشرة الموز؟ = Where does the banana peel go?
قشرة الموز في سلة المهملات! = The banana peel goes in the trash can!
أين مكان لب التفاحة؟ = Where does the apple core go?
لب التفاحة في سلة المهملات! = The apple core goes in the trash can!
قبل = #Before
بعد = #After
انظر! قبل الترتيب، وبعد الترتيب! = Look! Before, and after!
ما أجمل الغرفة! = What a lovely room!
ما أجمل الغرفة! شكرا لك يا بطل! = What a lovely room! Thank you, superstar!

@trunk
الفيل الشفاط = Elephant Vacuum
هبت الريح واتسخت الحديقة! = The wind blew, and now the garden is a mess!
حرك خرطوم الفيل واشفط الأوراق! = Move the elephant's trunk and suck up the leaves!
هبت الريح مرة أخرى! = The wind is blowing again!
آه… آه… هاتشي! = Ah… ah… achoo!
صارت الحديقة نظيفة ومليئة بالزهور! = The garden is clean and full of flowers!
حديقة جميلة! = What a beautiful garden!

@teeth
نظف الأسنان = Brush the Teeth
جاء التمساح! = Here comes the crocodile!
جاء الأسد! = Here comes the lion!
جاء القرش! = Here comes the shark!
جاء الأرنب! = Here comes the bunny!
جاء فرس النهر! = Here comes the hippo!
أخرج الطعام من بين الأسنان! = Take out the food stuck in the teeth!
نظف الأسنان بالفرشاة! = Brush the teeth!
أعطه الماء ليتمضمض! = Give it some water to rinse!
أسنان بيضاء ولامعة! = Shiny white teeth!
أسنان نظيفة! = Clean teeth!
ونحن أيضا ننظف أسناننا كل يوم! = And we brush our teeth every day, too!

@myname
أكتب اسمي = Write My Name
هيا نكتب اسمك! = Let's write your name!
ضع كل حرف في مكانه! = Put each letter in its place!
هذا اسمك! ما أجمله! = That's your name! It's beautiful!
ثلاث كلمات كاملة! أنت تكتب! = Three whole words! You can write!
كاتب صغير! = A little writer!
هذه الألف المقصورة! = #Alif
هذه التاء المربوطة! = #Taa
هذه همزة! = #Hamza
بابا! = #Daddy!
ماما! = #Mommy!
بط! = #Ducks!
سمك! = #Fish!
يد! = #Hand!

@market
السوبرماركت = Supermarket
هيا نتسوق! انظر إلى القائمة! = Let's go shopping! Look at the list!
نحتاج إجاصة واحدة! = We need one pear!
نحتاج إجاصتين! = We need two pears!
نحتاج ثلاث إجاصات! = We need three pears!
نحتاج أربع إجاصات! = We need four pears!
نحتاج خمس إجاصات! = We need five pears!
نحتاج برتقالة واحدة! = We need one orange!
نحتاج برتقالتين! = We need two oranges!
نحتاج ثلاث برتقالات! = We need three oranges!
نحتاج أربع برتقالات! = We need four oranges!
نحتاج خمس برتقالات! = We need five oranges!
نحتاج بطيخة واحدة! = We need one watermelon!
نحتاج بطيختين! = We need two watermelons!
نحتاج ثلاث بطيخات! = We need three watermelons!
نحتاج أربع بطيخات! = We need four watermelons!
نحتاج خمس بطيخات! = We need five watermelons!
نحتاج بيضة واحدة! = We need one egg!
نحتاج بيضتين! = We need two eggs!
نحتاج ثلاث بيضات! = We need three eggs!
نحتاج أربع بيضات! = We need four eggs!
نحتاج خمس بيضات! = We need five eggs!
نحتاج تفاحة واحدة! = We need one apple!
نحتاج تفاحتين! = We need two apples!
نحتاج ثلاث تفاحات! = We need three apples!
نحتاج أربع تفاحات! = We need four apples!
نحتاج خمس تفاحات! = We need five apples!
نحتاج جزرة واحدة! = We need one carrot!
نحتاج جزرتين! = We need two carrots!
نحتاج ثلاث جزرات! = We need three carrots!
نحتاج أربع جزرات! = We need four carrots!
نحتاج خمس جزرات! = We need five carrots!
نحتاج سمكة واحدة! = We need one fish!
نحتاج سمكتين! = We need two fish!
نحتاج ثلاث سمكات! = We need three fish!
نحتاج أربع سمكات! = We need four fish!
نحتاج خمس سمكات! = We need five fish!
نحتاج فراولة واحدة! = We need one strawberry!
نحتاج فراولتين! = We need two strawberries!
نحتاج ثلاث فراولات! = We need three strawberries!
نحتاج أربع فراولات! = We need four strawberries!
نحتاج خمس فراولات! = We need five strawberries!
نحتاج موزة واحدة! = We need one banana!
نحتاج موزتين! = We need two bananas!
نحتاج ثلاث موزات! = We need three bananas!
نحتاج أربع موزات! = We need four bananas!
نحتاج خمس موزات! = We need five bananas!
نحتاج رغيفا واحدا! = We need one loaf of bread!
نحتاج رغيفين! = We need two loaves of bread!
نحتاج ثلاثة أرغفة! = We need three loaves of bread!
نحتاج أربعة أرغفة! = We need four loaves of bread!
نحتاج خمسة أرغفة! = We need five loaves of bread!
نحتاج علبة حليب واحدة! = We need one carton of milk!
نحتاج علبتي حليب! = We need two cartons of milk!
نحتاج ثلاث علب حليب! = We need three cartons of milk!
نحتاج أربع علب حليب! = We need four cartons of milk!
نحتاج خمس علب حليب! = We need five cartons of milk!
نحتاج قطعة جبن واحدة! = We need one piece of cheese!
نحتاج قطعتي جبن! = We need two pieces of cheese!
نحتاج ثلاث قطع جبن! = We need three pieces of cheese!
نحتاج أربع قطع جبن! = We need four pieces of cheese!
نحتاج خمس قطع جبن! = We need five pieces of cheese!
إلى الصندوق! = To the checkout!
مرر الأشياء على الضوء الأحمر! = Slide the things over the red light!
ادفع قطعة نقود واحدة! = Pay one coin!
ادفع قطعتي نقود! = Pay two coins!
ادفع ثلاث قطع نقود! = Pay three coins!
ادفع أربع قطع نقود! = Pay four coins!
ادفع خمس قطع نقود! = Pay five coins!
شكرا! مع السلامة! = Thank you! Goodbye!
اشتريت كل شيء! شكرا لمساعدتك! = You bought everything! Thank you for helping!
أفضل مساعد! = The best helper ever!
هذا يكفي! = That's enough!

@floats
يطفو أم يغرق؟ = Float or Sink?
هيا نرمي الأشياء في الماء! = Let's drop things into the water!
هيا نجرب! = Let's try it!
هل تطفو البرتقالة أم تغرق؟ = Will the orange float or sink?
البرتقالة تطفو! = The orange floats!
هل تطفو البطة أم تغرق؟ = Will the rubber duck float or sink?
البطة تطفو! = The rubber duck floats!
هل تطفو البطيخة أم تغرق؟ = Will the watermelon float or sink?
البطيخة تطفو! = The watermelon floats!
هل تطفو البيضة أم تغرق؟ = Will the egg float or sink?
البيضة تغرق! = The egg sinks!
هل تطفو التفاحة أم تغرق؟ = Will the apple float or sink?
التفاحة تطفو! = The apple floats!
هل تطفو الجزرة أم تغرق؟ = Will the carrot float or sink?
الجزرة تغرق! = The carrot sinks!
هل تطفو الريشة أم تغرق؟ = Will the feather float or sink?
الريشة تطفو! = The feather floats!
هل تطفو السيارة أم تغرق؟ = Will the toy car float or sink?
السيارة تغرق! = The toy car sinks!
هل تطفو الصدفة أم تغرق؟ = Will the seashell float or sink?
الصدفة تغرق! = The seashell sinks!
هل تطفو الكرة أم تغرق؟ = Will the ball float or sink?
الكرة تطفو! = The ball floats!
هل تطفو الملعقة أم تغرق؟ = Will the spoon float or sink?
الملعقة تغرق! = The spoon sinks!
هل تطفو الموزة أم تغرق؟ = Will the banana float or sink?
الموزة تطفو! = The banana floats!
هل تطفو قطعة الثلج أم تغرق؟ = Will the ice cube float or sink?
قطعة الثلج تطفو! = The ice cube floats!
هل تطفو قطعة الخشب أم تغرق؟ = Will the piece of wood float or sink?
قطعة الخشب تطفو! = The piece of wood floats!
هل تطفو قطعة النقود أم تغرق؟ = Will the coin float or sink?
قطعة النقود تغرق! = The coin sinks!
هل تطفو ورقة الشجر أم تغرق؟ = Will the leaf float or sink?
ورقة الشجر تطفو! = The leaf floats!
هل يطفو الحجر أم يغرق؟ = Will the stone float or sink?
الحجر يغرق! = The stone sinks!
هل يطفو المفتاح أم يغرق؟ = Will the key float or sink?
المفتاح يغرق! = The key sinks!
جربت كل شيء! أنت عالم صغير! = You tried everything! You're a little scientist!
عالم صغير! = A little scientist!
جاء القارب! ضع الأصدقاء فيه! = Here comes the boat! Put the friends in it!
ضع الأصدقاء في القارب! = Put the friends in the boat!
القارب ممتلئ! رحلة سعيدة! = The boat is full! Have a nice trip!

@dino
حفريات الديناصور = Dinosaur Dig
عظام ديناصور تحت الرمل! أبعد الرمل! = There are dinosaur bones under the sand! Brush the sand away!
أبعد الرمل بإصبعك! = Brush the sand away with your finger!
هذا رأس الديناصور! = This is the dinosaur's head!
هذا ذيل الديناصور! = This is the dinosaur's tail!
هذه أضلاع الديناصور! = These are the dinosaur's ribs!
هذه الساق الأمامية! = This is the front leg!
هذه الساق الخلفية! = This is the back leg!
هذه ذراع الديناصور! = This is the dinosaur's arm!
رتب العظام في مكانها! = Put the bones in their places!
تيرانوصور = Tyrannosaurus
تريسيراتوبس = Triceratops
براكيوصور = Brachiosaurus
ستيغوصور = Stegosaurus
أنا تيرانوصور! أسناني كبيرة وقوية! = I'm a Tyrannosaurus! My teeth are big and strong!
أنا تريسيراتوبس! عندي ثلاثة قرون! = I'm a Triceratops! I have three horns!
أنا براكيوصور! رقبتي طويلة جدا! = I'm a Brachiosaurus! My neck is so long!
أنا ستيغوصور! انظر إلى ظهري الجميل! = I'm a Stegosaurus! Look at my beautiful back!
أنت مكتشف رائع! = You're a great explorer!

@build
ابن بالأشكال = Build with Shapes
مستطيل = rectangle
شكل بيضوي = oval
الشكل البيضوي = oval
نصف دائرة = half circle
نصف الدائرة = half circle
هيا نبني بيتا! = Let's build a house!
هيا نبني سمكة! = Let's build a fish!
هيا نبني قاربا! = Let's build a boat!
هيا نبني بوظة! = Let's build an ice cream!
هيا نبني صاروخا! = Let's build a rocket!
هيا نبني سيارة! = Let's build a car!
هيا نبني فراشة! = Let's build a butterfly!
هيا نبني رجلا آليا! = Let's build a robot!
هيا نبني قلعة! = Let's build a castle!
هيا نبني قطارا! = Let's build a train!
السمكة تسبح! = The fish is swimming!
القارب يبحر! = The boat is sailing!
بوظة لذيذة! = Yummy ice cream!
بيت جميل! = What a lovely house!
الصاروخ يطير! = The rocket is flying!
السيارة تنطلق! = Off goes the car!
الفراشة تطير! = The butterfly is flying!
الرجل الآلي يرقص! = The robot is dancing!
قلعة رائعة! = What a great castle!
القطار ينطلق! = Off goes the train!
بنيت ثلاثة أشياء! أنت مهندس رائع! = You built three things! You're a great builder!
مهندس صغير! = A little builder!

@traffic
إشارة المرور = Traffic Light
اختر سيارتك! = Choose your car!
السيارة الحمراء! = The red car!
الحافلة الصفراء! = The yellow bus!
الجرار الأخضر! = The green tractor!
ضع إصبعك هنا لتسير! = Put your finger here to drive!
أصفر! تمهل! = Yellow! Slow down!
أحمر! قف! = Red! Stop!
أخضر! انطلق! = Green! Go!
ارفع إصبعك لتقف السيارة! = Lift your finger to stop the car!
البطات تعبر الطريق! = The ducks are crossing the road!
الخراف تعبر الطريق! = The sheep are crossing the road!
الأرنب يعبر الطريق! = The bunny is crossing the road!
الأصدقاء يعبرون الطريق! = The friends are crossing the road!
السلحفاة بطيئة! ننتظرها! = The turtle is slow! Let's wait for it!
وصلنا إلى الحديقة! أنت سائق ماهر! = Here we are at the park! You're a great driver!
سائق ماهر! = A great driver!

@planets
رحلة إلى الكواكب = Trip to the Planets
عطارد = Mercury*
الزهرة = Venus*
الأرض = Earth*
المريخ = Mars*
المشتري = Jupiter*
زحل = Saturn*
أورانوس = Uranus*
نبتون = Neptune*
هيا نزور الكواكب! = Let's visit the planets!
أين كوكب الزهرة؟ = Where is Venus?
هذا كوكب الزهرة! = This is Venus!
اسحب الصاروخ واجمع النجوم! = Drag the rocket and collect the stars!
أنا عطارد! الشمس قريبة جدا مني! = I'm Mercury! The sun is so close to me!
أنا الزهرة! الجو هنا حار جدا! = I'm Venus! It's so hot here!
أنا الأرض! هنا نعيش كلنا! = I'm Earth! We all live here!
أنا المريخ! أنا الكوكب الأحمر! = I'm Mars! I'm the red planet!
أنا المشتري! أنا أكبر الكواكب! = I'm Jupiter! I'm the biggest planet!
أنا زحل! أين حلقاتي الجميلة؟ = I'm Saturn! Where are my beautiful rings?
أنا أورانوس! الجو هنا بارد جدا! = I'm Uranus! It's so cold here!
أنا نبتون! الريح هنا قوية جدا! = I'm Neptune! It's so windy here!
أعطه نظارة شمسية! = Give it some sunglasses!
أعطها بوظة باردة! = Give it some cold ice cream!
ازرع شجرة على الأرض! = Plant a tree on Earth!
ضع العربة على المريخ! = Put the rover on Mars!
أعطه تاجا كبيرا! = Give it a big crown!
ضع الحلقات حول زحل! = Put the rings around Saturn!
أعطه قبعة دافئة! = Give it a warm hat!
أعطه طائرة ورقية! = Give it a kite!
ما أجمل هذه الهدية! = What a lovely present!
شكرا يا رائد الفضاء! = Thank you, astronaut!
زرنا أربعة كواكب! أنت رائد فضاء رائع! = We visited four planets! You're a great astronaut!
رائد فضاء صغير! = A little astronaut!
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
  // what stands on the screen instead of an Arabic text: English, or the words for this boy or girl (src/who.js)
  const turn = (v) => (App.lang === 'en' ? show(gameId(), v) : App.Who ? App.Who.fix(v) : v);
  function text(n, keep) {
    const v = n.nodeValue;
    if (!v || !ARABIC.test(v) || (n.parentElement && n.parentElement.closest('[data-raw]'))) return;
    const en = turn(v);
    if (en === v) return;
    if (keep) originals.set(n, v);
    n.nodeValue = en;
  }
  // names of buttons without words (for a screen reader): section @labels, or what the game itself calls the thing
  function label(e) {
    const v = App.lang === 'en' && e.getAttribute('aria-label');
    if (!v || !LETTER.test(v)) return;
    const en = show(['labels', gameId()].find((id) => tr(id, v).ok) || 'labels', v);
    if (en !== v) e.setAttribute('aria-label', en);
  }
  function walk(n, keep) {
    if (n.nodeType === 3) return text(n, keep);
    if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') return;
    if (!keep) { label(n); n.querySelectorAll('[aria-label]').forEach(label); }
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
    CTX[k] = function (t, ...a) { return real.call(this, ARABIC.test(t) ? turn(String(t)) : t, ...a); };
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
    originals.forEach((v, n) => { if (n.isConnected) n.nodeValue = v; });
    originals.clear();
    if (en || (App.Who && App.Who.me.g)) {
      if (app) walk(app, true);
      if (!obs) {
        obs = new MutationObserver((list) => {
          const bubbles = new Set();
          for (const m of list) {
            if (m.type === 'attributes') { label(m.target); continue; }
            if (m.type === 'characterData') text(m.target);
            else m.addedNodes.forEach((n) => walk(n));
            const at = m.target.nodeType === 1 ? m.target : m.target.parentElement;
            const b = at && at.closest(BUBBLE);
            if (b) bubbles.add(b);
            m.addedNodes.forEach((n) => { if (n.nodeType === 1 && n.isConnected) { if (n.matches(BUBBLE)) bubbles.add(n); else n.querySelectorAll(BUBBLE).forEach((x) => bubbles.add(x)); } });
          }
          if (App.lang === 'en') bubbles.forEach(fit);
        });
        obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-label'] });
      }
    } else if (obs) { obs.disconnect(); obs = null; }
  }
  const name = (def) => { if (!T) parse(); return T.names[def.id] || show('*', def.name); };

  // is this exact text in the game's own section? (tools/english.mjs)
  const own = (id, t) => { if (!T) parse(); return !!(T[id] && T[id].s.has(cut(norm(t))[0])); };

  App.EN = { tr, clauses, show, apply, name, split, own, missing };
})();
