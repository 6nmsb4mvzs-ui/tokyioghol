// What the dealers say in free time, and what others write when Kai has held out for a while.
export default String.raw`
== coin | The man at the lockers
coin: You're standing there like a man who's lost his mum. Walk.
coin: You again. You used to come on Fridays.
coin: Did I ask how you are? Then don't ask how I am.
coin: Two police at the ticket gates. We're both looking at the timetable now.

== auntie | Auntie
auntie: Have you rung your mother? You should ring your mother, love.
auntie: The green ones are new. My nephew says they're the same. He says that about everything.
auntie: That boy with the bass used to help me carry my shopping. I haven't seen him for such a long time.
auntie: You look dreadful. Eat something with it, will you?

== smile | Smile
smile: You know what I like about you? You always come back. My wife didn't.
smile: Pay me next week. What's a week between friends?
smile: I was in your neighbourhood. Nice plant you've got in the window.
smile: I never forget a face. Or a door.

== student | The student
student: Are you... you're not police, are you? You have to say if you are. I think. I read that somewhere.
student: It's only until the exams. Honestly. I'm studying pharmacy. I know that's funny.
student: Could you not stand so close? Sorry. You can stand there. Sorry.

== junride1 | Jun
@cut RIDE jun form=car v=1
!jun pose=car
!kai pose=car
%two d=4
@beat 1.8
%close jun
jun: Look at that. Forty seats, and he's got one pan. That's going to be a massacre.
%from 0.02,1.2,-0.05 to=0,0.8,0.82 fov=42 d=3
@beat 1.6
%two d=4
@beat 2
%close jun
jun: Get out here. No, here. There's a camera at the corner.
@end

== junride2 | Jun
@cut RIDE jun form=car v=1
!jun pose=car
!kai pose=car
%behind d=4
@beat 2
%two
jun: You should've been something with your hands. You've got patient hands.
%hands kai d=3
@beat 1.8
%two d=5
@beat 3
@end

== heldmio | Held out
mio>: you walked past yesterday
mio>: i saw it. you looked at your shoes the whole time and walked past
mio>: thats all. i just wanted somebody to have seen it

== heldalex | Held out
alex>: you sounded different on the phone
alex>: awake or something
alex>: its probably nothing. im writing it down anyway
`;
