// The story: the missions between the big turns. They are where one gets to know people.
export default String.raw`
== m04b | New Skin
@time 14.2 autumn clear
yuna>: you have MONEY now. alex told me. he tells me everything
yuna>: you cannot keep dressing like a haunted scarecrow. im taking you shopping
yuna>: {loc shopstreet}
@go shopstreet | Meet Yuna in Harajuku
@cut shopstreet yuna form=face
!yuna pose=hip
%over kai yuna
yuna: Turn around. All the way. Slowly. Oh, babe. No.
kai: What's wrong with it?
yuna: It looks like you found it. ON somebody.
%close yuna
yuna: Rule one of not falling apart. You dress like the person you're going to be on Thursday.
kai: Why Thursday?
yuna: Because nobody can plan further than Thursday. Come on!
@end
@join yuna
@shop clothes | Buy something new to wear
yuna: Not that. Not that. That's a curtain.
yuna: You know I sew? I wanted to go to the fashion school. I had the form and everything. I had a pattern for a coat with eleven pockets.
kai: Why eleven?
yuna: One for every thing you'd need if you had to leave in a hurry. I'd thought about it a lot.
yuna: My stepdad threw the sewing machine off the balcony. It didn't even break. It just lay there and hummed.
kai: Did you get it back?
yuna: I took a picture of it. It's still my lock screen.
@there
@go booth2 | Go to the photo booth with Yuna
@cut booth2 yuna form=side
!yuna pose=peace
!kai pose=stand
%selfie d=2
yuna: Look at the camera! Not like that. Like you don't owe it money.
@sfx shutter
%selfie d=1.5
@sfx shutter
%two
yuna: [looking at the strip, softer] Oh, look at us. We look like people with a car.
%close kai
kai: Yuna. Who paid for the bags? At the till?
%close yuna
yuna: [breezy] The card did.
kai: And who pays the card?
yuna: Thursday does.
%two
@beat 1.5
yuna: [quieter] Don't look at me like a big brother. I'm the big one. I've got four years on you. Here. Half the strip's yours.
kai~: She cut it exactly in the middle. She was always very fair, with the things that didn't cost anything.
@end
@leave yuna
yuna>: you looked CUTE today. illegal levels
yuna>: dont tell rei i said that
@done

== m07b | Night Flowers
@time 23.2 winter clear
mio>: do you have a driving licence
kai>mio: yes
mio>: do you have anywhere to be till five
kai>mio: no
mio>: our driver quit. he fell in love with a customer. come and be a driver
mio>: {loc florist}
@go florist | Meet Mio at the florist
@cut florist mio form=face
!mio pose=stand
%over kai mio
mio: Four deliveries. One at a time, no braking. The orchids are nervous.
kai: What do I do?
%close mio
mio: You drive. I'll do the faces. Everybody makes a face when the flowers come. That's what they really pay for.
@end
@car floristcar
@passenger mio
@drive office | Deliver to the office tower in Nishi-Shinjuku
mio: Card says, congratulations on your promotion. It's from himself.
kai: How do you know?
mio: Same handwriting on the envelope and the card. Second one this month. He signs for them very loudly, so the others hear.
kai: That's sad.
mio: It's a bit sad. But he always asks me if I've eaten.
@there
@use office | Deliver the flowers
@sfx bell
@drive lovehotel | Deliver to the hotel on the hill in Shibuya
mio: Ah. Room three oh one. White roses, no card. It's the same couple every year.
kai: Romantic.
mio: They're about eighty. They've got a perfectly good house. They told me, at home we're somebody's grandparents.
kai: [laughs] That's the best thing I've heard all week.
mio: This city's like that. You think you've found the dirtiest place in it, and there's two old people inside, holding hands.
@there
@use lovehotel | Deliver the flowers
@sfx bell
@drive roadside | Deliver to the crossing in Ebisu
mio: [quiet] This one isn't for a door.
kai: What do you mean?
mio: You'll see. It's a standing order. First of every month. Just stop by the railing.
@there
@cut roadside mio form=side
!mio pose=crouch
%far d=4
mio: She was nine. It was a truck. The driver orders them. He's never missed one.
%two
kai: The driver does?
%close mio
mio: He can't come himself. He says he hasn't got the right. So I put them down, and I say, he sends his love, and he doesn't know what to do with his hands.
%behind d=4
@beat 2
mio: [softly] He sends his love.
@end
@drive hospital | The last one. The night ward in Hongo
kai: Does it get to you? Doing this?
mio: It's the opposite. All day long people pretend. Then it's four in the morning and somebody needs a flower, and there's no pretending left. It's the honest shift.
kai: And who sends you flowers?
mio: [laughs] Nobody sends a florist flowers. It'd be like giving a baker bread.
kai~: I thought about that all the way up the hill.
@there
@cut hospital mio,nurse form=three
!nurse pose=arms
!mio pose=give item=roses
%over mio nurse
nurse: [tired, tender] For bed nine? Oh. She's just gone. Ten minutes ago.
%close mio
@beat 2
mio: Was somebody with her?
%close nurse
nurse: I was. I'd only gone in to do the drip. She thought I was her sister. So I was her sister.
%close mio
mio: Then these are for you.
%close nurse
@beat 1.5
nurse: [undone by it] Nobody's ever... Thank you.
%two
@end
@time 5.1 winter clear
@cut floristout mio form=curb
!mio pose=curb
!kai pose=curb
%wide d=3
mio: You're a terrible driver.
kai: The orchids lived.
%two
@beat 1
!kai pose=give item=tulip
%detail
kai: Here. It's from the bucket. I'll pay for it.
%close mio
@beat 2
mio: [very quiet] It's rosemary.
%close kai
kai: You can't feel sorry for yourself and smell it at the same time.
%push mio
@beat 1.5
mio: [thickly] That's the face, Kai. That's the one they pay for.
@end
@done

== m09b | Pigeons
@time 13 winter clear
moth>: kai are you busy
moth>: its ok if you are
moth>: its a small thing
kai>moth: never busy. whats up
moth>: i have to go to a place with a counter and i dont like counters
moth>: {loc mothmeet}
@go mothmeet | Meet Moth in Akihabara
@cut mothmeet moth form=face
!moth pose=stand
%over kai moth
moth: [shy] Thank you for coming. You can go if you want. I've got snacks.
kai: What's the place with the counter?
%close moth
moth: The driving office. I had a licence, and then I didn't renew it, and then I was scared of the letter, and then there were a lot of letters.
%close kai
kai: You can drive?
%close moth
moth: I'm really good. You wouldn't think so. My dad had a delivery van. I know all the roads up to Nagoya. I just don't like the talking part.
%two
kai: Okay. So I'll do the talking part.
moth: [relieved breath] Okay. Can we do something nice first? So there's something nice on both sides of it?
@end
@join moth
@walk arcadef | Go to the arcade with Moth
moth: Did you know pigeons can recognise a face? They did a study. If you're bad to one, it tells the others.
kai: Seriously?
moth: So somewhere there's a pigeon who knows everything about me.
kai: That's either really nice or really scary.
moth: I decided it's nice. It took me about a week.
@beat 3
moth: You walk like you're going to say sorry to somebody.
kai: Do I?
moth: It's okay. I do it as well. We could say it's a style.
@there
@cut arcadef moth form=side
!moth pose=arcade
!kai pose=arcade
%two d=2
moth: [concentrating] You don't aim at the toy. Everybody aims at the toy. You aim at the string on the label.
@sfx arcade
%close moth
@beat 2
moth: [soft gasp] There.
@sfx win
%two
kai: First try! How did you do that?
moth: I've watched it for four months. It's my first try. But it's not my first watch.
%close moth
moth: It's a seal. I think. Or a potato that believes in itself. Do you want it?
%close kai
kai: You won it.
%close moth
moth: I know. That's why I can give it to somebody.
@give seal
@end
@walk licence | Take Moth to the office
moth: What do you want to be? If it wasn't you?
kai: Good question. Somebody who picks up the phone.
moth: I'd like to be a night bus driver. All the lights off, and everyone asleep, and you're the only one who knows where you are.
kai: You'd be brilliant at that.
moth: You've got to renew the licence, though.
kai: Yeah. You've got to do that first.
@there
@cut licence moth form=side
!moth pose=stand
%wide d=3
kai~: It was shut. There was a paper on the door. Closed until the sixth, for the New Year holidays.
%close moth
moth: [reading it carefully] Oh.
%close kai
kai: It's fine. We come back. The seventh, first thing. I'll do the talking part.
%close moth
moth: [brightly, relieved and sad at once] The seventh. Okay. That's good. That's still both sides nice.
%two
moth: Kai? I wrote you in my book.
kai: What book?
moth: Just a book. It's not finished.
%behind d=5
kai~: The seventh. I put it in my phone. I had it in my phone, with a little bell on it.
@end
@leave moth
@set seal
moth>: thank you for today
moth>: a pigeon looked at me on the way back. i think you made a good impression
@done

== m11b | Bells
@card New Year's Eve
@time 22.8 winter clear
alex>: ATTENTION FAMILY
alex>: nobody is spending tonight in a net cafe, a club, or a bucket of flowers
alex>: asakusa. 11. moth has found a warm step
alex>: {loc shrine}
@go shrine | Meet everyone in Asakusa for the New Year's bells
@cut shrine alex,yuna,moth,mio form=ring
!moth pose=curb
!alex pose=stand
!yuna pose=stand
!mio pose=stand
%crane d=5
yuna: I'm FREEZING. Why does the new year have to be outside?
alex: Because inside costs money. Who's got the noodles?
moth: I've got five. I counted us.
%close kai
kai~: He'd counted us. Five cups, in a bag, with five pairs of chopsticks. He'd put a rubber band round them.
%ring d=2
mio: What are we wishing for? You've got to say it, or it doesn't know who it's for.
alex: You're NOT supposed to say it!
mio: That's birthdays.
%close yuna
yuna: I'll go first. I wish for one person to look at me and not want change.
%close alex
@beat 1
alex: Blimey, Yuna. I was going to say a pool.
%close yuna
yuna: And a pool.
%two alex kai
alex: All right, all right. Mine. [breath] I'd like to finish something. One thing. It doesn't have to be good.
%close moth
moth: I'd like to be on a bus.
alex: Mate, you can be on a bus tomorrow. It's two hundred yen.
moth: Driving it.
%ring
@beat 1.5
alex: [softly] Yeah. All right. That's a better one.
%close mio
mio: Mine's a kettle. Kai knows.
%close kai
? Say it out loud
kai: This. I'd like this. Again next year. Exactly this, with the same five cups.
? Keep it to yourself
kai: I'm not telling.
alex: He's wishing for a jacket that fits.
kai~: I was wishing for this. The same five cups. I didn't say it, because I thought if I said it, somebody would hear how much I meant it.
?end
@sfx templebell
%far d=6
yuna: [whispering] There. That's the first one. A hundred and eight, they do. One for every stupid thing a person can want.
alex: We'll be here a while, then.
%top d=6
kai~: We counted all of them. Moth kept time. By the sixtieth, Yuna was asleep on Alex, and Alex didn't move, not even his foot, not even when it hurt.
%behind d=7
kai~: If somebody asked me, was it worth it. All of it, the whole year. I'd say, come here. Sit on this step. It's warm. Look at them.
@end
moth>: happy new year kai
moth>: i put the seventh in my phone too
@done
`;
