// The story: the missions between the big turns. They are where one gets to know people.
export default String.raw`
== m04b | Half a Strip
@time 14.2 autumn clear
yuna>: alex says you've earned some money
yuna>: you can't go on wearing that jumper. it makes me sad to look at it. come shopping with me
yuna>: {loc shopstreet}
@go shopstreet | Meet Yuna in Harajuku
@cut shopstreet yuna form=face
!yuna pose=hip
%over kai yuna
yuna: Turn round. Slowly. [pause] Oh, Kai.
kai: What's wrong with it?
yuna: Nothing's wrong with it. It looks as if you were hoping that nobody would see you in it.
%close yuna
@beat 1
yuna: I used to have one like that. It was grey as well. I wore it for a whole year. [brisk] Come on. I'm paying for lunch, and you're buying a jumper, and I won't hear a word.
@end
@join yuna
@shop clothes | Buy something new to wear
yuna: Not that one. That's a curtain.
yuna: Did you know that I can sew? I wanted to go to the fashion college. I'd already filled in the form. I'd designed a coat with eleven pockets.
kai: Why eleven?
yuna: I'd worked out what you need if you have to leave quickly. Money, your papers, a toothbrush. It came to eleven things. I was fifteen. I thought that everybody has a list like that.
@beat 2
yuna: Then my stepfather threw the sewing machine off the balcony. It was the fourth floor. I ran down, and it was lying there on its side, and the wheel was still turning.
kai: Did you leave because of that?
yuna: No. I stayed for another two years. I took a photo of it. It's still the picture on my phone. People always ask if it's art.
@there
@go booth2 | Go to the photo booth with Yuna
@cut booth2 yuna form=side
!yuna pose=peace
!kai pose=stand
%selfie d=2
yuna: Look at the camera. No, not like that, you look as if you'd been arrested.
@sfx shutter
%selfie d=1.5
@sfx shutter
%two
yuna: [looking at the strip, softer] Look at us. [pause] We look like people who've got a car.
%close kai
kai: Yuna. All those bags. How do you pay for that?
%close yuna
yuna: [lightly] With the card.
kai: And who pays the card?
%close yuna
@beat 2
yuna: [quieter] You know, when I'm carrying a bag like that, the people in the shops say, have a nice day. And they look at you when they say it. I know that you can't live on it. I do know that.
%two
@beat 1.5
yuna: And don't look at me like a big brother. I'm four years older than you. Here. Half of it's yours.
kai~: She cut the strip through exactly in the middle, with nail scissors. She was very careful about things like that. She never took more than her half of anything.
@end
@leave yuna
yuna>: you looked really nice today. i mean it
yuna>: wear the new one. let people see you
@done

== m07b | Night Flowers
@time 23.2 winter clear
mio>: have you got a driving licence?
kai>mio: yes
mio>: have you got anything to do until five in the morning?
kai>mio: no
mio>: our driver's handed in his notice. he's fallen in love with a customer. would you drive for me tonight?
mio>: {loc florist}
@go florist | Meet Mio at the florist
@cut florist mio form=face
!mio pose=stand
%over kai mio
mio: It's four deliveries. The orchids don't like it when you brake.
kai: And what do I do?
%close mio
mio: You drive. I ring the bells. You'll see, everybody's face does something when somebody's standing there with flowers. Just for a second. Then they put it away again. I think that's what I really do this job for.
@end
@car floristcar
@passenger mio
@drive office | Deliver to the office tower in Nishi-Shinjuku
mio: This one says, congratulations on your promotion. He sends them to himself.
kai: How do you know that?
mio: It's the same handwriting on the envelope and on the card. That's the second time this month. He always comes down to fetch them himself, and he carries them past everybody else's desk.
kai: That's sad.
mio: Yes. [pause] But he's the only one who ever asks me if I've had something to eat.
@there
@use office | Deliver the flowers
@sfx bell
@drive lovehotel | Deliver to the hotel on the hill in Shibuya
mio: Room three hundred and one. White roses. It's the same couple every year, on the same day.
kai: Here? In a hotel like this?
mio: They're about eighty. They've got a house and a garden and seven grandchildren. She told me that at home they're always somebody's grandparents.
kai: [laughs] I hope that I'll be like that one day.
mio: [after a moment] That's the first time I've heard you say something about one day.
@there
@use lovehotel | Deliver the flowers
@sfx bell
@drive roadside | Deliver to the crossing in Ebisu
mio: [quiet] There's no door for the next one.
kai: What do you mean?
mio: It's a standing order. On the first of every month. Just stop by the railing over there.
@there
@cut roadside mio form=side
!mio pose=crouch
%far d=4
mio: She was nine years old. It was a truck. It's the driver who orders them.
%two
kai: The driver?
%close mio
mio: He's never missed a month. He doesn't come himself. He says that he hasn't got the right to. So I put them down here, and I tell her that they're from him.
%close kai
@beat 2
kai: Do you think he'll ever forgive himself?
%close mio
mio: I don't think that's what he wants. I think he only wants it not to be forgotten. [pause] It wasn't even his fault. She ran out between two cars. He told me that on the phone, and then he said, but it was my truck.
%behind d=4
@beat 2
mio: [softly, to the flowers] They're from him.
@end
@drive hospital | The last one. The night ward in Hongo
kai: Doesn't that get you down? Every night?
mio: No. It's the other way round. In the daytime everybody tells you that they're fine. At four in the morning nobody's got the strength for that any more.
kai: And who sends you flowers?
mio: [laughs] Me? Nobody. You don't send flowers to somebody who sells them.
kai~: I thought about that sentence the whole way up the hill.
@there
@cut hospital mio,nurse form=three
!nurse pose=arms
!mio pose=give item=roses
%over mio nurse
nurse: [tired, tender] For bed nine? Oh. [pause] She's just died. Ten minutes ago.
%close mio
@beat 2
mio: Was anybody with her?
%close nurse
nurse: I was. I'd only gone in because of the drip. She took my hand, and she thought that I was her sister. So then I was her sister.
%close mio
@beat 1.5
mio: Then these are for you.
%close nurse
@beat 2
nurse: [undone by it] For me? [pause] Nobody's ever... I'm sorry. Thank you.
%two
@end
@time 5.1 winter clear
@cut floristout mio form=curb
!mio pose=curb
!kai pose=curb
%wide d=3
mio: You drive very badly.
kai: The orchids are still alive.
%two
@beat 1
!kai pose=give item=tulip
%detail
kai: Here. It's from the bucket in the shop. I'll pay for it tomorrow.
%close mio
@beat 2.5
mio: [very quiet] What's that for?
%close kai
kai: You said that nobody does it.
%push mio
@beat 2
mio: [thickly] My grandmother grew these. Exactly these ones. [pause] Don't look at me now, please. My face is doing something.
%behind d=4
kai~: So I looked at the street, and we sat there until the first bus came.
@end
@done

== m09b | Closed Until the Seventh
@time 13 winter clear
moth>: kai? are you busy
moth>: it doesn't matter if you are
kai>moth: i'm not. what's up?
moth>: i have to go to an office, and i don't like going to offices
moth>: could you come with me. you wouldn't have to do anything
moth>: {loc mothmeet}
@go mothmeet | Meet Moth in Akihabara
@cut mothmeet moth form=face
!moth pose=stand
%over kai moth
moth: [shy] You really came. I've brought us something to eat. You can still go, if you want to.
kai: What kind of an office is it?
%close moth
moth: For my driving licence. I had one. Then a letter came because I had to renew it, and I was frightened of the letter. And then more and more letters came.
%close kai
kai: You can drive?
%close moth
moth: I'm good at it. Nobody would think so. My father had a delivery van, and I drove with him every summer. I know all the roads as far as Nagoya. It's only the talking that I can't do. When I'm standing at a counter like that, I can't get anything out, and then they look at me.
%two
kai: Then I'll do the talking, and you just stand next to me.
@beat 1
moth: [relieved breath] Okay. Could we do something nice first? If I've got something nice to think about, then I can stand it better.
@end
@join moth
@walk arcadef | Go to the arcade with Moth
moth: Did you know that pigeons can recognise people? They tested it. If somebody's been bad to them, they remember the face for years.
kai: Really?
moth: Yes. And if somebody's been good to them, too. I've been thinking about that a lot. There are probably about forty pigeons in this city who are happy when they see me.
kai: [laughs softly] I'm happy when I see you.
moth: [after a pause] Then it's forty one.
@beat 3
moth: Kai? When you were little, did you always know what you were allowed to do? In a room, I mean. Where you're allowed to stand.
kai: I think so. I never thought about it.
moth: I always have to think about it. I come in, and I look for the place where I'm least in the way. And by the time I've found it, everybody else has already started talking.
@there
@cut arcadef moth form=side
!moth pose=arcade
%two d=2
moth: [concentrating] Everybody aims at the animal. But it's too heavy. You've got to aim at the loop on the label.
@sfx arcade
%close moth
@beat 2
moth: [soft gasp] There.
@sfx win
%two
kai: At the first try!
moth: It's my first try. But I've been watching for four months. I didn't want to waste the coin.
!moth pose=give item=seal at=0.2,-0.02,-1.45
!kai at=-0.5,-0.02,1.45
%two
moth: It's a seal, I think. Here. It's for you.
%close kai
kai: You won it.
%close moth
moth: Yes. That's why. I've never had anything that I could give to somebody.
@give seal
@end
@walk licence | Take Moth to the office
moth: What would you like to be? If you could choose?
kai: I don't know. For a long time I only knew what I didn't want to be. And you?
moth: A bus driver. At night. You switch the light off at the back, and they all fall asleep, and nobody has to talk. And in the morning you've brought them all somewhere. They get off, and they don't even know what you look like.
kai: Wouldn't you want them to know?
moth: No. I'd know it. [pause] I think I just want to be of use to somebody, without them having to look at me.
kai: Moth. I like looking at you.
moth: [very quietly] That's nice of you.
@there
@cut licence moth form=side
!moth pose=stand
%wide d=3
@beat 1
%detail d=5
kai~: It was closed. There was a sheet of paper on the door. Because of the New Year holidays the office would open again on the seventh of January.
%close moth
moth: [reading it carefully] Oh.
%close kai
kai: Then we'll come back. On the seventh, first thing in the morning. I'll pick you up.
%close moth
moth: You don't have to pick me up. I'll be there. [pause] Nine o'clock. I'll get the questions ready beforehand.
%two
@beat 1.5
moth: Kai? I've written you down in my book.
kai: What kind of a book?
moth: Just a book. It's not finished yet.
%behind d=5
kai~: I put it in my phone. The seventh, nine o'clock, Moth. I even gave it its own sound, a little bell, so that I wouldn't miss it.
@end
@leave moth
@set seal
moth>: thank you for today
moth>: a pigeon looked at me on the way home. i think it saw us together
@done

== m11b | A Hundred and Eight
@card New Year's Eve
@time 22.8 winter clear
alex>: nobody's going to be on their own tonight. that's an order
alex>: asakusa, eleven o'clock. moth's found a step that's warm
alex>: {loc shrine}
@go shrine | Meet everyone in Asakusa for the New Year's bells
@cut shrine alex,yuna,moth,mio form=ring
!moth pose=curb
!alex pose=stand
!yuna pose=stand
!mio pose=stand
%crane d=5
yuna: I can't feel my feet any more. Why does the new year always have to start outdoors?
alex: Because it's free. Who's got the noodles?
moth: I have. Five. I counted us.
%close kai
kai~: Five cups in a plastic bag, and five pairs of chopsticks with a rubber band round them. I'd never seen him look so sure of anything. He'd counted us, and it came to five.
%ring d=2
mio: What are we wishing for? You've got to say it out loud.
alex: You're not supposed to say it out loud.
mio: That's birthdays.
%close yuna
yuna: Then I'll start. [pause] I'd like somebody to look at me, and not want anything.
%close alex
@beat 2
alex: [gently] I'm looking at you right now.
%close yuna
yuna: You want my noodles.
alex: [laughs] Yes. All right. That's true.
%two alex kai
@beat 1
alex: I'd like to finish something. Just one thing. It doesn't even have to be good. I'd just like to know how it feels when you put the last bit on, and it's done.
%close moth
moth: I'd like to be on a bus.
yuna: Moth, sweetheart, you can go on a bus tomorrow.
moth: No. At the front. At the wheel.
%ring
@beat 2
alex: [softly] You'd be the best one that they've got.
%close mio
mio: I'd like a kettle. Kai knows about it.
%close kai
? Say it out loud
kai: I'd like this. The same thing again. Next year, the same step, and the same five of us.
@beat 1.5
kai~: Nobody said anything. Moth nodded, very seriously, as if I'd given him a job.
? Keep it to yourself
kai: I'm not going to say.
alex: He's wishing for a jacket that fits him.
kai~: I'd wished for exactly this. The same step and the same five cups. I didn't say it, because I was afraid that they'd hear how much I meant it. I've regretted that ever since.
?end
@sfx templebell
%far d=6
yuna: [whispering] That was the first one. They ring it a hundred and eight times. Once for everything that a person can suffer from.
moth: [quietly] That isn't very many.
%top d=6
kai~: We counted along, all the way to the end. Moth kept the time. At about the sixtieth Yuna fell asleep on Alex's shoulder, and Alex didn't move any more. I could see that his leg had gone to sleep. He didn't move.
%behind d=7
kai~: Sometimes somebody asks me if I'd undo it, the whole year, if I could. And then I think of that step. There were five of us, and it was warm from below, and nobody knew anything yet.
@end
moth>: happy new year kai
moth>: i've put the seventh in my phone, too. nine o'clock
@done
`;
