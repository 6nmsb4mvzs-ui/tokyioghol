// The story, act one: THE AQUARIUM (November). The format is described in ../parse.js.
export default String.raw`
== m01 | Kita-Futo
@time 4.6 autumn rain
@wear start
@black 3
@sfx heart
kai~: [quiet, slow] When people ask me how it began, they mean the drugs, or they mean the girl. I always tell them that it began with me waking up.
@fx trip 1
@cut wake form=lie
!kai pose=collapsed
%ground d=5
kai~: [slow] There was rain on the back of my neck. That was the first thing I understood, that it was raining, and that I was lying in it.
kai~: I had my cheek on the asphalt, and I listened to a humming that I took for the sea. It was a drinks machine.
%top d=4
@walker
%ground d=3
kai~: A man stepped over me. He had good shoes on, and he lifted the second one a little higher, so as not to touch me. He wasn't a cruel man. He was on his way to work.
@sfx heart
%close kai d=3
kai~: The last thing I had was a staircase, and blue light moving over a ceiling, and Alex laughing at something behind me. After that there was nothing. As if somebody had cut those hours out and kept them.
!kai pose=sitdown
%low kai d=3
kai: [coughs, hoarse] Okay. [pause] Okay. Get up.
%two kai d=2
kai: [to himself] Where is this?
%wide d=4
kai~: I went through my pockets. A key to a house I didn't live in any more. Forty yen. My phone. So nobody had robbed me, and I remember that this hurt me a little. It meant that nobody had stopped.
!kai pose=stand
@end
@fx trip 0.55
@save
alex>: kai
alex>: where are you
alex>: please just write something. anything
alex>: i've called you eleven times
@phone messages alex | Read the messages from Alex
kai>alex: i'm awake
alex>: thank god
alex>: where
kai>alex: i don't know. warehouses. there's a canal behind me
alex>: that's kita-futo. how did you even get up there
alex>: don't move. no wait, do move, you have to stay warm. can you walk?
kai>alex: i think so
alex>: there's a little shrine in yanaka, by the old shops. i'm sitting there. i'll wait, however long it takes
alex>: {loc yanaka}
alex>: drink some water if you find any
@phone map yanaka | Open the location Alex sent
@walk yanaka | Find Alex in Yanaka
kai~: I was nineteen. I'd been living in the city for eight months, if you can call it living when there's no part of it you can lock behind you.
@fx trip 0.35
kai~: There was a taste of coins in my mouth, and my hands smelled of somebody else's cigarettes.
kai~: At that hour the streets belong to the people who clean them. A woman was hosing down the pavement in front of a shop. She waited until I'd gone past, and then she hosed down the place where I'd been standing.
kai~: I tried to work out what I'd taken, and I realised that I hadn't asked. Somebody had held it out to me, and I'd said thank you.
@fx trip 0.15
kai~: My mother always used to say, call me if it gets late. I thought about that the whole way. I never decided not to call. It just kept getting later.
@there
@cut yanaka alex form=bench
!alex pose=bench
!kai pose=stand
%far d=3
alex: [relieved, out of breath] Kai. Oh, God. Sit down. No, sit, you're soaked through.
%over kai alex
kai: I'm all right.
alex: You're grey, mate. I've seen pigeons with more colour in them.
!kai pose=bench
%two d=1
@beat 1.2
kai: What happened to me?
%close alex
alex: [hesitates] You went down. On the stairs, at the party. You said you needed some air, and then your legs just weren't there any more.
alex: Four of us carried you out. I laid you on your side. They say you have to do that, so that you don't... I laid you on your side.
%close kai
kai: And then?
%close alex
alex: [quietly] Then somebody said the police were coming. And everybody ran. [pause] I ran too.
%two
@beat 2
kai: You left me lying there.
alex: I came back. It took me an hour until I dared to, and by then you were gone. I looked under the cars, Kai. I was on my knees in the rain looking under parked cars, and I was so scared that I'd find you.
@beat 1.5
%close kai
kai~: I didn't say anything. A cat was crossing the gravel. I wasn't even angry, that was the strange thing. I'd only understood that it was possible to lose me, and that the morning would come up just the same.
%close alex
alex: [small voice] Say something. Shout at me. Please.
%two
@beat 1
kai: Did you call an ambulance?
alex: No.
kai: Why not?
%close alex
alex: Because they'd have asked who gave it to you. [pause] That's the answer. I've been sitting here for three hours trying to find a better one.
%close kai
@beat 2
kai: Is there anywhere warm around here?
%two
alex: [breathes out, shaky] Yeah. Yeah, come on. I've got a bit of money. I'm going to put something hot into you, and you're going to eat it, and I'm going to watch.
%far d=5
kai~: That was Alex. He ran away, and he came back. I've known a lot of people since then who only did one of the two.
@end
@done

== m02 | Eight Months
@join alex
@walk yanakafood | Walk with Alex to the food stall street
alex: Slowly. We're not in a hurry.
kai: You're the one who's walking fast.
alex: I'm freezing. I've been on that bench since two.
alex: You know what I was thinking about? What I'd say to your parents. I had the whole speech ready. And then I noticed that I don't know their names. I don't even know where they live.
kai: Seijo.
alex: Seijo? [pause] That's twenty five minutes on the train.
kai: I know how far it is.
@there
@cut yanakafood alex form=side
!alex pose=lean eat=1
!kai pose=lean eat=1
%wide d=2
alex: [mouth full] How long has it been? Since you left?
%two
kai: Eight months.
alex: And nobody's come looking for you?
kai: My mother writes. She says that I don't have to answer.
alex: And do you?
kai: No.
%close alex
alex: What was it? Did they hit you?
%close kai
kai: No. Nobody ever hit me. They were nice. That's what's so hard to explain. [pause] It was the entrance exam. I'd studied for it for two years.
kai: I sat down, and I turned the paper over, and I could do it. I knew the answer to every single question on the first page. And I looked along the row, and there were four hundred people writing, and it sounded like rain.
kai: And I thought, if I pick up that pencil now, I know every day of my life until I'm sixty five.
%close alex
alex: So you walked out.
%two
kai: I said that I felt sick. I took the train to Shinjuku to get a coffee and calm down. And I never went back.
@beat 1.5
alex: Do you regret it?
%close kai
kai: I don't know. Sometimes I think I was the only one in that room who was awake. And sometimes I think I was just scared, and I found a nice sentence for it afterwards.
%close alex
alex: [quietly] I'd have liked somebody to expect that much of me.
%two
kai: No, you wouldn't.
alex: No. Maybe not. [pause] My mum went back to Manchester, and my dad went to Lisbon, and each of them thought that the other one was taking me. So now I've got my grandmother. She's the best of the lot anyway.
%close alex
alex: Listen. You can't keep sleeping in laundrettes. My cousin's got a flat in Koenji. He's working in Osaka until the spring, it's just standing there.
%close kai
kai: What does he want for it?
alex: Somebody has to water the plant.
@give key
%two
kai: Why are you doing this, Alex?
@beat 1.5
alex: Because I ran.
%close alex
@beat 1
alex: And because you stop when I tie my shoes. Everybody else just keeps walking, and I have to catch up with them. You stop. You probably haven't even noticed.
@end
alex: I've got to go and see somebody. Go home. Have a wash. Sleep. And come down to the square tonight, okay? They've all been asking.
@leave alex
alex>: {loc flat}
alex>: you have to lift the door a bit when you turn the key
@go flat | Go to the flat in Koenji
@cut flat form=solo
%wide d=3
kai~: One room, a sink, a window. I closed the door, and then I stood behind it for a while. For eight months every door I'd walked through had belonged to somebody else. I'd forgotten what they sound like when you're the one who's allowed to shut them.
%behind d=3
!kai pose=stand
kai~: I washed, and the water ran grey for a long time. Then I filled a glass and gave it to the plant, because that was the rent.
%close kai d=2
kai: [quietly, to the plant] So. It's just us, then.
@end
@save
mom>: Kai, it's Mum. You don't have to answer. I made too much again.
mom>: It's getting cold. Your blue jacket is still here.
@beat 4
@time 20.5 autumn clear
yuna>: alex told us. are you really ok??
yuna>: come to the square. i bought you something to eat and if you're not here in an hour moth gets it
yuna>: {loc aquarium}
@go aquarium | Go to the Aquarium in Kabukicho
@cut aquarium alex,yuna,moth form=ring
!yuna pose=stand
!moth pose=knees
!alex pose=stand
%crane d=5
kai~: We called it the Aquarium. A paved square between glass towers, and above it a screen that was never switched off, so that everybody who sat there looked as if they were under water.
kai~: On the other side of the railings people stood and took pictures of us. After a few weeks you stopped seeing them. I suppose it's the same for the fish.
%push yuna
yuna: [angry with relief] You idiot. You complete idiot. Come here.
!yuna hug=kai
%two yuna kai
kai: Hi, Yuna.
yuna: [into his shoulder] I ironed my black dress. Do you understand that? Alex called me at five in the morning, and I got up, and I didn't know what to do, so I ironed my black dress.
%close yuna
yuna: [letting go, wiping her eyes] And it looks terrible on me. So don't you ever make me wear it.
!yuna pose=stand
%close kai
kai~: And then there was Moth. He sat where he always sat, on the grating, with his arms round his knees. We called him that because you always found him where there was a light on.
%over kai moth
moth: [very quiet] Hey, Kai.
kai: Hey. Aren't you cold?
moth: Not here. There's warm air coming up from the underground. Not all the time. Every four minutes, for about forty seconds.
%close moth
moth: Somebody wanted to sit there. I told them that it's taken.
%close kai
@beat 1
kai: Thanks, Moth.
%close moth
moth: What was it like? When you were gone?
%close kai
kai: It wasn't like anything. There wasn't anybody there for it to be like something.
%close moth
moth: [thoughtful] That must be quiet.
%two kai moth
@beat 1.5
kai: I think it was the loneliest place I've ever been. I just only noticed afterwards.
@beat 1
moth: [softly] Then I'm glad that you came back out.
%ring
alex: Can we eat? I've aged about ten years today, and I did it on an empty stomach.
yuna: There's bread, and there's soup from the machine. Sit down. All of you. Moth, you as well, you haven't eaten since yesterday, I'm not blind.
%top d=6
kai~: In all that time not one of them ever asked me for my last name. I thought that it was because they didn't care.
kai~: It took me a long time to understand that it was kindness. Everybody on that square had a name that they were hiding from.
@end
@set met
@done

== m03 | The Night Florist
@time 2.6 autumn clear
yuna>: are you awake
yuna>: i need a favour and i know what time it is
yuna>: it's rei's birthday at the club tonight. the flowers i ordered never came. if i go in there without flowers i can't go in at all
yuna>: there's a florist two streets from the square, she's open all night. it's paid for, somebody just has to carry it
yuna>: {loc florist}
kai>yuna: it's three in the morning
yuna>: for these people that's lunchtime
yuna>: please kai
@go florist | Pick up the flowers for Yuna
@cut florist mio form=face
!mio pose=work
!kai pose=stand
%far d=4
kai~: In that part of town the florists open when the offices close. They sell to men who've stayed out too long, and to girls who are in love with somebody who's paid by the hour.
%over kai mio
mio: [not looking up] The roses are gone. If it's an apology, take the lilies.
kai: I'm just picking something up. For Yuna.
mio: Ah. That one.
!mio pose=stand look=kai
%close mio
mio: It's heavier than it looks. You have to hold it from underneath, or the balloons pull it over.
%close kai
kai: There are balloons?
mio: There are always balloons. They've got his name on them.
%two
@beat 1
mio: You're holding on to the wall.
kai: What?
%close mio
mio: Your hand. You haven't taken it off the wall since you came in.
%close kai
kai: I had a bad week.
%close mio
mio: [without pity] Yes. I can see that.
@beat 1
mio: Sit down for a minute. On the crate there. Give me your hands.
!mio pose=give item=rosemary
%detail
kai: What is that?
mio: Rosemary. Rub it between your fingers, and then breathe in. [pause] Somebody did that with me once, when I was about as grey as you are.
%close kai d=2
kai: [breathes in slowly] It helps.
%close mio
mio: For a minute. [pause] A minute's quite a lot, sometimes.
!mio pose=stand
kai: You've got something on your hand.
!mio pose=number
%hands4 mio
mio: [turning it away] That's just ink.
kai~: It was a number. Twenty nine. She pulled her sleeve over it, not fast, just the way you'd close the door to a room that isn't tidy.
!mio pose=stand
%close mio
@beat 1.2
mio: What's your name?
%two
kai: Kai.
mio: How do you write that?
kai: Like the sea.
%close mio
@beat 1
mio: [a short breath, almost a laugh] Of course you do.
kai: Why? What's yours?
mio: Mio.
kai: And how do you write that?
%push mio
mio: Look it up. If you still want to know tomorrow.
@end
@give bouquet
@walk hostfront | Carry the flowers to the club
yuna: [phone] Where are you? Can you see the sign yet?
kai: Almost. Yuna, how much was this?
yuna: [phone] Why does everybody always ask me that?
kai: Because I'm the one carrying it.
yuna: [phone, quieter] It's his birthday. He said that he's counting on me. He's got forty girls, Kai, and he said it to me.
kai: That's his job.
yuna: [phone] I know that it's his job. I'm not a child. [pause] It was still the nicest thing that anybody said to me this week.
kai~: On the way a man in a dark suit bowed to me, very low, and I'd already started to bow back when I understood that he meant the flowers.
@there
@take bouquet
@cut hostfront yuna,rei form=trio
!rei pose=pockets
!yuna pose=stand
%wide d=3
yuna: [softly] Oh. They're beautiful. Thank you. Stay for a second, okay? Please.
%over yuna rei
rei: [smooth, warm] Yuna. You shouldn't have done all this.
yuna: [suddenly shy] It's nothing. Happy birthday.
%close rei
rei: It isn't nothing. You're the only one who remembers that I like the white ones.
%close kai
kai~: They were yellow. There wasn't one white flower in the whole thing. I looked at Yuna, and I saw that she'd noticed it too, and that she'd already forgiven him.
%two yuna rei
rei: Come up. I kept the table by the window for you.
!yuna exit
!rei look=kai
%over kai rei
rei: And who are you?
kai: I only carried it.
%close rei
rei: [a little tired] Yeah. That's how I started, too.
!rei exit
%wide d=3
@end
mio>: this is the florist. yuna gave me your number, i hope that's all right
mio>: did it get there in one piece?
kai>mio: yes. he thinks they were white
mio>: they always do
mio>: have you looked it up?
kai>mio: not yet
mio>: then you've still got something to look forward to
@done

== m04 | Three Doors
@time 16 autumn cloudy
alex>: are you free this afternoon
alex>: i could use your help with something. it's paid
kai>alex: what is it?
alex>: not on the phone. i'm on the footbridge in roppongi
alex>: {loc bridge}
@go bridge | Meet Alex on the footbridge
@cut bridge alex form=rail
!alex pose=rail
!kai pose=rail
%behind d=3
alex: Do you ever do that? Stand up here and look into the cars? There's somebody in every one of them. And every one of them's got somewhere to be.
kai: What is it, Alex?
%two
@beat 1
alex: Here.
!alex pose=give item=paperbag
%detail
kai: What's in it?
alex: Vitamins.
%close kai
kai: Alex.
%close alex
alex: [sighs] Three envelopes. Three addresses. They've already paid. You ring the bell, you give it to them, you go. You don't have to say anything, and nobody's going to say anything to you.
%close kai
kai: Is it the same stuff that I had?
%close alex
alex: [too fast] No. God, no. It's the kind of thing a doctor gives you. It's just that the doctor stopped giving it to them.
%two
@beat 1.5
kai: And who are you doing this for?
%close alex
alex: Somebody I owe. [pause] It started really small, you know? I borrowed three hundred for a keyboard. That's all it was. I wanted a keyboard. And now it's been a year and a half, and I don't even have the keyboard any more.
%close kai
kai: And if you just stopped?
%close alex
alex: Then he'd be very polite about it. That's the bad thing about him. [pause] I'd go myself today, but somebody has to be with my nan at five. It's just this once. I promise you.
%two
? Take the envelopes
kai: All right. Give them to me.
@set easy
? Ask what happens if you say no
kai: And if I say no?
%close alex
alex: [honest] Then I'll do it tonight, and I'll be late, and he writes that down too. And I'm not going to be angry with you. I mean that. You'd be right.
@beat 1
kai~: If he'd pushed me, I think I would have gone home. But he'd have let me go. So I stayed.
kai: Give them to me.
?end
%close alex
alex: [relieved] Thank you. I mean it.
%behind d=4
kai~: It's strange what you remember. Before I left he straightened my collar, as if I was going to a job interview.
@end
@give bag1
alex>: the first one's in ebisu {loc deliv1}
@go deliv1 | Bring the first envelope to Ebisu
@use deliv1 | Ring the bell
@cut deliv1 salary form=face
!salary pose=stand
%over kai salary
salary: [whispering, tense] You're late. My daughter gets back from piano at five.
kai: Sorry.
%close salary
salary: Is it the same as last time? It has to be exactly the same. I have to speak in front of forty people on Monday.
%close kai
kai: I don't know. I only bring it.
%close salary
salary: [exhausted, polite] Of course. Excuse me. [pause] You know, I only wanted to sleep through one night. That was all. One single night. And now I need the other ones so that I can wake up.
!salary exit
%wide d=2
%shoes d=5
kai~: Behind him there were four pairs of shoes in the hall, side by side, with the toes towards the door. The smallest ones had rabbits on them.
@end
alex>: ok good. next one is naka-meguro {loc deliv2}
@go deliv2 | Bring the second envelope to Naka-Meguro
@use deliv2 | Ring the bell
@cut deliv2 sota form=face
!sota pose=stand
%over kai sota
sota: [young, speaking too fast] Are you from Alex? You're new. Is he sick?
kai: He's with his grandmother.
sota: That's good. That's nice of him. Sorry, I've been up since Sunday, I've got finals, I'm on page four hundred, and the letters won't hold still any more.
%close kai
kai: What are you studying?
%close sota
sota: Medicine.
@beat 1.5
%two
sota: [ashamed laugh] I know. You don't have to say it.
kai: I wasn't going to.
%close sota
sota: My father's got a practice. There's already a sign made for the door, with both our names on it. He showed it to me when I was sixteen. [pause] It's just until the exam.
!sota exit
%close kai d=2
kai~: I'd seen his desk behind him, and all around it sheets of paper on the floor, hundreds of them, in rows. And I heard it again. That sound, like rain.
@end
alex>: last one. roppongi, the tall building {loc deliv3}
@go deliv3 | Bring the last envelope to Roppongi
@use deliv3 | Ring the bell
@cut deliv3 akari form=face
!akari pose=arms
%over kai akari
akari: [soft, tired] Quietly, please. She's only just fallen asleep.
kai: [whispers] Sorry.
%close akari
akari: You're so young. Does your mother know that you're out without a scarf?
%close kai
kai: It's not that cold.
%close akari
akari: [gently] It is, though. Wait a moment.
!akari pose=give item=scarf
%detail
akari: It was my husband's. It's been hanging there since the spring, and I have to walk past it every time I leave the house.
%two
@beat 1.5
kai: I can't take that.
akari: You'd be doing me a favour. [pause] I'd like it to be cold with somebody again. That's what it's for.
@beat 1
akari: [barely] Will it be you next week?
kai: I don't know.
akari: No. Of course not. Good night.
!akari exit
%far d=4
kai~: I'd thought that they'd look like us. I'd thought you could see it on people.
kai~: It was a man with a family, and a student, and a widow with a little girl. I could've rung any other bell in that city, and somebody would've opened, and been tired.
@end
@money 120
@set scarf
alex>: did it go ok?
kai>alex: the last one gave me a scarf
alex>: is it warm
kai>alex: yes
alex>: then wear it, and don't think about it too much
kai>alex: how do you do that
alex>: i'll let you know when i find out
@done

== m05 | Forty-One
@time 1.3 autumn rain
@cut flat form=solo
!kai pose=sitdown
%close kai d=2
kai~: I couldn't sleep in the new room. Every time I closed my eyes I saw those shoes, with the rabbits on them.
kai~: And the jacket still smelled of that night. At one in the morning I put it over my arm and went looking for somewhere to wash it.
@end
@go laundry | Take the jacket to the laundrette
@use laundry | Put the jacket in the machine
@cut laundry mio form=bench
!mio pose=bench read=1
!kai pose=stand
%wide d=3
mio: [without looking up] If you wash it that hot, it won't fit you afterwards.
kai: [startled] Jesus. I didn't see you.
%over kai mio
mio: People don't, in here. That's why I like it. [pause] You're the one with the wall.
kai: I live round the corner now. Do you?
mio: Two streets further. But this one's never full.
!kai pose=bench
%two d=1.5
@beat 1
kai: Do you always come this late?
mio: I work until midnight. Everybody in here does. Those are from a kitchen. The ones next to them belong to a nurse. After a while you know the whole street, and you've never talked to any of them.
%close kai
kai: Which ones are yours?
%close mio
mio: The black ones. It's all black. It saves having to think in the morning.
%two
@beat 1.5
kai: I looked it up.
mio: What?
%close kai
kai: Your name. It's the deep part of a shallow bay. The channel that the boats have to stay in, so that they don't run aground.
%close mio
@beat 1.2
mio: [quietly] Most people just say that it's pretty.
%two
mio: My grandmother chose it. In that family all the girls were called after flowers. She said, flowers get cut. But nobody's ever managed to cut a channel.
@beat 1
kai: Mine's only the sea. My father wanted something big.
mio: [thinks about it] Then it's harder for you. A channel at least knows where it's going.
%machine d=4
@sfx drum
%close kai
kai: It says forty one on your hand now.
%close mio
@beat 1.5
mio: [carefully] You notice things.
%two
kai: You don't have to tell me.
mio: No. I don't.
@beat 2.5
%push mio
mio: [low, even] It's days. When I was eighteen they operated on my knee, and I got something for the pain. The knee got better. And I went on taking it for two years.
mio: Forty one days since the last time. I write it on my hand, because it washes off. So every morning I have to decide if I'm going to write it again.
%close kai
@beat 2
kai~: I wanted to say something that was as honest as that, and I couldn't find anything. So I didn't say anything. I think that was the first thing I ever did right with her.
%two
mio: And you? That week, when you couldn't let go of the wall?
%close kai
kai: Somebody gave me something, and I took it. I don't even know what it was. I woke up in the street.
%close mio
mio: And before that? Was it good?
%close kai
@beat 1.5
kai: [honest] Yes. [pause] For a couple of hours I didn't owe anybody anything. I wasn't somebody's son who'd disappointed them. I wasn't anyone's anything.
%close mio
mio: [softly] Yes. That's it. That's exactly it.
mio: Everybody thinks that we want to be happy. I never wanted to be happy. I wanted it to be quiet. And it really does get quiet, Kai. That's the terrible thing. It works.
%two
@beat 1.5
kai: So what's wrong with it?
%close mio
mio: It takes the quiet from somewhere. It takes it out of all the days that come after. And you don't find that out until you're living in them. [pause] I've been living in them for forty one days, and they're so loud.
%close kai
@beat 1.5
kai: Does it get better?
%close mio
mio: I'll tell you when I get there.
%two
@beat 2
@sfx buzzer
kai: That's mine.
!kai pose=give item=tinyjacket
%detail
kai~: The sleeves ended a hand's width above my wrists.
mio: I did warn you.
kai: Maybe it'll fit me when I'm smaller.
%two
!mio laugh=1
kai~: She laughed, and it changed her whole face, and then she looked round as if she might have woken somebody. We hung the jacket on the hook by the door, for whoever it would fit.
@end
@wear scarf
mio>: are you home?
kai>mio: it's just round the corner
mio>: i know. i'd still like to know
kai>mio: i'm home. are you?
mio>: yes
mio>: it's past midnight. forty two
@set laundry
@done

== m06 | The Last Train
@time 21.5 autumn clear
alex>: we're going out tonight. all of us. shibuya
alex>: moth has never been dancing. he told me that like it was a medical condition
yuna>: i got us on the list
moth>: i don't know how you do it
alex>: nobody does. that's why it's dark in there
alex>: {loc clubfront}
? Ask Mio to come
kai>mio: we're going dancing tonight. do you want to come?
mio>: i can't be in rooms like that at the moment
mio>: but i could wait for you afterwards. at the station. i'd bring tea
@set tea
? Go without asking her
mio>: yuna says you're all going dancing tonight
mio>: i'll be near the station later. if you'd like to walk home with somebody. i'd bring tea
@set tea
?end
@go clubfront | Meet everyone at the club in Shibuya
@cut clubfront alex,yuna,moth form=ring
%ring d=2
yuna: Moth. Are you wearing a shirt with a collar?
moth: [shy] It's for job interviews. It's the only good one I've got.
yuna: [kindly] It suits you. Come here. But the top button's only for the interviews. There.
%close alex
alex: Before we go in. Give me your hand for a second.
!alex pose=give item=pills
%detail
alex: One each. It's a mild one. I asked this time, Kai. I asked him twice.
%close moth
moth: What does it do?
%close alex
alex: [kind] It makes you warm.
%close kai
kai~: I'd like to be clear about one thing. People like to say, afterwards, that they didn't know. I knew. Two weeks earlier I'd been lying in the rain.
? Take it
kai: [quiet] Okay.
@set took
? Hold it, and look at Moth
kai: Moth. You don't have to.
%close moth
moth: [gently] I know. But I've been wondering for such a long time what it is that everybody else has got.
@beat 1
kai~: He'd already swallowed it. I told myself that I couldn't leave him alone in there, and I took mine. It was true, and it was an excuse. It can be both.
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
kai~: I'd like to be able to tell you that it was ugly. It wasn't. For three hours everything I looked at was exactly where it belonged, and so was I.
%close moth d=4
kai~: Moth danced as if he was shaking water off his hands. He kept saying that it was warm, that nobody had ever told him it could be this warm. He told a complete stranger about his father's van.
%close yuna d=3
yuna: [shouting over music, joyful] I love you! Do you hear me? I love every single one of you!
%close alex d=3
alex: [shouting, happy] Stay like that! Nobody move! Stay exactly like that!
%orbit d=6
kai~: That's the part that they leave out when they come to your school. They tell you that it's poison. And then you try it, and it's the most beautiful night of your life, and you think, so they lied about everything else, too.
kai~: I was happy. I've often asked myself if it counts, when it came out of a little bag. I still don't know. I only know what it cost, and that I wasn't the one who paid for it.
@end
@music off
@black 1.5
@fx love 0.4
@time 1.6 autumn clear
@cut clubside moth form=curb
!moth pose=curb
!kai pose=curb
%far d=4
moth: [shivering] It's going away.
kai: Yeah. It does that.
%two
moth: Is there a way to make it stay?
%close kai
kai: I don't think so.
%close moth
moth: [very quietly] People looked at me in there. They looked at me, and they didn't look away again. I didn't know what to do with my face.
%two
@beat 1.5
kai: You could've had that without the pill, you know.
moth: [thinks about it] Maybe. But I wouldn't have been there. [pause] I'm always a little bit behind the glass, Kai. I can see all of you, and I can hear you, and I'm knocking, and nobody turns round. Tonight somebody opened a window.
%close kai
@beat 1.5
kai: I turned round.
%close moth
moth: [small smile] Yes. You did. That's why I wanted to tell you something. [pause] It's Takumi. My name. You don't have to use it. I just wanted somebody to have it.
%close kai
@beat 1.5
kai: Takumi.
%close moth
moth: [content] Yes. That's me.
%two d=3
kai: The last train's in six minutes. Where are you going to sleep?
moth: I've got my booth. Number forty, at the end of the corridor. You can shut the door, and then you don't hear anybody.
!moth pose=stand
moth: Good night, Kai. Thank you for standing next to me.
!moth exit
%far d=4
kai~: I let him go. It was late, and I was cold, and I was already thinking about a girl with a flask of tea.
@end
@set takumi
@go shibuyast | Catch the last train at Shibuya station
@cut shibuyast mio form=face
!mio pose=cup
@announce The last train of the night has now departed. We thank you for travelling with us, and wish you a safe journey home.
%wide d=4
mio: You've just missed it.
kai: You came.
%over kai mio
mio: I said that I would. It's gone cold, I'm sorry. I've already filled it up twice.
%close mio
mio: [looks at him, softly] Look at me for a second. [pause] Yes. I thought so.
%close kai
kai: Are you angry with me?
%close mio
mio: No. I'm jealous. That's worse. [pause] Can we walk, please? If we stay here, I'll start asking you what it was like.
@end
@join mio
@fx love 0.2
@walk yoyogi | Walk home with Mio through Yoyogi Park
mio: Do you know how many people miss it, every night? They stand there for a moment, and then something goes out of them. And then they almost look relieved.
kai: Relieved?
mio: Nobody can expect anything of you until five.
kai: Alex says that the last train is a question. Every night the city asks you if you're sure.
mio: And what do you say?
kai: So far I've always just missed it.
@beat 5
mio: Listen. This late, you can hear the trees again.
kai: We had a persimmon at home, in the garden. My sister gave every single fruit a name, and then nobody was allowed to eat them.
mio: [laughs softly] I didn't know that you had a sister.
kai: Hina. She's fourteen. She sends me pictures of the dog. She never asks when I'm coming home.
mio: Then that's how she's asking.
@beat 6
mio: Can I tell you something that isn't nice? When you came across that square with those eyes, everything in me got up. Like a dog that hears somebody take the lead off the hook.
kai: I'm sorry.
mio: You don't have to be sorry. I'd just like you to know who you're walking with. People think that I'm calm. I'm not calm, Kai. I'm holding still.
@there
@time 4.9 autumn mist
@cut yoyogi mio form=side
!mio pose=stand
%behind d=5
kai~: We walked for three hours. My feet were bleeding, and when we got to the gate I asked her if we could go round again.
%two
mio: If you had a flat. A real one, with your name next to the bell. What would you buy first?
kai: I've never thought about it.
mio: I'd buy a kettle. I've always boiled my water in a pan. I've never stayed anywhere long enough for a kettle.
%close kai
@beat 1.5
kai: A table, I think. And more chairs than I need.
%close mio
mio: How many?
kai: Six. [pause] Moth would only sit on one if you told him three times that it's his.
%two
@beat 1.5
mio: Do you think that we're allowed to want that? People like us?
%close kai
kai: I don't know who'd stop us.
%close mio
mio: [quietly] No. Me neither. That's what frightens me. I always thought that somebody was stopping us.
%two
@beat 2
!mio lean=kai
%behind d=5
mio: [murmurs] It's getting light.
kai: Yeah.
mio: I never liked this hour. You can suddenly see how tired everybody is.
@beat 1
mio: But today I don't mind it.
%far d=6
kai~: I was nineteen. I had nothing, and I had all of them. If somebody had asked me that morning, I'd have said that my life was starting.
kai~: And maybe it was. You only ever find out later which of the mornings it was.
@end
@leave mio
@card Borrowed Light
@done
`;
