// The friends one can write to in free time, and what comes of it. Three kinds of pieces:
//   == id | the first message | who:.. after:.. before:.. from:.. to:..    a chat. The title is what
//      Kai writes; first:1: the other one begins. ended:1: only after the story; need: only after that
//      chat; again:1: can be had again. A choice here is a message he sends. @meet: they send a place.
//   == m.. | title | dress:..      what happens there; @with: they come along for a while
//   == w.. | name                  what somebody says on the way, by what is going on
export default String.raw`
== alexbass | what are you doing | who:alex after:c02 before:c13 from:10 to:27
alex>: lying on the floor with the bass on my stomach
alex>: you can feel the low e in your kidneys. its basically medical
? are you any good yet
alex>: no
alex>: but its REALLY loud
? should i be worried
alex>: nan just asked the same thing through the door
?end
alex>: im starving actually. r u about
? always
alex>: theres a bun stall in yanaka that stays open. the man there hates me
alex>: {loc yanakafood}
@meet malex1
? not tonight
alex>: fair. more for me
?end

== alexplant | gary | who:alex first:1 after:c03 before:c13 from:9 to:26
alex>: how is gary
? who is gary
alex>: THE PLANT kai
alex>: you live together
? hes lost a leaf
alex>: which one
kai>alex: the left one
alex>: he had plans for that leaf
?end
alex>: my cousin rang. i told him youre basically a gardener
alex>: talk to him a bit. not about yourself or hell die

== alexagain | you around | who:alex after:c04 before:c13 from:9 to:27 again:1 need:alexbass
alex>: im under the big screen. come and be bored with me
alex>: {loc square}
@meet halex

== alexwinter | are you still going there at night | who:alex after:c16 before:c21 from:14 to:27
alex>: where
kai>alex: the lockers
alex>: every night
alex>: its boring mostly. people looking for their keys
? go home alex
alex>: in a bit
alex>: somebody knows. somebody always knows
? whats the photo for
alex>: so they have to look at him
alex>: nobody looked at him when he was stood there
?end
alex>: ill find out who it was. dont worry about it
alex>: you just look after yourself yeah

== yunaup | are you up | who:yuna after:c03 before:c13 from:20 to:29
yuna>: baby its me. i dont go down
yuna>: im holding a hot can of corn soup against my face. its like being kissed by someone with a job
? where are you
yuna>: kabukicho. the machine w the broken light
yuna>: {loc vend1}
yuna>: bring your ears i have SO much to say
@meet myuna1
? drink it before it gets cold
yuna>: youre not my mum
yuna>: (i am drinking it)
?end

== yunadress | cherries | who:yuna first:1 after:c04 before:c13 from:14 to:21
yuna>: emergency
yuna>: the black one or the one w the little cherries
? cherries
yuna>: correct. you may live
yuna>: alex said black. alex is dead to me
? black
yuna>: ok so you hate joy
?end
yuna>: its for nothing btw. i just wanted somebody to look at it w me

== yunaagain | what are you doing | who:yuna after:c05 before:c13 from:13 to:27 again:1 need:yunaup
yuna>: looking at things i cant afford. its free
yuna>: {loc shopstreet}
@meet hyuna

== yunawinter | how are you | who:yuna after:c16 before:c19 from:11 to:27
yuna>: fine!!
yuna>: ok not fine
yuna>: i keep a seat for him. at the square. i put my bag on it and then i remember
? me too
yuna>: i know baby
? do you want company
yuna>: not today. today im being very busy and important
yuna>: but ask me again ok. people stop asking
?end
yuna>: are you eating
kai>yuna: yes
yuna>: liar. so am i (lying)

== mothup | are you awake | who:moth after:c02 before:c13 from:21 to:28
moth>: Hello Kai. Yes. Kind regards Takumi
moth>: That was quick of me. I was holding the phone already
? where are you
moth>: Behind the drinks machine at the fish market. It hums in A
moth>: {loc warm2}
moth>: You can have the left side. It is the warmer one
@meet mmoth1
? what are you learning
moth>: The signs. There is one with a deer on it
moth>: It doesn't mean that there is a deer. It means that you should be ready for one
moth>: I like that one
?end

== mothagain | cant sleep | who:moth after:c03 before:c13 from:22 to:28 again:1 need:mothup
moth>: Me neither. Would you like to not sleep together? I mean at the same time
moth>: I am at the long wall. It keeps the sun until two
moth>: {loc warm3}
@meet hmoth

== mothlate | i looked up the one with the deer | who:moth after:c15 from:0 to:24
kai>moth: you were right. there wasnt one

== mothlate2 | you forgot one | who:moth after:c15 from:22 to:29 need:mothlate
kai>moth: the wall by the canal. its warm till three
kai>moth: i put it on the list for you. 43

== mioflower | what are you doing | who:mio after:c08 before:c12 from:21 to:28
mio>: taking the thorns off forty roses
mio>: a man is going to say sorry with them. forty is a LOT of sorry
? what did he do
mio>: he wanted the card to say "for everything"
mio>: so everything i suppose
? are your hands ok
mio>: no
mio>: nobody ever asks that. they ask if the roses are
?end
mio>: ive got a break in a minute. you could walk past by accident
? i never do anything by accident
mio>: then on purpose. but look surprised
mio>: {loc floristout}
@meet mmio1
? im in bed
mio>: good. stay there. sleep is free
?end

== hinaschool | how was school | who:hina after:c02 before:c10 from:15 to:22
hina>: who is this
kai>hina: kai
hina>: i know its kai. i was being cold
? is it working
hina>: a bit. is it
? whats for dinner
hina>: chestnuts. AGAIN. she thinks youll smell it from wherever you are
?end
hina>: im practising the hard bit. its only hard because of my 4th finger
hina>: its called the ring finger but i think its just shy
hina>: 26 nov. 4 o clock. im not saying it again (i will say it again)

== hinapark | are you busy | who:hina after:c29 before:c34 from:12 to:20
hina>: im practising
hina>: so yes
hina>: so no. come to the park. mum says no ice cream before dinner and you dont have a mum there
? its the same mum
hina>: exactly. shell forgive you quicker
? which park
hina>: the only one kai. the one where you fell off the duck
?end
hina>: {loc seijopark}
@meet mhina1

== momcook | what did you cook | who:mom after:c29 from:10 to:22
mom>: Only something small. Soup, rice, the fish, the beans, and the other fish.
mom>: Why? Are you hungry? Where are you?
? a bit
mom>: I will put it in boxes. Your father says he can drive it over. He is already looking for the key.
? no. i just wanted to ask
mom>: Oh.
mom>: That is nice. You can ask me that every day.
?end

== miohello | hello | who:mio after:c30 before:c34 from:9 to:19
mio>: hello. who is this
? its kai. we met on a bench
mio>: oh yes. brown eyes. bit quiet
? im calling about the raincoat
mio>: its not for sale. i look like a duckling and ive made my peace with it
?end
mio>: im asking you one question every day until i know you
mio>: todays is: what do you do on a wednesday. normal people have a wednesday
? ill show you
mio>: id have to meet you for that
mio>: {loc parkbench}
@meet mmio2
? washing
mio>: thats so good. tell me about it. leave nothing out
?end

== mioagain | are you hungry | who:mio after:c30 before:c34 from:9 to:21 again:1 need:miohello
mio>: always. its my new thing
mio>: im at the photo booth. i went in on my own. i look like a passport
mio>: {loc shopstreet}
@meet hmio

== nenemaths | fractions | who:nene first:1 after:c30 from:14 to:21
nene>: whats 3/8 of 96
? 36
nene>: ok thats what i had
nene>: i just wanted to see if youre stupid
? 42
nene>: NO
nene>: oh my god. how are you alive
?end
nene>: im second in maths. sora is first. sora has a FRINGE
nene>: tomoe says i can be first or i can be nice and its up to me
kai>nene: what did you decide
nene>: first

== tomoehands | do you need hands | who:tomoe after:c30 before:c34 from:9 to:20
tomoe>: I have got hands. I need somebody who can carry.
tomoe>: Forty litres of soup and one bad knee. The knee is mine.
? on my way
tomoe>: Eat before you come. No. Eat here.
tomoe>: {loc van}
@meet mtomoe1
? another day
tomoe>: Another day then. It will still be soup.
?end

== alexafter | nine times | who:alex first:1 ended:1 from:8 to:23
alex>: tomoe rang me
alex>: i dont know what to write. ive written it nine times
? you dont have to write anything
alex>: i know. this is the tenth
? she heard it. the bit that comes after
alex>: ?
kai>alex: with her eyes shut. she said thats him. thats how he laughs
alex>: ok
alex>: im just going outside for a minute
?end
alex>: im back in town since sunday
alex>: im not saying were anything. im saying ill be at the shrine w some tea
alex>: {loc yanaka}
@meet malex2

== alexwalk | do you want to get some food | who:alex ended:1 need:alexafter from:10 to:26
alex>: where
kai>alex: anywhere
alex>: ok. i know a man who hates me
alex>: {loc yanakafood}
@meet malex3

== alexagain2 | you around | who:alex ended:1 again:1 need:alexwalk from:9 to:26
alex>: yeah. just finished. my fingers smell of strings
alex>: {loc square}
@meet halex

== yunaafter | hows the bread | who:yuna ended:1 from:8 to:23
yuna>: the bread is FAT and so am i and i have never been so loved
yuna>: kai
yuna>: tomoe told me. i was in the flour room. i sat down in it
? im ok
yuna>: no youre not and thats allowed
? im not ok
yuna>: i know baby
?end
yuna>: theres a coach. im on it. im not asking
yuna>: {loc coachbox}
@meet myuna2

== yunaagain2 | when are you coming again | who:yuna ended:1 again:1 need:yunaafter from:9 to:23
yuna>: im HERE. they gave me the weekend. i didnt even ask, they said yuna youve got flour in your eyebrows, go away
yuna>: {loc shopstreet}
@meet hyuna

== hinaafter | row c | till:16 who:hina first:1 ended:1 from:9 to:14
hina>: you dont have to answer this
hina>: its the school hall again. only the small concert
hina>: row c seat 14. if its empty its empty. i wont look
? ill be there
hina>: ok
hina>: i will look
? i dont know if i can
hina>: ok
hina>: ill put my jumper on it anyway
?end
hina>: im on the bench outside until it starts. so if you happen to be early
hina>: {loc hallbench}
@meet mhina2

== hinaagain | are you done with school | who:hina after:c29 again:1 need:hinaany from:13 to:20
hina>: since ten minutes ago. ive been free my whole life
hina>: {loc seijopark}
@meet hhina

== neneafter | did you get your results | who:nene ended:1 from:13 to:20
nene>: maybe
nene>: im at the van. im not telling you in writing
nene>: {loc van}
@meet mnene

== tomoeafter | is there any soup left | who:tomoe ended:1 from:9 to:21
tomoe>: There is always soup.
tomoe>: You do not have to talk. You do not have to wash up either, but you will, I know you.
tomoe>: {loc van}
@meet mtomoe2

== dadafter | 18:12 | who:father first:1 ended:1 from:14 to:19
father>: Your mother has made too much again.
father>: I have checked the connection. There is a train at 18:12. You would get a seat.
? ill come
father>: Good. I will leave the light on. Because of the step.
father>: {loc seijo}
@meet mdad
? not today
father>: That is quite all right. The light is on anyway.
?end

== miolate | i did the washing | who:mio ended:1 from:8 to:23
kai>mio: the socks were good

== miolate2 | the 5:12 left on time | who:mio ended:1 need:miolate from:5 to:10
kai>mio: there was nobody in it

== miolate3 | i like pears | who:mio ended:1 need:miolate2 from:8 to:24
kai>mio: in case that was one of the questions

== malex1 | The bun stall
@cut yanakafood alex,stall form=side
!stall pose=work
!alex pose=stand item=bean
!kai pose=pockets
%far d=2.4
%two
alex: I got you one. Then I ate it. So I got you another one, and this is that one. Nearly.
%close kai
kai: There's a bite out of it.
%close alex
alex: That's quality control.
!alex pass=kai item=bean on=control
%hands alex kai d=2.4
%two
alex: The bloke over there thinks I'm simple. First time I came here, I wanted to tell him it was delicious. Only I got two words mixed up, and I told him he was.
%close kai
kai: What did he say?
%close alex
alex: Nothing. [laughs] He gave me extra.
%two
@beat 1
? How's your nan?
kai: How's your nan?
%close alex
alex: She's good. She's mad as a box of frogs, but she's good. She put the remote in the fridge yesterday, and then she told me off for it. [pause] It was nice, though. Cold. I sort of saw her point.
? Do you ever sleep?
kai: Do you ever sleep?
%close alex
alex: Not so you'd notice. I lie down, and I start hearing bass lines. It's like having a really talented neighbour. [pause] You?
%close kai
kai: Mine's not talented.
?end
%push alex
alex: You're all right, you know. I never know if you know that.
%close kai
kai: You're only saying that because you ate my dinner.
%close alex
!alex laugh=1
alex: Yeah. That as well.
%far d=3
@beat 1.6
@end
? Walk a bit with him
@with alex
? Say goodbye
@bye alex
?end

== myuna1 | Corn soup
@cut vend1 yuna form=side
!yuna pose=lean item=can
!kai pose=stand
%far d=2.4
%two
yuna: Don't sit down, it's disgusting down there. Lean. Leaning's classy.
!kai pose=lean
%close yuna
yuna: So there's this girl at work. Runa. With an R. And there's a customer who's been writing to her for a month. Proper letters, with a stamp. And tonight she opens the new one, and it says, dear Yuna. With a Y. [laughs] I've been jealous of those letters for four weeks, and they were mine!
%close kai
kai: What does he write?
%close yuna
yuna: That he likes how I laugh when I think nobody's listening. [pause] Which is stupid, because I've never once thought that.
%two
? Are you going to write back?
kai: Are you going to write back?
%close yuna
yuna: And say what? Dear sir, thank you for your letter, I'm a completely different person? [sniffs] I kept the stamp. It's got a heron on it.
? What did Runa say?
kai: What did Runa say?
%close yuna
yuna: She cried. And then she asked me what he looks like. And then we both remembered what he looks like, and it was fine.
?end
%push yuna
yuna: Here. Have the rest. There's always three bits of corn left at the bottom that won't come out. I think about them a lot.
!yuna pass=kai item=can
%hands yuna kai d=2.4
%close kai
kai: You have to turn it while you drink.
%close yuna
yuna: Since when do you know things?
%close kai
kai: I've had a lot of soup out of machines.
%two
yuna: [softly] Yeah. Me too, baby.
%far d=3
@beat 1.6
@end
? Walk a bit with her
@with yuna
? Say goodbye
@bye yuna
?end

== mmoth1 | It hums in A
@cut warm2 moth form=side
!moth pose=curb at=0.4,0.16,-0.25
!kai pose=stand at=-0.55,0.95,2.6
%far d=2.6
%two
moth: Good evening. Please, sit down. I've warmed that bit for you.
%close kai
kai: You didn't have to do that.
%close moth
moth: It happens by itself.
!kai pose=curb at=-0.4,0.16,0.3
%two d=2
@beat 1
%close moth
moth: Can I ask you one? You don't have to know it. A round blue sign, with a white arrow that goes down to the left.
? Keep left
kai: Keep left.
%close moth
moth: Yes! You'd be a good driver, Kai. You're never in a hurry.
? No idea
kai: No idea.
%close moth
moth: Keep left. [kindly] Most people don't know it. They just do it, because everybody else does.
?end
%push moth
moth: There's one I like best. It's a white one, with a thin black line through it. It means that everything that wasn't allowed is over now. [pause] It doesn't say what comes instead. Only that it's over.
%close kai
kai: That's a good sign.
%close moth
moth: You don't see it very often. [he thinks about it] You have to have driven a long way first.
%behind d=3
@beat 1.4
%two
moth: My father would like you. You let people finish.
%far d=3
@beat 2
@end
? Walk a bit with him
@with moth
? Say goodbye
@bye moth
?end

== mmio1 | By accident
@cut floristout mio form=side
!mio pose=arms at=0.42,0.1,-0.5
!kai pose=stand at=-0.55,0.5,1.3
%far d=2.2
%two
mio: What a coincidence.
%close kai
kai: I was just passing.
%close mio
mio: You live forty minutes away.
%close kai
kai: I pass very slowly.
%close mio
!mio laugh=1
mio: That's the worst one yet. Come here, I'll show you something. That's what you get for walking.
!mio item=bouquet
%hands mio d=2.4
mio: What's that?
%two
kai: A yellow one.
%close mio
mio: That's a ranunculus. It's got about a hundred petals, and they feel like paper. And when it's finished it doesn't go brown. It just lets go. All at once. You come back from the till, and there's a bald stalk and a mess. [pause] It's the only one in there with any manners.
? What would I be?
kai: What would I be?
%push mio
mio: You? [she looks at him properly] You'd be the bucket.
%close kai
kai: The bucket.
%close mio
mio: They'd all be dead without the bucket, Kai.
? Which one are you?
kai: Which one are you?
%push mio
mio: I'm the one who takes the thorns off. [pause] No. Ask me in April. Everyone's something in April.
?end
!mio item=none
%two
mio: Show me your hand. It's rubbing off. [she goes over the number again] There. Now it counts.
%close kai d=3
@beat 1.6
kai: Mio.
%close mio
mio: Hm?
%close kai
kai: Nothing. It tickles.
%far d=3
@beat 1.6
@end
@bye mio

== mhina1 | The duck
@cut seijopark hina form=bench
!hina pose=bench item=icecream
!kai pose=stand at=-1.0,0.9,2.2
%far d=2.4
%two
hina: You're late.
%close kai
kai: I'm four minutes early.
%close hina
hina: I've been here for ten, so you're late.
!kai pose=bench at=-0.36,0,0.2,0.45
%two d=1.6
hina: They've taken the duck away. Somebody complained. A kid fell off it.
%close kai
kai: I fell off it.
%close hina
hina: That was eleven years ago. They take their time.
%close kai
kai: I had four stitches.
%close hina
hina: You had two. You tell everybody four.
%two d=1.4
%push hina
hina: I told everyone at school you were in Canada. I'd looked things up and everything. [pause] And now you're back, and I can't get out of it. Lea wants to know if you've seen a bear.
? Tell her yes
kai: Tell her yes. One. At a petrol station.
%close hina
hina: What was it doing?
%close kai
kai: Waiting. Like everybody else.
!hina laugh=1
%close hina d=1.4
@beat 1
? Tell her the truth
kai: You could just tell her.
%close hina
hina: That my brother was six stops away? [quietly] That's worse than Canada.
%close kai
kai: Yes. [pause] I know it is.
?end
%two
kai: Can I have a bit of that?
%close hina
hina: No. [she gives him the ice cream] Don't bite it. You always bite it.
!hina pass=kai item=icecream
%hands hina kai d=2.4
%far d=3
@beat 2
@end
@set hinaany
? Walk a bit with her
@with hina
? Say goodbye
@bye hina
?end

== mmio2 | Wednesday | dress:mio/june
@cut parkbench mio form=bench
!mio pose=bench
!kai pose=bench
%far d=3
@beat 1
%two
mio: So this is Wednesday.
%close kai
kai: This is it.
%close mio
mio: What happens now?
%close kai
kai: Nothing. That's the whole idea.
%behind d=3.4
@beat 2.4
%close mio
mio: It's quite long, isn't it?
%two
kai: You get used to it. I did my washing this morning. It takes forty minutes. I sat there and watched all of it.
%close mio
mio: Was it good?
%close kai
kai: The socks were good.
!mio laugh=1
%close mio d=1.6
@beat 1
%two
? What's tomorrow's question?
kai: What's the next question?
%close mio
mio: Whether you like me. [quickly] No. It's whether you like pears. The other one's for August.
? Can I ask one too?
kai: Can I ask one as well?
%close mio
mio: One.
%close kai
kai: What did you want to be? When you were little?
%close mio
mio: Taller. Then a vet. And then just warm. [pause] One out of three. And that's only because it's July.
?end
%behind d=2.6
@beat 1.6
%push mio
mio: Kai? I'm bored. I'm actually bored. Do you know how long it is since I was bored?
%close kai
kai: Is that good?
%close mio
mio: It's wonderful. Don't do anything.
%far d=5
@beat 3.4
@end
? Walk a bit with her
@with mio
? Say goodbye
@bye mio
?end

== mtomoe1 | Forty litres | dress:jun/cook
@cut van tomoe,jun form=van
!tomoe pose=work item=ladle
!jun pose=arms
!kai pose=stand
%far d=2.4
%two tomoe kai
kai: Where do you want it?
%close tomoe
tomoe: Where it was. I only wanted to see if you'd come.
%close jun
jun: She does that. She had me move a fridge.
%two tomoe jun
tomoe: And you were back the next day.
jun: To see where you'd put it.
%push jun
jun: I put ginger in today. Someone cried. A big bloke, with a dog. He said it tasted of somewhere. [shrugs] Six years in a kitchen, and nobody ever cried. Apart from me.
? How's your back?
kai: How's your back?
%close jun
jun: It's there. [pause] Eleven days. I'm not telling anyone. Eleven.
%close tomoe
tomoe: I heard that.
%close jun
jun: You weren't meant to.
? Does your mum still think it's logistics?
kai: Does your mum still think you're in logistics?
%close jun
jun: I told her I'm a cook. She said, again?
?end
%close tomoe
tomoe: Sit down and eat, the pair of you. You look like the before picture.
%far d=3
@beat 2
@end

== malex2 | Three teas | dress:alex/home
@cut yanaka alex form=curb
!alex pose=curb item=cup
!kai pose=stand at=-1.0,1.2,2.4
%far d=3
@beat 1
%close alex
alex: It's hot this time. I checked. I burnt my tongue checking.
!kai pose=curb at=-0.31,0,0.12,0.16
%two d=2
!alex pass=kai item=cup
%hands alex kai d=2.4
%close kai
kai: Thanks.
%behind d=3
@beat 2.4
%close alex
alex: I'm not going to ask.
%close kai
kai: Okay.
%two
alex: I'll just sit here and not ask. I've got really good at it. We had an hour every day where nobody was allowed to say anything. With the goats. [pause] The goats were rubbish at it.
%close kai d=3.4
@beat 2.4
kai: I counted for her. Out loud. [pause] I got to eleven.
%close alex d=3
@beat 1.6
alex: [very quietly] They say that, up there. That eleven's the worst.
%two d=3
@beat 1.6
%close alex
alex: Come on. Drink that.
? How's your nan?
kai: How's your nan?
%close alex
alex: She's got a boyfriend. [pause] I'm serious. He's ninety one. He thinks she's his wife, and she thinks he's Grandad. They hold hands at breakfast. [his voice wobbles] It's the only relationship I know that's working.
? Are we friends?
kai: Are we friends?
%close alex
alex: I don't know, mate. I've got to look at it for a bit. [pause] I brought two cups, though. I only noticed when I was pouring.
?end
%push alex
alex: I'm here till the tea's gone. And I drink really slowly these days.
%behind d=5
@beat 4
@end

== malex3 | Extra | dress:alex/home
@cut yanakafood alex,stall form=side
!stall pose=work
!alex pose=stand item=bean
!kai pose=pockets
%far d=2.4
%two
alex: He's given me extra. He looked at me, and he looked at my face, and he gave me extra. I must look terrible.
%close kai
kai: You look better.
%close alex
alex: I look like a farmer. I've got arms now. Feel that. No, don't, it's weird.
%two
alex: I've started in that instrument shop. Strings, mostly. Other people's. [pause] There's a lad who comes in, he's about our age, and he can't play a note. He just wants to hold one for a bit. So I let him.
? Are you still writing?
kai: Are you still writing?
%close alex
alex: I've got a drummer now. She's sixty. She used to do weddings. I'm terrified of her.
? Do you miss it?
kai: Do you miss it?
%push alex
alex: Every day, about four. Then I have a sandwich. [pause] It isn't the same. But it's a sandwich.
?end
%close kai
kai: Can I have the other half of that?
%close alex
alex: There it is. That's the only reason you ever ring me.
!alex pass=kai item=bean
%hands alex kai d=2.4
%far d=3
@beat 1.6
@end
? Walk a bit with him
@with alex
? Say goodbye
@bye alex
?end

== myuna2 | One day | dress:yuna/go
@cut coachbox yuna form=face
!yuna pose=stand item=paperbag
!kai pose=stand
%far d=2.6
%two
yuna: Don't say anything. I've got bread.
!yuna pass=kai item=paperbag on=bread
%hands yuna kai d=2.4
%close yuna
yuna: Four hours with that on my lap. The whole coach was in love with me.
%close kai
kai: It's still warm.
%close yuna
yuna: That's me. That's not the bread.
%two
@beat 1.2
%push yuna
yuna: I'm still angry with you. I had a look, on the way here. It's still there. [pause] It's just moved over a bit. There's room for other things on the seat now.
%close kai
kai: I've got your envelope.
%close yuna
yuna: It isn't Friday.
%close kai
kai: It will be.
%close yuna d=2
yuna: [her voice breaks] You idiot. You absolute idiot. Come here.
!yuna hug=kai
%two d=4
@beat 3
!yuna hug=none
%two
? Do they know? At the bakery?
kai: Do they know? At the bakery?
%close yuna
yuna: I told the old woman on the second day. All of it. I thought, get it over with. And she listened to the whole thing, and then she said, and can you do plaits? [laughs] Plaits! I can do plaits with my eyes shut.
? Are you sleeping?
kai: Are you sleeping?
%close yuna
yuna: Like a cat. From noon, with the curtains open. I like it when there's light on me and it isn't pink.
?end
%two
yuna: Right. I've got one day. You're going to show me something nice. And if you tell me you don't know anything nice, I'm getting straight back on that coach.
%far d=2.6
@beat 1
@end
? Show her something nice
@with yuna
? Say goodbye
@bye yuna
?end

== mhina2 | Early | dress:hina/concert
@cut hallbench hina form=bench
!hina pose=bench
!kai pose=stand at=-1.0,0.9,2.2
%far d=2.6
%two
hina: You're early.
%close kai
kai: I came yesterday as well. To see how long it takes.
%close hina d=1.4
hina: That's the weirdest nice thing anyone's ever done.
!kai pose=bench at=-0.36,0,0.2,0.45
%two d=1.6
%push hina
hina: I feel sick. I always feel sick. I do this thing where I think about the worst thing that could happen. And then I think, well, that's happened. [pause] It helps a bit. Is that horrible?
%close kai
kai: No. I do that too.
? What are you playing?
kai: What are you playing?
%close hina
hina: The same one. All four minutes. I've got a score to settle with it.
? I'll stay awake
kai: I'll stay awake.
%close hina
hina: You'd better. These shoes have got a heel. I can throw them quite far.
?end
%far d=2.6
@beat 1
@end
@black 1.6
@music violin
@beat 9
@music off
@hour 17
@cut hallbench hina form=bench
!hina pose=bench
!kai pose=bench
%two d=1.6
hina: Well?
%close kai
kai: You didn't get lost.
%push hina
hina: I did. In the second part. [a small smile] I just kept going, and it turned out that it was the right way.
%far d=4
@beat 3
@end
@set hinaany

== mnene | First
@cut van nene,tomoe form=van
!nene pose=stand item=letter
!tomoe pose=work item=teatowel
!kai pose=stand
%far d=2.2
%close nene
nene: First. [she holds the paper up to his face] First! Sora cried. I'd like to say that I felt bad.
%close tomoe
tomoe: And did you?
%close nene
nene: For about a minute. I lent her my rubber.
%close kai
kai: That's brilliant, Nene.
%push nene
nene: I know. [pause] They gave me a key. At the home. My own one, for my own door. [very casually] You can lock it from the inside.
%close kai d=2.4
@beat 1.2
? Can I see it?
kai: Can I see it?
%close nene
nene: It's only a key. [she shows him anyway] I put a cat on it. So I don't lose it.
? I've brought you something
kai: I've brought you something.
!kai item=mandarin
%close nene
nene: Is that a mandarin? [sighs] You're so weird. You can't solve everything with mandarins. [pause] Give it here.
!kai pass=nene item=mandarin on=here
%hands kai nene d=2.2
?end
%close tomoe
tomoe: Sit down, first in maths. There's soup.
%far d=3
@beat 2
@end

== mtomoe2 | Soup | dress:jun/cook
@cut van tomoe,jun form=van
!tomoe pose=work item=teatowel
!jun pose=arms
!kai pose=stand
%far d=3
%close jun
jun: I'm not saying anything. I've made the one with ginger.
%close tomoe
tomoe: Come round here. [quietly] No, there. Where I can see you.
%two tomoe kai d=2.4
@beat 1.6
%close kai
kai: Does it stop?
%push tomoe
tomoe: No. [pause] It gets a chair. At first it's standing in the middle of the room, and you can't get past it. And one day it's sitting down. It's still there. But you can reach the kettle.
%close kai
kai: How long did that take?
%close tomoe
tomoe: With Daichi? I'll tell you when I've finished. [pause] I put the kettle on this morning, though.
? That's her tea towel
kai: That's her tea towel.
%close jun
jun: Nobody's using it. [pause] We just move it, when we need the hook.
? Say nothing
%far d=3
@beat 1.6
%close jun
jun: There's seconds.
?end
%two tomoe kai
tomoe: Same time tomorrow?
%close kai d=3
@beat 1.2
kai: Not tomorrow. [pause] Saturday.
%close tomoe
tomoe: Saturday. That's a good day.
%far d=4
@beat 3
@end

== mdad | The step
@cut seijo father form=face
!father pose=stand
!kai pose=stand
%far d=2.6
%two
father: You found it.
%close kai
kai: I grew up here, Dad.
%close father
father: Yes. [pause] I meant the step.
%two
@beat 1
%push father
father: I don't look at the railway's page any more. In the evenings. It leaves one with a surprising amount of time. I've started on the crossword. [pause] There's always one missing.
%close kai
kai: You could ask me.
%close father
father: Seven letters. To carry on.
? Persist
kai: Persist.
%close father
father: That fits. [he counts it on his fingers, and looks up] That fits.
? Proceed
kai: Proceed.
%close father
father: I had that. It doesn't go with the tomato. [pause] That was a joke. There is a tomato, in nine down.
?end
%push father
father: That was right, by the way. Coming. [pause] I'm saying it out loud now. I practise in the car.
%close kai
kai: It's going well.
%two
father: Come in. The rice is getting cold. She's pretending not to be at the window.
%far d=3.4
@beat 2.4
@end
@black 1.8
@hour +2
@beat 1.6

== halex | hi | form:solo pose:pockets
@greet alex
== hyuna | hi | form:solo pose:lean
@greet yuna
== hmoth | hi | form:side pose:lean
@greet moth
== hmio | hi | form:solo pose:pockets dress:mio/june
@greet mio
== hhina | hi | form:bench pose:bench dress:hina/june2
@greet hina

== walex_hi | Alex
alex: There he is. I was about to give up on you. I wasn't, actually. I've got nowhere to be.
alex: You walk like somebody who's late for nothing. I like it.
== walex_walk | Alex
alex: I've got this theory that everybody in this city's on the way to the same party, and nobody wants to admit they haven't got the address.
alex: If I ever get famous, you're not allowed to say you knew me. You've got to go, who? And really mean it.
alex: My shoelace has been undone since Shinjuku. I'm seeing how far it gets.
== walex_night | Alex
alex: Listen to that. It's never quiet here. It's only ever the quiet bit before the loud bit.
== walex_rain | Alex
alex: Brilliant. And I'd only just washed this hair. In March.
== walex_car | Alex
alex: Do you want me to do the music, or do you want to be wrong?
== walex_crash | Alex
alex: Whoa! Okay! I'm alive! Are you alive?
== walex_bye | Alex
alex: Right. I'm off. Text me when you're home. I mean it. I'll only lie there.

== wyuna_hi | Yuna
yuna: You came! Look at you. You've combed it. Don't lie, you've combed it.
yuna: There's my favourite face. Turn round. Yeah. Still my favourite.
== wyuna_walk | Yuna
yuna: Slower, baby. I've been on my feet since three.
yuna: See that window? The one with the lamp? I've decided that I live there. I've got a piano, and a really stupid dog.
yuna: People look at me like I'm the weather. Like they want to know if it's going to get worse.
== wyuna_night | Yuna
yuna: I love this hour. Everybody who's still out is out on purpose.
== wyuna_rain | Yuna
yuna: If my lashes come off, you look at the sky, and you don't say one word.
== wyuna_car | Yuna
yuna: I get sick in the back, and I get sick in the front, so drive nicely and tell me something nice.
== wyuna_crash | Yuna
yuna: Are you mad? Are you actually MAD?
== wyuna_bye | Yuna
yuna: Come here. Okay. Now go. Before I get emotional and have to do my face again.

== wmoth_hi | Moth
moth: Hello. You really came. I'd already thought of something to say in case you didn't.
== wmoth_walk | Moth
moth: That one means no stopping. [pause] But we're not cars. So I think it's all right.
moth: If you walk behind a bus, it's warm for about eleven seconds. I've counted it.
== wmoth_night | Moth
moth: I like it when the lights change, and there's nobody there. They do it anyway.
== wmoth_rain | Moth
moth: There's a dry way. It's longer. You go from roof to roof. I can show you.
== wmoth_car | Moth
moth: You looked in the mirror. That's very good. Most people forget the second time.
== wmoth_crash | Moth
moth: Oh. [pause] You have to put the triangle out now.
== wmoth_bye | Moth
moth: Thank you. That was a good one. I'll write it down.

== wmio_hi | Mio
mio: You're smiling already. I haven't even said anything.
== wmio_walk | Mio
mio: Wait. Stop. Smell that. That's somebody's dinner. We're walking through somebody's dinner.
mio: I keep looking at people's shopping. He's got one leek. Who's the leek for?
== wmio_night | Mio
mio: When I worked nights I thought that everybody else was asleep. They weren't. They were all just lying there.
== wmio_rain | Mio
mio: Don't run. You get just as wet, and you look worried.
== wmio_car | Mio
mio: You drive the way you talk. With really long gaps.
== wmio_crash | Mio
mio: Kai! [pause] I'm fine. I'm fine. Is it fine?
== wmio_bye | Mio
mio: Go on, then. I'm going to stand here until you turn round. You always turn round.

== whina_hi | Hina
hina: You've got a leaf on you. No. Other side. Leave it, it suits you.
== whina_walk | Hina
hina: Mum thinks we talk about you all the time. We mostly talk about the dishwasher.
hina: You've got long legs, and you're using them against me.
== whina_night | Hina
hina: I'm not allowed to be out this late. You're a bad influence. [pause] That was a joke. You can laugh.
== whina_rain | Hina
hina: If my violin gets wet, you're buying me a new one. They cost about as much as a car.
== whina_car | Hina
hina: Dad brakes like that too. You're turning into him. Don't tell him I said that, he'd be really happy.
== whina_crash | Hina
hina: KAI! Mum is going to kill you. And then me!
== whina_bye | Hina
hina: Text me when you're home. Say something boring. I like the boring ones.
== gone_alex | he has gone home
alex>: ok im off. cant feel my feet
alex>: you owe me something with sugar on
== late_alex | sorry about before. are you still around
alex>: im always still around
== cant_alex | cant make it. sorry
alex>: all good. ill just stand here looking mysterious
== gone_yuna | she has gone home
yuna>: baby i waited and then i waited in a different pose and now im going
yuna>: not angry. a bit angry
== late_yuna | sorry about before. are you still around
yuna>: ok but im choosing where we walk
== cant_yuna | cant make it. sorry
yuna>: rude. forgiven. rude
== gone_moth | he has gone
moth>: I am going now, the wall is cold. It wasn't your fault, it was the wall
== late_moth | sorry about before. are you still around
moth>: Yes. I kept the warm bit
== cant_moth | cant make it. sorry
moth>: That is all right. Thank you for saying it. Most people don't say it
== gone_mio | she has gone
mio>: i have to go. i did look surprised for a while, for nothing
== late_mio | sorry about before. are you still around
mio>: just about. walk fast
== cant_mio | cant make it. sorry
mio>: ok. do it another day then, but do it
== gone_hina | she has gone
hina>: im going home. mum is doing the thing with her eyebrows
== late_hina | sorry about before. are you still around
hina>: yes. youre lucky im nice
== cant_hina | cant make it. sorry
hina>: ok. at least you SAID
== gone_tomoe | she has closed the van
tomoe>: I am closing the van. There is a pot for you in the fridge. It has your name on it.
== late_tomoe | sorry about before. are you still around
tomoe>: Where would I go. Come.
== cant_tomoe | cant make it. sorry
tomoe>: Then eat something where you are.
== gone_nene | she has gone
nene>: ok i told tomoe first then. your loss
== late_nene | sorry about before. are you still around
nene>: maybe. bring something
== cant_nene | cant make it. sorry
nene>: whatever. its fine. its actually fine
== gone_father | he has put it in the fridge
father>: We have started without you. It is in the fridge, on the second shelf. The light stays on.
== late_father | sorry about before. are you still around
father>: Yes. We are here. We are generally here.
== cant_father | cant make it. sorry
father>: Thank you for letting me know.
`;
