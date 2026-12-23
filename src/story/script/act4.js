// The story, act four: FIRST TRAIN (the last week of March).
export default String.raw`
== m22 | Long Sleeves
@time 16.2 spring cloudy
mio>: can you come with me somewhere today. its not a nice thing
mio>: you dont have to say anything. just stand there and be tall
mio>: {loc graves}
@go graves | Meet Mio at the cemetery in Yanaka
@cut graves mio form=side
!mio pose=crouch
!kai pose=stand
%far d=4
mio: [flat, tired] Mum, this is Kai. Kai, this is Mum. She'd have liked you. She liked anything that turned up late.
%two
kai: You never said.
mio: It's three years. Today.
%close mio
mio: She was ill a long time. I was the one with the pills. I had a little chart. Morning, noon, night. I was so good at it. I never missed one.
@beat 2
mio: And when she was gone, there was the cupboard. And I had a bad knee, and a chart, and nobody to give them to.
%close kai
@beat 1.5
kai: You told me it was the operation.
%close mio
mio: It was the operation. It was also the cupboard. It's always two things, isn't it. There's the reason, and there's the reason.
%two
@beat 2
!mio pose=stand
mio: [rubbing her arms] I'm cold. Are you cold?
kai~: It was eighteen degrees. She had her sleeves pulled down over her hands. Both of them.
%hands4 d=3
kai~: And I couldn't see the number.
%close kai
? Ask her about the number
kai: Mio. What day is it?
%close mio
@beat 2.5
mio: [too quickly] A hundred and eighty four. It rubbed off. I was doing the buckets.
%close kai
@beat 1.5
kai: Okay.
%close mio
mio: [sharp] Do you want to check?
kai: No. I believe you.
@beat 1.5
mio: [softer, almost pleading] Good. Do that. Keep doing that.
@set asked
? Take her hand and say nothing
!kai hands=mio
%two
kai~: I took her hand, sleeve and all. She held on very hard. I thought it was because of her mother.
@beat 1.5
mio: [quietly] You didn't ask.
kai: Ask what?
mio: Nothing. You're warm.
?end
%behind d=6
kai~: I've gone back to that minute more than any other. I've stood there, I don't know, ten thousand times. I've said every sentence there is.
kai~: It's always a hundred and eighty four. It always rubbed off.
@end
@join mio
@walk yanaka | Walk with Mio down to the old shops
mio: Did you get the tickets?
kai: On Friday. They only sell them a week before.
mio: Window seats?
kai: It's a train, there's a window on all of it.
mio: [small laugh] I haven't slept. For about four days. I think I'm excited. Can you be too excited to sleep?
kai: I used to be. Before school trips.
mio: That's what it is, then. It's a school trip.
@beat 5
mio: Kai. When we're up there. If I'm horrible. If I turn out to be a horrible person who can't do mornings.
kai: Then I'll do the mornings.
mio: And if I can't do the nights?
kai: Then I'll be up.
mio: [after a moment] You can't be up all the time.
kai: Watch me.
@there
@leave mio
mio>: im sorry i was strange today
mio>: thank you for being tall
@done

== m23 | Interest
@time 21 spring clear
kurose>: Good evening, Kai. I hear you've been carrying soup.
kurose>: Alex still owes me seven weeks. Debts don't have ribs. They don't heal.
kurose>: One last evening, and I'll close his book. I'll close yours too. {loc lounge}
@beat 5
kai~: There was a card in my jacket. It had been through the wash, but you could still read the number.
? Call the detective
kai: [phone] It's Kai. You said you don't sleep.
@cut flat form=solo
%close kai
ara: [phone] I'm doing a crossword. Seven letters. Something you pay twice.
kai: [phone] He wants me to drive for him. Tonight.
%wide
ara: [phone] Listen to me carefully. You don't owe me this. If you go in there, you go in as a kid with a phone in his pocket, and you leave the line open. That's all. No heroics.
kai: [phone] And Alex?
ara: [phone] Alex can come and see me by himself. With a lawyer, on a Monday, like a person. It'll go better than he thinks.
%close kai d=3
kai~: Regret. That's six. I worked it out on the way. Mistake. It was mistake.
@end
@set police
? Go alone
kai~: I didn't call. I told myself it was to protect Alex. I'd got very good at telling myself things.
?end
@go lounge | Go and see Kurose
@cut lounge kurose form=tablechairs
!kurose pose=sit
!kai pose=sit
%two d=3
kurose: You look well. Clear eyes. I'm glad. People assume I want you all to be ill. I don't. Ill people are unreliable.
%over kurose kai
kai: Nine people died.
%close kurose
@beat 1.5
kurose: [calm] Eleven. I read them too, you know. Every name.
%close kai
kai: And?
%push kurose
kurose: And fourteen thousand people got through a Tuesday. A bridge has a number like that as well. The engineer knows it when he draws it. Nobody calls him a murderer.
%close kai
@beat 2
kai: A bridge goes somewhere.
%close kurose
@beat 2.5
kurose: [very slightly thrown] That's rather good.
%two
kurose: Let me tell you what will happen if I stop. By Thursday there's another man in this chair. Younger. He'll mix it worse. They won't stop wanting it, Kai. I didn't make the hole. I only rent it out.
%close kai
kai: Yeah. I know. I've thought about that a lot. I had a whole winter.
kai: You told me you sell people an hour. But it was theirs. You're selling them their own hour, and then you charge them interest. You haven't got anything. You've never had anything. You're just standing between people and tomorrow with your hand out.
%push kurose
@beat 3
kurose: [quieter, colder] The box is in the same car. The harbour, this time. It goes out by boat. Drive slowly.
@if police
%detail d=4
kai~: The phone lay in my pocket, warm, like a small animal. It had been listening the whole time.
@fi
@end
@car carspot
@drive pier | Drive the box to the harbour
kai~: Same car. Same lemon smell. This time, I turned the heater off.
kai~: What's left of batch forty. A few thousand hours. It's on the seat next to me. I put the belt on it. I don't know why.
kai~: You could drive this somewhere and be rich. You could drive this somewhere and never feel anything again. I want you to know that I thought about it. I want to be honest about the red light at the corner.
@there
@use pieredge | Throw it into the harbour
@cut pieredge form=solo
!kai pose=throw
%behind d=4
@sfx splash
%far d=5
kai~: It floated for a bit. Things that weigh nothing do that. Then the water got in.
@if police
%wide d=4
@sfx siren
!ara enter
ara: [out of breath] That was evidence, you know.
kai: It was in the way.
%close ara
ara: [long breath] We got him in the lift. He straightened his tie. He said, good evening, gentlemen, you're four minutes late.
ara: Go home, Kai. You were never here. I was here by myself, and I dropped it.
@else
%wide d=4
!jun enter
jun: [quiet] He'll know it was you.
kai: Yeah.
%close jun
jun: [long pause] No, he won't. I was here. I dropped it. I'm clumsy. [voice shaking] I'm going to go and be a cook.
%close kai
kai: Where?
jun: Somewhere with onions.
@fi
@end
kai~: It didn't bring anybody back. I waited for a feeling. There was just the harbour, and the little lamps, red and green, doing their job.
@time 23.5 spring clear
alex>: jun rang me. he was crying and chopping something
alex>: is it done
kai>alex: its done
alex>: whats that feel like
kai>alex: like tuesday
alex>: ...best day there is
@done

== m24 | Platform
@time 20.8 spring clear
alex>: im on the ten to ten. nans already on it, shes telling the driver about her truck
alex>: come say something nice to me
alex>: {loc tokyost}
@go tokyost | Say goodbye to Alex at Tokyo station
@cut tokyost alex form=face
!alex pose=stand
%far d=3
alex: [still lisping slightly] Three monthsh. It's in the mountains. There's goats. You get up at six and talk about your feelings, and then you feed a goat.
%over alex kai
kai: And Fumi?
%close alex
alex: There's a place next door for her. They've got a real truck in the garden. Nobody had to explain it to them, they just had one.
%two
@beat 1.5
alex: I went to see your copper. On a Monday. I wore the shirt. He bought me a coffee, and I told him everything, and I didn't make one joke.
kai: Not one?
alex: One. He nearly smiled.
%close alex
@beat 2
alex: I've got something for you. It's track one. It's finished.
!alex pose=give item=cassette
%hands alex kai d=3
kai: Untitled Bus?
%close alex
alex: I gave it a name. It's called "Wait For Me".
%close kai
@beat 2
kai: Is the drummer late?
%close alex
alex: [voice breaking] He's so late, Kai. And they all wait.
%two
!alex hug=kai
@beat 3
alex: [into his shoulder] I put you on your side, and I left. I'm never going to be done being sorry for that.
kai: You're on a train, Alex. You're tying your shoes. I'm waiting. That's all this is.
@beat 2
!alex pose=stand
alex: [wiping his face] Look after Mio.
%close alex
alex: No, I mean, look at her. When you look at her. She does this thing where she's funnier when she's worse. I do it too. That's how I know.
%close kai
@beat 1.5
kai: She's just tired. We leave on Sunday.
%close alex
alex: [searching his face, then letting it go] Yeah. Yeah, course. Sunday. Tell her I said the kettle's on me.
%two
!alex exit
@announce The twenty one fifty is about to depart. Please stand behind the yellow line.
%behind d=7
kai~: I waved until it was a light, and then I waved at the light.
kai~: She's funnier when she's worse. I heard it. I want you to know I heard it. I put it in my pocket with everything else, and I went to buy sandwiches for the train.
@end
@set alexgone
@done

== m25 | Petals
@card Saturday
@time 15 spring clear
mio>: last day!!!!! i made a list
mio>: 1. say goodbye to things. 2. pack. 3. roof
kai>mio: roof?
mio>: my roof. top of my building, down by the harbour. i go there when its bad. i want to go there once when its good
mio>: come at two. at night. we stay up and then we just walk to the train. like normal people
mio>: do your goodbyes wall boy
@tour gen2,tomoe2,vent2,market2 | Say your goodbyes
@at gen2
@cut gen2 gen form=benchside
!gen pose=bench
!kai pose=bench
%two d=2
gen: So you're catching it. The first one.
kai: Five oh four.
%close gen
gen: I never drove the first one. Funny. Thirty six years, and I only ever knew the end of the day. What's it like? Do they sleep on that one too?
%close kai
kai: I'll tell you.
%close gen
gen: Sit on the left. The sun comes up on the left. [pause] And if anybody's running, you put your foot in the door.
%close kai
kai: Isn't that against the rules?
%close gen
gen: [smiling] Oh, completely.
@end
@at tomoe2
@cut tomoe2 tomoe form=van
!tomoe pose=work
%over kai tomoe
tomoe: I've packed you a bag. It's all soup. Don't argue, it's frozen.
kai: How do I thank you?
%close tomoe
tomoe: You wait for the first spoon. Somewhere, with somebody. That's how.
@beat 1.5
tomoe: [hesitates] How's she sleeping?
%close kai
kai: Not much. She's excited.
%close tomoe
@beat 2.5
tomoe: Mm. [slowly] The body forgets, you know. After half a year. That's the cruel part. It forgets it was ever used to it. What was nothing in October is everything in March.
%close kai
kai: Why are you telling me that?
%close tomoe
tomoe: Because I tell everybody. Every single one, before they go. [beat] Sixty two, Kai. You're my sixty second. Don't you dare come back.
@end
@at vent2
@cut vent2 form=solo
!kai pose=knees
%top d=5
kai~: Somebody I didn't know was sitting on the other side of the square. Thin, sixteen, a hood. Looking at the vent.
kai: [calling across, gently] It comes up warm. Every four minutes. You've got to sit exactly here.
%far d=5
kai~: I got up. I went and stood somewhere else. When I looked back, they'd sat down in it.
@end
@at market2
@cut market2 nene form=face
!nene pose=stand
%over kai nene
nene: Loud brother!
kai: Nene? What are you doing here?
%close nene
nene: School trip. The fish market. It's disgusting, I love it. [quieter] We eat dinner now. All three of us. It's really awkward. Dad asks me about geography.
%close kai
kai: That sounds terrible.
%close nene
nene: [grinning] It's the worst. [beat] Tell Mio she was right. She said, in ten years. But I'm fast.
@end
@tourend
@time 23 spring clear
@go flat | Pack your things at the flat
@cut flat form=solo
!kai pose=stand
%wide d=4
kai~: One bag. A scarf, a notebook with twelve warm places in it, a bottle cap, a song, a jacket for a very small dog.
%detail d=3
kai: [to the plant] Look at you. You've got a flower on.
%close kai
kai: [softly] Hates everyone. My arse.
!kai pose=give item=tickets
%hands5 kai d=4
kai~: Two tickets. Car three. Seats nine and ten. On the left.
@end
yuna>: MIO SAYS YOURE LEAVING ME TO GROW TULIPS
yuna>: i got fat like i promised. i got a job. a BAKERY one. i get up at the time i used to go to bed
yuna>: i love you go away
hina>: the persimmon has ONE leaf
hina>: just saying
kai>hina: tell the fox im coming in may
hina>: IM WRITING IT ON THE CALENDAR
@done

== m26 | The Roof
@time 1.8 spring clear
mio>: im up here already
mio>: the lamps are on. the whole harbour. its like somebody tidied up the sky
mio>: {loc roofdoor}
@go roofdoor | Go to Mio on the roof
@use roofdoor | Go up to the roof
@black 1.5
@music end
@cut roof mio form=ledge
!mio pose=ledge
!kai pose=stand
%behind d=6
mio: [without turning, warm] You brought sandwiches.
kai: How do you know?
mio: You rustle.
!kai pose=ledge
%behind d=5
@beat 1.5
mio: Look at it. Green on that side, red on that side, and black in the middle. That's me. That's where it's deep.
%two
kai: And I'm all the rest of it.
mio: [laughs softly] I said don't. It's too neat.
%close kai
kai: Three hours. And then we live somewhere.
%close mio
mio: [dreamy, gentle] Say the thing again. The house.
%two
kai: There's a hole in the roof.
mio: First we find a bucket.
kai: First we find a bucket. Then Alex rings up, and says his goat's in love.
%close mio
mio: [slow laugh] And the kettle.
%close kai
kai: I've got something. I was going to wait till the train.
@beat 1
!kai item=kettle
%hands kai mio d=4
kai: It's not the stupid expensive one. It's from the flea market. But the man swore, two notes. A third apart.
%push mio
@beat 3
mio: [barely, overwhelmed] You bought me a kettle.
kai: You only buy one if you think you'll be there in the morning.
%close mio
@beat 2
mio: [whisper] Oh, Kai.
!mio lean=kai
%behind d=8
@beat 2
kai~: She put her head down. On the place where the shoulder starts.
%far d=5
@end
@time 3.4 spring clear
@cut roof mio form=ledgelean
%behind d=4
mio: [drowsy, slurring a little] Are petals supposed to be out at night?
kai: They don't know it's night.
%two
mio: That's nice. [pause] You're so warm. You know that? You're like a... like the back of a drinks machine.
%close kai
kai: [smiling] Moth's number thirteen.
%close mio
mio: [very slow] Is it me, or is it... all blue?
%close kai
kai: It's the light. It does that before morning.
%lamps d=4
kai~: It's the light. That's what I said.
%close mio
@beat 2.5
mio: [far away, sweet] I'm so tired. I'm so happy, and I'm so tired. I just want to sleep one time before the train.
%close kai
kai: Sleep then. I'll wake you up. I'm good at being up.
%behind d=5
@beat 2
@end
@hold keep 1 | Keep talking to her
kai: I'll tell you about the train. We're on the left. The sun comes up on the left, Gen says. You'll miss it, because you'll be asleep with your mouth open, and I'll never let you forget it.
@hold keep 2 | Tell her about the sea
kai: And then there's a tunnel, a really long one, and on the other side it's just there. All of it. And you'll say, it's so rude.
@beat 2.5
kai: You'll say... Mio?
@cut roof mio form=ledgelean
%close mio d=4
@sfx heart
%hands6 mio d=4
kai~: Her sleeve had slipped up. There wasn't any number. There was the place where it had been, scrubbed red.
%close kai
kai: Mio. Hey. Hey, wake up a second.
%close mio
mio: [barely audible] ...Hm? I'm here.
%two
kai: [fear rising] What did you take?
%close mio
@beat 3
mio: [slurred, ashamed, gentle] Just one. Just so I'd sleep. I haven't... I couldn't sleep, Kai. I had one left. From before. In the lining. [breath] It was only one. I used to take... it was only little.
!kai item=foil
%detail4 kai d=4
kai~: It was in her pocket, in a bit of foil. The other half. Small, and round, and blue.
%push kai
@beat 4
kai~: Pressed badly, in somebody's garage. Forty thousand little hours.
kai~: Drive slowly.
@end
@music heart
@fx fear 0.6
@hold call 1 | Call an ambulance
@cut roof mio form=hold
!kai pose=hold
!mio pose=held
%two
disp: [phone, calm] Emergency services. Is it a fire, or an ambulance?
kai: [phone, breaking] Ambulance. Please. It's my... she took something. She's going to sleep. She's going to sleep and I can't...
disp: [phone] What's the address, sir?
kai: [phone] The roof. By the harbour. The white building, there's a, there's a red light, please, she's twenty, her name's Mio, she's twenty years old.
disp: [phone] They're on their way. Nine minutes. Is she breathing? Keep her awake if you can. Keep talking to her. If she stops breathing, tell me, and I will tell you what to do.
%close kai
kai: Nine minutes. That's nothing. That's two Moths. That's two times the vent. Mio. Mio, open your eyes.
@end
@hold keep 3 | Say her name
kai: Mio. Mio! Look at me. What day is it? Tell me what day it is.
@cut roof mio form=hold
!kai pose=hold
!mio pose=held
%close mio
mio: [a breath, almost smiling] Saturday.
kai: The number. Say the number.
%close mio
@beat 2.5
mio: [tiny] One.
%close kai
kai: [sobbing, laughing] Okay. One. That's good. That's a good number, I've had one of those. It washes off. Tomorrow you get to decide again. Yeah? Tomorrow. You just have to get to tomorrow, it's right there, it's four minutes away, look, it's getting light!
%behind d=5
mio: [faint] You hate this bit.
kai: You hate this bit.
%close mio
mio: [fainter] It's all right today.
@beat 3
@end
@hold keep 4 | Hold her
@cut roof mio form=hold
!kai pose=hold
!mio pose=held
%close mio
mio: [breath of a voice] Kai?
kai: I'm here. I'm staying. I'm not moving.
mio: Is somebody... running?
%close kai
@beat 1.5
kai: [through tears] Yeah. Yeah, there's always one running. But I've got my foot in the door, okay? I've got my foot in the door. They're waiting for you. The whole train's waiting.
%push mio
@beat 3
mio: [last breath, peaceful] That's nice.
@music off
%behind d=6
@beat 4
kai: Mio.
%close kai
@beat 2.5
kai: Mio?
%hands kai mio d=4
!mio pose=heldgone
@beat 2
%far d=6
kai: [a broken whisper] No, no, no. It's morning. Look. Look, it's morning.
%lamps2 d=6
@sfx train
kai~: Five oh four. It left exactly on time.
%behind d=8
kai~: They told me later that I'd put her on her side. That I'd done the counting, and the breathing, and all of it right, and that I was still doing it when they came up the stairs.
kai~: I don't remember that. I remember holding her. I remember that she was warm. For such a long time, she just carried on being warm.
%top d=6
@beat 3
kai~: You want to know what killed her. So did I. I've had a list. A knee, a cupboard, a man with clean hands. A box that weighed nothing, on a Tuesday, and me with the heater on.
kai~: One pill. Not to feel good. She already felt good. That's the part I can't put down. She only wanted to sleep, so she'd be awake for the best day of her life.
%lamps3 d=7
kai~: The lamps went out, one after the other. Green side. Red side. They do that every morning, when there's enough light to see by without them.
@end
@black 4
@credits
@done
`;
