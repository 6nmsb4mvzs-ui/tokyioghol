// What the dealers say in free time, how one writes to them, and what others write when Kai has held
// out for a while.
//   == .. | the first message | who:..   a chat; the title is what Kai writes. @deal: they send a place
//   == ..met                             what they say when they have been written to and stand there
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

== coinmet | The man at the lockers
coin: You write like my sister. Full sentences.
coin: Quick. My bus is in four minutes.
coin: You found it, then. Some of them don't find it, and then it's my fault.

== auntiemet | Auntie
auntie: There you are. I've kept you a mandarin.
auntie: My nephew showed me how to send the little map. It goes blue when you've read it.
auntie: Sit down a minute, love. No? You're always in a hurry, you lot.

== smilemet | Smile
smile: You wrote, and here I am. When did anybody last do that for you?
smile: Take your time. I've sent the driver for cigarettes.
smile: You look better than last week. Let's do something about that.

== studentmet | The student
student: Hi. Hello. You didn't run. Thank you for not running.
student: I practised what I'd say, and now I've forgotten it. It's this. Do you want this?
student: My mum thinks I'm at the gym. I bought the bag and everything.

== junmet | Jun
jun: You're late. The soup place is shutting, and I'm standing here.
jun: Don't thank me. I hate it when they thank me.
jun: They boil their rice on that corner like they're angry with it. Smell that. Anyway.
jun: I used to finish at one, and my hands smelled of onions. Go on. What do you want?

== coin1 | you around | who:coin
coin>: who is this
kai>coin: kai. fridays
coin>: dont write names
@deal
coin>: ten minutes. then im a man waiting for a bus

== coin2 | its me | who:coin
coin>: its always somebody
@deal

== coin3 | you out tonight | who:coin
coin>: no
coin>: yes
@deal

== coin4 | hello | who:coin
coin>: one of these days youll text me happy new year by accident
@deal
coin>: look at your phone when you come. youre good at that

== coinsoon | me again | who:coin
coin>: i just saw you
coin>: go home. ask me in an hour if you still know how to spell

== coinno | you around | who:coin
coin>: its daytime. even the pigeons are ashamed
coin>: after three

== coinfar | cant get there. somewhere closer | who:coin
coin>: should i bring it to your bed
@deal

== coingone | . | who:coin
coin>: i stood there. i dont stand there

== auntie1 | are you there today | who:auntie
auntie>: Hello love. My nephew has made the letters bigger for me. I'm here.
@deal
auntie>: Mind the bicycles.

== auntie2 | hello auntie | who:auntie
auntie>: Yes dear. I was only peeling mandarins.
@deal
auntie>: There's one for you.

== auntie3 | its kai | who:auntie
auntie>: Who is this? Oh. It says so at the top.
@deal
auntie>: Bring me a newspaper if you pass one. Yesterday's will do.

== auntie4 | are you busy | who:auntie
auntie>: Me? I'm seventy four.
@deal

== auntiesoon | hello auntie | who:auntie
auntie>: You've only just been, love.
auntie>: Have you lost it? Look in your coat.

== auntieno | are you up | who:auntie
auntie>: I'm in bed, dear, and so should you be.
auntie>: After six. The kettle's on at six.

== auntierain | are you there today | who:auntie
auntie>: Not in this, love. My knees.
auntie>: Write again when it stops.

== auntiefar | cant get there. somewhere closer | who:auntie
auntie>: Is that too far for you? At your age?
auntie>: Well. I've got my trolley.
@deal

== auntiegone | . | who:auntie
auntie>: I've gone in, love. My tea was getting cold.

== smile1 | are you about | who:smile
smile>: For you? Always.
@deal
smile>: I'm in no hurry.

== smile2 | have you got a minute | who:smile
smile>: I was just thinking about you. Isn't that nice.
@deal

== smile3 | its kai. are you free | who:smile
smile>: I know who it is. I know everybody's number.
@deal
smile>: Watch the kerb, it's slippery there.

== smileowed | hello | who:smile
smile>: There he is. I'd started to worry.
@deal
smile>: Bring what's mine as well.

== smilesoon | are you about | who:smile
smile>: Already? I'm flattered.
smile>: Give it an hour, my friend.

== smileno | are you about | who:smile
smile>: I'm having lunch with my daughter. She's telling me about horses.
smile>: Tonight. After seven.

== smilefar | cant get there. somewhere closer | who:smile
smile>: Of course. You shouldn't have to walk.
@deal

== smilegone | . | who:smile
smile>: I waited for you. That's all right. I write these things down.

== student1 | hey are you around | who:student
student>: hi! yes. sorry. who is this
kai>student: kai
student>: ok. ok good. i thought you were my tutor
@deal
student>: please walk normally

== student2 | is it ok to write | who:student
student>: yes! no. yes. can you delete this after
student>: the whole chat i mean. not just this bit
@deal

== student3 | you free | who:student
student>: im in the library but i can come out
@deal
student>: if anybody asks were in the same seminar. its about lungs

== studentran | are you ok | who:student
student>: you RAN at me
student>: ive got a stitch. i didnt know you could get one in your back
@deal
student>: slowly this time. please

== studentsoon | hey are you around | who:student
student>: i only brought the one bag. sorry
student>: give me an hour? i have to go home for it and my mums in

== studentno | you up | who:student
student>: ive got an exam at nine
student>: i mean i have to sleep. or lie there. after eleven?

== studentfar | cant get there. somewhere closer | who:student
student>: oh good. somebody here keeps looking at my shoes
@deal

== studentgone | . | who:student
student>: i left. a dog was looking at me

== jun1 | are you working | who:jun
jun>: always
@deal
jun>: eat something first

== jun2 | you around | who:jun
jun>: ive been standing outside a noodle place for an hour
jun>: he salts the water at the end. at the END
@deal

== jun3 | jun | who:jun
jun>: yeah
@deal
jun>: bring something warm. not soup

== junsoon | you still there | who:jun
jun>: no
jun>: that was quick. give it an hour

== junno | are you working | who:jun
jun>: im asleep
jun>: after three. let it ring next time, i like the ringing

== junfar | cant get there. somewhere closer | who:jun
jun>: what am i, a bus
@deal

== jungone | . | who:jun
jun>: went. it got cold

== auntiehi | . | who:auntie
auntie>: Hello love, this is Auntie from behind the pinball hall. My nephew put you in my telephone.
auntie>: You write to me and I send you a little map. It's very clever.

== studenthi | . | who:student
student>: hi. this is me. from before. you gave me your number on a crisp packet
student>: just write if you need anything. i mean not anything. you know

== smilehi | . | who:smile
smile>: This is my number, my friend. I had yours already.
smile>: You never have to come looking for me again. You only have to write.

== coinhi | . | who:coin
coin>: new number. dont save it
coin>: dont come to the lockers and stand about. write first

== heldmio | Held out
mio>: you walked past yesterday
mio>: i saw it. you looked at your shoes the whole time and walked past
mio>: thats all. i just wanted somebody to have seen it

== heldalex | Held out
alex>: you sounded different on the phone
alex>: awake or something
alex>: its probably nothing. im writing it down anyway
`;
