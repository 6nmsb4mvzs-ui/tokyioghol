// The story, act three: CHANNEL MARKERS (February and March).
export default String.raw`
== m15 | The First Spoon
@card Day nine
@time 16.5 winter clear
@wear scarf
kai~: Nobody tells you how long an afternoon is. I used to lose whole weeks and not miss them. Now I lay on the floor of that room and watched the light move across the wall, and when I looked at the clock it had been eleven minutes.
tomoe>: If you are lying on the floor and looking at the ceiling, get up and come here. I need somebody with legs.
tomoe>: {loc van}
@go van | Go to Tomoe at the van
@cut van tomoe form=van
!tomoe pose=work
%over kai tomoe
tomoe: You look dreadful. That's good. Last week you looked like nothing at all. Can you carry five litres of soup?
kai: I think so.
%close tomoe
tomoe: Some of my people don't come any more. They're too old, or they're ashamed. So the soup goes to them. It's three doors. You ring the bell, you give it to them, and then you wait until they've had the first spoon.
%close kai
kai: Why the first spoon?
%close tomoe
tomoe: Because otherwise it's only a delivery. [pause] You've done deliveries.
@beat 1.5
kai~: She'd never said a word about it before. She didn't say it unkindly. She held out the list to me, and I read the three addresses, and I understood that she'd chosen them.
@end
@give soup
@go deliv2 | Bring soup to the first door in Naka-Meguro
@use deliv2 | Ring the bell
@cut deliv2 neighbour form=face
!neighbour pose=arms
kai~: I knew the bell. You had to press it twice.
%over kai neighbour
neighbour: [older woman, tired] He's not there any more. The student. Are you a friend of his?
kai: Where is he?
%close neighbour
neighbour: In hospital, first of all. And then his mother came with a van. He hadn't slept for five days. He'd taped up all the books, because he thought that the letters were getting out.
%close kai
@beat 2
kai: He had an exam.
%close neighbour
neighbour: His father was here as well. He stood down there by the van the whole time, and he was holding a sign. A brass one, for a door. I suppose he'd wanted to surprise him with it. He didn't know where to put it down.
%two
@beat 2
neighbour: What have you got there?
kai: Soup. Would you like it? I've got to stay here until you've had the first spoon.
@end
@go deliv1 | Bring soup to the second door in Ebisu
@use deliv1 | Ring the bell
@cut deliv1b salary form=face
!salary pose=slump2
%over kai salary
salary: [flat, unshaven] I haven't ordered anything. Tell them that I've stopped.
kai: It's just soup.
%close salary
@beat 2
salary: What do you mean, soup?
%close kai
kai: Leek, I think.
%close salary
salary: [starts to laugh, and then it isn't a laugh] I fell asleep. On that Monday. In front of forty people, standing up, in the middle of a sentence. They were very considerate about it. They closed the door behind them, so that I could sleep.
%shoes d=3
kai~: There was one pair of shoes in the hall.
%close salary
salary: My wife's taken the girls to her sister's. She says that she isn't angry. She says that she kept waiting for me to come home, and I was sitting right there on the sofa.
%close kai
@beat 1.5
kai: There's a van in Central Park, in the evenings. There's a woman there. You don't have to say anything to her.
%close salary
salary: Does it help?
%close kai
@beat 1.5
kai: I don't know. It's my ninth day. [pause] The evenings are easier when you've got something to carry.
@end
@go deliv3 | Bring soup to the last door in Roppongi
@use deliv3 | Ring the bell
@cut deliv3 akari form=face
!akari pose=stand
%over kai akari
akari: [surprised] It's you. You're wearing the scarf.
kai: I'm not here with... It's soup. It's only soup.
%close akari
@beat 2
akari: [low] After you'd left that night, I sat down and counted the mornings that I couldn't remember. And then the neighbour told me that my daughter had said a new word on one of them. She'd said, moon. She was standing next to me, and I didn't hear it.
%close kai
kai: Has she said it since then?
%close akari
@beat 1
akari: [crying, smiling] Every evening. She stands at the window and points, and I have to come, and I have to look at it with her. Even when there isn't one. Then I have to look at where it would be.
%two d=2
akari: I threw all of it away the next day. I've had nobody to tell that to. One can't exactly tell people at the playground.
%close kai
kai: I'm glad you told me.
%close akari
akari: [quietly] You were the one who brought it. And you were the first person in months who said thank you to me. I've thought about you a great deal. I didn't know which of the two I should think.
%far d=4
kai~: They were the same three doors. I'd stood there in November and thought that I was only the one who carries it.
@end
@money 40
tomoe>: They have all telephoned. You waited every time. Good. Tomorrow at the same hour.
mio>: how was it?
kai>mio: a little girl said moon
mio>: what?
kai>mio: i'll tell you at the laundrette
@done

== m16 | Warm Places
@time 15 winter cloudy
clerk2>: hello, this is the net cafe in shibuya. you left your number with us
clerk2>: we were cleaning, and there was something under booth 40. i think you should have it
clerk2>: {loc netcafe}
@go netcafe | Fetch what they found in booth 40
@cut netcafe clerk2 form=counter
!clerk2 pose=till
%over kai clerk2
clerk2: [awkward] It had slipped down behind the panel. I didn't want to just throw it away.
!clerk2 pose=give item=notebook
%detail
kai: It's a notebook.
%close clerk2
@beat 1.5
clerk2: [quietly] I knock now. Every three hours, on every door. I say that it's because of the towels. They think I'm mad. [pause] I sat out here that day, and I ate my lunch, and I was annoyed because his light was on. I keep thinking about that. That I was annoyed.
%close kai
@beat 2
kai: I was annoyed too. That morning.
@end
@cut netfront form=solo
!kai pose=lean read=1 item=notebook
%hands2 d=4
kai~: On the cover it said, Warm Places. It was a list. He'd written down every place in the city where you could sit without freezing, with the times, in very small, very tidy letters.
moth~: [quiet, reading his own notes, tender] Number one. Behind the bread factory in Kiba. From three in the morning. It smells good there as well.
moth~: Number two. The third drinks machine by the fish market, on the left. The back of it is warm. There's a cat who knows this too. We share.
moth~: Number three. The long wall by the railway in Yanaka. Only when the sun's out. Until four.
moth~: Number four. The step behind the public bath in Asakusa. If the lady sees you, she brings you tea. You don't have to talk to her.
%close kai
kai~: There were eleven of them. And then came the last page, and on that there was no address. It said, number twelve. Next to Kai, on the grating.
@end
mio>: what are you going to do with it?
kai>mio: i want to go to all of them
mio>: wait for me. i'll get blankets from tomoe
@join mio
@go warm1 | Warm place one: behind the bread factory in Kiba
@cut warm1 mio form=side
!mio pose=stand
%wide d=3
mio: [breathing in] He's right. It smells like being seven years old.
kai: He never told anybody about them. He knew all of this, and he just walked past us every day and didn't say anything.
mio: Maybe he thought that we knew it already.
%behind d=3
kai~: We left a blanket there, and a thermos, and Mio painted one of her posts on the wall, with a light on top. She took a long time over it, and she did it very straight.
@end
mio: That's two hundred and nine now.
kai: You still count them.
mio: I count everything. When I stop counting, I start to think.
kai: What are you at? A hundred and thirty five?
mio: A hundred and thirty four. Please don't round up.
@go warm2 | Warm place two: the drinks machine by the fish market
@cut warm2 mio form=side
!mio pose=crouch
%low d=3
mio: [whispering] Kai. Look. There she is.
kai: He wrote that they shared it.
mio: Hello, you. [pause] She's waiting. Look, she's left room.
%close mio
@beat 2
mio: [quietly] I can't bear that. It's still warm. He isn't, and this stupid machine just goes on being warm, for nobody.
%close kai
kai: For the cat.
%close mio
@beat 1.5
mio: [wipes her face] When my grandmother died, her radio was still on. Nobody had switched it off. I stood there in the kitchen, and a man was reading out the shipping forecast. And I thought, stop it. She's dead, stop talking. And then I left it on. For three days.
%two
kai: Why?
mio: Because then it was still her kitchen.
@end
@go warm3 | Warm place three: the long wall in Yanaka
@cut warm3 mio form=side
!mio pose=leanwall
!kai pose=leanwall
%two
mio: [eyes closed] Until four, he wrote.
kai: It's two minutes to.
@beat 1.5
mio: Do you think it was on purpose?
%close kai
@beat 2
kai: No. He'd written down the questions for the licence office. He'd written the answers underneath, so that he wouldn't have to think of them at the counter. You don't do that if you...
%close mio
mio: No. [pause] That's almost worse, isn't it? He was looking forward to something.
%wide d=4
kai~: So we stood against his wall with our eyes shut and waited. He was right. At four o'clock the sun went behind a roof, to the minute, and it was over.
@end
@go warm4 | Warm place four: the step behind the bath house in Asakusa
@cut warm4 bathlady,mio form=three
!bathlady pose=stand
!mio pose=curb
!kai pose=curb
%over mio bathlady
bathlady: [elderly, matter of fact] You're not him.
kai: No, ma'am.
%close bathlady
bathlady: There was a thin one. He always sat there. He never said a word. One morning I came out, and he'd swept the whole yard. [pause] I haven't seen him for a while. Is he well?
%two kai mio
@beat 3
mio: [gently] He's not cold any more.
%close bathlady
@beat 2.5
bathlady: [understanding] Ah. [long pause] I've got tea on. I've been making two cups every morning, just in case. I don't know how one stops doing that.
%behind d=6
kai~: At the funeral I'd thought that nobody had known him. But there was a cat who'd left room for him, and an old woman with two cups, and a yard that he'd swept.
kai~: Every one of them had noticed him. And every one of them had thought that he surely had somebody. If we'd only told each other. If just one of us had said it to him.
@end
@leave mio
@set warm
@done

== m17 | The Fourth Chair
@time 18.3 winter clear
hina>: kai
hina>: it's my birthday on friday. i'm going to be fifteen
hina>: i'm not writing this so that you come. i just wanted you to know
@beat 5
hina>: bean had an operation. he's ok. he has to wear a cone and he keeps hitting the door with it
hina>: {img dog}
kai~: I read it three times. In eleven months she'd never asked me for anything. I put the phone down, and I sat there, and then I noticed that I was already putting my shoes on.
? Buy her something first
kai~: I stood in a shop for half an hour. I didn't know what you give somebody who's turning fifteen. I only knew what she'd liked when she was fourteen, and that was a year ago, and I'd missed it.
@set gift
? Just go
kai~: I knew that if I stopped to think, I'd still be standing there in April.
?end
@go seijo | Go to your parents' house in Seijo
@cut seijo form=solo
!kai pose=stand
%behind d=6
kai~: It was so small. In my head it had got bigger every month, and now it was simply a house with a light on in the kitchen.
@end
@cut seijowin hinahome,mother,father form=dinner
!hinahome pose=sit eat=1
!mother pose=sit
!father pose=sit eat=1
%window d=7
kai~: They were having dinner. There were three of them, and there were four chairs.
%jacket d=5
kai~: My blue jacket was hanging over the back of mine, as if I'd only gone to wash my hands.
@end
@cut seijo form=solo
!kai pose=stand
%close kai d=3
? Go to the gate
!kai pose=reach
%hands3 d=3
kai~: My hand got as far as the gate. It stopped just in front of it, a centimetre, not more. I've tried to explain to people what was in that centimetre. It was eleven months.
@set gate
? Stay in the dark
kai~: I'd rung at so many doors that winter. I'd always had something in my hand. Now I was standing there with nothing but myself, and I didn't know what to say that was.
?end
@end
@sfx bark
hina: [whispered shout] Kai? Kai!
@cut seijoside hina form=face
!hina pose=stand
%over kai hina
hina: [breathless, trying not to cry] I knew it was you. Bean didn't bark properly. He only does that quiet one for you.
kai: Hey, Hina.
%close hina
hina: You're really thin. [pause] You've got a ring in your lip. Did that hurt?
%close kai
kai: [laughs, wet] A bit. Happy birthday for Friday.
%close hina
@beat 1.5
hina: Mum sets the table for four. Every evening. And Dad puts your plate back in the cupboard afterwards, and he does it really quietly, so that she doesn't hear it. And she stands in the hall and hears it.
%push kai
@beat 3
hina: Was it because of us?
%close kai
@beat 1.5
kai: No. God, no, Hina.
%close hina
hina: Because I thought about it. If I'd said something. I heard you at night, before the exam. You were walking up and down. I heard it every night, and I thought, I'll ask him tomorrow.
%close kai
kai~: She was fourteen, and she'd been carrying that around with her for eleven months. I hadn't known. I'd thought that I'd left them with nothing but an empty chair.
%two
kai: Listen to me. You couldn't have done anything. I didn't know it myself. I was lying in there, and I felt like I was being buried in a really nice suit, and I couldn't tell anybody, because everybody was being so kind to me.
@beat 1.5
hina: Are you coming in?
? Not yet. But I'm coming.
kai: Not yet. I'm not well yet. I'm getting there. It's my twenty eighth day.
? I can't let them see me like this.
kai: I can't. Not like this. I want to be somebody when I walk in there.
%close hina
hina: [fierce] You are somebody. You're Kai. The chair's not for somebody. It's for you.
@beat 1.5
kai: [barely] I'm not well yet, Hina. It's my twenty eighth day.
?end
%close hina
hina: Day of what?
%close kai
@beat 1.5
kai: Of not taking anything.
%close hina
@beat 2
hina: [slowly] Is that hard?
%close kai
kai: Yes.
%two
hina: [thinks about it] Okay. Then on which day are you coming home?
%close kai
kai: When the persimmon's got leaves.
%close hina
hina: That's in April. [holds out her little finger] I'm going to write it on the calendar. The one in the kitchen. In pen.
%two
!hina hug=kai
@beat 3
%behind d=6
kai~: She still used the same shampoo. I hadn't been prepared for that. I got as far as the corner.
!hina exit
@end
@cut seijocorner form=solo
!kai pose=curb cry=1
%far d=7
kai~: I sat down on the kerb in front of the postbox, and I cried so loudly that a man stopped and offered me his umbrella. It wasn't raining. I think he just wanted to give me something.
@end
mom>: Hina says there was a fox in the garden this evening. She was very happy about it.
mom>: If you should see him, tell him that the gate is never locked.
@set home
@done

== m18 | Batch Forty
@time 20 spring rain
@cut arcade ara form=face
!ara pose=pockets
!kai pose=stand
%wide d=3
ara: You're not easy to find. I've been to nine laundrettes.
kai: Am I in trouble?
%over kai ara
ara: [dry] I don't know. Are you? [pause] My name's Arakawa. We've met. It was snowing, and I asked you for a name.
%close kai
kai: Endo. Takumi Endo.
%close ara
@beat 1.5
ara: Yes. I know. But it's good to hear somebody say it. I've got six more here.
!ara pose=give item=photos
%hands ara kai d=3
ara: Two students. A nurse. A man with three children. A boy of twenty who wanted to go to his first festival. And this lady here was sixty one, and she had a bad back.
%close kai
@beat 2
kai: What happened to them?
%close ara
ara: It's the same tablet, all six times. Small, round, blue. It's pressed in somebody's garage, and mixed about as well as a cake. There's nothing in the one, and in the next one there's enough for a horse. Nobody meant any harm by it. That's what gets me. Nobody even took the trouble to mean any harm.
ara: They came in at the beginning of December. A single box. Forty thousand of them. Somebody fetched it from the container terminal one evening and drove it into town. He's on a camera. He's driving very slowly, and he stops at every light.
%push kai
@beat 4
kai~: At one of those lights a little girl had waved at me.
%close ara
@beat 1.5
ara: [quietly] You can't see his face. I'm not asking you who it was.
%close kai
kai: Why not?
%close ara
ara: Because he's nineteen. Because there's one like him on every corner, and if I take him with me, there'll be another one standing there tomorrow. I want the man who told him that he was doing it for a friend.
@beat 1.5
ara: That's my number. I sleep badly, you can ring at any time. [pause] If you've got to be sick, there's a drain over there. I'll look the other way.
!ara exit
%top d=6
kai~: It had weighed almost nothing. I'd thought of birthday cakes. I'd been humming.
@end
@set truth
kai>alex: where are you
kai>alex: did you know
alex>: know what?
kai>alex: what was in the box. six people, alex
@beat 3
alex>: i'm at home. on the step outside. {loc fumi}
@go fumi | Find Alex in Shimokitazawa
@cut fumiroom alex form=side
!alex pose=knees
!kai pose=stand
%wide d=2
kai: Six people.
%over kai alex
alex: [dead voice] Nine. There are three more that they don't know about yet.
%close kai
kai: You knew.
%close alex
alex: Not when you drove. I swear to you. Jun told me, at New Year. And I went to Kurose, and I said, you have to get it back, people are dying from it. And he poured me a glass of water. And he said, Alex, how many of them did you know personally?
%close kai
kai: I drove it. I had the heating on, Alex. I waved at a child.
%close alex
alex: You did it for me! Do you think I don't know that? Do you think there's been one minute since then when I didn't know it?
%two
@beat 3
%close alex
alex: [breaking] There's something else. I've got to tell you, or I'll go mad. That night on the stairs. When you woke up in the rain. You've never asked me who gave it to you.
%close kai
@beat 2
kai: You said, somebody.
%close alex
alex: You were standing by the window. You looked so sad. And I had something in my pocket, and I didn't know what it was, and I gave it to you, because I couldn't stand to see you look like that. I wanted to be the one who makes it better. That's all I've ever wanted. Look at what comes of it.
%close kai
@beat 3.5
kai~: He'd known it since the beginning. On the bench in Yanaka he'd known it, when he said that he was going to put something hot into me. He'd had it with him all winter, and he'd been funny every day.
%two
@beat 1.5
? I should hate you.
kai: I should hate you.
alex: [tiny] Yes.
@beat 2
kai: I tried. The whole way here. I got as far as the part where you're on your knees in the rain, looking for me under the cars.
? Get up.
kai: Get up.
alex: What for?
@beat 1.5
kai: Because it's raining. And your grandmother's in there, and in ten minutes she's going to ask if the truck's locked. And somebody has to be Peter.
?end
%close alex
@beat 2
alex: [wipes his face] I'm going to go to him. Tonight. I'll take him what I've got left, and I'll tell him that I'm not doing it any more.
%close kai
kai: You can't just say that to a man like that.
%close alex
alex: I know. [pause] But I've never tried it. I told you I'd be interested to hear how it sounds.
@end
fumi>: Is Alexander with you? He has put his good shirt on and he kissed me on the forehead
@done

== m19 | On Your Side
@time 23.6 spring rain
jun>: it's about your friend
jun>: shibaura, by the canal, under the cranes
jun>: hurry. and you didn't get this from me
jun>: {loc canal}
@car flatcar
@race canal 420 | Get to Alex. Shibaura, by the canal
kai~: Please. Please, please, please. I'd never prayed before, and I didn't know who I was talking to. I think I was talking to the traffic lights.
kai~: He'd left me lying in the rain, and he'd come back, and I hadn't been there any more. I kept thinking, not like that. Be there. When I come, be there.
kai~: He laid me on my side. He laid me on my side. He laid me on my side.
@there
@cut canal alex,jun form=lie2
!alex pose=collapsed hurt=1
!jun pose=stand
%far d=3
jun: [shaken, low] I didn't hit as hard as I could. I want you to know that. The others would have gone on. I told them that somebody was coming.
%over kai jun
kai: Get away from him.
%close jun
jun: [voice cracks] He told a joke. He was lying there, and he told me a joke, so that I wouldn't feel so bad. [pause] I used to cook for people. Take him with you. Go!
!jun exit
!kai pose=kneel at=0.5,-0.52,0.15
%two kai alex
kai: Alex. Alex, look at me. It's me.
%close alex
alex: [thick, in pain] It sounded good, Kai. When I said it. I said, no. You should've heard it.
%close kai
kai: [crying with relief] I bet it did. I've got you. I'm going to put you on your side now, okay?
%close alex
alex: [weak laugh, then a sob] They say that you have to do that.
%hands kai alex
kai: Yeah. That's what they say.
@beat 2.5
@end
@cut canal alex form=hold
!kai pose=hold
!alex pose=held hurt=1
%two kai alex
alex: [very small] Are you going to stay?
%push kai
@beat 2
kai: I'm staying. I'm not going anywhere.
%top d=6
kai~: The rain fell so hard that it jumped back up off the ground. I had his head on my knees, and he was heavy, he was so much heavier than he looked. And I thought, so this is what a person weighs.
@end
@drive clinic | Drive Alex to the clinic. Do not go too fast
@passenger alex
alex: Keep talking to me. I keep falling asleep.
kai: No. You talk. Tell me about the songs. A hundred and twelve. What's the first one called?
alex: [slurred] Untitled Bus.
kai: Why?
alex: Because I was on a bus. [pause] And it hadn't got a title.
kai: Okay. Good. The next one.
alex: I was sixteen. My dad had just moved out. I was on the bus, and the indicator was ticking, and somebody at the back was humming, and it fitted. It fitted by accident. And I thought, if you could catch that... if you could keep that, then nobody would've left.
kai: Alex. Stay awake.
alex: Did I ever say sorry to you? Properly?
kai: You said it. In Yanaka.
alex: No. I said that I came back. That's not the same.
@beat 2
alex: I'm sorry, Kai.
kai: I know. I know you are. Keep your eyes open and tell me about the second one.
@there
@time 6.2 spring mist
@cut clinic alex,tomoe form=bedward
!alex pose=lying hurt=1
!tomoe pose=stand
!kai pose=sleepchair
%wide d=3
tomoe: [quiet] Four ribs, and the wrist, and he's lost a tooth. He's going to whistle when he talks. He was lucky.
%over kai tomoe
kai: He asked me if I'd stay.
%close tomoe
tomoe: And you've been sitting on that chair for six hours. I know those chairs. I think they were designed by somebody who doesn't like people.
@beat 1.5
%close kai
kai: Tomoe? When he's well again, what happens then? What if he does it again? What if I pull him out ten times, and the eleventh time I'm asleep?
%close tomoe
@beat 2.5
tomoe: Then you were asleep. [pause] I'm going to tell you something that nobody told me. You can't carry them. I tried it with my own son. I was a nurse, I knew everything, I had it all in the cupboard. You can love somebody with everything you've got, and it's still their life, and they walk it on their own feet.
tomoe: But you can be sitting there when they open their eyes. That's all we've got, Kai. It's very little. In thirty one years I never found anything that was more.
%close alex
@beat 1
alex: [lisping, from the bed] That was beautiful. Could shomebody get me a shandwich?
%two
kai: [laughs, wipes his eyes] He's all right.
%behind d=5
@beat 1.5
alex: [softly] Kai? I'm going to finish one. I mean it. I want to know what it shounds like when it shtops.
@end
fumi>: The hospital telephoned and I asked them if he is warm. They said yes. I have put the stew on.
@set alexsafe
@done

== m20 | Four in the Morning
@time 3.7 spring clear
yuna>: you said any time
yuna>: it's any time
@cut flat form=solo
%close kai d=2
kai: [phone] Yuna? Where are you?
yuna: [phone, whispering, frightened] They're coming at six. The man from that house. I signed it, Kai.
@if promised
yuna: [phone] I promised you, and then I signed it. I didn't know how to tell you.
@else
yuna: [phone] You said that I should call before I get into a car. So I'm calling.
@fi
kai: [phone] Are you at home?
yuna: [phone] I've packed four suitcases, and I don't know what I'm packing for. I've put the rice cooker in. Why would they not have a rice cooker?
kai: [phone] Sit down by the window, and open it, and breathe. I'm on my way. Tomoe's giving me the van.
@end
@car vancar
@drive yunaflat | Pick up Yuna in Nakano before six
@there
@cut yunaflat yuna,mio form=ring
!yuna pose=stand
!mio pose=stand
%wide d=3
yuna: [whisper, frantic] Shoes, and make-up, and more shoes. That's it. I'm twenty three years old, and I've got four suitcases, and none of it's mine. It's all for him. I bought every single thing for him to look at.
%close mio
mio: [kind, firm] Yuna. Stop. Is there something in there that you bought before him?
%close yuna
@beat 2.5
yuna: [quiet] The trainers. I bought them with my first wages. When I was at the bakery.
%two yuna mio
mio: Then put those on.
@beat 1.5
yuna: And if I still owe it? What if they go to my mum?
%over yuna kai
kai: Tomoe's lawyer read it. He says it isn't worth the paper. If the only way to pay a debt is to disappear, then it isn't a debt.
%close yuna
@beat 1.5
yuna: [small] Will he get into trouble? Rei?
%close kai
kai~: She was standing there in her socks at half past four in the morning, and she was running away from the people he'd sold her to. And she was asking me if he'd be all right.
%close mio
mio: [softly] Come on. Leave the light on. Then they'll ring the bell for longer.
@end
@drive shelter | Drive to the women's house in Mitaka
@passenger yuna
yuna: He wrote to me. Just now, while I was looking for my shoes. He says, come home, princess, everybody's asking after you.
kai: You don't have to answer.
yuna: No. It's not that. He's spelled my name wrong. There's a letter too many. [pause] It's another girl's name, Kai. He mixed us up.
kai: I'm sorry.
yuna: Two years. I know how he takes his coffee. I know which knee hurts when it rains.
@beat 4
yuna: Do you know what I'm most scared of? It isn't those people. I don't know who I am when nobody's looking. I've been so busy with being liked. What if there's nobody there?
kai: There was somebody there when Alex rang you at five in the morning. You got up and ironed a dress for me. Nobody was looking.
yuna: [after a moment, thick] You remembered that.
kai: And you saw that girl. On the square. Everybody else walked past, and you saw her.
yuna: Because I know what it looks like.
kai: Yes. That's who you are, Yuna. I think you're the only one who doesn't know her.
@beat 3
yuna: [crying] Can you keep driving for a bit? Just once round the block? I'd like to get there with my face on.
@there
@time 5.6 spring clear
@cut shelter yuna,tomoe form=ring
!yuna pose=stand
!tomoe pose=stand
%wide d=4
tomoe: It isn't a palace. There are nine women and one bathroom. But nobody writes your name on a list here, and the door locks from the inside.
%close yuna
yuna: From the inside. [breathes] Okay.
%over yuna kai
yuna: Wait. I've got something for you. Give me your hand.
!yuna pose=give item=cap
%hands yuna kai d=3
kai: A bottle cap?
%close yuna
yuna: It's from the first bottle. Two years ago. They all shouted my name, and I put it in my pocket, because I wanted to have something from the night when I started to be somebody.
yuna: I don't want to throw it away. But I don't want to have it, either. Can you look after it?
%two
!yuna hug=kai
@beat 3
yuna: [into his shoulder] You came. You said any time, and you just came.
kai: You ironed the dress.
!yuna pose=stand
%far d=5
yuna: [shouting, walking away] I'm going to sleep until Thursday! And then I'm going to eat bread! With butter on!
%behind d=5
kai~: She walked across the car park in her old trainers with the rice cooker under her arm. In the middle she stopped, and did a little turn, all by herself. She thought that we'd already gone.
kai~: When people ask me if there was anything good in that year, I tell them about that car park.
@end
@set yunasafe
@done

== m21 | The Sea
@time 9.5 spring clear
mio>: a hundred and eighty
mio>: i've got the day off. i told them that somebody had died, and then i felt so bad that i said it was a fish
mio>: would you like to go to the sea with me?
kai>mio: yes
mio>: {loc beach}
@go beach | Meet Mio at the seaside in Nishi-Kaigan
@cut beach mio form=side
!mio pose=stand
%behind d=6
mio: [breathless, happy] It just goes on. Look at it. It's got no idea that we're here.
%two
kai: You've never been to the sea?
mio: I've been to the harbour. That's not the same. In the harbour it always looks as if it's at work.
%close mio
@beat 1.5
mio: I've brought something. I didn't want to do it on my own.
%close kai
kai~: It was an envelope. It was quite worn at the edges, and it had never been opened. I knew at once what it was.
%two
kai: Your grandmother's.
mio: The last one. I've carried it around with me for almost two years. I always thought that as long as I haven't read it, she's still got something to say to me.
%close mio
@beat 2
mio: [reads, unsteady] "Mio. The tulips are out. They're early this year, and I've got nobody to be cross with about it. The roof has a hole in it, over the kitchen, so I put a bucket there and pretend it's a clock."
mio: "You write that you'll come when things are better." [stops, goes on] "My girl, I'm eighty four. Come when they're bad. I'll put the kettle on."
%two
@beat 4
%close mio
mio: [barely] She knew. She knew all along.
%close kai
kai~: I put my arm round her. She didn't cry. She read the last line again, and then once more, with her lips moving, as if she were learning it by heart.
%two
@beat 2
mio: It belongs to me now. The house. It's been standing there for almost two years, with its bucket. And the tulips come up every spring, and nobody's told them that there isn't anybody there.
@beat 1.5
kai: Mio.
mio: I'm just saying it. It's got a kitchen.
@end
@join mio
@walk beach2 | Walk along the water with Mio
mio: I'll race you. As far as that wooden thing.
kai: With your knee?
mio: The knee's the only part of me that's healthy.
kai~: She ran with her shoes in her hand, and she looked back over her shoulder and laughed. I wasn't letting her win. I just stopped running after a while, because I wanted to see it from behind.
mio: If you had to explain to somebody who I am. What would you say?
kai: Somebody asked me that once, about Moth. And I noticed that you can only tell what a person did. So I'd say, she fills up the flask again when it's gone cold.
mio: [after a pause] That's not very much.
kai: She'd already done it twice.
@beat 4
kai: And me?
mio: You stop. Alex told me about it. When somebody ties their shoes. [pause] I tried it out, you know. The next day. My shoes weren't even undone.
kai: I remember that.
mio: You stood there for two whole minutes and looked at a drinks machine. That was when I fell in love with you. I was furious.
@beat 4
kai: Do you think it goes away some day? The wanting?
mio: Tomoe says no. She says it gets smaller, and at some point you can carry it in your pocket, and then you've got your hands free again.
@there
@time 17.6 spring clear
@cut beach2 mio form=ledge
!mio pose=ledge
!kai pose=ledge
%behind d=6
mio: Say it out loud. What we'd do there.
kai: We'd mend the roof.
mio: No. Leave the bucket. For a while.
kai: Okay. We'd leave the bucket. And Alex would come at the weekends, and he'd listen to it dripping, and he'd say, the drummer's late.
%close mio
mio: [laughs] Yes. He would. And Yuna would stand at the market and sell the tulips, and she'd tell every single person that they look tired and ought to eat something.
%close kai
kai: Hina would bring the dog.
%two
@beat 2.5
mio: [softly] And Moth would have the chair by the stove.
%close kai
@beat 2
kai: Yes. That one's his.
%close mio
@beat 2
mio: Do you know what I always thought was the matter with me? I thought that other people have got something inside, some kind of floor. And with me it just went down and down. And I kept throwing things in, so that I'd hear them land.
@beat 1.5
mio: And now I'm sitting here, and it's just my feet in the sand. [wondering] That's the floor, Kai. It was only sand.
%close kai
@beat 2
kai: When do we leave?
%close mio
mio: At the end of the month. There's a train, it goes all the way up without changing. It's the first one in the morning. Four minutes past five.
%push mio
@beat 1.5
mio: You always talk about the last train, all of you. In all that time I never heard anybody talk about the first one.
%two
!mio hands=kai
kai: The first one, then.
mio: The first one.
@beat 2
!mio kiss=kai
%behind d=8
kai~: I've told you everything up to now, and I've tried not to make myself look better than I was. But that evening I'd like to keep for myself.
@end
@time 19 spring clear
mio>: i'm on the bus and i can't stop smiling. an old man has moved to a different seat
mio>: a hundred and eighty. can you write that down somewhere? just so that it's written down somewhere
@set sea
@done
`;
