// The story, act two: BORROWED LIGHT (December and January).
export default String.raw`
== m07 | The Biscuit Tin
@card Three weeks later
@time 17.2 winter clear
alex>: my nan wants to meet you
alex>: she thinks i make my friends up. to be fair, once i did
alex>: please don't bring anything. then she has to give you something back, and it never ends
alex>: {loc fumi}
@go fumi | Visit Alex's grandmother in Shimokitazawa
@cut fumi alex,fumi form=table
!fumi pose=kneel
!alex pose=tailor eat=1
!kai pose=tailor
%wide d=3
fumi: [old, warm, brisk] Eat. You're thin. Alexander, why didn't you tell me that he's so thin?
alex: I did tell you, Nan.
fumi: You told me that he was funny. I can't cook for funny.
%over kai fumi
kai: It's really good. Thank you.
%close fumi
fumi: It's only stew. My husband drove a truck, up to Aomori and back. I never knew when he'd come in. So I always had it on the stove. Thirty years, and I don't think it ever went completely cold.
%two alex fumi
fumi: And this one plays his music up there until four in the morning.
alex: Sorry, Nan.
fumi: Don't be sorry. I lie there and I listen. As long as I can hear it, I know that you're in the house.
%close alex
@beat 2
%close fumi
fumi: [turning, a little lost] You've got such cold hands. Did you lock the truck, Peter?
%close kai
@beat 1.5
kai~: She was looking at Alex. She was looking straight at him, with so much love, and she was talking to somebody who'd been dead for eleven years.
%close alex
alex: [gently, practised] It's locked. Everything's locked. Eat your stew.
%two alex fumi
fumi: [relieved] Good boy.
@beat 2
%wide d=3
@end
@cut fumiroom alex form=side
!alex pose=curb
!kai pose=curb
%wide d=3
kai: How long has she been like that?
%two
alex: It comes and goes. The mornings are good. In the evenings it's nineteen seventy something, and then I'm my father, or I'm my grandfather. I used to correct her.
kai: And now?
%close alex
alex: Now I'm Peter. You should've seen her face, when I corrected her. She found out every single time that he was dead. She found out new. I did that to her four times, until I understood what I was doing.
%close kai
@beat 1.5
kai: So you just lie to her.
%close alex
alex: Every evening. I'm very good at it. [pause] Everybody thinks that I live here because I can't get anything done. And that's true, I can't. But if I go, there's nobody left in this house who knows what year it is.
%two
@beat 1.5
alex: Here, listen to this. No, listen. There. Did you hear that? The drummer comes in late.
kai: Is that a mistake?
alex: Of course it's a mistake. But listen to what the others do. The bass has noticed. He holds the note until the drummer's back with them. They all hold it. They could have stopped and done it again, and they left it in.
%close alex
alex: That's all I've ever wanted to make. Something where somebody's late, and the others wait for him.
%close kai
kai: Then make it. How many songs have you got up there? A hundred?
%close alex
alex: A hundred and twelve. A hundred and twelve beginnings. [short laugh] As long as it isn't finished it can still be good, you know? I think I'm just scared of hearing the end and that it's... only me.
%two
kai: I'd listen to it, if it was only you.
@beat 1.5
!alex pose=stand
alex: [quickly, embarrassed] I'll get us some tea.
!alex exit
@beat 1.5
%pov kai look=alex d=4
@sfx drawer
%close kai
kai~: I could see him through the gap in the door. The tea was on the shelf by the window. He was standing at the drawer on the other side.
kai~: There was a biscuit tin in it, and folded notes. On the lid somebody had written the word roof, in an old person's handwriting. It was the money for the roof.
%two
!alex enter
!alex pose=curb
alex: [too cheerful] There isn't any tea. We've run out.
%close kai
? I saw the tin
kai: Alex. I saw the tin.
%close alex
@beat 2
alex: [flat] It's a loan.
kai: Does she know that?
alex: [quietly] By tomorrow morning she won't remember how much was in it.
@beat 2
%close kai
kai: And you will.
%close alex
alex: Yeah. I will. [pause] I know exactly how much it is. I've got it written down, to the last coin. I look at the number, and I think, somebody who writes it down so neatly can't be a bad person. And then I go downstairs and take some more.
alex: Don't look at me like that. I'd rather hate myself than have that man ring her doorbell.
@set sawtin
? Say nothing
kai: It's all right. I'm not thirsty.
%close alex
@beat 2
alex: [quietly, he knows] You're a good friend, Kai.
kai~: He knew that I'd seen it, and I knew that he knew. We sat there next to each other and were considerate. I've often thought that this is how it happens. Nobody lets anybody fall. We were all just being polite.
?end
%two
alex: [breathes out] He wants to meet you, by the way.
kai: Who?
alex: The man I owe. I told him how you did the three doors, and that you didn't ask any questions. He liked that.
kai: And if I don't want to?
%close alex
alex: Then I'll tell him that you don't want to. [pause] I've never told him that about anything. I'd be interested to hear how it sounds.
@end
fumi>: This is Fumi. Alexander is showing me how the telephone works. You have left your scarf here. It is a good scarf. Come and fetch it, and stay for dinner.
@done

== m08 | The Man Who Drinks Water
@time 21 winter clear
kurose>: Good evening. My name is Kurose. Alex speaks very warmly of you.
kurose>: I would like to invite you for a glass of water.
kurose>: {loc lounge}
@go lounge | Meet the man Alex owes
@cut lounge kurose form=tablechairs
!kurose pose=sit
!kai pose=sit
%wide d=4
kurose: [calm, soft, courteous] You've come on foot. In this cold. I would have sent a car.
%over kai kurose
kai: I like walking.
%close kurose
kurose: No, you don't. But it's polite of you. [pause] It really is only water. I don't drink. I've never tried any of the things that I sell, either. People like to tell me that this makes me a hypocrite.
%close kai
kai: What do you sell?
%close kurose
kurose: What would you say?
%close kai
kai: Pills.
%push kurose
kurose: You've stood in front of three doors. The gentleman in Ebisu. The student. The young widow. You looked at them, I'm told that you look at people. What did you see?
%close kai
@beat 1.5
kai: They were tired.
%close kurose
kurose: Yes. [pause] They get up in the dark. They give the day to somebody who doesn't know their first name. And at night they lie there, and it's the only hour that belongs to them, and they're too exhausted to be in it.
kurose: They'd give anything to be somebody for one evening who isn't tired. I didn't do that to them, Kai. I came along afterwards.
%close kai
kai: And in the morning?
%close kurose
kurose: In the morning it's worse. I've never told anybody anything else. They all know it. You knew it too, on that staircase. You'd be surprised how little it matters to people that a thing is true.
%two
@beat 2
kai: How much does Alex owe you?
%close kurose
kurose: Enough that he's stopped asking. He's a lovely boy. He walks into a room, and one wants to forgive him in advance. I'm afraid that a great many people have.
kurose: You could help him. One evening. A car, and a box, from the harbour to a garage in Ginza. And I'd cross out a third of it.
%close kai
kai: What's in the box?
%close kurose
kurose: [gently] What did Alex tell you, the last time?
%close kai
@beat 1
kai: Vitamins.
%close kurose
kurose: Then let's leave it at that. It was kindly meant.
@beat 1.5
%two
? All right. For Alex.
kai: All right. For Alex.
%close kurose
@beat 1
kurose: Yes. [pause] You know, I've had a great many people sitting in that chair. I can't remember one who did it for himself.
? No.
kai: No.
%close kurose
kurose: [without any anger] That's a good answer. Then I'll ask him to drive. He'll be frightened, and he'll drive badly, and somebody will stop him. I would think six years. And in the evening his grandmother will ask where the truck is, and nobody will be there to tell her that it's locked.
%close kai
@beat 2.5
kai: [quietly] How do you know about that?
%close kurose
kurose: I take an interest in people. I'm told that it's rare.
%close kai
@beat 1.5
kai: One evening.
?end
%close kurose
kurose: The car's downstairs. Jun will explain it to you. And, Kai, drive slowly. Nobody ever looks at a man who isn't in a hurry.
%behind d=4
kai~: On the way out I thanked him for the water. I still think about that. I'd been brought up properly.
@end
@cut carspot jun form=face
!jun pose=arms
%over kai jun
jun: [clipped, hostile] You're the friend.
kai: I'm Kai.
%close jun
jun: I don't want to know what you're called. Container terminal, pier nine. There's a blue door, the box is standing next to it. You put it in the back, you drive to the garage, you give it to me.
%close kai
kai: And if I open it?
%close jun
@beat 1
jun: [quieter] Don't. I'm not saying that because of him. At the moment you're somebody who drove a car. You'll want to have been that, later. Believe me.
!jun exit
@end
@car carspot
@drive port | Drive to the container terminal
kai~: I hadn't driven since my father's car. He used to sit next to me with his hands on his knees and say, look far ahead, Kai, not at the bonnet. You always drive to where you're looking.
kai~: It was a good car. It was warm, and the seat remembered somebody taller than me. I caught myself humming.
@there
@use portbox | Take the box
@give box
kai~: It weighed almost nothing. I'd braced myself for something heavy, and it nearly flew out of my hands. I've carried birthday cakes that were heavier than that.
@drive garage | Drive the box to Ginza. Do not hurry
@pace 60
jun>: police on the harbour road. just drive normally
kai~: A couple were arguing outside a restaurant. An old man was walking a dog that had a coat on. At a red light a little girl looked at me from the car beside mine, and I waved, and she waved back.
mio>: it might snow later. are you at home?
kai~: I read it, and I put the phone face down on the seat. It was the first time that I didn't answer her.
kai~: I'd always imagined that you'd feel like a criminal. That there'd be a moment when something in you says stop. I felt like somebody who's good at his job. I hadn't felt that for a very long time, and I liked it.
@there
@take box
@cut garage jun form=face
!jun pose=stand
%over kai jun
jun: Not a scratch. Good.
kai: That's all?
%close jun
jun: That's all. What did you think? That there'd be music?
%close kai
@beat 1
kai: He said that you can stop any time.
%close jun
jun: [short laugh, no joy] Yeah. He says that. And he means it, too. You go home, and nobody holds you back, and then you sit there. [pause] I was a cook. I had eleven people under me. I was good.
%close kai
kai: What happened?
%close jun
@beat 2
jun: I was tired. [hard again] Go home.
@end
@money 300
@set batch
alex>: he crossed out a third. a third, kai. he showed me the page
alex>: i don't know what to say to you
alex>: i slept for nine hours. i can't remember the last time
mio>: did you get home all right?
? Tell her
kai>mio: i did something tonight. for alex. i don't think it was good
mio>: did somebody get hurt?
kai>mio: no
mio>: come to the laundrette tomorrow and tell me about it. it's easier when something's going round in the background
@set told
? Keep it to yourself
kai>mio: yes. it got late, that's all
mio>: ok
mio>: seventy four today
?end
@done

== m09 | Dinner
@time 22.3 winter cloudy
yuna>: kai i need you to do something
yuna>: there's a girl on the square. school bag, uniform. she's been sitting there since four o'clock
yuna>: and there's a man buying her hot chocolate
yuna>: i have to go in to work. please go. i was that girl once and nobody came
@go aquarium | Go to the Aquarium, quickly
@cut aquarium nene,smooth form=standsit
!nene pose=knees
!smooth pose=crouch
%far d=4
smooth: [oily, friendly] You don't have to be afraid of me. I've got a daughter myself. You could wait somewhere warm, that's all I'm saying.
%close nene
nene: [guarded] I'm waiting for somebody.
%two nene smooth
smooth: For six hours?
%wide
!kai enter
? Sit down next to her
kai: There you are. Sorry, I'm late. Mum's going out of her mind.
%close nene
@beat 1.5
nene: [catching on] You're always late.
%over kai smooth
smooth: Who are you?
kai: Her brother. And I've got a good memory for faces.
? Tell him to go
kai: [quiet, cold] Stand up, and go.
%over kai smooth
smooth: We're only talking.
kai: She's got her school's name on her bag. And you've taken your ring off, I can see the mark. Go home.
?end
!mio enter
%two mio smooth
mio: [calmly] I've taken your picture. It's turned out quite well. One can see everything.
@beat 1.5
smooth: [backing off] This is ridiculous.
!smooth exit
%ring
nene: I had it under control.
mio: I know. I could see that from over there. You put your bag between you. That was clever.
%close mio
mio: I'm Mio. That's Kai. We're nobody. Are you cold?
%close nene
@beat 1
nene: Are you going to call the police?
%close mio
mio: I'd like to take you to a woman who's got soup. You can look at her, and then you can decide. If you want to go, you go. Nobody's going to hold on to you.
%close nene
@beat 2
nene: [small] What sort of soup?
@end
@join mio,nene
@walk van | Walk Nene to Tomoe's van in Central Park
kai: What should we call you?
nene: Nene.
mio: Is that your real name?
nene: Is Mio yours?
mio: Yes. As it happens.
nene: Do you live there? On that square?
kai: Some of us, sometimes. It's not really a place where you live.
nene: It looks nice in the pictures. Everybody's always got their arms round somebody.
@beat 3
mio: Shall I tell you what it's like? The first night it's wonderful. They make room for you, and nobody asks you anything, and you think, I've found my people. And you have. That's true.
mio: And in the third week you notice that nobody there ever asks you to go home. Because none of them can.
nene: Then why do you still go?
mio: Because the first night was real, too.
@beat 3
kai: Who were you waiting for? Honestly?
nene: Nobody. [pause] I just wanted to know how long it takes until somebody notices that I'm not at dinner.
kai~: I'd been gone for nine months. I had to look away.
@there
@cut van tomoe,nene,mio form=van
!tomoe pose=work
!nene pose=sit
!mio pose=stand
%wide d=3
tomoe: [older woman, dry, warm] There's miso, and there's chicken.
nene: Miso, please.
tomoe: Good. The chicken's terrible. Sit down, before you fall down.
%close tomoe
tomoe: My name's Tomoe. I was a nurse for thirty one years. I'm not going to ask you why you ran away. I've got one question, and you're allowed to lie to me. Is it safe, at home?
%over tomoe nene
@beat 2.5
nene: [very small] Nobody hits me, if you mean that. It's nothing like that. [pause] They talk about me on the phone when they think I'm asleep. They talk about what I cost.
%close tomoe
@beat 1.5
tomoe: [softly] Yes. That's something, too. You don't need a bruise so that it counts.
tomoe: I've got a friend with a spare room and a very ugly cat. You'll sleep there tonight. Tomorrow we'll phone your mother together, and I'm going to do the talking, because I'm old, and I'm not frightened of anybody.
%two nene mio
nene: [to Mio] Will you be here? If I come back?
%close mio
@beat 1.5
mio: [with effort] I'd like to say yes. But I hope that you don't come back. And I hope that if you do, there's nobody sitting here any more.
%wide
!nene exit
@beat 1
%over kai tomoe
tomoe: You did that well.
kai: It was Yuna. She saw her.
%close tomoe
tomoe: I've been standing here for nine winters. There've been about four hundred of you. Sixty one of them got to a telephone, and somebody answered, and it was all right. I can tell you all sixty one names.
%close kai
kai: And the others?
%close tomoe
@beat 1.5
tomoe: Those too. I say them in the evenings, when I'm washing up. Somebody has to.
@beat 1
%two mio tomoe
tomoe: [quietly, to Mio] Where are we?
mio: Seventy nine.
tomoe: [nods] Eat something.
%close kai
kai~: That was how I found out that they knew each other. Mio took the bowl from her with both hands, and she was, for a moment, somebody's child.
%behind d=4
kai~: Later I asked her what Tomoe had been to her. She thought about it for the length of a street. Then she said, she held the bucket for three nights, and she never once looked disgusted. I don't think anybody's ever loved me like that.
@end
nene>: this is nene. i've got your number from tomoe
nene>: the cat really is ugly
nene>: thank you for being late
@set nene
@done

== m10 | Channel Markers
@time 14.5 winter clear
mio>: are you free today?
mio>: i'd like to show you something. i haven't shown it to anybody yet
mio>: you need old shoes
mio>: {loc river}
@go river | Meet Mio by the river in Asakusa
@cut river mio form=side
!mio pose=stand
%far d=4
mio: You've come in your only shoes.
kai: You said old ones.
mio: [smiles] That's true. Come down here, as long as there's still light.
%behind d=3
kai: What are we doing?
%two
mio: Look out there. Do you see the posts in the water, with the lamps on them?
%close kai
kai: The buoys?
%close mio
mio: They used to be made of wood. Just a pole that somebody had rammed into the mud. There's an old word for them, miotsukushi. It means, here's the channel. If you keep to these, you'll get through.
%two
kai: That's your name.
%close mio
mio: It's the first half of it. But if you say the word slowly, it means something else as well. It means to use yourself up completely. For another person. Until there's nothing left of you.
%behind d=3
mio: [recites, softly] I'm lost already, so it makes no difference now. Even if there's nothing left of me, like the markers in the bay, I want to see you.
%two
@beat 2
kai: Who wrote that?
mio: A prince. Eleven hundred years ago. He was in love with somebody he couldn't have, and it ended badly.
%close mio
mio: I learned it at school, and I thought, how can anybody be so stupid. And then I was twenty, and I was in withdrawal on the floor of a clinic, and it was the only thing that I could still say by heart.
@end
@paint river 5 | Paint the markers on the wall with Mio
mio: It's only a post, with a light on top. You can't do it wrong.
kai: Mine looks like a mushroom.
mio: [laughs] Yes, it does. Leave it.
mio: I've done two hundred and six of them. There's one at the station, down where the stairs begin. There's one behind the shop. I put them in the places where I was in a really bad way, and then got through it.
kai: Two hundred and six?
mio: It's a big city.
kai: Does anybody know what they mean?
mio: No. But I walk past them. And then I think, you were here once before, and it was deep enough.
@there
@cut river mio,gen form=three
!gen pose=bench
!mio pose=stand
%over mio gen
gen: [old man, slow, amused] The one on the left's crooked.
kai: [startled] I'm sorry, sir. We'll clean it off.
%close gen
gen: What for? I've been looking at that wall for six years. I'm glad that there's something on it.
%two mio gen
mio: That's Gen. He lives under the bridge.
%close gen
gen: I live by the river. The bridge just happens to be there. [chuckles] I used to drive trains, young man. Thirty six years. I always took the last one at night, because nobody else wanted it.
%close kai
kai: What was that like?
%close gen
gen: Quiet. They fall asleep, you know. Directors, and labourers, and girls with their shoes in their hands. After the third stop they've all got their mouths open, and they all look like children. I always took the bends very slowly.
gen: And at every station I waited. Thirty seconds, it says in the regulations. I made it forty. Because there's always somebody still running.
%close mio
@beat 1.5
mio: And did they make it?
%close gen
gen: Some of them. [pause] The others you see in the mirror. They stand there on the platform, and they get smaller. I've forgotten the ones who got on. The ones in the mirror I could still draw for you.
%ring d=3
@beat 1.5
gen: Do either of you play chess? There's one piece missing. We've got a bottle top for the knight.
@end
@time 17 winter clear
@cut river mio form=ledge
!mio pose=ledge
!kai pose=ledge
%behind d=5
kai: Can I ask you something?
mio: Yes.
%two
kai: Why did you show me this?
%close mio
@beat 2
mio: Because you didn't say anything. In the laundrette. I told you about the forty one days, and you didn't say that I'm strong, and you didn't tell me about an uncle. You just sat there. I went home and I was angry with you, because I couldn't stop thinking about it.
%close kai
kai: I didn't know what to say.
%close mio
mio: I know. That was the good thing about it.
%two
@beat 2
kai: Are you scared? That it comes back?
%close mio
mio: It doesn't come back. It's never been away. It sits next to me, it's sitting here now. It's very friendly. It says, you've been so good for such a long time, Mio. [pause] It's got my voice. That's what I didn't expect. I'd always thought it would sound like somebody else.
%close kai
@beat 2
kai: And what do you say to it?
%close mio
mio: I tell it, not today. I never say never. It laughs at never. But it can't do anything with not today.
%two
@beat 2.5
mio: [low] And I'm scared of you, if you really want to know. When there's something good, I start looking for what it's going to cost me.
%close kai
kai: Maybe it doesn't cost anything.
%close mio
mio: [smiles, looks away] You really do come from a nice family.
@beat 1.5
!mio lean=kai
%behind d=7
kai~: She put her head down, not on my shoulder, but on the place just below it, carefully, as if she were trying out whether it would hold.
kai~: She had white paint in her hair. Out on the water the lamps came on, one after the other, the green ones on the one side and the red ones on the other, and between them the river was completely black. I remember thinking that I'd never been so afraid of moving.
@end
@set markers
@done

== m11 | Champagne
@time 22 winter cloudy
yuna>: kai? are you there
yuna>: they're adding up tonight who sold the most this month. rei's only just second
yuna>: can you come and sit with me? i don't want to be there on my own. there are twenty people here and i'm on my own
yuna>: {loc hostclub}
@go hostclub | Go to Yuna at the club
@cut hostclub yuna,rei form=tablechairs3
!yuna pose=sit
!rei pose=sit
!kai pose=sit
%wide d=3
yuna: [too bright] You came! Isn't it beautiful? Look at the lights. When I was little I used to think that this is what it looks like inside a diamond.
%close kai
kai: Yuna, you're shaking.
%close yuna
yuna: I'm just excited. If I order one more tower, he's first. He's never been first. They hang your picture up outside then, three metres high.
%two yuna rei
rei: [softly] You don't have to, Yuna. You know that I'd never ask you to.
%close kai
kai~: And he didn't. In all that time I never heard him ask her for anything. He only looked at his hands, and he looked a little sad, and she couldn't bear it.
%close yuna
yuna: [calling out] The tower, please! The gold one!
@sfx cheer
%orbit d=6
kai~: They came running from every side, and they clapped, and one of them shouted her name into a microphone. Twenty people shouted her name. She sat there with her hands in front of her mouth, like a child whose birthday they'd remembered after all.
%close yuna d=3
yuna: [whispering, radiant] Do you hear that? That's me.
%detail
kai~: Then the bill came. They'd folded it, and it lay on a small silver tray, so that nobody would have to look at it.
%close kai
kai: [reading, stunned] Yuna. That's two million yen.
%close yuna
yuna: [quickly] It isn't all from tonight. You can pay it at the end of the month.
kai: What with?
%close yuna
@beat 2.5
yuna: [quietly] There's a house. Somewhere outside, near Gifu. The manager knows the people. You work there for a few months, and they take it off the bill.
%close kai
kai: What kind of a house?
%close yuna
@beat 2
yuna: [breaking a little] Please don't make me say it. I've got my good dress on.
%two yuna rei
@beat 2
!yuna exit
rei: [quietly] You think I'm a bastard.
%over kai rei
kai: Does she know that you send them there?
%close rei
rei: I don't send anybody. [pause] Yes. She knows. They all know, that's the thing nobody believes. [tired] I came down from Akita with one bag. I wanted to sing. In my first month I was last, and the manager made me pay for my own suit. I'm still paying for it. That was six years ago.
rei: There's somebody above me who tells me exactly what I owe him. And there's somebody above him. I've asked myself who's sitting up there at the top. I don't think there's anybody. I think it just goes on.
%close kai
kai: Then stop.
%close rei
rei: You carry things around for people, don't you? She told me about it. So you stop. Go on. I'll watch, and then I'll know how it's done.
@beat 2.5
%two
rei: She's kind. That's what's wrong with her. The cold ones come for three weeks, and then they get bored. It's always the kind ones who end up paying.
@end
@go hostcurb | Find Yuna outside
@cut hostcurb yuna form=curb
!yuna pose=curb cry=1
!kai pose=curb
%far d=4
yuna: [crying, trying to laugh] It said waterproof on the packet. I'm going to write to them.
%two
kai: Come here.
!kai hug=yuna
@beat 2.5
%close yuna
yuna: [muffled] I know what he is. I'm not stupid. Everybody thinks I'm stupid, because I'm loud.
yuna: He's got a list with our birthdays on it. I've seen it. Behind my name it says, likes being asked about her day. [pause] And I saw that, Kai, and you know what I thought? I thought, at least he wrote it down.
%close kai
@beat 2
kai~: I didn't know what to say to that. I held on to her. Her dress was so thin that I could feel her ribs moving.
%close yuna
yuna: At home nobody ever asked. I used to tell it to the sewing machine. What I'd done at school, and so on. [sniffs] So then somebody asks me how my day was, and I've got no defence against it. None. He could've had the money without the champagne.
%two
@beat 1.5
? Don't go to that house. We'll find something.
kai: Don't go there. Promise me. Tomoe knows a lawyer, she knows all sorts of people. We'll find something.
yuna: [small] It's two million, Kai.
kai: It's a number on a tray. Promise me. And if anything happens, you call me. Any time.
@beat 1
yuna: [after a while] I promise.
@set promised
? Whatever you decide, call me first.
kai: I can't tell you what to do. But call me before. Before you get into any car. It doesn't matter what time it is.
yuna: [small] Any time?
kai: I'm always awake. You know that.
@set callme
?end
%close kai
@beat 1.5
kai: Yuna? How was your day?
%close yuna
@beat 2
yuna: [bursts into tears, half laughing] You idiot. [pause] It was awful. Thank you. It was really awful.
%far d=5
kai~: It started to drizzle, and neither of us got up. Behind us, above the door, they were already hanging up the picture.
@end
@done

== m12 | Fourteen Hours
@time 19.5 winter snow
yuna>: has anybody heard from moth?
alex>: not since the day before yesterday. he's probably asleep
kai>moth: hey. are you somewhere warm?
@beat 4
kai~: It was the seventh. At nine that morning I'd stood in front of the licence office, the way we'd agreed, and he hadn't come. I thought he'd been frightened of the counter. I wasn't worried. I was cold, and a bit annoyed, and I went home.
kai~: There was one grey tick beside my message. I waited for the second one.
kai>moth: takumi?
yuna>: he always answers. he answers after two seconds, as if he'd been holding the phone. kai, he ALWAYS answers
alex>: i'll go to the arcade. kai, you know the places where he sits
@go vent | Look for Moth at the Aquarium
kai: [calling] Moth? Moth!
kai~: The warm air came up through the grating. I stood there for the whole four minutes, until it came again. Nobody was sitting there, and there was snow lying on it, and it melted.
@go laundry | Look for Moth in the laundrette
@cut laundry clerk form=face
!clerk pose=stand
%over kai clerk
kai: Have you seen somebody? Thin, with a grey hood. He usually sits at the back, by the dryers.
%close clerk
clerk: [indifferent] The quiet one who folds the towels? Not since Tuesday.
%close kai
kai: He folds the towels?
%close clerk
clerk: Every night. All the stuff that people leave lying in the machines. I thought that he worked here. [pause] Doesn't he work here?
@end
@go skatepark | Look for Moth at the skatepark
kai: [calling, frightened now] Takumi!
kai~: He used to sit up there on the rail and watch the kids fall over. I asked him once what he liked about it, and he said that they always look round first to see if somebody saw it, and that he always waved.
alex>: he's not in the arcade
alex>: kai where did he sleep. did he ever say where he sleeps
kai~: Number forty. At the end of the corridor. You can shut the door, and then you don't hear anybody. He'd told me. He'd told me, and I'd wished him a good night.
@run netcafe | Get to the net cafe. Booth 40
@cut netcafe clerk2 form=counter
!clerk2 pose=till
%over kai clerk2
kai: [out of breath] Booth forty. I've got to get into booth forty.
%close clerk2
clerk2: [bored] I can't let you do that, sir. It's paid until midnight.
%close kai
kai: When did he go in?
%close clerk2
clerk2: [checking] This morning. At six.
%close kai
kai: Has he come out since then? Did he get a drink? Did he go to the toilet? Has anybody seen him?
%close clerk2
@beat 2.5
clerk2: [slowly] We're not supposed to disturb the customers.
@end
@music low
@use booth | Open the door of booth 40
@cut booth moth form=booth
!moth pose=curled
%shoes d=5
@sfx hum
kai~: His shoes stood outside the door. He'd put them side by side, very neatly, with the toes pointing outwards, the way you do when you're a guest in somebody's house and you don't want to be any trouble.
%pov kai look=moth d=4
kai: [very soft] Hey. Moth.
%close kai d=4
kai: [softer] Takumi. It's me, it's Kai. You've got to get up.
@beat 3
!kai pose=kneelover at=-0.12,0.66,3.0
%hands kai moth d=4
kai~: He was cold. And I thought, he's always cold. I want you to know that I really thought that. For one second it was a perfectly normal thing, that he was cold, and I looked round for a blanket.
%screen d=5
kai~: The screen was still on. He'd been reading a page about how to renew a driving licence. He'd got as far as question six. He had wanted to be prepared.
%close kai d=4
kai: [breaking] No. No, no. Come on. You didn't come. I was standing there, I was going to do the talking.
%top d=7
kai~: He'd been lying there for fourteen hours. On the other side of the wall eleven people had slept, and eaten, and watched films. The wall was as thick as my hand.
kai~: And nobody had knocked, because he'd paid.
@end
@black 3
@time 1.5 winter snow
@cut netfront alex,yuna,ara form=ring
!alex pose=stand
!yuna pose=crouch cry=1
!ara pose=stand
@sfx siren
%far d=5
alex: [hollow] Cough medicine. They said it was cough medicine, and something else with it. They said that he didn't notice anything. He was asleep, and he just didn't take the next breath.
%close yuna
yuna: [crying] I asked him. On Sunday. I said, are you all right, and he said, I'm all right. And I said, good! I said good, Kai, and I went and got my nails done.
%over kai ara
ara: [gruff, middle aged, not unkind] You found him? What was his name?
%close kai
@beat 1.5
kai: Moth. [pause] Takumi.
%close ara
ara: Takumi what?
%push kai
@beat 4
kai: [ashamed] I don't know.
%close ara
@beat 1.5
ara: [quietly, writing] No. [pause] I ask that every time, you know. I never get an answer. Go home, son. All of you. It's snowing.
%behind kai d=6
kai~: He'd kept my place warm. He'd given me his name, on a kerb in Shibuya, because he wanted somebody to have it. And there was one line on that form, and I couldn't fill it in.
@end
@done

== m13 | Takumi
@card Five days later
@time 10.5 winter snow
tomoe>: They have found his parents. It is today at eleven.
tomoe>: {loc temple}
tomoe>: Wear something dark if you have it. If you do not, come anyway.
mio>: i'll be at the gate. i'm not going in without you
@go temple | Go to Moth's funeral in Shiba Park
@cut temple mio,yuna,tomoe,endo form=row
!endo pose=bow
!mio pose=stand
!yuna pose=stand cry=1
!tomoe pose=stand
%wide d=5
kai~: They'd put out nine chairs. There were five of us. His mother was sitting in the car outside the gate, because she couldn't get out of it. Yuna was wearing the black dress. Alex hadn't come.
%close endo
endo: [dignified, broken, father] Thank you for coming here in this weather. You were... you were friends of my son's?
!endo pose=stand
%over endo kai
kai: Yes, sir.
%close endo
endo: We didn't know that he had any. Forgive me. I mean that we would have been glad. He told us that he was in Nagoya. He sent us pictures of Nagoya. My wife has printed all of them out.
%two endo kai
@beat 2
endo: May I ask you what he was like?
%push kai
@beat 3
kai: [finding it slowly] He was quiet. But he saw everything. He knew when the warm air comes up from the underground, he'd timed it. He folded other people's towels at night, and he didn't tell anybody.
kai: Once I was away for a night, and I was in a bad way. And he sat down next to my place, and whenever somebody came he told them that it was taken. He did that the whole night. Until I came back.
%close endo
@beat 2.5
endo: [barely] He used to do that at home. At the table. When my wife was in hospital. He was seven. He wouldn't let anybody sit there, not even his grandmother.
@beat 1.5
endo: I'd forgotten that. How can one forget something like that?
%close yuna
@beat 1.5
yuna: [through tears] He danced. In November. We all went out together. He was so bad at it, and he was so happy.
%close endo
endo: [a sound between laugh and sob] He danced?
%wide
@beat 2
endo: I was strict about his marks. I was strict about his hair. [pause] I never asked him if he was lonely. I thought that he'd have told me.
%row d=5
kai~: His name was Takumi Endo. He was nineteen, and he was born in March. I read it off a wooden board, like a stranger.
%close mio
kai~: The newspaper gave him four lines. A man of no fixed address, it said. But he'd had an address. I could have told them exactly where it was, and at what minute.
@end
@go templegate | Leave the temple
@cut templegate alex form=face
!alex pose=sit
%far d=3
alex: [hoarse] Is it over?
%over alex kai
kai: Where were you?
%close alex
alex: Here. I've been here since nine. I got as far as the gate.
%close kai
kai: His father asked me what he was like.
%close alex
alex: Don't, Kai.
%close kai
kai: He didn't know that he had friends. They've printed out the pictures of Nagoya, Alex. They've stuck them in an album.
!alex pose=stand at=0.05,0.42,-0.3
%close alex
alex: [flaring] And what am I supposed to do? What do you want me to say? That wasn't from me! He bought that himself, in a chemist's, off the shelf, anybody can buy that!
%two
kai: You gave him the first one. You said that it makes you warm.
alex: And you stood there! You stood right next to him, and you knew what it does, you knew it better than anybody, and you took yours and you danced!
@beat 3
%close kai
kai: [quiet] Yeah. I did.
%close alex
@beat 2
alex: [voice cracking] He wrote to me. That night. At one. He wrote, are you still awake. And I was awake. I had the phone in my hand. And I thought, I haven't got the strength for him now, I'll answer him tomorrow.
%two
@beat 2.5
alex: [barely] I was awake, Kai.
!alex exit
kai: Alex. Alex!
%far d=5
@end
@fx low 0.7
@black 1
@time 2.2 winter snow
@card That night
@cut alley form=solo
!kai pose=slump
%ground d=5
kai~: I could tell you now that I took it because of Moth. Or because of my father, or because of the snow. You can always find a reason. I've never known anybody who had to look for one for long.
%close kai d=4
kai~: But if I'm honest, it was in my jacket, and I was sad, and it was easy. It takes no effort at all. That's the most terrible thing I know about it.
!kai pose=stand
@end
@fx down 1
@walk van | Keep walking. Get to the light in the park
kai~: They're all looking at me. No. Nobody's looking at me. I don't know which of the two is worse.
kai: [slurred] Moth? Are you there? Did you keep my place?
kai~: It was so quiet. The snow takes away the edges of everything. I could have sat down anywhere, and it would have been soft.
kai~: And I understood him. That was what frightened me. I understood how you can lie down somewhere without wanting to die at all. You just want it to stop being cold.
mio>: where are you
mio>: kai where are you
mio>: KAI
kai~: Three dots. She's writing something. Stay on your feet until she's finished writing. Until then. Only until then.
@there
@cut van tomoe,mio form=fall
!kai pose=collapsed
!mio pose=kneel
!tomoe pose=kneel
%top d=4
tomoe: [sharp, professional] On his side. On his side! Good. Kai, squeeze my hand. Harder. As if you were angry with me.
%close mio
mio: [terrified, fierce] Look at me! Don't you go. Don't you dare. I can't do this on my own, do you hear me? I can't do a hundred and fifteen on my own!
%pov kai look=mio d=4
kai~: That's the last thing that I know for certain. I kept going under, and every time that I came up again, there was a hand there, and it was always the same one.
@end
@black 3
@done

== m14 | Three Nights
@time 7 winter snow
@cut tomoeroom tomoe,mio form=bed
!kai pose=lying shake=1
!tomoe pose=sit
!mio pose=sleepchair
@fx sick 0.8
%pov kai look=tomoe d=4
tomoe: [low, calm] You're in the room above the old clinic. That's a bucket, that's water, and that's me.
%close kai
kai: [teeth chattering] I want to go home.
%close tomoe
tomoe: The door isn't locked. You tried it an hour ago. You couldn't manage the handle.
@beat 1.5
tomoe: I can take you to a hospital. I've asked you four times, and four times you've said, not yet. If I don't like the look of you, I'll stop asking. Until then I'll sit here.
%two kai tomoe
kai: How long does it take?
tomoe: This? Three days. [pause] The other thing takes longer. Being bored again. Being sad on a Tuesday, and just being sad, and doing the washing up. That's what most people don't get through. The three days, anybody can do those.
@end
@bed 1 | Drink some water
@cut tomoeroom mio form=bed
!kai pose=lying shake=1
!mio pose=bedside
%clock d=4
kai~: The first night. There was something crawling under my skin. The clock on the wall had stopped, and I hated it, and I couldn't look anywhere else.
%close kai
kai: [through clenched teeth] Talk to me. Please. Anything.
%close mio
mio: [soft, steady] There's a house. It belonged to my grandmother. It's up north, by the sea, and there's a field behind it. She grew tulips there, for the market. She wrote to me every month. She wrote to me what was in flower.
mio: I never answered her. I always thought, when I'm clean, then I'll write to her. I wanted to have something nice to tell her. [pause] She died in the May before last. I've still got the letters. I haven't opened the last one.
%close kai
kai: [groaning] Mio, I can't. I can't do it. Just a half. Just a half, so that it stops, and then I'll never again. I swear to you.
%close mio
@beat 2.5
mio: [voice shaking, won't look away] No.
kai: [crying, vicious] You'd take it! If it was you lying here, you'd take it, and you know that!
%push mio
@beat 3
mio: [whisper] Yes. I would. [pause] It's in the cupboard downstairs, Kai. I know which shelf. I've known it for three hours. So please hold my hand, because I'm not doing this just for you.
%hands kai mio d=5
@end
@fx sick 1
@bed 2 | Hold on
@cut corridor form=solo
!kai pose=stand
%corridor d=6
kai~: On the second night there was a corridor with a lot of doors. I knew that it wasn't there. I walked down it all the same.
moth: [gentle, distant] You're standing in the draught.
kai: [whisper] Moth.
%close kai
kai: I didn't know your last name. He asked me, and I didn't know it.
%close moth
moth: [distant] You knew the first one. [pause] There were a lot of people who knew the last one.
%close kai
@beat 2
kai: Is it warm where you are?
%close moth
moth: [distant] No. It isn't cold, either. It isn't anything. I thought that I should tell you that. I think you imagined it was warm.
%close kai
@beat 1.5
kai: [broken] I'm so tired, Moth.
%close moth
moth: [distant, kind] I know. But somebody's sitting there. They've kept your place. You can't leave them sitting there like that.
@end
@black 2
@fx sick 0.4
@time 5.5 winter clear
@bed 3 | Get to the window
@cut tomoeroom mio form=window
!kai pose=stand wrap=1
!mio pose=stand
%behind d=5
kai: [hoarse, wondering] It's stopped snowing.
mio: Yesterday already.
%two
kai: You look terrible.
mio: [half laugh, half sob] You should have a look at the bucket.
%close kai
@beat 2
kai: I said something to you. In the first night.
%close mio
mio: You said all kinds of things. You asked the radiator to marry you.
%close kai
kai: Mio.
%close mio
@beat 1.5
mio: It was true, what you said. That's why I'm not angry. [pause] I went downstairs, you know. When you'd fallen asleep. I stood in front of that cupboard, and Tomoe was sitting there on a stool, knitting. She didn't say anything. She just moved over a little. So I sat down next to her.
%two
!mio pose=give item=pen
!kai pose=give wrap=2
%hands kai mio d=3
mio: Give me your hand. Hold still.
@beat 2
@set day1
kai~: She wrote it with the pen that she used for the price tags. A one. It took up half the back of my hand.
%close mio
mio: It washes off. It's supposed to.
%close kai
@beat 1.5
kai: So tomorrow I have to decide again.
%close mio
mio: [quietly] Tomorrow you're allowed to.
%behind d=7
kai~: Down in the street a man was putting out the sign in front of his shop. He straightened it, took two steps back, and straightened it again. A dog barked at the snow. A woman was looking for her key.
kai~: I'd thought that this was what I was running away from. And I stood there with a blanket round my shoulders, and I'd have given anything to be allowed to stay and watch it.
@end
@done
`;
