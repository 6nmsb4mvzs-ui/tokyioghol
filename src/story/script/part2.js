// The story, part 2: EVERY DAY. The format is described in ../parse.js.
export default String.raw`
== c10 | Row C, Seat 14 | dress:hina/concert
@time 15 autumn cloudy
@black 1.6
@cut police ara form=tablechairs n=2
!kai pose=desk
!ara pose=desk
%on cup r=0.7 d=2.4
%hands kai d=2.4
@sfx click
%over ara kai
ara: You're smiling.
%push kai d=3
@beat 1
kai: Am I? [pause] That's the bit where I always stop. When I tell it to myself.
%on recorder r=0.62 d=2.4
@end
@time 14.85 autumn clear
@fx sick 0.12
@cut kflat form=bed s=autumn shut=1 cal=Tuesday:26
!kai pose=lying at=-1.12,-0.9,1.57,0.15
%top d=3.4
@beat 1.6
@sfx phonebuzz
%close kai d=2.4
@beat 1
hina>: you know what day it is right
@sfx phonebuzz
%still cal d=2.4
hina>: 4 o clock. you PROMISED
hina>: row c seat 14. i put my jumper on it so nobody sits there
%top d=2.4
!kai pose=sitdown
@beat 1.6
@end
@fx sick 0.3
@mark hallbench
@go pinball | Get up. It's four o'clock at the school hall in Seijō
@cut pinball auntie form=side
!auntie pose=sit item=mandarin at=0.1,0,0.1,0.42
!kai pose=stand at=-0.45,1.15,2.75
%wide d=2.8
%hands auntie d=2.2
%close auntie
auntie: There you are. You're pale, love. Are you eating?
%over auntie kai
kai: Have you got any?
%close auntie
auntie: I've got mandarins. [looks up the street and down it] And I've got the other.
%two
kai: How much?
auntie: For you, the same as yesterday. You were here yesterday, weren't you?
%close kai
kai: No.
%close auntie
auntie: And the day before. I remember it, because you said that was the last time, and I said, that's right, love, you look after yourself. [puts a mandarin in his hand, and something under it] Take that too. That's vitamin C.
!auntie pass=kai item=mandarin
%hands auntie kai d=3
@beat 0.6
%two
kai: Doesn't it bother you?
auntie: What, dear?
kai: This.
%push auntie d=2.8
@beat 1.4
auntie: My husband drank for forty years. I put his dinner on the table, and his bottle next to it. Nobody ever asked whether that bothered me. [cheerful] Off you go now. You'll be late for whatever it is.
%behind d=2.6
@end
@fx sick 0
@time 15.66 autumn clear d=0
@fx down 0.22
@go hallbench | Go to the school hall in Seijō
@time 17.6 autumn clear d=0
@cut hallbench hina form=bench
!hina pose=bench at=0.42,0,-0.1,0.45
!kai pose=stand at=-0.9,1.6,2.6
%far d=3.4
@beat 1.2
%close hina
hina: It's finished.
%over hina kai
kai: I know. I'm sorry. The train...
%close hina
hina: There was nothing wrong with the trains. I looked. I looked at four, and at ten past, and at twenty past.
!kai pose=bench at=-0.42,0,0.15,0.45
%two d=2
@beat 1
kai: How was it?
hina: I got lost in the second part. I kept looking at the seat.
@sfx bus
%far d=3
@beat 1.4
%over kai hina
hina: Your eyes are weird.
%close kai
kai: I'm tired.
%close hina
hina: You talk like Grandpa, when he was on the morphine.
%two
kai: Hina...
hina: I'm fourteen. I'm not six.
%close hina d=2.4
@beat 1
%two
hina: Mum lays the table for you. Every night. Last week Dad said she could stop doing that. And she said yes. And then she got the plate out.
%close kai
kai: Don't tell them you've seen me.
%close hina
hina: I don't have to. They never ask. They just stop talking when I come in, and then I know it was about you. [pause] Do you want to hear it? What I played? It's only four minutes.
%close kai
kai: Yes. Yes, of course I do.
!hina pose=stand at=0.75,0.75,-1.35
@prop case 1
%wide d=2.6
@sfx case
@beat 0.8
!hina violin=1
%close hina d=2.4
@beat 0.8
@music violin
%two d=6
@beat 5
%hands4 hina d=6
@beat 5
%on lamp r=2.6 d=4
@prop lamp 1
@sfx click
@beat 3
%close kai d=8
@beat 3
!kai eyes=shut
@beat 1.2
!kai eyes=off
@beat 1.6
%behind hina d=7
@beat 6
!kai pose=sleepchair eyes=shut
%close hina d=7
@beat 6
%close kai d=7
@beat 6
%two d=8
@beat 7
@music off
!hina look=kai violin=0
%close hina d=4
@beat 3
!hina pose=stand at=0.35,0.62,-2.5
%hands hina d=2.4
@beat 1.2
!hina pass=kai item=scarf lay=1
%two d=4.4
@beat 3
@set scarf
!hina exit item=none
%wide d=4
@beat 2.6
%close kai d=4
@sfx bark
@beat 2.6
@prop hall 0
@sfx click
%far d=4
@beat 2.6
@end
@black 1.4
@time 21.33 autumn clear d=0
@cut hallbench form=bench nohina=1
!kai pose=sleepchair eyes=shut at=-0.42,0,0.15,0.45
%far d=3
@beat 1.4
!kai pose=bench eyes=off
%close kai d=3
@beat 1.4
!kai hands0=1
%hands kai d=3
@beat 1
@end
hina>: got the bus. its ok
@wear scarf
@done

== c11 | The Sum
@time 17.1 autumn cloudy
jun>: akasaka. the bar with the gold door. hes asking for you
jun>: wear something clean
@go bar | Go to the bar in Akasaka
@cut bar kurose,jun form=tablechairs
!kurose pose=stand at=0.55,-0.62,-0.2 item=spoon look=orchid
!jun pose=pockets at=-1.9,1.5,0.9 look=shoes
!kai pose=stand at=-1.2,0.9,1.9
%wide d=3
%on orchid r=0.7 d=2.6
%close kurose
kurose: Sit down, please. Kai, isn't it? I've heard that you're polite. That's become rare.
!kurose pose=sit at=1.0,0,-1.47,0.44 item=exbook
!kai pose=sit at=-1.0,0,1.47,0.44
%two kai kurose
kai: Jun said you wanted to talk to me.
%close kurose
kurose: I want to show you something. [opens a school exercise book, turns it round so that Kai can read it] This is what you've delivered. And this is what you've taken.
!kurose item=none
%on book r=0.6 d=3
%push kai d=2.4
@beat 0.8
%two kai kurose
kai: Jun said I'd never have to pay for my own.
%close kurose
kurose: Jun likes to be liked. [mildly] Jun?
%close jun
jun: I said one a day.
%close kurose
kurose: He said one a day.
@loop drip
%wide d=3.4
@beat 1.6
%over kai kurose
kurose: I don't threaten people. I find it embarrassing. I'd just like you to see the sum. Most people have never seen theirs.
%close kai
kai: I can work it off.
%close kurose
kurose: By ringing at doors? You'd be thirty. [pause] You've got friends on the square.
%two kai kurose
kai: No.
kurose: You haven't got any friends?
kai: I'm not selling to them.
kurose: They're buying already. From somebody who puts God knows what in it and doesn't know their names. You'd know their names.
%close kai
kai: No.
!kurose item=exbook
%hands kurose d=2.2
%push kurose
kurose: You think I'm the reason. That's all right. Everyone who sits there thinks so, there has to be somebody. But you were like this when you came in here, Kai. I've never made anyone lonely. I couldn't afford the advertising.
!kai look=window
%close kai d=3
@beat 1.6
%close kurose
kurose: Jun will give you a bag. You don't need to decide anything. Just keep it in your pocket for a week.
@loop drip off
@end
@time 18.4 autumn rain d=0
@cut caraka jun form=car h=18.4 rain=1 v=0.6
@loop rainroof
!jun pose=car
!kai pose=car
%two
jun: You could have said thank you and gone out backwards. He likes that.
kai: Why do you do this?
%close jun
jun: I was a cook. Six years. I had my own station. Then I hurt my back, and the doctor gave me something for it. [shrugs] And then he stopped giving it to me.
%over kai jun
kai: Are you still on it?
%close jun
jun: [as if it were a stupid question] It's Wednesday.
@prop drive 0
%two d=2.4
@beat 1
!jun look=radio
%close jun
!jun pass=kai item=envelope on=Put
jun: Too much oil. [quietly] My mum thinks I'm in logistics. And I am. When you think about it. [green] Put it in the inside pocket. Not the jacket. People leave jackets.
%hands jun d=3
%two d=2
@beat 1
@loop rainroof off
@end
@done

== c12 | Sixty
@time 11.2 autumn clear
mio>: day 60!!!!
mio>: we are going to be normal today. all day. i made a list
@fx love 0.25
@go clothes | Meet Mio in front of the second-hand shop, Harajuku
@cut clothes mio form=face
!mio pose=hip
!kai pose=stand
%wide d=1.8
!mio laugh=1 hug=kai
%two d=2.6
@beat 1.4
@end
@join mio
@tour thrift,booth2,flea min=1 next=van | Mio's list
@at thrift
@leave mio
@dress mio coat
@prop coat 0
@cut thrift mio form=face coat=0
!mio pose=hip at=-0.32,-1.2,0.9
!kai pose=stand at=0.55,0.05,-2.6
%wide d=2.6
%close mio
mio: Say something.
%close kai
kai: It's very... green.
%from -0.72,1.6,1.75 to=0.1,1.22,-0.6 fov=40
mio: It's a coat for a person who lives by the sea and shouts at the ferry.
kai: Do you shout?
!mio pose=pockets
%hands mio d=1.6
%close mio
mio: I've never had a ferry. [she puts her keys in the inside pocket, and they clatter somewhere down by her knee] There's a hole in it. Brilliant. It's got a cellar.
!mio pose=stand at=-0.32,-1.25,3.1 look=mirror
%behind mio d=3
@beat 1.6
%close mio
mio: Do you ever think that everybody else got told something? On some day when we were ill?
%from -0.72,1.6,1.75 to=0.1,1.22,-0.6 fov=40
kai: Told what?
%push mio
mio: How you do it. Saturdays.
%close
@end
@join mio
@set coat
@at booth2
@leave mio
@dress mio coat
@cut booth2 mio form=side
!mio pose=stand item=none
!kai pose=stand
@sfx shutter
%selfie d=1.5
@beat 0.9
!mio touch=kai:shoulder laugh=1
@sfx shutter
%selfie d=1.5
@beat 0.9
!mio kiss=kai
@sfx shutter
%selfie d=1.5
@beat 0.9
!mio pose=peace
!kai pose=stand look=detail
@sfx shutter
%selfie d=2
@beat 1.4
%two
mio: What were you thinking of, there?
%close kai
kai: That it's going too quickly.
%close mio
mio: It's four pictures, Kai.
%behind d=2.4
@end
@join mio
@at flea
@leave mio
@dress mio coat
@cut flea mio,x4 form=side
!x4 pose=pockets at=0.5,-1.25,-0.2
!mio pose=stand at=0.35,0.32,-2.9
!kai pose=stand at=-0.4,0.36,2.8
%wide d=2.6
%on kettle r=0.7 d=2.4
%two kai mio
mio: No.
kai: Why not?
%close mio
mio: Because you buy a kettle when you've got a kitchen.
%close kai
kai: Then we'll need one.
@prop kettle 0
!mio item=redkettle
%hands mio d=2.6
%push mio d=2.6
!mio look=x4
@beat 1.6
mio: You're not allowed to just say things like that.
@set kettle
%two kai mio d=2
@end
@join mio
@tourend
@leave mio
@fx love 0.1
@time 18 autumn clear
@dress mio coat
@cut van tomoe,mio,x4 form=van
!tomoe pose=work item=ladle
!mio pose=stand
!x4 pose=stand
%far d=3.4
@beat 1.2
%two kai mio
mio: That's Tomoe. I help here on Saturdays. Tomoe! This is him.
%close tomoe
tomoe: Is it. Hold that. [gives him a pot] Not like that. It's hot.
!kai item=box
%two kai tomoe d=1.6
%close mio
mio: He's got seventeen days!
%push tomoe d=3
@beat 1.6
tomoe: Has he. That's wonderful. Mio, love, we need more bowls out of the van.
!mio exit
%hands tomoe d=2.4
@beat 0.8
%two kai tomoe
tomoe: I was a nurse for thirty one years. Do you think I can't see it?
kai: Are you going to tell her?
%close tomoe
tomoe: No. You are.
%close kai
kai: I'm going to stop before she notices.
%close tomoe
tomoe: That's a good plan. That was my son's plan as well.
%hands tomoe d=2.4
@beat 1
%two kai tomoe
tomoe: She won't leave you because you're using. I hope you know that. She'd leave because you let her count for you.
%close kai
kai: And if she doesn't leave?
%close tomoe d=2.4
@beat 0.8
tomoe: Then God help the pair of you.
!mio enter item=box at=0.9,0.6,-2.2
!mio laugh=1
%wide d=4
@beat 2
@end
@fx love 0
@done

== c13 | Booth 40
@time 22.8 autumn clear
moth>: Hello Kai. Are you awake? I can't sleep. I have the driving test tomorrow at 8. Kind regards Takumi
@go netfront | Meet Moth outside the net café, Shinjuku
@cut netfront moth form=face
!moth pose=pockets
!kai pose=stand
%wide d=2.6
%two d=1.6
!moth laugh=1
@beat 1
@end
@join moth
@go grating | Walk with him
@cut grating moth form=side
!moth pose=crouch
!kai pose=stand
%wide d=3
@beat 1.6
%low d=2.4
@beat 1
@end
@join moth
@walk warmwall | Walk on with Moth
@beat 1
@there
@leave moth
@cut warmwall moth form=side
!moth pose=lean
!kai pose=lean
%two
moth: This is a good one. But only until half past four. Then the baker comes out to smoke, and he feels he has to say something, and then he's sad about it.
kai: How many have you got?
!moth item=notebook
%hands moth d=2.2
%close moth
!moth pass=kai item=notebook on=You
moth: Forty one. [hands him the notebook] You can have a look. It's in order of how warm they are.
!kai item=notebook read=1
%detail kai d=3
@beat 1.2
%two
kai: How long have you been awake?
moth: Since Thursday. I lie down, and then I go through the signs. I know all the signs, Kai. I know some that aren't in the book.
%close kai
kai: You'll pass.
%push moth
moth: My father says that there are people who pass things, and people who practise. [he thinks about it] He didn't mean it badly. He was fixing the sink.
@end
@join moth
@walk redlight | Go back with him
@beat 1
@there
@leave moth
@cut redlight moth form=side
!moth pose=stand
!kai pose=stand
%far d=3.4
@beat 1.6
%two
moth: I wanted to ask you something. You can say no.
kai: What?
%close moth
moth: Yuna said that you've got a bag now.
%over moth kai
kai: Not for you.
%two
moth: Why not for me?
kai: Because you don't do that.
moth: I did, that Friday. With all of you.
kai: That was different.
%push moth
moth: I don't want to feel nice. I only want to sleep until six. [carefully] I'd like to be awake tomorrow, once. For one whole day. I think then I could do it.
%close kai d=1.8
? Give it to him
@set gavemoth
%push kai d=2.6
@beat 1.4
? Don't
%close moth
moth: That's all right. Thank you for being honest. [puts his notebook away, turns up his collar] Then I'll ask the man at the lockers. He's there until two, isn't he?
%close kai
kai: Moth. Wait.
%push kai d=3
@beat 1.8
?end
!kai pass=moth item=foil
%hands kai d=3.4
@beat 0.8
%two
moth: How much is it?
kai: Nothing. Forget it.
%close moth
moth: No, please. My father says you shouldn't take things for nothing.
!moth pass=kai item=coins
%hands moth kai d=3.4
@sfx coins
@beat 1.6
@end
@black 1
@time 0.05 autumn clear d=1
@cut booth moth form=booth
!moth pose=stand
!kai pose=stand
%wide d=2.6
!moth pose=sitdown
%shoes d=3.6
@beat 1.6
%close kai
kai: What are you going to do? When you've got it?
!moth pose=knees
%close moth
moth: Drive at night. Long distance. There's nobody on the road then, and the lights are on anyway. [sits down on the mat, arms round his knees] And when my father rings I can say, I'm in Nagoya. And it'll be true.
%over moth kai
kai: What do you tell him now?
%close moth
moth: That I'm in Nagoya.
!kai laugh=1
%two d=2
@beat 0.8
!moth laugh=1
%close moth
moth: I'm frightened that I won't wake up in time. The alarm on this phone is very quiet.
%over moth kai
kai: I'll wake you. I'll come by at six.
%two
moth: You don't have to do that.
kai: I'll be up anyway.
moth: Do you promise?
kai: Yes.
%close moth
moth: Good. [breathes out] Then I don't need to set it.
@prop curtain 1
%wide d=2.4
moth: Good night, Kai.
%close kai
kai: Night.
%shoes d=3
@beat 1.2
@end
@black 1
@time 1.5 autumn clear d=1
@around kflat 1 s=winter cal=Monday:16 | The flat
@spot phone | Set the alarm for 5:30
@sfx tick
@beat 0.8
@aroundend
@cut kflat form=bed s=winter cal=Monday:16 dark=1
!kai pose=lying at=-1.12,-0.9,1.57,0.15
%close kai d=3.4
@beat 2.2
!kai pose=sitdown
%wide d=3
@beat 1.6
%on jacket2 r=1.62 az=158 el=6 fov=34 d=2.6 lamp=1.1
@beat 1
@end
@black 1
@prop phone 1
@cut kflat form=solo s=winter cal=Monday:16 dark=1
!kai pose=lying at=-1.12,-0.9,1.57,0.15 eyes=shut
@prop phone 1
%still phone r=0.95 fov=36 d=30
@beat 3
@sfx msg
@prop phone lit
@beat 2.4
@prop phone 1
@beat 4
@prop dawn 0.5
@beat 3
@sfx alarm
@prop phone ring
@beat 4.6
@sfx alarm
@beat 5
@prop phone 1
@beat 2
@prop dawn 1
@sfx alarm
@prop phone ring
@beat 4.6
@prop phone 1
@prop beam 1
@beat 4
@end
@done

== c14 | Noon
@time 12.68 winter clear
@cut kflat form=bed s=winter cal=Monday:16 beam=1
!kai pose=lying at=-1.12,-0.9,1.57,0.15 eyes=shut
%close kai d=3
@beat 1.6
!kai eyes=off
@beat 3
%on phone r=0.7 d=2
@beat 0.8
!kai pose=sitdown
%close kai d=1.6
@end
@wear socks
@fx fear 0.8
@run netcafe | Run
@fx fear 0.3
@cut netfront cop1,x4 form=standsit
!cop1 pose=pockets at=-0.6,-0.1,0.9
!x4 pose=arms at=0.4,-0.15,-0.9
!kai pose=stand at=-0.2,2.6,3.14
%far d=3.4
@beat 2
%close kai d=3
@beat 1.6
@end
@cut booth ara form=booth gone=1
@prop curtain 1
!ara pose=stand at=-0.75,1.05,0.9
!kai pose=stand at=0.35,1.35,3.0
@sfx typing
%wide d=3
@beat 1.6
@sfx crisps
%shoes d=5
@beat 3
@end
@cut netcafe clerk2 form=counter
!clerk2 pose=work item=wetcloth
!kai pose=stand
%over kai clerk2
clerk2: He'd paid until twelve. [he keeps wiping the same bit of the counter] I only knocked because of the time.
%close kai d=2
@end
@cut booth ara form=booth
@prop curtain 1
!ara pose=stand at=-0.75,1.05,0.9
!kai pose=stand at=0.35,1.35,3.0
%on sleeve r=1.3 fov=36 d=4.4
@beat 2.4
%two
ara: Did you know him?
!ara item=notebook
%hands ara d=2
%close kai
kai: Yes.
%close ara
ara: What was his name? It only says Moth in here.
%close kai
kai: Takumi.
%over kai ara
ara: Takumi what?
%shoes d=2.6
@beat 0.8
%push kai
kai: I don't know. [it's the first time he's noticed] I never asked.
%two
ara: How long did you know him?
kai: Since October.
%close ara
ara: Was he on something?
%close kai
kai: No.
%close ara
ara: He was on something last night.
@sfx crisps
%close kai d=2.4
@beat 1
%close ara
ara: Do you know where he got it?
? From me
@set saidme
%push kai d=5
@mute kai 2.6
@beat 1.4
? I don't know
%close kai
kai: I don't know.
?end
%push ara d=4
@beat 2.6
!ara item=none
%two
!ara pass=kai item=note
ara: If you think of anything. [gives him a card] You're not wearing any shoes, son.
%from 0.05,0.4,0.42 to=0.36,0.04,1.12 fov=38 d=4
@beat 2.4
@end
moth>: It's working. Thank you. See you at 6
@wear own
@fx fear 0
@done

== c15 | Nine Chairs | dress:alex/black,yuna/black,mio/black,tomoe/black
@time 14.6 winter snow
mio>: its at three. ill be at the gate. you dont have to say anything
@wear black
@go templegate | The temple in Shiba Park
@cut temple endo,alex,yuna,mio,tomoe form=row
!alex pose=sit
!yuna pose=sit
!mio pose=sit
!tomoe pose=sit
!kai pose=sit
!endo pose=stand
%far d=4
@beat 1.6
%close endo
endo: Endo. I'm his father. Thank you for coming. Endo. Thank you. [he bows to every one of them, all the way down, even to Kai] You're his colleagues.
!endo pose=bow
%two endo kai d=2.6
@beat 1.2
!endo pose=stand
%row d=3.4
@beat 1.6
%close yuna
yuna: [very gently] Yes. We are.
%close endo
endo: He always said that it was a good company. [he takes a folded paper out of his pocket] The police gave me his things. There's a list here. I don't understand it. It's places. With temperatures.
!endo item=letter
%hands endo d=2
%close alex d=2.6
!alex cry=1
@beat 1
!endo look=kai
%close endo
endo: Were you his friend?
%close kai
kai: Yes.
%over kai endo
endo: What is that, this list?
? Tell him
%close kai
kai: It's... places where it's warm. Where you can sit, at night. He found them. He wrote them down so that other people could use them.
? Say that you don't know
%close kai d=2.4
@beat 1.4
%close mio d=1.6
@beat 0.6
%close kai
kai: It's... places where it's warm. Where you can sit, at night. He found them. He wrote them down so that other people could use them.
?end
%push endo d=5
@beat 3.4
endo: Was he cold?
%far d=3.4
@beat 1.6
%close endo
endo: We've got a spare room. There's a radiator in it. [as if somebody had to check it] It works.
%behind d=3.4
@beat 1.4
@end
@time 16 winter snow d=0
@cut templegate alex,yuna,mio form=ring
!alex pose=smoke item=cig
!yuna pose=smoke item=cig
!mio pose=arms
%wide d=3
%close alex
alex: I want to know who.
%close yuna
yuna: What for?
%close alex
alex: What do you mean, what for? He didn't know anyone. He couldn't buy a coffee without saying sorry. Somebody went and gave him that.
%two mio alex
mio: Alex.
%push alex
alex: Somebody looked at Moth, at MOTH, and thought, yeah, there's a customer. I want to see his face. That's all. I want to see what a face like that looks like.
%ring d=5
@beat 3.4
%close yuna
yuna: You were with him on Sunday, baby. Weren't you?
%close kai
kai: For a bit.
%close alex
alex: Did he say anything?
!mio hands=kai
%push kai d=5
@beat 3
kai: He said something about the lockers.
%close alex
alex: The guy with the cap?
%close kai
kai: I don't know. Maybe.
%close alex d=3
!alex item=none
@beat 1.8
!alex hug=kai
%close alex
alex: Right. Okay. [hugs him with one arm] Thanks, mate.
%close kai d=3
@beat 1.6
@end
@wear own
@done

== c16 | Eighty One | dress:mio/coat
@time 18.6 winter snow
@fx low 0.35
@around kflat 2 s=winter cal=Thursday:19 dark=1 | You're alone
@spot tap | The tap
@loop tap
@beat 1.6
@loop tap off
@spot plant | The plant
@beat 1.4
@spot window | The window
@cut kflat form=window
!kai pose=stand at=0.7,-1.15,3.14
%behind d=4
@beat 3
@end
@spot jacket2 | Your jacket
@sfx cloth
@beat 1.2
@spot 1.75,0.4 final | Go into the bathroom
@beat 0.6
@aroundend
@black 1.4
@cut bath form=solo dark=1
@prop light 0
!kai pose=slump2 at=-0.4,0.4,1.3
@loop drip
%still basin r=1.1 d=4
@beat 2.6
@sfx keys
@beat 1
@sfx door
@beat 0.8
mio~: Kai? It's only me. I've got leeks. I thought, somebody has to cook something.
@sfx steps
@beat 1
@end
@cut bath mio form=face
!kai pose=slump2 at=-0.4,0.4,1.3
!mio pose=stand at=0.95,0.75,-2.2
%close mio
mio: Why are you sitting in the...
%push mio d=6
@prop light 1
@beat 4.6
%close kai
kai: It's only today. Because of...
%close mio
mio: How long?
%close kai
kai: Because of today. I couldn't...
%close mio
mio: How long, Kai?
%still tap r=0.6 d=3
@beat 1.8
%close kai
kai: It never stopped.
!mio pose=bench at=-0.17,-0.4,1.0,0.52
%two d=3
@beat 1.6
%close mio
mio: Say it in days.
%close kai
kai: I can't.
%push mio
mio: I wrote it on you. Every time I saw you I got my pen out and I held your hand still, and you looked at me, and you let me write it.
%close kai
kai: You were so happy.
%close mio
mio: Don't.
%two
kai: I didn't want to...
%close mio
mio: Don't you dare make that into a present.
@sfx bathup
%wide d=3.6
@beat 2
%close mio
mio: This is where I go. I know this bit. You take your bag, and you don't look round. I've said that to other girls. I've held their coats for them.
%close kai
kai: Then go.
%two d=3
@beat 1.8
!mio cry=1
%push mio
mio: He put his shoes outside. [her voice stays quite calm, and the tears just run] So neatly. I've been looking at those shoes all day. I shut my eyes, and there they are. I can't go home with them, Kai. There's nobody there.
!kai pose=sitdown
%two d=3.4
@beat 1.8
%close mio
mio: Is there any left?
%close kai
kai: No.
%close mio
mio: Don't lie to me now. I can't take another one.
%push kai
kai: No. Mio, no. Please. Not you. You've got eighty one.
%close mio
mio: And in ten minutes you'll be asleep, and I'll be sitting next to you with eighty one. What am I meant to do with it? It doesn't hold me. It's a number.
? Close your hand
!mio pass=kai item=palm shut=1
%hands mio kai d=6
@beat 4.4
? Say nothing
!mio pass=kai item=palm
%hands mio kai d=3
@beat 1.6
?end
!mio pose=bench
%close kai
kai: You said that I'm not a reason.
%push mio
mio: You aren't. [quietly] I'm just so tired of being the one who's cold.
@loop drip off
@loop tap
@prop tap 1
@prop ink 1
@set mioff
@set inkoff
%still basin r=0.62 fov=36 d=9
@beat 7.6
@loop tap off
@end
@black 1
@cut kflat form=solo s=winter leeks=1 dark=1 cal=Thursday:19
!kai exit now=1
%still leeks r=0.9 d=7
@beat 5
@end
@fx low 0
@done
`;
