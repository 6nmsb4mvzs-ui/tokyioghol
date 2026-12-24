// The story, part 1: FRIDAY. The format is described in ../parse.js.
export default String.raw`
== c01 | Get Up
// the room without a window: the frame of the whole story
@time 15 autumn cloudy
@black 2
@sfx click
@cut police ara form=tablechairs n=1
!kai pose=desk
!ara pose=desk item=cup
%on recorder r=0.62 fov=30 d=3
%on detail r=0.62 d=3
%hands kai d=2.6
ara: You can still have the lawyer in here.
kai: No.
%on cup r=0.8 d=1.2
ara: Then start wherever it starts.
%still recorder d=3
@beat 3
%hands kai d=2
kai: On the ground.
@end
// ---- the road
@time 5.55 autumn rain
@black 2
@sfx party
@beat 2.6
@sfx door
@beat 1.6
@fx trip 1
@cut wake form=lie
!kai pose=collapsed
%ground d=5
@beat 1.2
@walker
%ground d=5
@beat 1
%top d=4
@sfx train
@beat 1.4
%low kai d=3
!kai pose=knees
@beat 1.2
!kai pose=sitdown
%two kai d=2.4
@beat 0.8
!kai pose=stand
%wide d=3.4
@end
@fx trip 0.6
@save
alex>: kai
alex>: KAI
alex>: please answer
alex>: its 5 in the morning im going mental
@phone messages alex | Read the messages from Alex
kai>alex: where am i
alex>: oh thank fuck
alex>: im at the shrine in yanaka. come here. please just come here
alex>: {loc yanaka}
@phone map yanaka | Open the place Alex sent
@go yanaka | Find Alex in Yanaka
@fx trip 0.25
@cut yanaka alex form=curb
!alex pose=curb
!kai pose=stand at=-1.5,2.2,2.6
%wide d=3
!kai pose=stand at=-0.55,1.0,2.7
!alex pose=stand at=0.1,0.35,-0.5
%two d=1.5
!alex hug=kai
%close alex
alex: Oh my God. Come here. [holds him, much too tight] You're freezing. You're absolutely freezing.
%close kai
kai: What happened?
!alex hug=none
%close alex
alex: You had a good night, that's what happened.
%close kai
kai: Alex.
%on teas r=0.8 d=1.6
alex: I got you a tea. It's gone cold. I got it at five, and then I got another one. I've got three teas here, mate, I'm like a...
!kai look=alex
%close kai
kai: I woke up on a road.
%push alex d=2.6
@beat 1.6
%close kai
kai: My trousers are wet and I don't know if that's the rain.
%two
alex: You went quiet. About two. You were sat against the speaker, and you just stopped. And your lips went a funny colour.
kai: And then?
%close alex
alex: We took you outside. For some air.
kai: Who's we?
alex: Me. Some lads.
%over alex kai
kai: That road's twenty minutes from the party.
%close alex
alex: [quieter] Someone said ambulance. And someone else said, if there's an ambulance there's police. And one of them had a car.
%close kai
kai: So you drove me somewhere and put me down.
%close alex
alex: On your side. I put you on your side. I put my jumper under your head.
%close kai
kai: There wasn't a jumper.
%push alex d=2.4
@beat 1.2
alex: [quiet] Then somebody's nicked it.
@sfx crow
@walker
%far d=3.4
@beat 1
%two
kai: Did you look back?
alex: What?
kai: When you drove off.
alex: Don't do this.
%close kai
kai: I'm only asking.
%push alex
alex: I looked the whole way. All right? I looked till I couldn't see you. And then I made them stop, and I got out and walked back, and I couldn't find the road. They're all the same down there. I was walking about shouting your name like you were a dog. [his voice goes] And then I ran out of roads.
!kai pose=curb
!alex pose=curb
%behind d=3
@beat 1.2
!kai item=cup
%hands kai d=2.6
@beat 0.6
%two
kai: Okay.
alex: Is it okay?
kai: No. I'm just cold.
alex: [laughs, wipes his face] Yeah. Fair.
%far d=2.6
@beat 0.8
%over alex kai
kai: What was it? That I took?
%close alex
alex: Blue one. Same as me.
kai: And you were fine.
alex: Yeah. [pause] That's what I've been thinking about. Since five.
%two
kai: What was it like, for you?
alex: Honestly?
kai: Yeah.
%close alex
alex: Best I ever felt in my life. You?
%push kai d=3
@beat 2
kai: Like somebody turned something off. Not the music. The other thing.
%close alex
alex: What other thing?
%close kai
kai: You know. The one that talks.
%push alex d=2.4
@beat 0.8
alex: That's the trouble with it, isn't it?
!alex item=key pose=curb
%detail alex d=2
alex: My cousin's flat, in Kōenji. He's away till spring. You can't keep sleeping in that laundrette.
%two
kai: What do I have to do for it?
alex: Nothing. Water the plant. [pause] You don't have to do anything for it, Kai. It's just a key.
%behind d=4
@beat 1
@end
@fx off
@done

== c02 | Friday
@time 18.4 autumn clear
@around kflat 3 s=autumn cal=Friday:25 | Look round your new home
@spot plant | Water the plant
@loop tap
@beat 1.4
@loop tap off
@spot stove | Look at the kitchen
@sfx lid
@beat 0.6
@spot tap | Wash
@loop tap
@beat 2
@loop tap off
@spot window | Look out of the window
@cut kflat form=window s=autumn cal=Friday:25
!kai pose=stand at=0.7,-1.15,3.14
%behind d=3
@beat 2.6
@end
@aroundend
mom>: Rice with chestnuts tonight. They're in season now. You don't need to answer.
hina>: she cooked for four again
hina>: its getting weird kai
alex>: its friday. come to the square. people want to see if ur real
@phone messages alex | Read your messages
@go square | Go to the square under the big screen, Shinjuku
@cut square yuna,alex,moth form=ring
!yuna pose=sitdown
!alex pose=sitdown
!moth pose=sitdown
!kai pose=stand
%far d=4
@announce Please go home. It is late. Your families are waiting for you. Thank you for your understanding.
%over kai yuna
yuna: Is that the dead one?
alex: Yuna.
%close yuna
yuna: What? He looks good on it. Sit down, baby, you're making the place look untidy. I'm Yuna. I'm twenty three, I'm the oldest here, and if you tell me I look it I'll finish the job.
!kai pose=sitdown
%wide d=2.4
%close moth
moth: Hello. I'm Takumi. They call me Moth.
%close kai
kai: Why?
%close moth
moth: Because of the drinks machines. I sit next to them at night. They're warm at the back.
%two yuna moth
yuna: That's the saddest thing I've ever heard, and he just says it.
moth: It isn't sad. It's thirty degrees.
%close kai d=1.6
!kai laugh=1
!woman enter at=-0.4,1.3,1.75 item=leaflets
%wide
woman: How old are you?
kai: Nineteen.
woman: Then go home, love.
%close yuna
yuna: Which one?
%close woman d=2
!woman pass=kai item=tissues
%hands woman kai d=2
!woman exit
%two kai yuna
kai: Do you all sleep here?
yuna: Nobody sleeps here. We just don't go home.
%close moth
moth: There's a difference. If you sleep outside, that means you've lost something. We're only out late.
kai: Since when?
%push moth
moth: Since March.
!alex item=foil
%hands alex d=3.4
@beat 1.6
%close alex
alex: I'm not giving you one. I'm just saying it's Friday.
%over alex kai
kai: I nearly died on that.
%close alex
alex: I know. I was there.
%close yuna
yuna: For a bit.
%close alex
alex: [flinches] Cheers.
%hands alex d=1.6
? Take one
@set tookfirst
!alex pass=kai item=foil
%hands alex kai d=2.4
@beat 1
? Not tonight
%wide d=2.6
@beat 1.2
!alex pose=slump item=none
%close alex d=2.4
@beat 1
%push yuna d=3
@beat 1.6
!moth pose=slump2
!yuna pose=slump
%wide d=2.6
@beat 1
%push kai d=3.4
@beat 2
!alex item=foil
%hands kai alex d=2.4
@beat 0.8
?end
!alex pose=slump
@fx down 0.35
@music warm
%on screen r=3 d=3
@beat 1.4
@fx down 0.7
!yuna lean=kai
%two kai yuna d=3
@beat 1.4
%close kai
kai: It's quiet.
%two kai alex
alex: I know.
kai: No, I mean... Is it like this for other people? All the time?
alex: Like what?
%push kai
kai: Like nobody's angry with them.
%close alex d=2.6
@beat 1.6
%on screen r=2.6 d=2.4
%push kai d=4
!kai cry=1
@beat 2
@end
@fx down 0
@music off
@done

== c03 | Twenty Nine
@time 22.9 autumn clear
yuna>: baby can u pick up flowers for me at the night florist. its for reis birthday
yuna>: DONT let them give you the small one
@go florist | Pick up the flowers at the night florist, Kabukichō
@cut florist mio form=face
!mio pose=work
!kai pose=stand
%wide d=5
%two
mio: We're open.
kai: I'm picking something up for Yuna.
mio: It isn't finished. You can sit there. Don't touch those, they bruise.
!kai pose=stand look=mio
%over mio kai
kai: Who buys flowers at midnight?
%close mio
mio: Men who've forgotten a birthday. Women who pay for men. And the undertaker, about four. He gets a discount.
!mio pose=number
%hands4 mio d=3
%close kai
kai: What's that?
%close mio
mio: A number.
kai: What of?
mio: What do you think?
%over mio kai
kai: Days?
!mio pose=stand look=kai
%push mio d=2.6
@beat 1.2
mio: When did you last take something?
%close kai
kai: What?
%over kai mio
mio: Your pupils are like pinheads, and this corner's dark.
%close kai
kai: Friday.
%close mio
mio: It's Monday.
%push kai d=2.8
@beat 1.6
kai: Last night.
%close mio
mio: Thank you.
!mio pose=work
%two
mio: Twenty nine days. I write it on that hand because it's the one I'd hold it in.
kai: Is it hard?
mio: Ask me something else.
%close kai
kai: What's... what's your favourite flower?
%over kai mio
mio: Is that what you've got?
kai: I'm not very good at this.
mio: No. [pause] None of them. I don't like cut flowers. They look so alive.
!mio item=bouquet
%detail mio d=2.2
%two
kai: I only do it at weekends.
mio: I didn't ask.
kai: No.
%close mio
mio: I used to say that. Weekends. Then my weekend had a Thursday in it.
!mio pass=kai item=bouquet
%hands mio kai d=2.6
%push mio
mio: You seem nice. So I'll say it nicely. I can't have anyone in here who's on it. It's not about you. You sit there being all soft, and then you go home, and I stand here for two hours and think about nothing else.
%close kai
kai: Okay.
%over kai mio
mio: So don't come back.
%close kai
kai: Okay. [at the door] What if I wasn't on it?
%close mio
mio: Then you'd be somebody I don't know.
%wide d=2
@end
@give bouquet
@go hostfront | Carry the flowers to Yuna, in front of the host club
@take bouquet
@time 24 autumn clear
@cut hostfront yuna form=face
!yuna pose=arms
!kai pose=stand item=bouquet
%wide d=3
!kai pass=yuna item=bouquet
%two d=3
!yuna exit
%far d=2.6
@beat 0.8
@end
@black 1.2
@cut hostcurb yuna form=curb
!yuna pose=curb
!kai pose=curb
%wide d=2.6
%shoes d=1.8
%two
kai: Did he like them?
yuna: He cried.
%close kai
kai: Really?
%close yuna
yuna: He's good. [pause] He's very good.
%two
kai: How much was that?
yuna: Two weeks.
kai: Two weeks of what?
%push yuna
yuna: Of me, baby.
@sfx taxi
!x2 enter at=1.9,1.6,-2.4
%far d=3.2
@beat 1.4
!x2 exit
%close kai
kai: You know he's paid for that.
%close yuna
yuna: I'm loud. I'm not stupid. He says my name like he's been waiting all day to say it. My dad did it for free, and he only ever said it when something was broken. [she rubs her feet] So. I'd rather pay.
%behind d=4
@beat 1.6
@end
@done

== c04 | Lockers
@time 20.6 autumn cloudy
@go square | Meet Alex at the square
@cut square alex form=face
!alex pose=pockets
!kai pose=stand
%wide d=2
%two
alex: We're out.
kai: It's Thursday.
%close alex
alex: I know what day it is. I've got a thing with my nan, I can't go. There's a guy in Ikebukuro, by the lockers. Black cap.
%close kai
kai: You want me to go.
%over kai alex
alex: I don't want you to. I'm just saying I can't.
@end
alex>: dont say hello to him. he hates that
@time 22 autumn cloudy
@go lockers | Ikebukuro station. Find the man by the lockers
@around lockers 0 who=x4,x2,coin,x3 form=watch | Which one is he?
!x4 pose=smoke item=cig
!x2 pose=stand read=1 item=leaflets
!coin pose=pockets
!x3 pose=tie
@spot -1.75,0.3 r=1.6 | The man with the newspaper
@sfx paper
@beat 0.6
@spot 2.5,0.75 r=1.5 | The one who is tying a shoe
@sfx paper
@beat 0.6
@spot 1.45,0.42 r=1.5 final | The one who isn't waiting for anything
@cut lockers x4,x2,coin,x3 form=watch
!x4 pose=smoke item=cig
!x2 read=1 item=leaflets
!x3 pose=tie
!coin pose=pockets
%close coin d=1.4
coin: Keep walking.
kai: I was told...
coin: Walk past me. Look at your phone. Go to the end, buy a drink, come back.
@end
@aroundend
@go lockervend | Walk past him. Go to the end and buy a drink
@use lockervend | Buy a drink
@sfx vend
@go lockers | Go back
@cut lockers coin form=side
!coin pose=lean look=table
!kai pose=stand look=table
%wide d=2.6
%two
coin: Who sent you?
kai: Alex.
coin: Don't know him.
kai: He said you'd say that.
coin: Then he's an idiot, and now there's two of you. What do you want?
%close kai
kai: Blue.
%close coin
coin: Where's your money? Don't show me. Did I say show me? In your hand. Fold it. Look at the timetable.
!cop1 enter at=-2.2,2.4,1.5
!cop2 enter at=-2.9,2.5,1.5
%far d=3
@beat 1.2
%push kai d=2
@beat 1
!coin pose=stand laugh=1 touch=kai:shoulder:30
%two
coin: Smile. We were at school together. How's your mother?
kai: She's... she's fine.
coin: Tell her I said hi.
!cop1 exit
!cop2 exit
%far d=2
@beat 1
!coin pose=lean mood=off
%close coin
coin: Two one four. It's in your pocket.
%close kai
kai: When did you...
!coin exit
%wide d=2
@beat 1
@end
@locker lockers 214 | Find locker 214
@cut lockers form=solo
!kai pose=stand at=0.2,0.62,3.14
%on locker r=0.75 d=3
@beat 1.4
!kai item=foil
%hands kai d=2.4
@beat 1
@end
kai>alex: theres one missing
alex>: theres always one missing. thats his tip
@go ikecar | Leave the station
@cut ikecar form=solo
!kai pose=stand
%wide d=2.6
@sfx window
@beat 1
@end
@cut carike jun form=car h=22.4
!jun pose=car item=egg
!kai pose=car
%two
jun: You did that badly.
kai: Did what?
%close jun
jun: You looked at the policemen. Everyone else looks at their phones. [chews] They've overcooked this. You could sole a shoe with it. What do you do?
kai: What do you mean?
jun: For work.
kai: Nothing. At the moment.
%two
jun: Alex used to do doors for me. Three, four a night. You ring, you hand it over, you go. You don't talk. He talked.
%close kai
kai: What do I get?
%close jun
jun: You never pay for your own.
%hands jun d=1.6
%close kai
kai: I only do it at weekends.
%close jun
jun: Sure. [starts the engine] Friday, then.
%two d=2
@sfx engine
@beat 1
@end
@done

== c05 | Three Doors
@time 19.4 autumn clear
jun>: ebisu, second floor. then the house by the river. then the tall building
jun>: ring. hand it over. go
@give bag1
@tour deliv1,deliv2,deliv3 | Three doors, three envelopes
@at deliv1
@sfx bell
@cut deliv1 salary form=face
!salary enter pose=stand
!kai pose=stand item=envelope
%over kai salary
salary: You're late.
kai: Sorry.
!kai pass=salary item=envelope
%hands kai salary d=3
%close salary d=1.2
!salary item=note
%close salary
salary: My wife's back at nine. [counts the notes, his hands aren't steady] What do you tell them at home? About what you do?
%close kai
kai: I don't tell them.
%over kai salary
salary: I tell mine I've got a bad back.
%detail d=2.4
@sfx child
%close salary
salary: Just the parcel man, sweetheart.
!salary exit
%wide d=2.6
@sfx softdoor
@beat 1.4
@end
@at deliv2
@sfx bell
@cut deliv2 akari form=face
!akari enter pose=stand
!kai pose=stand item=envelope
%over kai akari
akari: [quiet] [whispers] Quiet, please. She's only just gone off.
%detail d=2.2
%close akari
akari: You're very young. What's your name?
%close kai
kai: I'm not supposed to say.
%push akari
akari: No. Of course not. [she doesn't take the envelope yet] It's only... you're the first person I've spoken to since Sunday.
%close kai d=2
@beat 0.8
kai: It's Kai.
%close akari
!kai pass=akari item=envelope on=Mind
akari: Kai. That's nice. [takes it] Mind the step on the way out, Kai. The bulb's gone. I keep meaning to.
%hands akari d=1.6
!akari exit
%wide d=2.6
@sfx door
@beat 1
@end
@at deliv3
@around landing 2 | The thirty first floor
@spot bell | Ring
@sfx bell
@beat 1.6
@spot papers | Look at the newspapers
@cut landing form=solo
!kai pose=stand at=0.4,-0.1,3.14
%on parcels r=1.0 d=2.2
%on papers r=0.9 d=2.6
@end
@spot bell final | Ring again
@sfx bell
@beat 1.8
@cut landing neighbour form=face ajar=1
!neighbour pose=stand at=0.72,1.02,3.14
!kai pose=stand at=0.35,-0.1,0.3
%two kai neighbour
neighbour: He's away, I think.
kai: Since when?
%close neighbour
neighbour: I don't know him. We say good morning in the lift. [pause] I did think there was a smell. But I thought it was the drains.
%on number r=1.1 d=2.8
@beat 1.6
%two kai neighbour
neighbour: He'll be travelling.
!neighbour exit
@prop ajar 0
@sfx shutdoor
%wide d=2
@prop light 0
@sfx click
%wide d=2.6
@beat 1.6
@end
@aroundend
@tourend
@take bag1
@go ropcar | Go to the black car, Roppongi
@cut carrop jun form=car h=23.4
!jun pose=car
!kai pose=car
%two
kai: The last one didn't open.
jun: Then leave it.
kai: I think he's dead.
@loop indicator
%push jun d=3
@beat 1.6
@loop indicator off
jun: How many newspapers?
%close kai
kai: Eleven.
%close jun
jun: [quietly] Shit. [pause] There's a phone box by the bridge. Ring them, say the number of the flat, and hang up. Don't use yours.
%two
kai: You're not going to...
%close jun
!jun pass=kai item=foil on=end
jun: I'm not going to what? He was thirty four. He always said thank you. [starts the engine] Here. That's for today.
%hands jun d=3.4
@beat 1
@end
@use phonebox | Ring them from the phone box by the bridge
@cut phonebox form=solo
!kai pose=call at=0,-0.35,3.14 item=receiver
%far d=3
@beat 1.6
%behind d=3
@beat 1.6
@end
@black 1
@cut kflat form=bed s=autumn cal=Friday:1
!kai pose=lying at=-1.12,-0.9,1.57,0.15
%still cal d=1.8
@prop cal Sunday:3
@sfx click
%still cal d=1.8
@prop cal Wednesday:6
@sfx click
%still cal d=2.4
%top d=3
@beat 1.4
@end
@done

== c06 | Day Three
@time 4.6 autumn cloudy
@fx sick 0.5
@go floristout | The night florist, before she closes
@cut floristout mio form=face
!mio pose=stand
!kai pose=arms at=0.1,4.2,3.14
%far d=3
@sfx shutter
%over mio kai
mio: I told you not to come back.
%close kai
kai: It's been three days.
%close mio
mio: Come here. In the light.
!kai at=-0.15,0.95,2.9 pose=stand
!mio touch=kai:cheek
%two d=2.6
@beat 1
%close kai d=2.4
@beat 0.8
%close mio
mio: You look like shit.
%close kai
kai: Thanks.
%close mio
mio: No. That's good. That's what it looks like. [lets go of him] I walk home. You can come along, if you don't talk much.
@end
@join mio
@walk dawnwalk | Walk beside her
@beat 6
@there
@leave mio
@fx sick 0.25
@time 5.5 autumn cloudy
@loop market
@cut warm2 mio form=side
!mio pose=lean item=can
!kai pose=lean item=can
%far d=3.4
@beat 1
%two
mio: What does it do, for you?
kai: Nothing. That's what it does.
%close mio d=2
@beat 1
%push kai
kai: There's somebody who comments. In my head. I pour a glass of water, and he goes, you're spilling it. I say something, and he goes, nobody asked you. He isn't loud. It's like a radio in the next flat. And then you take that stuff, and it goes off. And you notice it's been on the whole time. All your life.
%close mio
mio: Whose voice is it?
%close kai
kai: Mine.
%push mio
mio: It's never your own.
%hands kai d=1.8
%close kai
kai: My dad's. [pause] He wasn't even shouting. He was going through my homework. I was about nine. He just kept putting his finger on things.
@sfx forklift
%two d=2.6
@beat 1.2
%push mio
mio: With me it was being cold. In summer as well. My mum was ill for years, and we had to be quiet, so I used to sit under the table by the little heater. And when she'd died nobody ever thought of putting it on again. I didn't say anything. I thought they'd notice.
%close kai
kai: And then?
%close mio
mio: And then I was eighteen, and somebody at a party gave me something, and I got warm. From the inside. I sat on a stranger's kitchen floor, and I thought: oh. So that's what people go home for.
%behind d=3
@beat 1.6
%two
kai: Why did you stop?
%push mio
mio: I lived with a girl called Saki. I came home one night, and she was in the bath, and I brushed my teeth. I told her about my day. [very even] I brushed my teeth for quite a long time.
%hands kai mio d=3
@beat 1.6
%two
mio: I'm going to tell you something now, and you're not going to like it. I'm not a reason.
kai: What do you mean?
%close mio
mio: If you stop for me, you'll start again because of me. So don't. Don't make me into something.
%two
kai: All right.
mio: You're going to, though.
kai: Probably.
%close mio d=2.2
!mio laugh=1
@beat 0.8
!mio item=pen hands=kai
@set ink1
%hands6 kai mio d=3.4
@beat 1.6
@end
@loop market off
@fx sick 0
@done

== c07 | Nan
@time 18.2 autumn cloudy
alex>: nan wants to feed you. its not a question
alex>: {loc fumi}
@go fumi | Fumi's house, Shimokitazawa
@cut fumi alex,fumi form=table
!fumi pose=kneel
!alex pose=tailor
!kai pose=stand
%wide d=2.4
%close fumi
fumi: Shoes! Shoes off, and wash your hands, both of you. Who's this? He's got no colour.
%two alex fumi
alex: This is Kai, Nan. I told you about Kai.
%close fumi
fumi: You did not. You tell me nothing. [to Kai] He tells me nothing. Sit. Do you like stew? It doesn't matter, it's stew.
!kai pose=kneel
%wide d=2.4
%close fumi
fumi: Peter, pass your friend the rice.
%close alex d=1.6
@beat 0.9
!alex pass=kai item=rice
%hands alex kai d=2.8
%two alex fumi
alex: There you go, mate.
fumi: Did you lock the truck?
alex: Yeah, Nan. It's locked.
%close fumi
fumi: Good boy. They're terrible round here. [to Kai] He leaves it open. One day he'll come out, and there'll be nothing there. [she looks at Alex, confused, for just a breath] You need a haircut, Alexander.
%push fumi
%close alex
alex: I know, Nan.
%wide d=2
@beat 1
@end
@black 1
@time 20.6 autumn cloudy d=0
@cut fumiroom alex form=curb
!alex pose=curb
!kai pose=curb
%wide d=2.8
%two
kai: Who's Peter?
alex: My dad.
kai: Where is he?
%close alex
alex: Portugal. With a woman called Debbie. He sends a card. [pause] I used to say, I'm not Peter, Nan, I'm Alex. And every time she'd find out all over again that he's gone. I did that to her about ten times before I got it. So now I'm Peter in the evenings.
%close kai
kai: What's in the tin?
%close alex
alex: The roof. She's saving up for the roof. It's been leaking since I was twelve.
!alex item=foil
%hands alex d=2.4
%two
kai: Not today.
alex: Ooh. [grins] What's her name?
kai: It's not that.
alex: It's always that.
%close alex d=2.4
@beat 1.2
%behind d=2.6
%close kai
kai: What if she falls? When you're up there with your headphones on?
%push alex d=3.4
@beat 2.2
alex: I think about that every single night. She's got nobody else, Kai. If I'm not there, there's nobody.
%close kai
kai: Then why do you?
%close alex
alex: Because there's nobody else.
@sfx nanlaugh
%close alex d=2.6
@beat 1.2
%two
alex: Do you want to hear something? It's not finished. It's never finished.
!alex item=phone
@music song
%hands alex d=2.6
%behind d=4
@beat 2
%close kai d=4
@beat 3
%close alex d=4
@beat 3
@music off
@beat 1
%two
kai: Why does it stop?
alex: I don't know what comes after that bit.
@end
@done

== c08 | Eleven
@time 20.9 autumn clear
mio>: are you busy
mio>: i want to show you something. you have to be not busy
@walk roofdoor | Mio's building, by the harbour
@there
@cut miolift form=solo
!kai pose=stand
%from 0,1.55,1.2 to=0,1.5,-0.3 fov=40 d=4
@beat 1.6
%hands6 kai d=2.4
%close kai d=2.6
@beat 1.2
@end
@fx love 0.4
@cut roof mio form=ledge
!mio pose=ledge
!kai pose=ledge
%behind d=5
@beat 2
%two
mio: Are you scared of heights?
kai: Not of heights. Of edges.
%close mio
mio: That's the same.
%close kai
kai: No. The height doesn't want anything from you.
%push mio d=2.4
@beat 0.8
%from -0.4,1.45,0.7 to=-19,-4.6,262 fov=8 d=9
mio: See the station down there? The little one. There's a train at twelve minutes past five. The first one. All the lights are on, and there's nobody in it. I see it every morning when I come home. It goes to the sea.
%two
kai: Have you ever been on it?
!mio look=first
%close mio
mio: I've got an aunt there. She's got a guest house. She writes to me at New Year: the room's still free. [pause] I always think, when I get to a hundred.
%two
kai: How many have you got?
!mio hands=kai look=kai
%over kai mio
mio: Fifty four. [holds up her hand, then takes his] And you've got eleven. Eleven's the worst. At eleven I bit through a towel. And you're just sitting here. You're doing so well.
%close kai d=1.6
? Tell her
%push kai
kai: Mio, I...
%close mio
mio: What?
%close mio d=2.6
@beat 1
%close kai
kai: Nothing. It's cold.
@set nottold
? Say nothing
%two d=2.6
@beat 1.8
?end
%behind d=2.6
%two
mio: I don't normally do this.
kai: Sit on roofs?
%over kai mio
mio: Believe people.
@music warm
!mio kiss=kai
%behind d=6
@beat 3
%close kai d=3.4
@beat 2
%lamps d=4
@sfx train
@beat 2
@end
@music off
@fx love 0
@done
`;
