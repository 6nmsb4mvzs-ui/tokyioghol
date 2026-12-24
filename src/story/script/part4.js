// The story, part 4: THE FIRST TRAIN. The format is described in ../parse.js.
export default String.raw`
== c27 | Radio
@time 18.4 spring clear
@black 1.6
@cut police ara form=tablechairs n=4
!kai pose=desk
!ara pose=desk
%over kai ara
ara: Nobody was looking for you. You know that? The boy's file was closed in January. You could have walked past this building for the rest of your life.
%close kai
kai: I did. I walked past it every day for a month.
%two
ara: And the other thing? The man with the orchid. You'd say that again, in front of a judge?
kai: Yes.
ara: He's got good lawyers.
kai: He's got a school exercise book. It's under the till. He's proud of it.
!ara item=pen
%on detail r=0.62 d=3
@beat 2.4
@end
@black 1.4
@time 9.6 spring rain d=0
@cut dadcar father form=car h=9.6 rain=1 v=0.5
@loop rainroof
@loop radio
!father pose=car
!kai pose=car
%two d=7
@beat 5
%from 0.02,1.2,-0.05 to=0,0.8,0.82 fov=42 d=3
@beat 1.6
%close father
father: You have to pinch out the side shoots.
%close kai
kai: What?
%close father
father: On the tomatoes. [pause] He's quite right.
%two d=4
@beat 2.6
@loop radio off
@loop rainroof off
@end
@black 1.6
@time 10.5 spring clear d=17
@around ward 0 tree=0 h=10.5 | Forty two steps, up and down
@spot 0.5,-6.2 r=1.6 | One end of the corridor
@sfx steps
@prop tree 1
@beat 0.8
@spot 0.5,6.2 r=1.6 | The other end
@sfx steps
@beat 0.8
@prop tree 2
@spot window r=1.7 final | Sit by the window
@aroundend
@cut ward form=solo tree=2
!kai pose=bench at=-0.95,0.25,1.4,0.47
%on window r=1.5 d=4
@sfx bird
@beat 2.6
@end
@cut circle mori,patient,x2,x3 form=ring
!mori pose=sit
!patient pose=sit
!x2 pose=sit
!x3 pose=sit
!kai pose=sit
%top d=3
@beat 1
%close mori
mori: What did it do for you? I don't mean what did it do to you. We've got leaflets for that.
%close kai
kai: It was nice to me.
%close mori
mori: Go on.
%push kai
kai: That's all. It was the only thing that was ever nice to me without wanting to know how I was getting on.
!patient nod=1
%close patient d=3
@beat 1.6
%over kai mori
mori: And who are you angry with?
%close kai
kai: Nobody.
%close mori
mori: Nobody at all?
%push kai d=4
@beat 2.6
kai: [after a long time] I'd like it to be somebody's fault. I've looked everywhere. My dad put his finger on my homework. That's it. That's all I've got. There's people here who had their arms broken.
%close mori
mori: Do you think that you'd need a better reason?
%close kai
kai: I think that Moth would.
!mori pose=tie
%shoes d=3.4
@beat 2
%far d=4
@beat 2.6
@end
@black 1
@time 14.4 spring clear d=24
@cut visit father form=tablechairs
!father pose=sit
!kai pose=sit
%far d=3
@beat 1.6
%on detail r=0.7 d=3
@beat 1
%two
father: That's a seven.
%on detail r=0.55 d=3
@beat 1
%close father d=2.4
@beat 1
%close kai
kai: No, go on. Where?
%close father
father: I was always frightened that you'd go out with a mistake in it. And that somebody else would tell you. Somebody who didn't... [he turns the pencil round and round] I thought, if I find it first.
%push kai d=5
@beat 3
!kai item=pencil
%on detail r=0.55 d=2.6
@sfx paper
%two
kai: You could have said the other thing as well. Now and then.
father: What other thing?
%close kai
kai: What was right.
%push father
father: I thought you could see that. [pause] That was everything I didn't point at.
%far d=2.6
@beat 1.4
@end
@black 1
@time 23.4 spring clear d=26
@cut wardsea mio form=solo painting=1 night=1
!kai exit now=1
!mio pose=bench at=-0.95,0.4,1.4,0.47
%on painting r=1.3 az=-90 d=4
mio~: Dear Kai. They've put me by the sea after all. It's a painting of the sea, it's in the corridor, and it's terrible.
%close mio
mio~: Day nine. I hate everybody. There's a woman here who knits for a dog that's dead.
@end
@cut dorm form=solo m=0
!kai pose=lying
%top d=3
kai~: Dear Mio. Day fourteen. I ate a whole egg. I've got nothing to say, and I wanted to tell you that.
@end
@cut wardsea mio form=solo painting=1 night=1
!kai exit now=1
!mio pose=stand at=0.3,1.75,1.57 look=painting
%far mio d=3
mio~: Day thirty. Dr Hayashi says that we shouldn't be together afterwards. She says two people who are drowning.
%close mio
mio~: I said, what about two people who can swim? She wrote something down.
@end
@cut dorm form=solo m=1
!kai pose=lying
%close kai
kai~: Day forty one. I dreamt that I'd taken something, and I was so ashamed that I woke up crying.
%top
kai~: And then I hadn't. I've never been so happy in my life. I lay there and listened to all of them snoring.
@end
@cut wardsea mio form=solo painting=1 night=1
!kai exit now=1
!mio pose=stand at=-0.55,-0.3,-1.57 look=window
%behind mio
mio~: Day fifty five. That's one more than I ever told you on the roof.
%close mio
mio~: I'm frightened that you won't like me. I don't know what I'm like yet.
@beat 1
@end
@done

== c28 | Every Friday | dress:jun/low,yuna/gown
@time 3.4 summer clear
@go lorry | The fish market. Your shift
@loop market
@carry lorry 6 to=scales item=box | Carry the boxes from the lorry to the scales
@sfx forklift
@beat 8
@sfx whistle1
@beat 9
@sfx gull
@there
@time 4.7 summer clear d=0
@go warm2 | A break. Behind the drinks machine
@cut warm2 jun form=side
!kai pose=lean at=0.42,0.3,0.1 item=soupcan
!jun pose=pockets at=-1.9,1.9,2.2
%far d=3.4
@beat 1.6
%close kai
kai: Jun?
%two
jun: [doesn't recognise him, then does] You've got fat.
kai: Where's the car?
%close jun
jun: It was never mine. [he's put half a leek in his jacket] Have you got anything?
%close kai
kai: Soup.
!jun laugh=1
%close jun d=2.4
@beat 1.2
!jun pose=lean at=-0.34,0.3,0.2
!kai pass=jun item=soupcan in=0.7
%two d=4
@beat 1.4
jun: Who does something like that to a fish?
%two
kai: There's a woman in Central Park with a van. She needs somebody on Saturdays who can cook.
jun: I can't stand for longer than an hour.
%close kai
kai: She's got a stool.
%push jun
jun: I shook hands with that boy once. In your corridor. He said, pleased to meet you. [he puts the can down exactly on the edge of the machine] Nobody's pleased to meet me.
!jun item=none
%hands jun d=2.6
@beat 1
%two d=3
@sfx forklift
@beat 1.6
@end
@loop market off
@time 19.2 summer clear d=0
@go yunadoor | Nakano. Friday
@use yunadoor | Put the envelope through the letterbox
@sfx paper
@cut yunadoor yuna form=face
!kai pose=stand at=0.4,2.6,0.6
%on slot r=0.62 d=2.6
@beat 0.8
%behind d=2
@sfx softdoor
@prop open 1
!yuna pose=arms at=-0.05,-0.2,0.1
%close yuna
yuna: Stay where you are.
!kai at=0.15,1.75,3.1
%far d=3
@beat 1.6
%close yuna
yuna: Do you know what I did that night?
%close kai
kai: No.
%push yuna
yuna: I sat at the coach station until it had gone. With six boxes. I thought, maybe he'll come. I thought, he'll be running. Until one in the morning I thought about how out of breath you'd be, and what I'd say. [pause] I'd have said, idiot. That's all. And we'd have got on.
%close kai d=3
@beat 1.8
%close yuna
yuna: And then I went back to Rei, because he was the only one who still had his light on. Four months, Kai. I'm not going to tell you about them. You can imagine it, and whatever you imagine, that's what it was.
%close kai
kai: I'm sorry.
%close yuna
!yuna item=envelope
yuna: I don't want that. What am I meant to do with that? [holds up the envelope] How much is in here?
%close kai
kai: Not much. It'll be the same every week. It'll take till March.
%over kai yuna
yuna: Then you'll come until March. But not through the letterbox. You'll ring, and you'll put it into my hand, and you'll look at me while you do it.
%close kai
kai: Okay.
%two
yuna: I'm not forgiving you.
kai: No.
yuna: I might not ever.
kai: I know.
%close yuna
yuna: [her chin trembles, it makes her furious] You've put on weight. It suits you. Fuck off.
!yuna exit
@prop open 0
@sfx shutdoor
%behind d=2.4
@beat 1
yuna~: Friday!
%close kai d=3
@beat 1.8
@end
@done

== c29 | Four Minutes | dress:hina/june2
@time 18.7 summer clear
@go seijo | Seijō. They're expecting you
@cut hall mother form=face
!mother pose=stand item=teatowel
!kai pose=stand
%far d=3.4
@beat 1.6
%close mother
mother: I made rice with chestnuts. They aren't in season. I froze some, in the autumn. [she looks at him, all of him, his hair, his hands] You didn't need to answer.
%close kai
kai: I read them. Every one.
%close mother
mother: It said "read". Underneath. I always waited until it said that. [she straightens his collar, there's nothing wrong with it] Then I knew that you'd got a hand.
!mother touch=kai:collar
%two d=2.4
@beat 1
!kai hug=mother
%two d=3
@beat 1.6
%on table r=1.4 d=2.6
%from 0.02,1.42,0.82 to=1.17,1.2,0.02 fov=38 d=3.6
@beat 1.6
%close kai d=3
@beat 1.6
@end
@black 1.2
@time 20.1 summer clear d=0
@cut hroom hina form=face
!hina pose=arms
@wear noscarf
!kai pose=stand item=scarf
!kai pass=hina item=scarf
%two d=3.4
%close hina
hina: You could have died.
%close kai
kai: Yes.
%close hina
hina: You could have died, and the last thing I'd have thought about you is that you're boring. That I'm boring. That I'm so boring that people fall asleep.
%close kai
kai: It was the most beautiful thing I ever heard. I only got the first two pages.
%two
hina: That's the easy bit.
kai: Will you play me the rest?
hina: No.
%far d=3.4
@beat 2
%close hina
hina: If you fall asleep I'll throw something at you.
!kai pose=sitdown
!hina violin=1
%two d=3
@beat 1.4
@music violin
%close hina d=6
@beat 5
%hands4 hina d=5
@beat 4
%close kai d=12
@beat 6
!kai cry=1
@beat 5
%on notes r=0.62 az=-14 d=3.4
@beat 2.4
%two d=7
@beat 6
%close kai d=6
@beat 5
@music off
!hina violin=0
%close hina
hina: Well?
%close kai
kai: You got lost for a moment. In the second part.
%push hina d=2.6
@beat 1.2
!hina laugh=1
@beat 1
%close hina
hina: You were listening.
%two d=3
@beat 1.6
@end
@done

== c30 | Hello | dress:mio/rainc,nene/school,jun/cook
@time 9.4 summer cloudy
mio>: im out
mio>: im on a bench. im wearing something stupid so u recognise me
@go parkbench | Yoyogi Park. A bench under a big tree
@cut parkbench mio form=bench
!mio pose=bench
!kai pose=stand at=-0.7,3.2,2.9
%far d=3.4
@beat 1.6
!mio pose=stand at=0.35,1.0,-0.3
%two
kai: Hello.
mio: Hello.
!x3 enter at=2.6,2.3,-1.5
%wide d=3
@beat 1.6
!x3 exit
%close mio
mio: Your eyes are brown.
%close kai
kai: They've always been brown.
!mio at=0.05,1.6,-0.35
%push mio
mio: No. They were always black. [she comes one step closer] I've never seen you. It's so embarrassing. I know how you sound when you're being sick, and I've never seen you.
%close kai
kai: What do we do now?
%two
mio: I don't know. What do other people do?
kai: They ask each other things.
!mio pose=bench at=0.4,0,0,0.45
%close mio
mio: Okay. [sits down very straight] Have you got any brothers or sisters?
!kai pose=bench at=-0.4,0,0,0.45
!kai laugh=1
%two d=2
@beat 0.8
kai: One. Hina. She's nearly fifteen, and she hates me less than she did.
%close mio
mio: What do you like for breakfast?
%close kai
kai: Eggs. I think. It's quite new.
%two
mio: Are you always so quiet?
%close kai
kai: Yes. I'm afraid so. That's really me.
%push mio
mio: That's lucky. [quietly] I was so frightened you'd be funny.
@sfx child
%far d=4
@beat 2.4
%two
mio: Dr Hayashi says that I mustn't look for you when I'm cold.
kai: Are you cold?
%hands mio d=3
%close mio
mio: No. It's twenty six degrees. [puts her hand down on the bench, next to his, not on it] That's what I'm telling you.
%hands mio kai d=2.6
@beat 1.2
@end
@join mio
@tour parkcat,parkdrain,parkhorn | She wants to walk
@at parkcat
@sfx cat
@beat 2
@at parkdrain
@sfx splash
@beat 2
@at parkhorn
@sfx trumpet
@beat 4
@tourend
@leave mio
@time 18.9 summer clear d=0
@cut van nene,jun,mio,tomoe form=van
!jun pose=sit at=-0.55,-1.0,0.2,0.62 item=ladle
!nene pose=work at=0.35,-0.95,0.0 item=ladle
!mio pose=stand at=-0.75,1.15,2.6
!tomoe pose=stand at=2.1,-0.4,-0.9
!kai pose=stand at=0.15,1.1,3.05
%far d=3.4
@beat 1.6
%close nene
nene: One each! I saw you! [sees Kai] Oh God. The terrible one.
%two kai nene
kai: How's school?
nene: Shit. I'm second in maths. [to Mio] Are you her? He walked behind me through a whole park looking like a corpse, and gave me a mandarin.
!mio laugh=1
%close mio
mio: That sounds like him.
!tomoe at=-1.35,0.55,2.0 touch=mio:back
%two tomoe mio d=5
@beat 3.4
@end
@black 1
@time 20.4 summer clear d=0
@cut van tomoe,mio form=van
!tomoe pose=work at=-0.3,0.25,0.5 item=teatowel
!mio pose=arms at=0.65,1.15,-2.6
!kai pose=pockets at=-0.35,1.5,2.9
%two tomoe mio
tomoe: Listen to me, both of you, and don't make a face. Everybody's frightened for you when you're in it. I'm frightened now.
%close mio
mio: Tomoe. It's day ninety one.
%push tomoe
tomoe: That's why. Your head remembers everything. Your body's forgotten all of it. What was nothing in the winter is too much now. Once, one single time, because you're sad, or because the sun's shining. I've washed them, darling. They all looked so healthy.
%on lamp r=0.7 d=4
@beat 2.4
%close kai
kai: We're not going to.
%close tomoe
tomoe: No. I know. [she goes on drying the same bowl] I'm only saying it so that I've said it.
%far d=3.4
@beat 2
@end
@done

== c31 | The Blue Door | dress:mio/june
@time 8.2 summer clear
@go shibuyast | The train to the coast. Shibuya station
@cut coasttrain mio form=booth
!mio pose=sit
!kai pose=sit
%far d=4
@beat 2
%on window r=1.5 d=6
@beat 2.4
@prop gap 1
!mio look=window
!kai look=window
@beat 4.4
!mio look=kai
!kai look=mio
%close mio
mio: Was that it?
%close kai
kai: I think so.
%push mio
mio: I didn't look properly. [presses her forehead against the glass] Do it again.
!mio look=window
%wide d=3
@beat 1.6
@end
@black 1.2
@time 12.2 summer clear d=0
@cut guest aunt,mio form=three
!aunt pose=smoke item=cig at=0.05,0.15,0.1
!mio pose=stand at=-0.45,1.5,2.85
!kai pose=pockets at=0.5,1.7,3.3
%far d=4
@sfx gull
@beat 2
%two aunt mio
aunt: You've got her chin.
mio: Everybody says that.
%close aunt
aunt: There's nobody left who could. [takes the cigarette out] I kept the room free. For six years I've been telling people it's got damp. It has got damp. Is that him? Can he do anything?
%close kai
kai: No.
%two
mio: He's learning.
%close aunt
aunt: The gutter's broken. The ladder's behind the house.
%on gutter r=2.0 d=2.4
@end
@around guest 2 who=gen form=three | The gutter
!gen pose=arms at=-0.9,1.9,2.9
@spot ladder | The ladder
@sfx drawer
@beat 1
@spot gutter r=2.4 | Push the gutter up
@sfx lid
@beat 1
@spot 1.2,0.75 r=2.0 final | Screw it tight
@sfx tick
@beat 0.4
@sfx tick
@prop gutter 1
@beat 0.8
@aroundend
@cut guest gen,mio form=three
!gen pose=arms at=-0.55,1.75,2.7
!mio pose=stand at=1.05,-1.75,0
!kai pose=stand at=2.15,0.12,3.14,0,0.95 grab0=2.35,2.12,-0.2:post grab1=1.98,2.6,-0.25:bar
%far d=3.6
@sfx gull
@beat 2
%from 1.3,1.66,0.95 to=1.05,1.38,-1.75 fov=36
mio: Kai! The water's off! Did you turn the WATER off?
%close mio d=4
@beat 2.6
%from 0.75,2.75,1.55 to=2.12,2.45,-0.05 fov=34 d=4
@beat 2.6
%from 0.2,2.0,3.4 to=1.55,1.6,-0.4 fov=38 d=5
@beat 3.6
@end
@black 1.2
@time 18.4 summer clear d=0
@music warm
@cut beach mio form=ledge
!mio pose=ledge
!kai pose=ledge
%behind d=7
@beat 5
%two
mio: I'm scared, Kai.
kai: What of?
%close mio
mio: That it's going to be nice. [she's looking for it] I know how to get through things. I'm really good at it. Nights, and being ill, and funerals. But nobody ever told me what you do when you've got through. I stood in that kitchen just now, and I thought, right, and when does it start? And it had already started.
%two
kai: What did you want to do?
mio: Run away.
kai: And what did you do?
mio: I washed up a cup.
%close kai d=3
@beat 1.8
%close kai
kai: Maybe that's it. Maybe there's nothing else they told the other people. You wash up a cup.
%two
mio: That's so disappointing.
kai: Yes.
!mio lean=kai
%close mio
mio: [laughs, leans against him] I love you. That's so annoying. I wanted to say it when I'm not on anything, once. So that it counts.
%two
kai: Say it again.
mio: No. Once. You have to remember it.
@music off
@sfx gull
%far d=5
@beat 3.4
%close kai
kai: Before we come here I want to go to the police.
%two
mio: I know.
kai: How do you know?
%close mio
mio: You talk when you've got a fever. [she's looking at the water] I've known since February. I kept waiting for you to tell me.
%push kai d=4
@beat 2.6
%close kai
kai: And you stayed?
%close mio
mio: I washed your face. I thought, that's him as well. [pause] But not today. Let me have today, and the day we move. And then I'll come with you, and I'll sit outside on that horrible bench until you come out. However long it takes.
%close kai
kai: Tomorrow, then.
%two d=3.4
@beat 2.4
%close mio
mio: [gently] No. Not tomorrow. We don't say that any more. Say Tuesday.
%close kai
kai: Tuesday.
%behind d=5
@beat 3.4
@end
@done

== c32 | What It Costs | dress:yuna/go,coin/new
@time 17.6 summer clear
@tour yunadoor,lockers,pinball,bar2,thrift min=0 next=lorry | A week, and the city to say goodbye to
@at yunadoor
@sfx bell
@prop boxes 1
@prop open 1
@cut yunadoor yuna form=face
!yuna pose=stand at=-0.05,-0.2,0.1
!kai pose=stand item=envelope at=0.15,1.0,3.05
!kai pass=yuna item=envelope keep=1
%two d=2.6
%hands yuna d=2
%close yuna
yuna: Tonight, at eleven. The same coach. The same bloody bakery, they kept it open for me. [she looks at him] You're coming to the coach station. You're going to carry all seven of them, and you're going to stand there and wave until you can't see me any more. You owe me that one.
%close kai
kai: Yes.
%two
yuna: And the money goes to the new address.
kai: Every Friday.
@end
@prop open 0
@black 1
@time 22.5 summer clear d=0
@cut coachbox yuna form=face
!yuna pose=stand at=0.9,0.9,-2.2
!kai pose=stand
%wide d=2.4
@end
@carry coachbox 7 to=coach item=box | Seven boxes, onto the coach
@sfx announce
@there
@cut coach yuna form=solo
!yuna pose=sit at=0.05,-2.34,0.1,1.36 ride=1
!kai pose=stand at=-0.3,-1.36,2.95 look=yuna
!yuna look=kai
%two d=3
@beat 1.6
!kai grab1=0.0,1.72,-1.87:flat
%from 0.35,1.75,0.4 to=0.05,2.0,-2.3 fov=34 d=5
@beat 1.4
!yuna grab0=0.0,1.78,-1.93:flat
@beat 1.6
%close kai d=3
@beat 1.6
!yuna grab0=none
!kai grab1=none
@prop drive 1
@sfx engine
%from 0.8,1.72,0.9 to=-0.05,1.86,-2.0 fov=36 d=3
@beat 1.6
%behind d=6
@beat 4.4
!kai pose=stand
%hands kai d=3
@beat 1.6
@end
@at lockers
@cut lockers coin form=side
!coin pose=lean
!kai pose=stand at=-2.4,1.3,1.5
%far d=1.6
!kai at=1.9,1.35,1.5
%two
coin: Keep walking.
kai: I'm walking.
%far d=2.4
@beat 1.2
@end
@at pinball
@cut pinball auntie form=side
!auntie pose=sit item=mandarin at=0.1,0,0.1,0.42
!kai pose=stand at=-0.45,1.15,2.75
%two
auntie: Oh, love! Don't you look well! [she's really pleased] Did you stop?
!auntie pass=kai item=mandarin on=Take
%two auntie kai
auntie: They all stop, in the summer. Take a mandarin. No, just a mandarin. I'm not a monster.
%hands kai d=2.6
@beat 1
@end
@at bar2
@cut bar2 kurose form=tablechairs
!kurose pose=sit at=1.0,0,-1.47,0.44 item=pen
!kai pose=stand at=-1.0,0.95,1.9
%on orchid r=0.7 d=2.6
%two kai kurose
kurose: You've come to ask what's still owing. [he takes a ruler, and draws a line under it, and tears the page out] Nothing.
%close kai
kai: Why?
%push kurose
kurose: Because it isn't worth the petrol. I don't run after people, Kai. I water my plants. Some night you'll be happy, or your train will be late, and you'll remember where I am. I've got time. It's the only thing in this trade that doesn't cost anything.
!kurose pass=kai item=note
%hands kurose kai d=3
@beat 1.4
%close kai
kai: His name was Takumi Endo.
%close kurose
kurose: Whose?
%close kai
kai: It's not in your book. I only wanted you to have heard it.
!kai exit now=1
%far d=3.4
@beat 1.8
@end
@at thrift
@prop coat 1
@cut thrift girl form=face coat=1
!girl pose=stand at=1.62,0.1,0
!kai pose=stand at=0.1,0.2,3.0 look=coat
%on coat r=1.2 d=3
@beat 1.4
!kai at=1.5,1.42,3.14
%close kai
kai: That one. How much is it?
!girl item=coat
@prop coat 0
%close girl
girl: That's been here since January. [turns the collar round] It's thirty degrees outside.
%close kai
kai: It's for shouting at a ferry.
!kai pass=girl item=note
%hands kai girl d=3
%close girl
girl: Do you want me to wrap it up?
!girl item=coat pose=work
%hands girl d=4
@beat 2.4
%push kai d=5
@beat 3.4
@set coat2
@end
@tourend
@done

== c34 | The First Train | dress:mio/coat2,x4/boss
@time 21.4 summer clear
@black 1.6
@cut police ara form=tablechairs n=5
!kai pose=desk
!ara pose=desk
%on recorder r=0.62 d=3
%on cup r=0.6 d=2
%two
ara: You don't have to do the last part. I've got the report.
kai: What does it say?
%close ara
ara: The time. The temperature.
!ara item=notebook
%on detail r=0.62 d=3
%close ara
ara: His father sent it back to me. He said it ought to stay here, somebody might need it. I've looked at it more often than I should have.
!ara item=none
@prop page 1
%close ara
ara: There are forty one places. Then I saw that there's one more. On the last page. He must have written it that night.
@sfx paper
%on page r=0.44 az=-84 el=58 fov=32 d=9
@beat 5
!kai pose=desk
%hands kai d=8
@beat 5.6
%close ara
ara: Shall I switch it off?
%push kai
kai: No. [he breathes in] It was Monday. We were going to take the first train.
@end
@black 2
@time 3.4 summer clear d=0
@go lorry | The fish market. Your last shift
@loop market
@carry lorry 3 to=scales item=box | The last boxes
@beat 6
@sfx gull
@there
@cut scales x4 form=face
!x4 pose=stand item=mackerel
!kai pose=stand
!x4 pass=kai item=mackerel
%two d=2.8
@beat 1
!x4 laugh=1
%close kai d=2.4
!kai laugh=1
@beat 1
%far d=2.4
@end
@loop market off
@time 3.85 summer clear d=0
mio>: day 100
mio>: cant sleep. im on the roof already. im saying goodbye to everything individually
mio>: goodbye crane. goodbye other crane
mio>: im not nervous
@beat 1.4
mio>: ok im a bit nervous
kai>mio: 10 minutes
@beat 2
alex>: its finished
alex>: this isnt me talking to you. i just thought someone should know what comes after that bit
@phone messages alex | Read the message from Alex
@go roofdoor | Walk to her. The white building by the harbour
@time 4.2 summer clear d=0
@cut roof mio form=hold
!mio pose=ledge at=0.18,-0.12,0.15
!kai pose=stand at=-1.6,-2.4,0.8
%far d=3
@sfx softdoor
@beat 1.4
!mio look=kai laugh=1
%close mio
mio: I'm wearing it! I look like a tent.
%close kai
kai: You look like someone with a ferry.
%close mio
mio: Come and sit down. You can see it already. Down there. They've just put the lights on.
%from 0.2,1.5,-0.6 to=-14,-6,262 fov=22 d=4
@beat 2
!kai pose=hold at=0,-1.25,0
!mio pose=held at=0.18,-0.86,1.57
%behind d=8
@beat 5
%two
mio: What time is it?
kai: Just after half past. We've got ages.
mio: Good. [pause] Your heart's going really fast.
%close kai
kai: I took the stairs. I've got something. From Alex.
@music song
%behind d=5
@beat 3
!mio eyes=shut
%close mio
mio: Oh. That's him. That's how he laughs.
%two d=7
@beat 5
@hour 4.35
%push mio
mio: Kai? I've got to tell you something. And I'm telling you straight away. I want you to notice that. I'm telling you straight away.
%close kai
kai: What?
%push mio
mio: I wanted to put the ticket in the inside pocket. And there's a hole in it. There always was. So I felt around in the lining for it. [her words are getting slow, and very careful] And there was one still in there. From the winter. You always said that I'd only dreamt it.
%close kai d=3
@beat 1.8
%close kai
kai: Where is it now?
%push mio
mio: I held it in my hand for ever such a long time. I wasn't sad. That's what's so stupid. I was so happy that I didn't know where to put it. And I thought, just to say goodbye. Like to the crane.
@music off
%close kai
kai: Mio. When?
%close mio
mio: I've spoiled it. It's a hundred. I'll have to start again with one.
%close kai
kai: That doesn't matter. When? Look at me. Look at me.
%two d=4
@beat 2.4
%pov kai look=mio d=4
@beat 2.4
!kai item=phone
%close kai d=2.4
@beat 0.8
disp: [on the phone] Fire or ambulance?
kai: Ambulance. My girlfriend, she's twenty, she's taken something, she's breathing, but it's getting slower. The roof of the harbour building, Shibaura two. The lift goes up to the twelfth, and then there are stairs. The door's open. I've wedged it open with a shoe.
%two
disp: They're on their way. You're doing very well. What's your name?
kai: Kai.
disp: Kai, I'm staying on the line. Is she awake?
!kai item=none
%close kai
kai: Mio. Stay here. Talk to me.
%close mio
mio: I'm here. It's only... it's so warm.
%close kai
kai: I know. Don't go to sleep. Tell me about the house.
%close mio
mio: You tell it.
@hour 4.55
%behind d=600
@beat 1.6
kai: It's got a blue door. There's a gutter, and it's crooked. I did that. And there's a kitchen window, and you're standing there with wet hands, and you're shouting at me.
mio: Why?
kai: Because I've turned the water off.
mio: [smiles, you can hear it] You idiot.
@beat 0.8
disp: Kai, I'd like you to count her breaths for me. Out loud. Can you do that?
kai: Yes. One.
@sfx crane
@beat 3.4
kai: Two. Three. Mio, don't stop. Four.
mio: Is it twelve past yet?
kai: Not yet. Nearly.
mio: You go and get us a seat.
kai: I'm staying here.
mio: They'll all be taken.
kai: There's nobody in it. There's never anybody in it. [his voice breaks, and he puts it back together] Five. I'm not going anywhere. Do you hear me? I'm not going to put you down anywhere. Six.
@beat 1
%hands4 mio d=9
@beat 4.4
kai: Seven.
@beat 3.4
%behind d=600
@beat 5
kai: Eight.
@beat 3
@music song
@beat 4
%close mio d=30
mio: [hardly a voice] Kai. You put the cup down so...
!mio pose=heldgone
@beat 2.6
kai: Nine.
@hour 4.8
%behind d=600
@beat 7
kai: Ten.
@beat 11
kai: Eleven.
@music off
@beat 6
disp: Kai?
@beat 2
%from 0.2,1.5,-0.6 to=-26,-6,262 fov=22 d=9
@sfx doors
@beat 1.6
@prop first go
@beat 5.4
%behind d=600
disp: Kai, lay her down flat for me. On her back. I'll tell you what you have to do, and you do it with me. I'm counting now.
@beat 1
@hour 5.0
!mio pose=lying at=0.1,-0.75,1.57
!kai pose=pump at=0.1,-1.12,0
%from 4,7,150 to=0,1,-0.9 fov=5 d=600
@beat 12
@end
@time 5.3 summer clear d=0
@cut seijo father form=solo
!kai exit now=1
!father pose=stand at=0.3,-0.4,0.1 item=cardboard
%far d=5
@beat 3.4
@end
@cut hroom hina form=solo
!kai exit now=1
!hina pose=work
%on case r=0.9 d=5
@beat 3.4
@end
@cut kflat form=solo s=autumn kettle=1 h=6.2 shut=0
!kai exit now=1
@prop boil 1
@sfx whistle1
%still kettle r=0.8 d=6
@beat 4.4
@end
@time 5.0 summer clear d=0
@cut roof mio form=hold
!kai pose=hold at=0,-1.25,0
!mio pose=heldgone at=0.18,-0.86,1.57
%behind d=600
@beat 5
@sfx siren
@beat 4
@sfx steps
@beat 3
@music bassline
@beat 5
disp: Kai? Are you still there?
@beat 4
kai: Yes. I'm here.
@beat 5
@end
@credits
@done
`;
