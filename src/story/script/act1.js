// The story, act one: THE AQUARIUM (November). The format is described in ../parse.js.
export default String.raw`
== m01 | Face Down
@time 4.6 autumn rain
@wear start
@black 3
@sfx heart
kai~: [barely audible, slow] Cold. That's the first thing. Cold is good. Cold means you're still here.
@fx trip 1
@cut wake form=lie
!kai pose=collapsed
%ground d=5
kai~: [slow, slurred] There's a sound like the sea. It isn't the sea. It's a drinks machine.
%top d=4
@walker
%ground d=3
kai~: Someone steps over me. Not on me. Over me. Very polite. Very Tokyo.
@sfx heart
%close kai d=3
kai~: I remember a staircase. Blue light on the ceiling. Alex laughing. Then nothing, like somebody cut the film.
!kai pose=sitdown
%low kai d=3
kai: [coughs, groans] Okay. Okay. Hands. Two. Good.
%two kai d=2
kai: [hoarse] Where the hell am I?
%wide d=4
kai~: No jacket on the ground, no blood. Phone. I still have my phone. That means nobody robbed me. That means nobody even looked.
!kai pose=stand
@end
@fx trip 0.55
@save
alex>: yo
alex>: YO
alex>: kai answer me man
alex>: i swear if you're dead i'll kill you
@phone messages alex | Read the messages from Alex
kai>alex: im alive. i think
alex>: oh thank god
alex>: where are you????
kai>alex: no idea. warehouses. a drinks machine
alex>: ok thats kita futo you muppet. thats like the END of the map
alex>: come find me. there's a bench in yanaka by the old shops, im not moving
alex>: {loc yanaka}
alex>: DRINK SOME WATER
@phone map yanaka | Open the location Alex sent
@walk yanaka | Find Alex in Yanaka
kai~: Left foot. Right foot. It's a whole system, walking. You only notice when it breaks.
@fx trip 0.35
kai~: There's a taste in my mouth like coins. And my hands smell of somebody else's cigarettes.
kai~: Nineteen years old, and I'm holding on to a wall so the street doesn't tip me off.
kai~: Funny thing about this city. It never sleeps, but at five in the morning it does close its eyes and pretend.
@fx trip 0.15
kai~: What did I take? I never ask that before. Only after. That's sort of the whole problem, isn't it.
kai~: My mother used to say, call if you're late. I've been late for eight months.
@there
@cut yanaka alex form=bench
!alex pose=bench
!kai pose=stand
%far d=3
alex: [relieved, breathless] There he is. There he IS. Look at you. You look like something the cat threw up.
%over kai alex
kai: Morning.
alex: Don't you morning me. I've been sat here an hour rehearsing what I'd say to your mum.
kai: You don't know my mum.
alex: That's why I had to rehearse!
!kai pose=bench
%two d=1
@beat 1.2
kai: What happened, Alex?
%close alex
alex: [hesitates] You went down. At the party. You just sort of folded up. Like a deck chair.
alex: We carried you out for some air, and I put you on your side, yeah? Like they tell you. On your side.
%close kai
kai: And then?
%close alex
alex: [quietly] And then somebody said police. And everyone ran. So I ran.
%two
@beat 2
kai: You left me there.
alex: I put you on your side.
kai: And then you left me there.
%close alex
alex: [small voice] Yeah.
@beat 1.5
alex: I came back. An hour later I came back, I swear on my nan, and you weren't there. I thought, he's walked off. Then I thought, or he hasn't.
%close kai
kai: I must have crawled into a truck or something. I woke up at the edge of the world.
%two
alex: [exhales, laughs shakily] Right. Rules. New rule. Nobody dies before breakfast.
kai: That's the rule?
alex: It's a good rule! It covers most of the day. Come on. I'm buying. I found a five thousand yen note in my shoe.
kai: Whose shoe?
alex: [laughs] Details, mate. Details.
@end
@done

== m02 | Eight Months
@join alex
@walk yanakafood | Walk with Alex to the food stall street
alex: Rice ball or noodles? Think carefully, it's the first decision of your new life.
kai: Something that stays down.
alex: Rice ball. Wise. Boring, but wise.
alex: You know what your problem is? You go at everything like it's the last night on earth.
kai: And you?
alex: I go at it like it's Tuesday. That's how you survive, see. Tuesday.
kai: You had a five thousand yen note in your shoe and you don't know whose shoe it is.
alex: [laughs] It's a lifestyle.
@there
@cut yanakafood alex form=side
!alex pose=lean eat=1
!kai pose=lean eat=1
%wide d=2
alex: [mouth full] So how long is it now? Since you left home?
%two
kai: Eight months. Eight months and four days.
alex: You count?
kai: No. It just turns out I know.
%close alex
alex: And the exam thing. You failed it, or you didn't go?
%close kai
kai: I went. I sat down. I turned the paper over and I could hear everybody writing. Four hundred pencils. Like rain.
kai: And I thought, if I pick this up, I know every single day until I'm sixty five.
%close alex
alex: So you walked out.
kai: So I walked out. I went to Shinjuku to buy a coffee. And I'm still on my way back.
%two
@beat 1.2
alex: [softly] That's the best explanation of anything I ever heard.
kai: My dad didn't think so.
alex: Dads don't. Mine was so disappointed in me he moved to Portugal.
kai: [laughs] Is that true?
alex: Mum's in Manchester, dad's in Portugal, and I'm here with my nan. We're like a very small airline.
%close alex
alex: Listen. You can't keep sleeping in laundrettes. My cousin's flat in Koenji's empty till spring. He's in Osaka being successful.
%close kai
kai: What does he want for it?
alex: Water the plant. That's it. That's the rent. There's one plant and it hates everyone.
@give key
%two
kai: Why are you nice to me, Alex?
@beat 1
alex: [light, then not] Because you're the only one who waits for me when I tie my shoes.
@end
alex: Right, I've got a thing. An errand. Go to the flat, have a shower, burn those trousers. Then come to the Aquarium tonight, everybody wants to see you alive.
@leave alex
alex>: {loc flat}
alex>: key works if you lift the door a bit. like youre being polite to it
@go flat | Go to the flat in Koenji
@cut flat form=solo
%wide d=3
kai~: A room. With a door. I'd forgotten the noise a door makes when it closes and you're on the right side of it.
%behind d=3
!kai pose=stand
kai: [to the plant, quietly] Hey. I'm Kai. I hear you hate everyone.
%close kai d=2
kai: Me too. We'll be fine.
@end
@save
mom>: Kai. It is mum. You do not have to answer. I made too much again.
mom>: It is getting cold. The blue jacket is still here.
@beat 4
@time 20.5 autumn clear
yuna>: ALEX SAYS YOU DIED???
yuna>: get your corpse to the aquarium RIGHT NOW i bought you a melon bread
yuna>: {loc aquarium}
@go aquarium | Go to the Aquarium in Kabukicho
@cut aquarium alex,yuna,moth form=ring
!yuna pose=stand
!moth pose=knees
!alex pose=stand
%crane d=5
kai~: We call it the Aquarium. A square between glass towers, with blue light coming down from a screen nobody turns off.
kai~: People stand at the edge with their phones up. They look. Nobody ever taps on the glass.
%push yuna
yuna: [loud, delighted] There he is! Come here. Come HERE. Let me smell you. Oh my god, no, go away.
!yuna hug=kai
%two yuna kai
kai: Hi, Yuna.
yuna: Do not "hi Yuna" me. You know what I did today? I practised crying at your funeral. I was amazing.
%close yuna
yuna: If you die, I'm wearing white and I'm upstaging everybody. So don't.
!yuna pose=stand
kai: Noted.
%over kai moth
moth: [very quiet] Hey, Kai.
kai: Hey, Moth. You cold?
moth: [quiet, sincere] It's fine. If you sit exactly here, there's a vent. It comes up warm every four minutes. I timed it.
%close moth
moth: I kept your place. Somebody wanted to sit here, and I said, no, he's coming back.
%close kai
@beat 1
kai: Thanks, man.
moth: Did it hurt? Where you went?
kai: There wasn't any me there for it to hurt.
%close moth
moth: [thoughtful] Oh. That sounds nice.
%two kai moth
@beat 1.5
kai: No. It wasn't.
%ring
alex: Can we please have one evening that isn't a poem? Who's hungry? Yuna, where's this bread?
yuna: I ate it. I was grieving.
alex: [laughs] You're a monster.
yuna: A beautiful one. Look at us. All my idiots in one place.
%top d=6
kai~: None of them ever asked me for my last name. I thought that meant they didn't care.
kai~: It took me a long time to understand it was manners.
@end
@set met
@done

== m03 | Flowers at Three
@time 2.6 autumn clear
yuna>: are you awake. you're awake. nobody normal is your friend
yuna>: i need a HERO
yuna>: rei's birthday event is TONIGHT at the club and the bouquet i ordered didnt come and if i show up without flowers i will literally evaporate
yuna>: there's a night florist two streets from the aquarium. its paid. just CARRY it
yuna>: {loc florist}
kai>yuna: its three in the morning
yuna>: thats when flowers are cheapest and girls are stupidest. GO
@go florist | Pick up the flowers for Yuna
@cut florist mio form=face
!mio pose=work
!kai pose=stand
%far d=4
kai~: In this part of town the flower shops open when the offices close. They sell to people who need to be forgiven by midnight.
%over kai mio
mio: [not looking up] We're out of roses. If it's an apology, take the lilies. If it's a big apology, take the shop.
kai: I'm picking up. For Yuna.
mio: Ah. The two metre one. With the balloons.
kai: [flat] There are balloons?
!mio pose=stand look=kai
%close mio
mio: [dry] There's a photograph of his face on a stick. You didn't know? You'll be carrying a man's head through Kabukicho.
%close kai
kai: Is that normal?
mio: It's Friday.
%two
@beat 1
mio: You're holding the wall.
kai: What?
%close mio
mio: You're holding on to the wall. A bit. Like someone on a boat.
%close kai
kai: It's been a long week.
%close mio
mio: [gently] It's always been a long week, in here.
@beat 1
mio: Sit down one second. On the bucket. The clean one. Here, hold this.
!mio pose=give item=rosemary
%detail
kai: What is it?
mio: Rosemary. Smell it. It's not magic. It's just impossible to smell rosemary and feel sorry for yourself at the same time.
%close kai d=2
kai: [breathes in, surprised laugh] Huh.
%close mio
mio: See.
!mio pose=stand
kai: What are you drawing? On your hand?
mio: [caught] Nothing. It's ink. It's where I write things so I don't forget them.
%hands mio
kai: It's a number. Twenty nine.
%close mio
@beat 1.2
mio: [light, closing the door] Then I suppose I remembered it. What's your name, wall boy?
%two
kai: Kai.
mio: Which way do you write it?
kai: Like the sea.
%close mio
@beat 1
mio: [small laugh] Of course you do.
kai: What? What's yours?
mio: Mio.
kai: And how do you write that?
%push mio
mio: Look it up, when you're bored. Go on. Your head is wilting.
@end
@give bouquet
@walk hostfront | Carry the flowers to the club
yuna: [phone] Where are you? Are you close? Are the balloons gold? Tell me they're gold.
kai: They're gold. Yuna, how much was this?
yuna: [phone, breezy] Don't be vulgar.
kai: Yuna.
yuna: [phone] It's fine. It's an investment. He said this month he's really counting on me. ME, Kai. Out of everyone.
kai: He's a host. It's his job to say that.
yuna: [phone, quieter] You think I don't know that? I know that. It's just nice when somebody's bad at lying and does it for you anyway.
kai~: A man in a suit bows to me. No. He bows to the flowers.
@there
@take bouquet
@cut hostfront yuna,rei form=trio
!rei pose=pockets
!yuna pose=stand
%wide d=3
yuna: [gasps] They're PERFECT. Kai, I love you, I'm naming my first cat after you.
%over yuna rei
rei: [smooth, warm] Yuna. You didn't have to do all this.
yuna: [suddenly shy] It's nothing. Happy birthday.
%close rei
rei: It's not nothing. You're the only one who remembers I like the white ones.
%close kai
kai~: They were yellow. Every flower in that thing was yellow.
%two yuna rei
rei: Come up. I kept you the good table.
!yuna exit
!rei look=kai
%over kai rei
rei: And you are?
kai: Delivery.
%close rei
rei: [amused, a little tired] Aren't we all.
!rei exit
%wide d=3
@end
mio>: this is the florist
mio>: yuna gave me your number. i asked her if the head arrived safely
kai>mio: it did. he liked it. he thinks hes a white rose
mio>: did you look it up
kai>mio: not bored yet
mio>: good
@done

== m04 | Vitamins
@time 16 autumn cloudy
alex>: want to earn some money doing literally nothing
kai>alex: whats the something
alex>: carry a little bag from A to B. then to C. then C goes "cheers" and youre done
alex>: come by the footbridge
alex>: {loc bridge}
@go bridge | Meet Alex on the footbridge
@cut bridge alex form=rail
!alex pose=rail
!kai pose=rail
%behind d=3
alex: You ever just watch them? Every car, there's a whole person in there. With like, a dentist.
kai: You okay?
%two
alex: Me? I'm a delight. Here.
!alex pose=give item=paperbag
%detail
kai: What's in it?
alex: Vitamins.
%close kai
kai: Alex.
%close alex
alex: [sighs] It's three little bags. Three doors. They've already paid. You don't talk, you don't look, you don't smile. You're a letterbox with legs.
%close kai
kai: Is it the stuff I had? At the party?
%close alex
alex: [a bit too fast] No. No, no. This is like, prescription. It's basically from a pharmacy. It's just that the pharmacy doesn't know.
@beat 1
alex: I'd do it myself, but my knee, and I've got my nan's thing. And I'm behind, mate. I'm a bit behind with somebody. Just this once.
%two
? Give me the bags.
kai: Fine. Give me the bags.
@set easy
? What happens if I say no?
kai: What happens if I say no?
%close alex
alex: [honest] Then I do it myself, late, and somebody's cross with me. And tomorrow we have noodles and I never mention it again.
@beat 1
kai: [exhales] Give me the bags.
?end
%close alex
alex: [relieved] You're a good man. Terrible judge of character, but a good man.
@end
@give bag1
alex>: door 1 {loc deliv1}
@go deliv1 | Bring the first bag to Ebisu
@use deliv1 | Ring the bell
@cut deliv1 salary form=face
!salary pose=stand
%over kai salary
salary: [whispering, tense] You're late. My daughter has piano at five.
kai: Sorry.
%close salary
salary: Is it the same as last time? It has to be the same. I have a presentation on Monday. Forty people.
%close kai
kai: I just carry it.
%close salary
salary: [exhausted, trying to smile] Yes. Good. Better. You know, I started so I could sleep. Isn't that funny? Now I need the other ones to wake up.
!salary exit
%wide d=2
kai~: There were four pairs of shoes in the hall. One of them had cartoon rabbits on it.
@end
alex>: legend. door 2 {loc deliv2}
@go deliv2 | Bring the second bag to Naka-Meguro
@use deliv2 | Ring the bell
@cut deliv2 sota form=face
!sota pose=stand
%over kai sota
sota: [young, fast talking] Hey! You're new. Is Alex dead? Joke. Is he, though?
kai: He's got a knee.
sota: [laughs too much] He's got a knee! Man. I've been up two days. I've got finals. I'm on page four hundred and I can see the letters breathing.
%close kai
kai: What do you study?
%close sota
sota: Medicine.
@beat 1.5
%two
sota: [awkward laugh] Yeah. Yeah, I know. Don't say it.
kai: I wasn't going to.
sota: It's only till the exam.
!sota exit
%close kai d=2
kai~: Four hundred pencils. Like rain.
@end
alex>: last one!! door 3 {loc deliv3}
@go deliv3 | Bring the last bag to Roppongi
@use deliv3 | Ring the bell
@cut deliv3 akari form=face
!akari pose=arms
%over kai akari
akari: [soft, tired] Oh. Quietly, please. She's finally asleep.
kai: [whispers] Sorry.
%close akari
akari: You're so young. Does your mother know you're out here with no scarf?
%close kai
kai: It's not that cold.
%close akari
akari: [gently] It is, though. Wait.
!akari pose=give item=scarf
%detail
akari: It was my husband's. Take it. He's not using it any more.
%two
@beat 1.5
kai: Thank you.
akari: [barely] Same time next week?
@beat 1
kai: I don't know.
akari: No. Nobody ever does, do they. Good night.
!akari exit
%far d=4
kai~: I thought they'd look like us. I thought there'd be a kind of person.
kai~: It was just doors. You could ring any bell in this city.
@end
@money 120
@set scarf
alex>: you did it!! drinks on me
alex>: hows it feel being employed
kai>alex: the last one gave me a scarf
alex>: aw
alex>: dont wear it
@done

== m05 | Spin Cycle
@time 1.3 autumn rain
@cut flat form=solo
!kai pose=sitdown
%close kai d=2
kai~: Couldn't sleep. When I closed my eyes, there were rabbits on the shoes.
kai~: And the jacket still smelled like that night. So.
@end
@go laundry | Take the jacket to the laundrette
@use laundry | Put the jacket in the machine
@cut laundry mio form=bench
!mio pose=bench read=1
!kai pose=stand
%wide d=3
mio: [without looking up] You've put it on hot. It'll come out for a much smaller person.
kai: [startled] Jesus. Hi.
%over kai mio
mio: Hello, wall boy. Do you live here, or are you haunting it?
kai: Round the corner. You?
mio: Two streets that way. This one has the good chairs.
!kai pose=bench
%two d=1.5
@beat 1
kai: You wash things at one in the morning?
mio: Everybody who works at night does. Look. Chef whites. Nurse. That one's a dancer. You can tell the whole street by what's going round.
%close kai
kai: And yours?
%close mio
mio: Guess.
kai: All black.
mio: [amused] All black. And one yellow sock, who I believe in.
%two
@beat 1.5
kai: I looked it up.
mio: [pretending] Looked what up?
%close kai
kai: Mio. It's the deep part. In shallow water, near a harbour. The way through, where a boat won't get stuck.
%close mio
@beat 1.2
mio: [quietly pleased] So you got bored.
kai: I got to page two of being bored.
%two
mio: My grandmother picked it. She said, some girls get called flower, and flowers get cut. A channel, nobody can cut.
@beat 1
kai: Mine just means sea. My dad wanted something big.
mio: So you're the thing it gets lost in.
%close kai
kai: [laughs softly] Thanks.
%close mio
mio: I'm only saying. It's a lot of water.
%machine d=4
@sfx drum
%close kai
kai: Your hand says forty one now.
%close mio
@beat 1.5
mio: [carefully] You notice things. It's annoying.
%two
kai: You don't have to tell me.
mio: No. I don't.
@beat 2.5
%push mio
mio: [low, simple] It's days. I had an operation on my knee when I was eighteen. They gave me something for it. And then the knee got better, and I didn't.
mio: Forty one days since the last one. I write it on my hand because it washes off. So every morning I have to decide to write it again.
%close kai
@beat 2
kai: That's...
mio: Don't say brave.
kai: I was going to say, that's a lot of ink.
%two
mio: [laughs, surprised] It is. It is a lot of ink.
@beat 1
%close mio
mio: What about you? What was it, that week? When you were holding the wall?
%close kai
kai: I don't know. I took what somebody gave me. I woke up on the ground.
%close mio
mio: And did you like it? Before the ground?
%close kai
@beat 1.5
kai: [honest] Yeah. For a bit there I didn't owe anybody anything.
%close mio
mio: [softly] That's it. That's exactly it. That's what it sells you.
mio: It isn't happiness, you know. It's your own. From tomorrow. It just lends it to you early, and the interest is insane.
%two
@beat 2
@sfx buzzer
kai: That's me.
mio: Let's see the damage.
!kai pose=give item=tinyjacket
%detail
kai: [holding up jacket] It's fine! It's completely...
mio: That's a jacket for a dog.
%two
!mio laugh=1
kai: [laughing] It's a very stylish dog.
@end
@wear scarf
mio>: get home ok?
kai>mio: its forty metres
mio>: a lot can happen in forty metres
kai>mio: get home ok?
mio>: 42 now. its past midnight
@set laundry
@done

== m06 | The Last Train
@time 21.5 autumn clear
alex>: TONIGHT. shibuya. moth has never danced in his life and we are fixing it
yuna>: i am wearing something illegal
moth>: i dont know if i can dance
alex>: nobody can mate thats the secret
alex>: {loc clubfront}
? Ask Mio to come
kai>mio: we're going out. shibuya. you want to come?
mio>: loud room full of people swallowing things
mio>: ill wait for you outside at the end. with tea. like a ghost
@set tea
? Go without asking her
mio>: yuna says youre all going dancing. be a bit careful with my wall boy
@set tea
?end
@go clubfront | Meet everyone at the club in Shibuya
@cut clubfront alex,yuna,moth form=ring
%ring d=2
yuna: Moth. MOTH. Is that a shirt with a collar?
moth: [shy] It's my interview shirt.
yuna: Oh, honey. You look like a tiny accountant. I'd let you do my taxes.
%close alex
alex: Right. Before we go in. Hold out your hand.
!alex pose=give item=pills
%detail
alex: One each. It's soft, it's a cuddle. It's not like last time, I asked. I actually asked, this time.
%close moth
moth: Is it warm?
%close alex
alex: [kind] Yeah, buddy. It's really warm.
%close kai
kai~: This is the bit where you're supposed to hear a voice. An angel or something. I listened. There was only the bass.
? Take it
kai: [quiet] Okay.
@set took
? Hold it, and look at Moth
kai: Moth, you don't have to.
%close moth
moth: [gently] I know. But I want to know what everybody's smiling about.
@beat 1
kai~: He'd already swallowed it. So I did too. I didn't want him to be in there alone. That's what I told myself.
@set took
?end
@end
@black 1
@time 23.4 autumn clear
@cut club alex,yuna,moth form=dance
@fx love 1
!kai pose=dance
!alex pose=dance
!yuna pose=dance
!moth pose=dance
%crowd d=6
@music club
%orbit d=8
kai~: I want to be honest about this part. It was beautiful.
%close moth d=4
kai~: Moth danced like somebody shaking water off. He kept saying, it's warm, it's warm. He held my face in both hands and told me about pigeons.
%close yuna d=3
yuna: [shouting over music, joyful] I love you! I love ALL of you! I'm going to buy us a house!
%close alex d=3
alex: [shouting, laughing] With a pool!
yuna: [shouting] With a pool for the DOG!
%orbit d=6
kai~: Nobody tells you that. They say it's poison, and then you try it, and it's the best night of your life, and you think, so they lied about everything.
kai~: They should tell you it's beautiful. And then they should tell you the price.
@end
@music off
@black 1.5
@fx love 0.4
@time 1.6 autumn clear
@cut clubside moth form=curb
!moth pose=curb
!kai pose=curb
%far d=4
moth: [teeth chattering slightly] It's going away.
kai: Yeah. It does that.
%two
moth: How do you make it stay?
%close kai
kai: I don't think you can, man.
%close moth
moth: [very quietly] I was a person in there. Did you see? People looked at me, and then they didn't look somewhere else.
%two
@beat 1.5
kai: You're a person out here too, Moth.
moth: [small smile] It's Takumi. My name. You can still say Moth. I just wanted somebody to have it.
%close kai
@beat 1.5
kai: Takumi.
%close moth
moth: [content] Yeah. That's me.
%two d=3
kai: The last train's in six minutes. Are you going to be okay?
moth: I've got a booth. Number forty. It has a lid like a box. It's the best one, you can't hear anybody.
!moth pose=stand
moth: Night, Kai. Thanks for dancing next to me.
!moth exit
%far d=4
@end
@set takumi
@go shibuyast | Catch the last train at Shibuya station
@cut shibuyast mio form=face
!mio pose=cup
@announce The last train of the night has now departed. We thank you for travelling with us, and wish you a safe journey home.
%wide d=4
mio: You missed it by the length of a cigarette.
kai: [tired, glad] You came.
%over kai mio
mio: I said I would. Here. It's gone cold twice. This is the third tea.
%close mio
mio: [looks at him, softly] Oh. Your eyes are like dinner plates.
%close kai
kai: Are you angry?
%close mio
mio: No. I'm jealous. That's worse. Come on, walk me home, before I start asking what it was called.
@end
@join mio
@fx love 0.2
@walk yoyogi | Walk home with Mio through Yoyogi Park
mio: Do you know how many people miss the last train? Every night? There's a whole second city of them.
kai: What do they do?
mio: Sit in burger places. Fall in love. Buy umbrellas. It's the only time this town gives anyone the evening off.
kai: Alex says the last train's a question. Every night the city goes, are you sure?
mio: [smiling] That sounds like Alex. Clever, and no idea what to do with it.
@beat 5
mio: Look up. No, up. When it's this late, you can hear the trees again.
kai: I grew up with trees. Seijo. We had a persimmon in the garden. My sister named every single one of the fruits.
mio: You've got a sister?
kai: Hina. She's fourteen. She sends me pictures of the dog, and never asks when I'm coming.
mio: Then she's asking.
@beat 6
mio: Can I tell you something horrible? When the booths were closing and you came out with those eyes, my whole body stood up. Like a dog when somebody says walk.
kai: I'm sorry.
mio: Don't be sorry. Just know it. I'm not a nice quiet girl with flowers. I'm a person standing very still.
@there
@time 4.9 autumn mist
@cut yoyogi mio form=side
!mio pose=stand
%behind d=5
kai~: We walked for three hours. My feet were bleeding, and I'd have gone round again.
%two
mio: What's the first thing you'd buy? If you had a life?
kai: What sort of question is that?
mio: Mine's a kettle. A stupid expensive one. You don't buy a kettle unless you think you'll be there in the morning.
%close kai
@beat 1
kai: Shoes with laces that stay tied. So Alex would stop waiting for me.
%close mio
mio: [laughs softly] That's not true. You'd untie them.
%two
@beat 2
!mio lean=kai
%behind d=5
mio: [murmurs] The light's coming.
kai: Yeah.
mio: I hate this bit. When it gets light and you can see how tired everybody is.
@beat 1
mio: But it's all right today.
%far d=6
kai~: I was nineteen, I had nothing, and I had everybody. I knew exactly what the night had cost.
kai~: Three thousand yen. I remember thinking, is that all?
@end
@leave mio
@card Borrowed Light
@done
`;
