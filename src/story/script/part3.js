// The story, part 3: TOMORROW. The format is described in ../parse.js.
export default String.raw`
== c18 | Tomorrow | dress:mio/bed
@time 9 winter snow
@black 1.6
@cut police ara form=tablechairs n=3
!kai pose=desk
!ara pose=desk
%on recorder r=0.62 d=2.4
%over kai ara
ara: You didn't have to tell me that. That's got nothing to do with the case.
%push kai d=4
@beat 1.6
kai: I know. [a long pause] When she sat down next to me I was glad. For one second. Write that down.
%close ara d=3
@beat 2
@end
@black 1.4
@time 8.4 winter snow
@cut kflat mio form=bed s=winter h=8.4 kettle=floor cal=Friday:8
@prop cover 1
!kai pose=lying at=-1.12,-0.86,1.57,0.15
!mio pose=lying at=-1.12,-1.36,1.57,0.15
%on kettle r=0.8 d=3
%top d=4.4
@beat 2
%close mio
mio: Tomorrow we'll stop.
%close kai
kai: Tomorrow.
%two
mio: Say it properly.
kai: Tomorrow we'll stop.
mio: When we say it I always feel as if we'd already done it.
%top d=3
@beat 1.4
%close kai
kai: Tell me about the house.
%push mio
mio: It's got a blue door. My aunt gives us the room upstairs, and you repair things.
%two
kai: I can't repair anything.
mio: You're learning. There's an old man, he shows you how. He's got two fingers missing, that's why you trust him. [pause] And there's a kitchen window, and I'm standing there with wet hands, and I'm shouting at you.
%close kai
kai: Why?
%close mio
mio: I don't know. Something normal.
!kai laugh=1
!mio laugh=1
%two d=2.6
@beat 1.6
!mio mood=off
%close mio d=3
@beat 1.6
%close kai
kai: What do you like about me? When we're not...
%close mio
mio: When were we ever not?
%top d=4.4
@sfx click
@beat 3
%push mio
mio: [after a long time] You put the cup down quietly when somebody's asleep. I noticed that the first week. That's from before. That one's yours.
!mio pose=sitdown
@prop cover 0
%wide d=2.4
@sfx cloth
@beat 1
!mio item=coat
%two
mio: There was one more.
kai: There wasn't.
mio: There was. I had it on Sunday. I put it away for us, so that we'd have one.
%close kai
kai: You dreamt it. Mio. We looked yesterday.
%close mio d=4
@beat 2.6
!mio pass=kai item=coat on=take
%two
mio: Then take that. It must be worth something.
%wide d=2.6
@end
@time 14.6 winter snow
@dress mio nocoat
@go thrift | Sell her coat at the second-hand shop, Harajuku
@cut thrift girl form=face coat=0
!girl pose=stand at=1.62,0.1,0
!kai pose=stand at=1.5,1.42,3.14 item=coat
%wide d=2.4
!kai pass=girl item=coat
%two d=2.4
@beat 1
%close girl d=2.4
@beat 1
!girl pass=kai item=note
%hands girl kai d=2.6
@sfx paper
@beat 0.8
%close girl d=2
@beat 0.8
@prop coat 1
!girl item=none pose=stand
%on coat r=1.3 d=3.4
@beat 1.6
@end
@money 40
@go bear | She's waiting by the station, Shinjuku
@cut bear mio form=side
!mio pose=arms at=1.5,0.9,-1.2
!kai pose=stand at=0.75,1.5,1.9
%far d=4.4
@beat 2.6
%on detail r=1.5 d=2.6
@beat 1
@end
@join mio
@time 22.6 winter snow d=0
@go smile | Kabukichō. Find somebody
@leave mio
@cut smile smile,mio form=three
!smile pose=lean at=0.35,0.55,0.35
!kai pose=pockets at=-0.35,1.75,2.7
!mio pose=arms at=-0.95,1.95,2.4
%wide d=3.2
%two smile kai
smile: You two look cold. That's a shame. That's a real shame.
kai: Have you got any?
%close smile
smile: Have I got any. How direct. What have you got?
!kai pass=smile item=note
%hands kai smile d=2.8
@beat 0.8
%push smile
smile: That was before Christmas, my friend. Prices are like people. They go up when they're wanted. [looks past him, at Mio] She can sit in the car for a bit. It's warm in there. I only want somebody to talk to. It gets lonely, this job.
%close mio d=1.8
@beat 0.8
%close kai
kai: No.
%close smile
smile: I wasn't asking you.
%over smile kai
kai: No. Come on. Mio. Come on.
!kai exit
!mio exit
@sfx steps
%far d=3
@beat 1.6
!smile laugh=1
%close smile d=2
@beat 1
@end
@cut smilecorner mio form=face
!mio pose=arms
!kai pose=stand
%far d=2.6
@beat 1
%close mio
mio: I'd have got in.
%close kai
kai: I know.
%push mio
mio: No. Listen. I wasn't even scared. I was already working out how long it would take. [she looks at her hands] I don't know who that was, just now.
!kai touch=mio:collar:2.6
%two d=3.4
@beat 2.6
!kai item=none hug=mio
%close mio
mio: Tomorrow.
%close kai
kai: Tomorrow.
%behind d=3.6
@beat 2
@end
@done

== c19 | The Rice Cooker | dress:yuna/track
@time 15.4 winter rain
yuna>: BABY. come over. i need a man w arms
yuna>: and i have news
@go yroom | Go to Yuna's flat, Nakano
@cut yroom yuna form=face
!yuna pose=hip
!kai pose=stand
%wide d=2.6
%close yuna
yuna: I'm going.
%close kai
kai: Where?
%two
yuna: Away! Tonight, eleven o'clock, on the coach. Tomoe found me a place, there's a lawyer who does it for nothing, and a bakery, you start at three in the morning, I'll be asleep by the time men get interesting. [she's talking very fast] I've told nobody. I haven't told Rei. I've only told you.
%close kai
kai: Why me?
%close yuna
yuna: Because you never said I told you so. Everyone else always knew it all along. [she opens the rice cooker] Look. Look at that.
@prop lid 1
@sfx lid
%on cooker r=0.62 d=2.6
@beat 0.8
%push yuna
yuna: Deposit, first month, the ticket. Eleven months. I did it in fives. I went without lunch, and I said I was on a diet. You're the first person who's ever seen it. [shuts the lid, strokes it] Right. Tape. We need tape. You do the shoes, I'll be ten minutes. Do you want one of those with red beans?
@prop lid 0
@sfx lid
%two
kai: You don't have to...
yuna: I'm buying you a bean cake. I'm a woman with a future.
!yuna exit
@sfx door
%wide d=2
@beat 0.8
@sfx steps
@sfx nanlaugh
%close kai d=2.4
@beat 1
@end
@fx sick 0.3
@around yroom 2 | You're alone. Pack the shoes
@spot shoes | The shoes
@cut yroom form=solo
!kai pose=crouch at=0.3,1.35,3.14
%on shoes r=0.8 d=2.6
@beat 1
@end
@spot photos | The photographs
@cut yroom form=solo
!kai pose=stand at=1.12,-1.0,3.14
%still photos r=0.7 d=4
@beat 2.6
@end
@spot window | Open the window
@sfx window
@beat 1
@aroundend
mio>: when r you coming back
@sfx phonebuzz
mio>: its bad today kai
mio>: its really bad
@fx sick 0.55
@around yroom 0 |
@spot 1.1,1.4 again r=0.9 | Leave
@black 0.8
@cut yunaout form=solo
!kai pose=stand
%far d=4
@beat 2.4
%close kai d=3.4
@beat 2
@end
@black 0.8
@spot cooker final | The rice cooker
@aroundend
@cut yroom form=solo
!kai pose=stand at=1.02,0.1,1.57
%close kai d=3
@beat 1.8
@prop lid 1
@sfx lid
%on cooker r=0.58 d=3.4
@beat 2
!kai item=fatenv
@prop money 0
%hands kai d=3
@beat 1.4
!kai item=none
@prop lid 0
@sfx lid
%still cooker r=0.8 d=3
@beat 1.6
@end
@black 1
@cut yroom yuna form=face
!yuna enter item=tape
!kai pose=stand
%two
yuna: They only had... what's the matter? You're sweating.
%close kai
kai: I've got to go.
%close yuna
yuna: Now? We've got six boxes.
%close kai
kai: Mio's ill.
%close yuna
yuna: Oh, no. Then go, go on. [hugs him, with everything she's got] You're a good boy. You know that? Out of all of them. [holds out one of the cakes] Take hers as well.
!yuna hug=kai
%two d=2.6
@beat 0.8
%close kai d=3
@beat 1.6
!yuna pass=kai item=bean
%hands yuna kai d=3.2
@end
@fx sick 0.2
@go flat | Go home
@time 23.2 winter rain
@black 1
@cut kflat mio form=bed s=winter kettle=floor cal=Friday:29 dark=1
!mio pose=curled at=-1.42,-1.5,0 eyes=shut
!kai pose=slump at=0.75,0.95,-2.4
@prop cover 1
%far d=3
@beat 1.6
@prop phone 1
%still phone r=0.9 d=5
@sfx beep
yuna: [voice message] It's me. I'm not going to shout. I've counted it three times, and then I thought, I've put it somewhere else, I'm so stupid. I took the whole kitchen apart.
%push kai d=9
yuna: [voice message] [breath] And then I thought of your face. And I don't even... Look. Just put it through the letterbox.
%on phone r=0.62 d=7
yuna: [voice message] You don't have to say anything. I won't ask.
%from -1.62,0.62,-0.38 to=-1.76,0.22,-1.34 fov=33 d=5
yuna: [voice message] The coach goes at eleven. [pause] Kai? Baby? Just through the letterbox.
%close kai d=5
@sfx beep
@beat 2.4
%still phone r=0.8 d=6
yuna: [voice message] Okay.
@beat 1.6
@prop phone 0
%far d=4
@beat 2.6
@end
@fx sick 0
@done

== c20 | Three Days | dress:mio/bed
@time 10.5 winter cloudy
@fx sick 0.5
@cut kflat mio form=face s=cure boxes=0 h=10.5
!mio pose=stand at=-1.3,-0.35,2.9
!kai pose=arms at=-0.2,0.35,-2.4
@sfx keys
%on boxes r=1.1 d=2.8
@sfx window
%two
mio: Three days. After that it's only your head.
kai: Only.
mio: Don't make me laugh. My skin hurts when I laugh.
%wide d=2
@end
@around kflat 3 s=cure boxes=0 h=11 who=mio form=bed | The first day
!mio pose=slump at=-1.7,-1.0,1.4,0.15
@spot 0.2,-0.35 | Bring her water
@cut kflat mio form=side
!mio pose=slump at=-1.7,-1.0,1.4,0.15
!kai pose=kneel at=-0.75,-0.35,-2.2 item=cup
%two d=3.4
@beat 1.8
@end
@spot window | Open the window
@sfx window
@sfx child
@beat 2.4
@sfx window
@spot -0.02,-1.35 | Hold her hair
@cut kflat mio form=side
!mio pose=knees at=-0.35,-1.05,1.2
!kai pose=kneel at=-0.75,-0.5,1.9 touch=mio:back
%behind d=4
@beat 2.6
@end
@spot tap | Wet the cloth
@loop tap
@beat 1.8
@loop tap off
@aroundend
@fx sick 0.85
@time 2.4 winter clear d=1
@cut kflat mio form=side s=cure boxes=1 h=2.4 dark=1
!kai pose=lying at=0.45,0.55,2.6 shake=1 wrap=1
!mio pose=kneel at=0.55,-0.05,0.3 item=wetcloth
%top d=3.6
@beat 1.6
%close kai
kai: You have to set it. Moth. Set it yourself, I'm not... I can't get up. It's ringing. Can't you hear it's ringing?
%close mio
mio: Sshh. Nothing's ringing.
%close kai
kai: He gave me coins for it. They were warm. I said, six o'clock. I said it. I said, better from me.
%hands mio d=4
@beat 2.4
%close kai
kai: He turned the shoes round, so that he'd... so that they'd be ready.
%behind mio d=11
@beat 8
!mio pose=kneelover touch=kai
%two d=5
@beat 3
@end
@black 1.6
@fx sick 0.15
@time 15.2 winter clear d=1
@cut kflat mio form=bed s=cure boxes=3 h=15.2 beam=1
!kai pose=lying at=-1.12,-0.86,1.57,0.15 eyes=shut
!mio pose=tailor at=-0.25,-0.75,-0.6
%still boxes r=1.0 d=2.8
!kai eyes=off
%close kai d=3
@beat 1.6
!kai pose=sitdown
@sfx bird
%close mio
mio: [hoarse, amazed] Listen. A bird. What a stupid bird.
!kai item=mandarin
%hands kai d=2.6
!kai cry=1
%close kai d=3.4
@beat 2
!kai cry=0 item=none
%two
kai: We need some bread.
mio: The key's in the snow.
!kai pose=tie at=0.85,0.75,0.5
%close kai
kai: I'll find it. [he puts on his shoes, looks round at her] I'll be ten minutes.
%close mio
mio: Kai. [pause] Only bread.
!kai pose=stand
%two
kai: Only bread.
@end
@go bakery | Buy bread. Only bread
@use bakery | Buy bread
@money -3
@sfx bell
@cut bakery x2 form=face
!x2 pose=stand at=0.55,-0.05,0.1
!kai pose=stand at=-0.25,1.0,2.8 item=paperbag
!x2 touch=kai
%two d=3.4
@sfx child
@beat 1.6
!x2 laugh=1
%close kai d=2.6
@beat 1
!x2 exit
%wide d=3
@beat 1
%far d=3.4
@beat 1.6
@end
@cut pinball auntie form=side
!auntie pose=sit item=mandarin at=0.1,0,0.1,0.42
!kai exit now=1
%far d=3.6
@beat 1.6
!auntie put=0.72,0.755,-0.06
%two auntie d=3.4
@beat 2
@end
@cut breadwall form=solo
!kai exit now=1
%still bread r=1.25 d=11
@beat 4
@sfx child
@beat 4.6
@end
@black 1.6
@time 16.6 winter clear d=0
@cut kflat mio form=face s=clean kettle=1 shut=0 h=16.6
!mio pose=stand at=1.25,-0.1,1.5
!kai pose=stand at=1.0,1.4,3.14 item=paperbag
@prop boil 1
%wide d=3
@loop kettlehum
%hands kai d=1.8
!mio turn=-0.2 look=kai
%close mio d=3
!mio laugh=1
@beat 2
!mio mood=off
%push mio d=4
@beat 2.6
%on kettle r=0.7 d=3
@sfx whistle2
@beat 1.6
%close mio
mio: Did you get one for me?
%close kai d=3
@beat 1
!kai nod=1
@beat 1.4
%push mio
mio: [very quietly] I was lying there thinking, please let him come back with only bread.
@loop kettlehum off
@prop boil 0
@sfx click
%on stove r=0.7 d=2
mio: [she turns off the gas] And please don't.
%two d=3
@beat 1.6
@end
@done

== c21 | The Canal | dress:alex/hurt
@time 23.6 winter rain
@fx sick 0.2
@cut kflat mio form=bed s=winter cal=Sunday:14 dark=1
!mio pose=curled at=-1.42,-1.5,0 eyes=shut
!kai pose=lying at=-1.12,-0.74,1.57,0.15
@prop cover 1
@prop phone 2
@sfx phonebuzz
%still phone r=0.8 d=2.6
@beat 1
@prop phone 0
!kai pose=sitdown item=phone
%close kai
jun: [on the phone] You know the canal in Shibaura, by the old wall. Come and fetch your friend. Bring a car.
kai: What friend?
%push kai
jun: [on the phone] Bring something to put under his head.
@end
@car flatcar
@pace 70
@race canal | Drive to the canal, Shibaura
@there
@cut canal alex,jun form=lie2
!alex pose=lying hurt=1 wrap=2
!jun pose=smoke item=cig
%far d=4.4
@beat 2
%two jun kai
jun: He's been standing at the lockers every night since before Christmas. With a photograph. He asks everybody who sold it to the boy. Politely. Do you know what that does to a business?
%close kai
kai: He's not dangerous.
%close jun
jun: No. That's just it. [he can't get his cigarette lit] They said I had to make it clear to him. I had to stop. He kept on apologising to me.
%close kai
kai: Get away from him.
%over kai jun
jun: I told him. In the end. I thought, he's got a right to know what he's being hit for.
kai: Told him what?
%push jun d=3
@beat 1.2
jun: Whose bag it was.
%close kai d=3
@beat 1.6
!jun exit
%far d=3
@beat 1.2
@end
@hold e 2 | Hold his head
@cut canal alex form=lie2
!alex pose=lying hurt=1 wrap=2
!kai pose=kneelover at=0.15,0.55,3.14 touch=alex
%two
alex: Say it's not true.
kai: Don't talk. I'm getting the car.
%close alex
alex: I punched a bloke, Kai. In the station. The one with the cap. I've never hit anyone in my life. And he kept going, it wasn't me, it wasn't me. And I thought, yeah. You would say that.
%close kai
kai: Alex...
%push alex
alex: I stood next to his dad. I shook his hand. I said, we'll find out who it was, Mr Endo. And you were stood right next to me.
%close kai
kai: I know.
%close alex
alex: You thanked me for the lift home.
@sfx train
%far d=5
@beat 3
%close alex
alex: Why didn't you just tell me?
%close kai
kai: Because then you'd have known it.
!alex laugh=1 hurt=1
%close alex d=2.4
@beat 1.2
%push alex
alex: I'd have forgiven you. That's what does my head in. That day, at the temple. If you'd said it. I'd have gone mental, and then I'd have forgiven you, because I put you on that road. I'd have thought, now we're quits.
%close kai
kai: And now?
%close alex
alex: [very tired] It hurts when I breathe, mate. Ask me something easier.
!kai pose=hold at=-0.1,-0.42,0
!alex pose=held at=0.22,-0.16,1.57
%two d=4
@beat 2.4
%behind d=5
@beat 3.4
@end
@passenger alex
@pace 45
@drive clinic | Slowly. The clinic in Togoshi
kai: Talk to me. Come on. What comes after that bit? In the song?
alex: Fuck off.
kai: The bit where it stops.
alex: You haven't got the right to... [breath] Drums. I always thought there'd be drums there.
kai: And?
alex: There's nothing there. It just stays quiet, for a bit too long. And then the bass comes back in as if nothing had happened. [pause] That's the whole trick. I only worked it out last week. I wanted to play it to you.
@there
@done

== c22 | Tablets | dress:alex/ward,fumi/coat
@time 2.1 winter rain
@cut clinic alex,tomoe form=bedward
!alex pose=lying hurt=1 wrap=1
!tomoe pose=stand touch=alex
!kai pose=stand at=-0.35,1.1,3.14
%wide d=3
%two alex tomoe
alex: What's the time?
tomoe: Ten past two. Lie still.
%close alex
alex: She's on her own. She needs her tablets, she should've had them at ten. The white one first, then the yellow one, and you've got to stay there and watch, she puts them in the plant. [he's looking at the ceiling] There's no one else I can ask.
%close kai d=3
@beat 1.6
kai: I'll go.
%close alex
alex: You don't touch the tin.
%close kai
kai: No.
%two alex kai
alex: I know exactly what's in it.
kai: Alex. I won't.
%push alex
alex: [turns his face to the wall] I'm not asking you because I trust you.
%far d=2.6
@beat 1
@end
@time 3 winter rain d=0
@go fumi | Fumi's tablets. Shimokitazawa
@cut fumi fumi form=table
!fumi pose=tailor
!kai pose=stand at=0.9,1.1,-2.6
%wide d=3
%close fumi
fumi: Peter! I've been waiting with the food. Where have you been?
? I'm Kai
%push kai d=3
@beat 1.6
%close fumi d=2.6
@beat 1.2
%close kai
kai: There was a lot of traffic.
? There was a lot of traffic
%close kai
kai: There was a lot of traffic.
?end
!kai pose=kneel at=0.88,0.25,-1.5
%two
fumi: You're soaking wet. Sit down. Have you locked it?
kai: Yes. It's locked.
@end
@around fumi 0 who=fumi form=table | The white one first, then the yellow one
!fumi pose=tailor
@spot 1.35,-0.75 r=1.7 | The tablets
@sfx drawer
@beat 0.8
@spot -0.75,0.3 r=1.7 final | Give them to her, and stay
@beat 0.4
@aroundend
@cut fumi fumi form=table
!fumi pose=tailor item=pillbox
!kai pose=kneel at=0.88,0.25,-1.5
%two d=2.6
!fumi look=kai
%close fumi d=2.4
@beat 1
!fumi eat=1
%two d=2.6
@beat 1.4
!fumi item=none eat=0
%close fumi
fumi: You always were a good boy. You can't help it, you've got it from me. [leans forward, whispers] You've come to say goodbye, haven't you?
%close kai d=3
@beat 1.6
%close fumi
fumi: I can see it. You've had that face since Tuesday. I won't make a scene.
@sfx drawer
@prop tin 1
%on tin r=0.8 d=1.6
@beat 0.8
@sfx lid
@prop tin 2
!fumi push=0.4
%on tin r=0.8 d=3.6
@beat 0.7
@prop tin 3
fumi: [she gets the biscuit tin down from the shelf, opens it, and pushes everything that's in it across the table to him] There. For the journey.
%close kai d=4
@beat 2.6
!kai shake=1 item=note
%hands kai d=10
@beat 8.6
%close fumi d=4
@beat 3
%on tin r=0.6 d=6
@beat 5
%close kai d=6
@beat 5
!kai shake=0
%hands kai d=5
@beat 3.6
!kai item=none
@prop tin 1
@sfx lid
%on tin r=0.7 d=2.4
@beat 1.2
%close kai
kai: Keep it. For the roof.
%close fumi
fumi: What roof?
%close kai
kai: It leaks, Mum. You've got to get the roof done.
%two d=3
@beat 1.4
%push fumi
fumi: What would I do without you.
@end
@black 1.6
@time 5.2 winter rain d=0
@cut fumi fumi form=table
!fumi pose=doze at=0,-0.5,0 eyes=shut wrap=1
!kai pose=stand at=0.6,0.95,-2.5 item=cup
%wide d=4
@beat 2
!kai pose=kneel at=0.88,0.25,-1.5
%hands kai d=3.4
@beat 1.6
!kai item=none
%close fumi d=4
@beat 2.6
@end
@done

== c23 | Platform 9 | dress:alex/trip,fumi/coat
@time 9.1 spring cloudy
alex>: train is 9:40. you can come or not
@go tokyost | Tokyo station, platform 9
@cut platform alex,fumi form=face
!alex pose=stand at=0.35,-0.05,1.2
!fumi pose=bench at=-1.95,1.7,2.6,0.45 item=icecream
!kai pose=stand at=1.35,0.2,-1.4
@sfx announce
%wide d=3.4
%on board r=1.7 d=2
%close fumi d=2.2
@beat 0.8
%two alex kai
alex: It's in the mountains. Three months. There's goats. [shrugs] There's a home for her next door, they let me have breakfast with her.
kai: That's good.
%close alex
alex: I've got nineteen days. I hate every single one of them.
@sfx announce
%far d=4
@beat 2.4
%close alex
alex: I've thought about what I'd say to you. I had it all worked out, in the clinic. It was dead clever.
%over alex kai
alex: [pause] I left you on that road. And ever since I've let you off everything, because of that. The money. The lies.
%push alex
alex: I saw it, Kai, I'm not blind. I thought, well, that's what it costs. And then it was Moth who paid it.
%close kai
kai: That wasn't you.
%close alex
alex: No. It was you. [he says it without any anger] We're not friends any more. I'm sorry. I can't afford it.
%close kai
kai: Okay.
%close alex
alex: Don't say okay!
%far d=2
@beat 0.8
%close kai
kai: What do you want me to say?
%close alex
alex: Anything. Anything that isn't about how you feel.
!kai look=fumi
%close kai d=4
@beat 2.6
kai: Have you got her tablets?
!alex cry=1
%close alex d=3
@beat 1.6
!alex look=board
%push alex
alex: Yeah. Yeah, I've got them.
%two fumi alex
fumi: Peter! Is that your friend? Has he eaten?
%close alex
alex: He's just going, Nan.
@prop train in
@sfx train
%on train r=3.4 d=5
@beat 4.4
!fumi exit
!kai hands0=1
%two alex kai d=3
@beat 1.6
!alex exit
%wide d=2.4
@beat 1.2
@sfx doors
@prop train shut
@beat 1.2
!alex pose=bench at=3.62,-2.15,0.5,0.5 ride=1 mood=off
!kai pose=stand at=2.6,-0.35,2.6
@music alexsong
%from 2.7,1.5,-0.25 to=3.72,1.4,-2.15 fov=40 d=5
@beat 3
%close kai d=4
@beat 2.4
@prop train out
%from 2.7,1.5,-0.25 to=3.72,1.4,-2.15 fov=40 d=3.4
@beat 1.2
!alex look=kai
@beat 2
%behind d=8
@beat 6
%far d=6
@beat 4.6
@music off
@end
@done

== c24 | The Step
@time 19.6 spring clear
@go seijo | Go to Seijō
@cut seijowin mother,father,hina form=dinner
!kai exit now=1
%window d=5
@beat 3.4
%on jacket r=1.0 d=3.4
@beat 1.6
@end
@cut seijo form=solo
!kai pose=stand
%far d=3.4
@beat 1.6
? Go to the door
!kai at=0,-0.7,3.14
%behind d=2.6
@beat 1.4
? Stay in the dark
%close kai d=3
@beat 1.6
?end
@end
@cut seijo father form=face
!father enter at=0.15,-1.75,0.1 item=cardboard
!kai pose=stand at=-0.15,0.95,3.0
@sfx door
%two d=2.2
%close father
father: You're thin.
%close kai
kai: Hi, Dad.
%close father d=1.8
@beat 0.6
father: It's not until tomorrow. I always put it out the evening before. You're not supposed to.
!father item=none
@sfx thud
%wide d=2.4
@beat 0.8
%two
kai: How's Mum?
father: She cooks.
kai: And you?
%close father
father: They've changed the timetable. I have to change trains now. [pause] It isn't bad. You get a seat.
@sfx bark
%far d=2.4
@beat 1
%close kai
kai: I need some money.
%close father
father: Yes. [he nods slowly] I thought that might be it.
!father item=wallet
%hands father d=4
@beat 2.6
!father item=none
%close father
father: Every night at half past eleven I look at the railway's page. Whether there's been an accident with a person. Then I look which line. Then I go to bed. I've been doing that for sixteen months.
%close kai
kai: I'm not going to do that.
%close father
father: You can't tell me that. I wouldn't know. I've known you for nineteen years, and I've corrected your mathematics.
%push kai d=3
@beat 1.2
%close father
father: There's a hospital in Hongō. I rang them in November. The man's name is Dr Mori.
%push father
father: They'd have had a bed. I've rung every Monday to ask if there's still a bed. They know my voice there now. [he's speaking faster than he usually does] The car's here. I'll get the key. I wouldn't say anything on the way, if you don't want me to. We could have the radio on.
%close kai
kai: Not today.
%two
father: No.
kai: Tomorrow.
%close father d=3
@beat 1.4
father: I can't give you any money, Kai. I'd be paying for it.
%close kai
kai: I know.
%close father
father: I'll leave the light on. That's not... It's only so that you can see the step.
!father exit
@sfx door
%wide d=3
@beat 1.4
@end
@cut seijowin mother,father,hina form=dinner
!kai exit now=1
%window d=8
@beat 6
@end
@cut seijo form=solo
!kai pose=stand
%far d=6
@beat 4.4
@end
@done

== c25 | Six in the Morning | dress:mio/leaving
@time 5.3 spring clear
@go square | The square, Shinjuku
@cut square nene,x1,x3 form=curb
!kai pose=curb at=-0.35,-0.35,0.15,0.16
!nene pose=pockets at=1.1,1.15,-2.3
!x1 pose=curb at=2.5,1.9,-1.8
!x3 pose=curb at=3.1,1.2,-1.5
@prop screen sun
%on screen r=4.4 d=3
%far d=3
@beat 1.2
%two kai nene
nene: Are you the one who's got stuff?
kai: No.
%close nene
nene: The guy with the hat says it's you.
%close kai
kai: How old are you?
%close nene
nene: Eighteen.
%close kai
kai: What year were you born?
%close nene
nene: Two thousand and... [counts] Oh, fuck off.
!nene pose=curb at=1.25,-0.3,-0.35,0.16
%wide d=2.6
@beat 1
%two
nene: I've got money.
kai: Where from?
nene: None of your business. [pause] They say you don't feel anything on it.
%close kai
kai: That's right.
%close nene
nene: That's what I want.
%two
kai: What don't you want to feel?
nene: I said, none of your business.
@sfx sweeper
%far d=4
@beat 2.6
%push nene
nene: Sundays. When he comes back from his mum's, and he's had a drink. [very fast] You can hear on the stairs what kind of a day it is.
%over nene kai d=2.6
@beat 1
%close kai
kai: It doesn't know which one you want to get rid of. That's the thing nobody tells you. You think it'll take Sundays. It takes all of it.
%push kai
kai: [he's got to stop] My sister played me something on the violin. Only for me. And I went to sleep.
%close nene
nene: So?
%close kai
kai: So nothing. That's all. I've had that scarf on ever since.
!nene look=kai
%close nene d=3
@beat 1.6
nene: You look terrible.
%two
kai: Yes.
nene: How old are you?
kai: Nineteen.
%close nene d=3
@beat 1.8
? Give her something
!kai pose=curb item=mandarin
%hands kai d=2.4
@beat 0.8
!kai pass=nene item=mandarin
%two d=3
@beat 1
? Come on, I know someone with soup
!kai pose=stand
%two d=2
@beat 0.8
?end
@end
@join nene
@walk parkwalk | Take her to Tomoe's van
@beat 2
@there
@leave nene
@time 6.6 spring clear d=0
@cut van tomoe,nene form=van
!nene pose=sleepchair eyes=shut wrap=1 at=1.55,-0.35,-0.6,0.44
!tomoe pose=smoke item=cig at=-0.25,0.35,0.7
!kai pose=pockets at=0.55,0.85,-1.3
%far d=4
@beat 2
%close nene d=2.6
@beat 1
%two tomoe kai
tomoe: I stopped smoking in 1998. [draws on it] Say it.
kai: What?
tomoe: Whatever you've been standing there with for ten minutes.
@sfx bird
%far d=3
@beat 1.6
%close kai
kai: I can't do it.
%close tomoe
tomoe: I know.
%close kai
kai: I've tried. I got to the third day. I was only going to get some bread.
%close tomoe
tomoe: I know you can't. I didn't ask you whether you can. [she looks at the cigarette] My Daichi rang me, that evening. He said, Mum, I can't do this.
%push tomoe
tomoe: And I'd just done eleven hours. And I said, yes you can, darling. You're strong. [pause] That's the last thing I said to him. A compliment.
!tomoe item=none pose=arms stub=1
%shoes tomoe d=2.4
@beat 1
%close tomoe
tomoe: So I won't tell you you're strong. I've got a car, and a full tank.
!kai cry=1
%close kai d=4.4
@beat 2.8
kai: I'm not going without her.
%close tomoe
tomoe: Then we'll go and get her.
@end
@black 1.2
@time 7.7 spring clear d=0
@cut kflat mio form=face s=winter h=7.7 bag=1 cal=Sunday:29
!mio pose=curb at=-0.55,-0.42,0.35,0.15
!kai pose=stand at=0.9,1.2,-2.6
%far d=3.4
@beat 1.6
%close mio
mio: I was going to leave. I've been about to stand up since four o'clock.
%two
kai: Come with me.
mio: Where?
kai: To hospital. I'll go in if you go in.
%close mio
mio: They'll split us up.
%close kai
kai: Yes.
%push mio
mio: And if afterwards we don't... if there's nothing left?
!kai pose=lace at=-0.24,0.47,-2.82 lace=mio
%shoes mio d=5
@beat 3.6
%close mio d=3
@beat 1.6
mio: You wait for people. When they're tying their shoes. Alex told me that once. He said that's why he spoke to you.
%hands kai d=3
@beat 1.6
@end
@black 1
@car vancar
@passenger mio
@pace 60
@drive nightdoor | The hospital in Hongō. The night entrance
@there
@time 8.6 spring clear d=0
@cut nightdoor nurse,mio form=three
!nurse pose=stand at=0.95,-0.25,0
!kai pose=stand at=0.5,0.85,2.8
!mio pose=arms at=-0.45,0.9,2.6
%wide d=2.6
%over kai nurse
nurse: Name?
kai: Kai.
nurse: And your surname?
%close kai d=3.6
@beat 2.2
kai: Arisawa.
@end
@hold e 2 | You know the number by heart
@cut nightdoor mio form=solo
!mio pose=arms at=1.1,0.8,-2.4
!kai pose=call at=-1.3,-0.02,3.05 item=receiver
%close kai d=2
father: [on the phone] Yes?
kai: It's me.
@beat 1
@sfx pan
%push kai d=3
@beat 1
kai: Is there still a bed?
%close kai d=4
@beat 2.6
@sfx keys
@beat 1.4
%push kai d=5
father: [on the phone] Which entrance are you at?
%far d=5
@beat 3.4
@end
@fx sick 0
@done
`;
