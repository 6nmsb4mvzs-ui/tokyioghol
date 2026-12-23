// Meetings one comes across while walking about freely: not needed for the story, but they are
// about the same people. Each: == id | title | after:<mission> before:<mission> place hours
export default String.raw`
== x1 | Alex and the vending machine | after:m02 before:m13 at:vend1 from:12 to:24
@cut vend1 alex form=side
!alex pose=lean
alex: Kai! Perfect. Settle something. Is corn soup a drink or a food?
kai: It's in a drinks machine.
alex: That's not an answer, that's a location.
kai: Drink.
alex: There's CORN in it. You have to chew.
kai: You chew it?
alex: Of course I chew it! What, you just let the corn go past? Like it's on a train?
@beat 1
alex: [pleased] See, this is what I miss at night. Nobody argues properly with me at night.
@end

== x2 | Yuna's practice | after:m03 before:m12 at:aquarium from:18 to:26
@cut aquarium yuna form=face
!yuna pose=hip
yuna: Say something mean to me.
kai: What? No.
yuna: I'm practising. There's this new girl at the club, and she's got a way of being nice that's basically stabbing.
kai: Your eyelash is coming off.
yuna: [gasps, delighted] That's GOOD. That's really good. That hurt.
kai: No, it's actually coming off.
yuna: Oh my god.
@end

== x3 | Moth and the cat | after:m03 before:m12 at:warm2 from:3 to:11
@cut warm2 moth form=side
!moth pose=crouch
moth: [whispering] Don't move. She's deciding about you.
kai: What happens if she decides no?
moth: Then you come back tomorrow. That's all. She doesn't hold it against you.
@beat 2
moth: People should do that.
@end

== x4 | Mio, off shift | after:m05 before:m12 at:floristout from:4 to:9
@cut floristout mio form=curb
!mio pose=curb
!kai pose=curb
mio: Do you want to know what I threw away tonight? Two hundred carnations. They weren't dead. They were just yesterday's.
kai: Couldn't you give them to somebody?
mio: I did. Every taxi between here and the station's got a carnation under the wiper. They're going to think there's a war on. Or a wedding.
kai: You're a bit strange, you know that?
mio: Thank you. I work at it.
@end

== x5 | Gen's missing horse | after:m10 before:m24 at:gen2 from:8 to:20
@cut gen2 gen form=benchside
!gen pose=bench
!kai pose=bench
gen: You know why I like this game? Nobody's ever lost by waiting.
kai: You lose on time, in a tournament.
gen: That's why I don't play in tournaments.
@beat 1.5
gen: I had a wife who said I was the most patient man in Tokyo. Then she waited thirty six years for me to come home before midnight. So who was the patient one, eh?
kai: Where is she now?
gen: Osaka. With a dentist. [chuckles] He's home by six. Good for her. I mean it. Your move.
@end

== x6 | Fumi in the garden | after:m07 before:m18 at:fumi from:9 to:16
@cut fumi fumi form=face
!fumi pose=stand
fumi: You're the thin one! Is Alexander still sleeping? He's a good boy. He hums in his sleep. All the bass parts.
kai: I didn't know that.
fumi: I put money in a tin, you know. For the roof. And he takes it. [quietly] He thinks I forget. So I put some more in. A boy ought to have something he can steal from somebody who loves him.
@beat 2
kai: Does he know you know?
fumi: Certainly not. It would ruin it.
@end

== x7 | Jun, on a break | after:m08 before:m18 at:junspot from:20 to:28
@cut junspot jun form=side
!jun pose=smoke
jun: What do you want?
kai: Nothing. I was walking.
jun: [grunts] There's a noodle place there. They put the egg in too early. Every night. I can see it from here. It's killing me.
kai: So tell them.
jun: [bitter laugh] Yeah. Hello, I break people's fingers, your egg's overdone.
@beat 2
jun: Six and a half minutes. Then cold water. If you ever have a kitchen. Now get lost.
@end

== x8 | Tomoe alone | after:m15 before:m25 at:van from:18 to:27
@cut van tomoe form=van
!tomoe pose=work
tomoe: You're early. Peel.
kai: Can I ask you why you do this?
tomoe: My son was called Daichi. He liked trains and he hated tomatoes. He was twenty two.
@beat 2
tomoe: I had thirty one years of nursing, and he was in the next room, and I thought, he's sleeping late. [pause] So now I knock. That's all it is. I just go round the city, knocking.
kai: I'm sorry.
tomoe: Don't be sorry. Be on time. You're peeling that like it insulted you.
@end

== x9 | Yuna calls from Mitaka | after:m20 before:m26 at:shelterfront from:8 to:19
@cut shelterfront yuna form=face
!yuna pose=stand
yuna: Visitor! I've got a visitor! Everybody, this is my brother, he's useless.
kai: Hi, everybody.
yuna: Guess what I did this morning. I slept until six. On PURPOSE. And then I made three hundred rolls, and a man bought one, and he said thank you, and he didn't look at anything but the roll.
@beat 1.5
yuna: [quieter] I cried in the flour a bit. It's fine. It makes them saltier.
@end

== x10 | Hina's homework | after:m17 before:m25 at:seijopark from:15 to:19
@cut seijopark hina form=benchside
!hina pose=bench
!kai pose=bench
hina: I've got to write an essay. "A person I admire." Dad said do an astronaut.
kai: Do an astronaut.
hina: I'm doing you.
kai: [alarmed] Hina, no. Please don't do me.
hina: I've already got the first line. "My brother got lost, and he's walking back." Is there a comma after lost?
@beat 2.5
kai: [thick] Yeah. There's a comma after lost.
@end

== x11 | Arakawa's crossword | after:m18 before:m25 at:arcade from:19 to:27
@cut arcade ara form=side
!ara pose=lean
ara: Five letters. "What the night owes the morning."
kai: Sleep.
ara: [counts] Huh. That fits. I had "money".
@beat 1.5
ara: My daughter's your age. She doesn't talk to me. I've arrested half the people who hurt kids like you, and I've never once asked her how her day was.
kai: You could text her.
ara: What would I say?
kai: "Did you get home okay."
@beat 1.5
ara: [slowly] That's a good one.
@end

== x12 | The song | after:m24 before:m27 at:flat from:0 to:24
@cut flat form=solo
!kai pose=sitdown
%two d=2
@music alexsong
kai~: He was right about the drummer. You think it's a mistake, the first time. Then you hear the bass lean back and leave the space.
kai~: Four minutes eleven. At the end there's a door, and you can hear Fumi say, is that you? And he left it in.
@end
`;
