// The story, act three: CHANNEL MARKERS (February and March).
export default String.raw`
== m15 | Day Nine
@card Day nine
@time 16.5 winter clear
kai~: Nobody warns you how long an afternoon is. I used to lose whole weeks. Now I can feel every single minute go by, like beads.
tomoe>: If you are lying on the floor looking at the ceiling: stop it and come here. I need legs.
tomoe>: {loc van}
@go van | Go to Tomoe at the van
@cut van tomoe form=van
!tomoe pose=work
%over kai tomoe
tomoe: You look like a boiled sock. That's an improvement. Can you carry five litres of soup without telling it your problems?
kai: I can try.
%close tomoe
tomoe: Some of my people don't come any more. Too old, too ashamed, too high. So the soup goes to them. Three doors. You knock, you smile, you wait until they've had the first spoon.
%close kai
kai: You want me to be a letterbox with legs.
%close tomoe
tomoe: No. A letterbox leaves. You wait for the first spoon. That's the whole job.
@end
@give soup
@go deliv2 | Bring soup to the first door in Naka-Meguro
@use deliv2 | Ring the bell
@cut deliv2 neighbour form=face
!neighbour pose=arms
kai~: I knew the door. I knew the bell. I'd stood here with a different bag.
%over kai neighbour
neighbour: [older man, tired] He's gone. The student. If you're a friend of his.
kai: Gone where?
%close neighbour
neighbour: Hospital, first. Then his mother came with a van. He'd been up five days. He thought the letters were getting out of the books.
%close kai
@beat 2
kai: Did he do his exam?
%close neighbour
neighbour: [puzzled] What? No. No, I don't think so. Is that soup?
%two
kai: Yeah. It's yours, if you want it. I have to stand here, though, until you've had the first spoon.
@end
@go deliv1 | Bring soup to the second door in Ebisu
@use deliv1 | Ring the bell
@cut deliv1 salary form=face
!salary pose=slump2
%over kai salary
salary: [flat, unshaven] I didn't order anything. I've stopped. Tell them I've stopped.
kai: It's soup.
%close salary
@beat 2
salary: ...What do you mean, soup?
%close kai
kai: It's got leeks in it.
%close salary
salary: [starting to laugh, then not] They found out at work. I fell asleep standing up. In front of forty people. My wife's taken the girls to her sister's.
%shoes d=3
kai~: There was one pair of shoes in the hall.
%close kai
kai: There's a van. In Central Park, by the pond side. There's a woman there. You don't have to say anything to her.
%close salary
salary: Does it help?
%close kai
@beat 1.5
kai: I'm on day nine. I don't know yet. The soup helps.
@end
@go deliv3 | Bring soup to the last door in Roppongi
@use deliv3 | Ring the bell
@cut deliv3 akari form=face
!akari pose=stand
%over kai akari
akari: [surprised] It's you. You're wearing the scarf.
kai: It's a good scarf. I'm not here with... it's only soup.
%close akari
@beat 2
akari: [sitting down in the doorway, voice low] I counted, after you came. How many mornings I couldn't remember. She said a new word on one of them. The neighbour told me. She said, moon. And I'd missed it.
%close kai
kai: Has she said it again?
%close akari
@beat 1
akari: [crying, smiling] Every night. She says it every single night. She points.
%two d=2
akari: I threw it all away. The day after. I just wanted somebody to tell that to.
%close kai
kai: You told the right person.
%far d=4
kai~: One gone, one falling, one standing up. Same three doors. I'd carried it to all of them, and I'd called it vitamins.
@end
@money 40
tomoe>: Back door says you waited for the spoon every time. Good. Same tomorrow.
mio>: how was it
kai>mio: a baby said moon
mio>: ?
kai>mio: ill explain it at the laundry
@done

== m16 | Warm Places
@time 15 winter cloudy
clerk2>: hello this is the net cafe. you left a number. we found something under booth 40
clerk2>: {loc netcafe}
@go netcafe | Fetch what they found in booth 40
@cut netcafe clerk2 form=counter
!clerk2 pose=till
%over kai clerk2
clerk2: [awkward] It had slipped behind the panel. I didn't want to put it in the bin.
!clerk2 pose=give item=notebook
%detail
kai: It's a notebook.
%close clerk2
clerk2: [quietly] I check now. Every three hours. I knock, and I say, towel service. They all think I'm crazy. [pause] I'm sorry I didn't knock.
%close kai
@beat 1.5
kai: You're knocking now.
@end
@cut netfront form=solo
!kai pose=lean read=1 item=notebook
%hands2 d=4
kai~: It said on the front, Warm Places. It was a list. Every warm place in the whole city, with the times.
moth~: [quiet, reading his own notes, tender] Number one. Behind the bread factory in Kiba. From three in the morning. It also smells nice.
moth~: Number two. Third drinks machine by the fish market, on the left. The back of it is warm. A cat knows this too.
moth~: Number three. The long wall by the railway in Yanaka, on sunny days, until four.
moth~: Number four. The step behind the public bath in Asakusa. If the lady sees you, she brings tea. You don't have to talk.
%close kai
kai~: On the last page there was no address. It just said, number twelve. Next to Kai, on the vent.
@end
mio>: what are you going to do with it
kai>mio: go to all of them
mio>: ill get blankets. tomoe has a mountain of blankets
@join mio
@go warm1 | Warm place one: behind the bread factory in Kiba
@cut warm1 mio form=side
!mio pose=stand
%wide d=3
mio: [breathing in] Oh, it does. It smells like being seven.
kai: He never told anyone about it. He should've been famous.
mio: Put one here. And write it on the box. "This is warm from three."
%behind d=3
kai~: We left a blanket, and a drink, and a little post with a light on it. Mio painted that one very straight.
@end
mio: Two hundred and nine.
kai: You're still counting them?
mio: I count everything. If I stop counting, I start wondering.
kai: A hundred and thirty five, is it? Today?
mio: A hundred and thirty four. Don't round me up.
@go warm2 | Warm place two: the drinks machine by the fish market
@cut warm2 mio form=side
!mio pose=crouch
%low d=3
mio: [delighted whisper] Kai. Kai, look. There's the cat.
kai: He said a cat knows it too.
mio: Hello. Are you Moth's cat? You've got very strong opinions about me, I can see that.
%close mio
@beat 1.5
mio: [quietly] That's the thing I can't stand. It's still warm. He isn't, and it's still warm. It just carries on being warm for nobody.
%close kai
kai: For the cat.
%close mio
@beat 1
mio: [wipes her face] For the cat. Yes. All right.
@end
@go warm3 | Warm place three: the long wall in Yanaka
@cut warm3 mio form=side
!mio pose=leanwall
!kai pose=leanwall
%two
mio: [eyes closed] Until four, he said.
kai: What time is it?
mio: Two minutes to.
%wide d=4
kai~: So we stood there for two minutes. He was right. At four exactly, the sun went behind a roof, and it stopped.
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
bathlady: The thin one. He used to sit there. Never a word. One morning he'd swept the whole yard. [pause] Is he all right?
%two kai mio
@beat 3
mio: [gently] He's not cold any more.
%close bathlady
@beat 2
bathlady: [understanding] Ah. [long pause] I've got tea on. I always make the two cups. I don't know how to make one.
%behind d=6
kai~: I'd thought nobody knew him. He had a baker, a cat, a wall, and a woman who made two cups.
kai~: You can be loved by half a city, and nobody tells you, because everybody thinks somebody else has said it.
@end
@leave mio
@set warm
@done

== m17 | The House with the Light On
@time 18.3 winter clear
hina>: kai
hina>: its my birthday on friday
hina>: im not saying that so you come. im just saying it is
@beat 5
hina>: bean had an operation hes ok he has a cone. he looks like a lamp
hina>: {img dog}
kai~: She'd never said it straight before. I put the phone face down. Then I put my shoes on.
? Buy her something first
kai~: What do you buy for fifteen? I'd missed what she was like at fourteen.
@set gift
? Just go
kai~: If I'd stopped to think about it, I'd have still been thinking in April.
?end
@go seijo | Go to your parents' house in Seijo
@cut seijo form=solo
!kai pose=stand
%behind d=6
kai~: It was so small. In my head it had got enormous. It was just a house, with a light on.
%pov kai look=house d=5
kai~: They were eating. Three of them. There were four chairs. My chair had a coat on it. The blue one.
%close kai d=3
? Go to the gate
!kai pose=reach
%hands3 d=3
kai~: My hand got as far as the gate. It just stopped there, about a centimetre off. I couldn't tell you what was in that centimetre. Eleven months.
@set gate
? Stay in the dark
kai~: I'd stood outside so many doors by then. I'd always known what I was carrying. This time I had nothing in my hands, and I couldn't ring.
?end
@end
@sfx bark
hina: [whispered shout] Kai? KAI?
@cut seijoside hina form=face
!hina pose=stand
%over kai hina
hina: [breathless, trying not to cry] I knew it was you, because Bean didn't bark properly. He did the little bark.
kai: Hey, Hina.
%close hina
hina: You're really thin. You've got a hole in your face. [touching her own lip] There. Did it hurt?
%close kai
kai: [laughs, wet] A bit. Happy birthday for Friday.
%close hina
@beat 1.5
hina: Mum sets the table for four. Every day. Dad takes the plate away again, and he never says anything. He puts it back really quietly, so she doesn't hear.
%push kai
@beat 3
hina: Are you coming in?
? Not yet. But I'm coming.
kai: Not yet. I'm not being... I'm not better enough yet. I'm on day twenty six.
? I can't let them see me like this.
kai: I can't. Not like this. I want to be somebody when I come in.
%close hina
hina: [fierce] You ARE somebody. You're Kai. That's who it's for.
kai: [barely] I'm on day twenty six.
?end
%close hina
hina: Of what?
%close kai
@beat 1.5
kai: Of being on time.
%two
hina: [thinks about it] Okay. What day do you come home on?
%close kai
kai: I don't know. When the persimmon's got leaves.
%close hina
hina: That's April. [holds out little finger] I'm writing it down. I'm going to write it on the actual calendar.
%two
!hina hug=kai
@beat 3
%behind d=6
kai~: She smelled of the same shampoo. That's what did it. I got all the way to the corner.
!hina exit
@end
@cut seijocorner form=solo
!kai pose=curb cry=1
%far d=7
kai~: On the pavement in Seijo, at seven in the evening, in front of the postbox, I cried so loudly that a man offered me his umbrella. It wasn't raining.
@end
mom>: Hina says she saw a fox in the garden. She was very happy about it.
mom>: Tell the fox the gate is never locked.
@set home
@done

== m18 | Batch Forty
@time 20 spring rain
@cut arcade ara form=side
!ara pose=lean
!kai pose=stand
%wide d=3
ara: You're a hard boy to find. I've been to nine laundrettes.
kai: Am I in trouble?
%over kai ara
ara: [dry] Everyone's in trouble. I'm Arakawa. We met. It was snowing. You didn't know a name.
%close kai
kai: I know it now.
%close ara
ara: Good. Then I've got six more for you to learn.
!ara pose=give item=photos
%hands ara kai d=3
ara: Those are photographs. Two students. A nurse. A father of three. A boy of twenty. A lady, sixty one, who had back pain.
%close kai
@beat 2
kai: What happened to them?
%close ara
ara: Same little blue tablet. Pressed badly, in somebody's garage. One of them's got nothing in it, and the next one's got enough for a horse. It's not even malice. It's bad mixing. Like a cake.
ara: It came in in December. One box. Forty thousand pieces. We call it batch forty. Somebody drove it out of the container terminal on a Tuesday night, very slowly.
%push kai
@beat 4
kai~: Drive slowly. Nobody ever looks at a man who isn't in a hurry.
%close ara
ara: [quietly] I'm not asking who was driving.
%close kai
kai: Why not?
%close ara
ara: Because he's nineteen, and there's one of him on every corner. I want the man who told him he'd be helping a friend.
@beat 1.5
ara: There's my number. I don't sleep either. You look like you're about to be sick. Do it over there.
!ara exit
%top d=6
kai~: It weighed nothing. I'd thought, birthday cakes are heavier.
@end
@set truth
kai>alex: where are you
kai>alex: did you know
alex>: know what
kai>alex: BATCH FORTY ALEX
@beat 3
alex>: fumis back step. {loc fumi}
@go fumi | Find Alex in Shimokitazawa
@cut fumiroom alex form=side
!alex pose=knees
!kai pose=stand
%wide d=2
kai: Six people.
%over kai alex
alex: [dead voice] Nine. There's three more that aren't in the paper.
kai: You KNEW?
%close alex
alex: Not when. After! I found out after, I swear. Jun told me. I told Kurose, you've got to pull it, people are dropping. And you know what he said? He said, Alex, I sell clocks. I'm not responsible for the time.
%close kai
kai: I drove it. I put it in the car, I put the HEATER on.
%close alex
alex: For me! You did it for me! You think I don't know that? You think I've had one minute since then where I don't know that?
%two
@beat 3
%close alex
alex: [breaking] Do you know what's really funny? That night. The first night. At the party. You asked me what it was, and I said, vitamins. I didn't know. I didn't know what it was, and I gave it to you anyway, because you looked sad, and I wanted to be the guy who fixes it.
%close kai
@beat 3
kai: [quiet] You said somebody gave it to me.
%close alex
alex: Somebody did.
%two
@beat 2.5
? I should hate you.
kai: I should hate you.
alex: [tiny] Yeah. Get in the queue.
@beat 1
kai: I don't. I've tried it all the way here on the train.
? Get up.
kai: Get up.
alex: What for?
kai: Because you're sitting on a step in the rain, and your nan's inside, and somebody's got to eat that stew.
?end
%close alex
alex: I'm going to tell him I'm out. Tonight. I'm done, Kai. I'm giving him the last of it back, and I'm done.
%close kai
kai: You don't just tell a man like that.
%close alex
alex: [a ghost of the old grin] I'm very charming.
@end
fumi>: Is Alexander with you. He put on his good shirt
@done

== m19 | On Your Side
@time 23.6 spring rain
jun>: kai
jun>: your friend
jun>: shibaura, the canal, by the cranes. he said no to the wrong person
jun>: i didnt send you this
jun>: {loc canal}
@car flatcar
@race canal 420 | Get to Alex. Shibaura, by the canal
kai~: Come on. Come on come on come on. You left me in a warehouse yard, you idiot. You don't get to do it back.
kai~: He put me on my side. He put me on my side. He put me on my side.
@there
@cut canal alex,jun form=lie2
!alex pose=collapsed hurt=1
!jun pose=stand
%far d=3
jun: [shaken, low] I pulled the last ones. I pulled them, all right? They'd have kept going. I told them somebody was coming.
%over kai jun
kai: Get away from him.
%close jun
jun: I was a COOK. [voice cracks] I was a cook, man. Take him. Go. Go!
!jun exit
!kai pose=kneel
%two kai alex
kai: Alex. Alex, hey. Look at me. Say something stupid.
%close alex
alex: [thick, in pain] ...You should see... the canal. It's furious.
%close kai
kai: [crying with relief] There he is. There he is. Okay. I've got you. I'm going to put you on your side, yeah?
%close alex
alex: [weak laugh, then a sob] Like they tell you.
%hands kai alex
kai: Like they tell you.
@beat 2
alex: [very small] Are you going to stay?
%push kai
@beat 2
kai: Yeah. I'm staying. I'm not moving.
%top d=6
kai~: The rain came down so hard it bounced. I had his head on my knees. I thought, this is what it weighs. This is what it's supposed to weigh.
@end
@drive clinic | Drive Alex to the clinic. Do not go too fast
@passenger alex
alex: Talk to me. Kai. I keep falling asleep.
kai: Don't you dare. Tell me track one. Hundred and twelve beginnings. What's number one called?
alex: [slurred] It's called... Untitled Bus.
kai: Why?
alex: I wrote it... on a bus.
kai: You're a genius.
alex: Hey. Kai. You tie your shoes?
kai: What?
alex: You always... stop. When I tie mine. Everybody walks on. You always stop.
kai: Stay awake, Alex. Next one. Number two.
alex: ...Untitled Bus, two.
@there
@time 6.2 spring mist
@cut clinic alex,tomoe form=bedward
!alex pose=lying hurt=1
!tomoe pose=stand
!kai pose=sleepchair
%wide d=3
tomoe: [quiet] Four ribs, a wrist, and he'll whistle when he says S. He's lucky.
%over kai tomoe
kai: He asked me if I'd stay.
%close tomoe
tomoe: And you're still here. In a chair designed by somebody who hates people.
@beat 1.5
tomoe: You know what I've learned in forty years? You can't carry anybody. You can't. They're too heavy, and it isn't your road. But you can be where you said you'd be. It's not much. It's the only thing I ever saw work.
%close alex
alex: [lisping, from the bed] That's lovely, that. Can shomeone get me a shandwich?
%two
kai: [laughs, wipes eyes] He's fine.
%behind d=5
alex: [softly] Kai. I'm going to finish one. A shong. I mean it.
@end
fumi>: The hospital called me and I said is he warm. They said yes. Then I made the stew
@set alexsafe
@done

== m20 | Four in the Morning
@time 3.7 spring clear
yuna>: you said any hour
yuna>: its any hour
@cut flat form=solo
%close kai d=2
kai: [phone] Yuna? Where are you?
yuna: [phone, whispering, frightened] They're coming at six. The man from the place. He's got the paper I signed. I've packed. I've got four suitcases and a rice cooker, Kai, I don't know what I'm doing.
kai: [phone] Open the window. Breathe out. I'm coming with a car.
yuna: [phone] You don't have a car.
kai: [phone] Tomoe's got a van.
@end
@car vancar
@drive yunaflat | Pick up Yuna in Nakano before six
@there
@cut yunaflat yuna,mio form=ring
!yuna pose=stand
!mio pose=stand
%wide d=3
yuna: [whisper, frantic] Shoes, make-up, more shoes, the rice cooker. That's my whole life. Twenty three years, and it fits in a van.
mio: Leave the shoes.
yuna: [horrified] Leave the SHOES?
%close mio
mio: [kind, firm] Yuna. Which ones are yours? Not for him. Yours.
%close yuna
@beat 2.5
yuna: [quiet] ...The trainers. I bought those with my first pay. When I worked at the bakery.
%two yuna mio
mio: Then put those on.
@beat 1.5
yuna: What if he comes and I'm not here? What if I still owe it? What if they find my mum?
%over yuna kai
kai: Tomoe's lawyer looked at it. It's not even legal. Most of it. He said, a debt you can only pay by disappearing isn't a debt. It's a trap with a receipt.
%close yuna
yuna: [half laugh] A trap with a receipt. I'm putting that on a T-shirt.
@end
@drive shelter | Drive to the women's house in Mitaka
@passenger yuna
yuna: Is it stupid that I want to text him?
kai: A bit.
yuna: He texted me. He said, come home princess, everyone's asking for you. And I read it, and you know what I noticed? He'd spelled my name wrong.
kai: How do you spell Yuna wrong?
yuna: With an extra A. That's another girl. That was for another girl.
kai: I'm sorry.
yuna: No, it's good. It's so good. It's like when a tooth comes out.
@beat 4
yuna: I'm really scared, Kai. I don't know what I'm like when I'm not trying to be liked.
kai: Loud, I think.
yuna: [laughs, then cries] Loud. Yeah. I think I'm still loud.
@there
@time 5.6 spring clear
@cut shelter yuna,tomoe form=ring
!yuna pose=stand
!tomoe pose=stand
%wide d=4
tomoe: It's not a palace. The shower argues. But no one's name is on a list here, and the door locks from the inside.
%close yuna
yuna: From the inside. [breathes] Okay. Okay, okay.
%over yuna kai
yuna: Hold on. I've got something for you. Give me your hand.
!yuna pose=give item=cap
%hands yuna kai d=3
kai: A bottle cap?
%close yuna
yuna: It's from the first tower. The first one ever, two years ago. I kept it because I thought it was the night I got important.
yuna: You keep it. And when you see somebody buying somebody's love with it, you show them. You say, this is what's left.
%two
!yuna hug=kai
@beat 3
yuna: [into his shoulder] You came. You said any hour, and you came.
kai: You sat on the ground with me first.
!yuna pose=stand
%far d=5
yuna: [shouting, walking away] I'M GOING TO GET SO FAT IN THERE!
%behind d=5
kai~: She danced across that car park in her old trainers, with a rice cooker under her arm. Four in the morning, no music. Nobody clapping.
kai~: That's the one. If you ask me, was it all for nothing. I say, there was a car park, once.
@end
@set yunasafe
@done

== m21 | The Sea
@time 9.5 spring clear
mio>: day 180
mio>: i got the day off. i told them somebody died and then i felt bad so i said it was a fish
mio>: lets go and look at your name
kai>mio: my name
mio>: the SEA kai. god
mio>: {loc beach}
@go beach | Meet Mio at the seaside in Nishi-Kaigan
@cut beach mio form=side
!mio pose=stand
%behind d=6
mio: [breathless, happy] It's so rude, isn't it? It just goes on. It doesn't care at all.
%two
kai: You've never been?
mio: I've been to the harbour. That's the sea with its work clothes on.
%close mio
mio: My grandmother had a house on the coast. Up north, by a field. She grew flowers for the market. She wrote to me every month, and I never once went. There was always something. And then there wasn't.
%close kai
kai: What happened to the house?
%close mio
@beat 1.5
mio: [carefully, as if it might break] It's mine. It's been mine for a year. It's got a hole in the roof, and an awful lot of tulips that nobody told to stop.
%two
@beat 1.5
kai: Mio.
mio: I'm only saying. It's got a kitchen. It's got a place for a kettle.
@end
@join mio
@walk beach2 | Walk along the water with Mio
mio: Race you to that thing. The wooden thing.
kai: What do I get if I win?
mio: You won't.
kai~: She ran like someone who'd been told not to. The bad knee, and all that hair. I let her win. That's a lie. I didn't let her.
mio: If you had to explain me to somebody. In one sentence.
kai: She thinks kettles are a sign of hope.
mio: [laughs] That's rude. That's very good. Now I do you.
kai: Go on.
mio: He came in to collect somebody else's flowers, and he held on to the wall.
@beat 4
kai: Do you think it goes away? The wanting?
mio: Tomoe says no. She says it gets smaller, and then one day it's a stone in your pocket. You still know it's there. But you've got a hand free.
kai: I'd like a hand free.
mio: [taking it] There. Now you haven't.
@there
@time 17.6 spring clear
@cut beach2 mio form=ledge
!mio pose=ledge
!kai pose=ledge
%behind d=6
mio: Say it out loud. What we'd do.
kai: We'd fix the hole in the roof.
mio: First we'd find a bucket. Then we'd fix the hole.
kai: Alex comes at the weekends and makes everything too loud.
%close mio
mio: Yuna sells the tulips. She shouts at them until people buy them.
%close kai
kai: Hina brings the dog.
%two
@beat 2
mio: [softly] And nobody has to be brave.
@beat 2
%close kai
kai: When?
%close mio
mio: The first train. There's one at the end of the month, the timetable changes. Five oh four in the morning. It goes all the way up without stopping.
%push mio
@beat 1.5
mio: You always talk about the last train. All of you. Nobody ever talks about the first one.
%two
!mio hands=kai
kai: The first train.
mio: The first train.
@beat 2
!mio kiss=kai
%behind d=8
kai~: I'm not going to tell you what it was like. I've told you everything else. That one's mine.
@end
@time 19 spring clear
mio>: im on the bus and im smiling at an old man and hes getting worried
mio>: day 180. write that down somewhere
@set sea
@done
`;
