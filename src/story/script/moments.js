// Meetings one comes across while walking about freely: not needed for the story, but they are
// about the same people. Each: == id | title | after:<chapter> before:<chapter> place hours
export default String.raw`
== s1 | Ten to eight | after:c05 before:c30 at:marubench from:9 to:17
@cut marubench salary form=bench
!salary pose=bench
!kai pose=stand at=-1.3,1.0,2.2
%far d=4
@beat 2
%two
salary: Not so loud, please. The good morning. People look round.
kai: Sorry.
salary: No, no. It was a nice one.
!kai pose=bench at=-0.42,0,0.15,0.45
%two d=3
@beat 1.6
%close salary
salary: I leave the house at ten to eight. She irons me a shirt for it. How am I supposed to tell her after that shirt?
%close kai d=3
@beat 1.4
%two
kai: Since when?
salary: April. [pause] I know every pigeon here. That one's got a limp. He's more punctual than I am.
%push salary d=4
@beat 2
salary: At five I go home and say it was a long day. That's the only part that's true.
%far d=5
@beat 2.6
@end

== s2 | The pram | after:c05 before:c27 at:riverpram from:10 to:18
@cut riverpram akari form=face
!akari pose=rail
!kai pose=stand
%far d=4
@beat 1.8
%two
akari: You're the boy with the parcels.
kai: How old is he now?
akari: Eleven weeks. [pause] You said his name. At the door. You said, is that Haru, and I thought, yes. That's Haru. I'd only ever said "he" up to then.
%close akari d=3
@beat 1.6
akari: He sleeps when I push. So I push. I've been as far as the sea with him, nearly.
%close kai
kai: And when do you sleep?
%push akari
akari: [smiles, tired] That's what the parcels are for.
%two d=3
@beat 1.8
%close kai
kai: I shouldn't bring them any more.
%close akari
akari: Then somebody else brings them. [quietly] But he won't know what he's called.
%far d=5
@beat 2.6
@end

== s3 | The same pram | after:c27 before:c34 at:riverpram from:10 to:18
@cut riverpram gran form=face
!gran pose=stand
!kai pose=stand
%far d=4
@beat 1.8
%two
kai: Is that Haru?
gran: Do I know you?
kai: I used to bring something to the house. Parcels.
%close gran d=2.6
@beat 1.4
gran: Then you're the boy who said his name. She's asked after you. [pause] She's in a clinic by the lake. Since March. They're allowed to ring on Sundays.
%close kai
kai: How is she?
%push gran
gran: She sleeps. She says she'd forgotten that you wake up again afterwards.
%two d=3
@beat 1.8
gran: He's got four teeth. Do you want to see? He bites, mind.
!kai laugh=1
%close kai d=3
@beat 1.4
%far d=5
@beat 2.4
@end

== s4 | Three plates | after:c08 before:c15 at:seijowin from:18 to:21
@cut seijowin father,mother,hina form=dinner plates=3
!kai exit
!father pose=sit
!mother pose=sit
!hina pose=sit
%window d=7
@beat 5
%on jacket r=1.4 d=4
@beat 2.6
@end

== s5 | Four plates | after:c20 before:c27 at:seijowin from:18 to:21
@cut seijowin father,mother,hina form=dinner plates=4
!kai exit
!father pose=sit
!mother pose=sit
!hina pose=sit
%window d=8
@beat 6
%on jacket r=1.4 d=4
@beat 2.6
@end

== s6 | The roof in Shimokitazawa | after:c28 before:c34 at:fumiroom from:9 to:17
@sfx case
@beat 0.6
@sfx tick
@beat 0.4
@cut fumiroom x4 form=face
!x4 pose=work
!kai pose=stand
%far d=5
@beat 2.4
%on tin r=0.9 d=3
@beat 1.6
%close kai d=3.4
@beat 1.8
@end
alex>: they did the roof
kai>alex: im standing in front of it
alex>: is it straight
kai>alex: no
alex>: good. she wouldve hated straight

== s7 | On the roof at night | after:c08 before:c14 at:roof from:22 to:28
@cut roof mio form=ledge
!mio pose=ledge
!kai pose=ledge
%behind d=7
@beat 4
%close mio d=5
@beat 3
%lamps d=5
@beat 3
!mio lean=kai
%behind d=8
@beat 6
@end

== s8 | On the roof again | after:c30 before:c34 at:roof from:22 to:28
@cut roof mio form=ledge
!mio pose=ledge
!kai pose=ledge
%behind d=6
@beat 3.4
%two
mio: The green one's quicker tonight.
kai: They're the same.
mio: You always say that. [pause] I like that you always say that.
%lamps d=6
@beat 4
!mio lean=kai
%behind d=7
@beat 5
@end
`;
