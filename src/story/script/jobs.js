// Small things people need done, and what they pay for it. Who asks (in the street or by message),
// what they say when they hand something over, what is said at the doors of the city.
//   who_kindN      a chat with an offer in it: @job kind takes it on, @nojob leaves it
//   who_hi         the first message of somebody who has got the number from somebody else
//   who_no, who_off   nothing to do today; one cannot do it after all
//   who_first      what somebody says who asks in the street, up to the question
//   everything else: one of the lines at a time, all of them once before any comes again
export default `
// ================================================================ Tetsu, parcels
== tetsu_parcels1 | got anything to carry | who:tetsu kind:parcels
tetsu>: three doors. all of them near you. the vans full and so am i
? ok where are you
tetsu>: standing next to it. ill hand you them. dont stack them on the wrong side
@job parcels
? not today sorry
tetsu>: fair. id say no as well if they let me
@nojob
?end
== tetsu_parcels2 | need a hand today | who:tetsu kind:parcels
tetsu>: do you want to be me for half an hour. the pay is bad and nobody waves
? sure
tetsu>: three of them. one says fragile. they all say fragile
@job parcels
? not today
tetsu>: smart
@nojob
?end
== tetsu_parcels3 | anything on your van for me | who:tetsu kind:parcels
tetsu>: my scanner says im eleven hours behind. i didnt know there were eleven hours
tetsu>: can you take three off me
? on my way
tetsu>: im writing your name on the good list
@job parcels
? cant right now
tetsu>: no no its fine. its only eleven hours
@nojob
?end
== tetsu_hi | hi | who:tetsu kind:parcels
tetsu>: hey its tetsu. parcels. somebody told me you walk a lot
tetsu>: want to walk with parcels
? depends. how many
tetsu>: three. and i pay the same day, i know what its like
@job parcels
? not really
tetsu>: ok. ill ask again some time, im like that
@nojob
?end
== tetsu_no | got anything to carry | who:tetsu
tetsu>: nothing. first time since spring. im just sitting in the van listening to it tick
== tetsu_off | cant do it after all. sorry | who:tetsu
tetsu>: ok. put them back with me, or leave them where you got them. ill find them, i always find them
== tetsu_paid | x | who:tetsu
tetsu>: three doors, no complaints. thats not a thing that happens
tetsu>: they all signed. one of them drew a flower
tetsu>: sent you the money. dont spend it on a van
== tetsu_paidlate | x | who:tetsu
tetsu>: one rang me and said it took a while. i said so does everything
== tetsu_first | Tetsu
tetsu: Hey. You with the backpack. Are you going somewhere, or just walking?
tetsu: My foot's gone. I stepped off the van like I do two hundred times a day, and today there was nothing there. I've still got three parcels.
tetsu: They're all round the corner. Would you?
== tetsu_yes | Tetsu
tetsu: You're a lifesaver. Give me your number, I'll send you the money when they've signed.
== tetsu_get | Tetsu
tetsu: Here. The addresses are on them, in my handwriting, so good luck.
tetsu: Take the big one first, or it'll annoy you all the way round.
tetsu: Ring once. If you ring twice they come out angry, and then you're standing there being the reason.

// ================================================================ Kayo, the flower shop
== kayo_flowers1 | do you need somebody today | who:kayo kind:flowers
kayo>: I do! A bouquet, one address, not far.
kayo>: It has to be carried by a person. I don't trust bicycles.
? im coming
kayo>: I'll wait outside with it.
@job flowers
? sorry not today
kayo>: Then I'll shut for half an hour and take it myself. Don't feel bad. A little bad is fine.
@nojob
?end
== kayo_flowers2 | any flowers to deliver | who:kayo kind:flowers
kayo>: Are you nearby? A man has just bought half my shop and doesn't want to be seen carrying it.
? ill take them
kayo>: You're a treasure. Come to the front.
@job flowers
? cant sorry
kayo>: Never mind. Then he'll have to be brave.
@nojob
?end
== kayo_hi | hello | who:kayo kind:flowers
kayo>: Good day, this is Kayo from the flower shop. I was told you carry things and don't drop them.
kayo>: Is that still true?
? mostly
kayo>: That will do. I have a bouquet that needs to be somewhere today.
@job flowers
? not at the moment
kayo>: I'll keep the number. Flowers happen every day.
@nojob
?end
== kayo_no | do you need somebody today | who:kayo
kayo>: Not today. Two people came in, and one of them only wanted to smell.
== kayo_off | i cant do it after all. sorry | who:kayo
kayo>: That's a pity. Put them in some water, wherever they are.
== kayo_paid | x | who:kayo
kayo>: She rang me! Not one petal missing, she says.
kayo>: I heard they arrived. I've sent you the money, and I put a little on top.
kayo>: Thank you. You may do that again.
== kayo_paidhurt | x | who:kayo
kayo>: I was sent a photograph. I'd call it a salad.
kayo>: Next time walk, please. They don't like running. I've taken the broken ones off your money.
== kayo_get | Kayo
kayo: Hold them like this. No, not like a hammer. There. That's it.
kayo: And don't run with them. They've been cut once today, that's enough.
kayo: He didn't write anything on the card. I asked him three times. He said she'd know.
kayo: It's yellow this time. He always takes the yellow ones.

// ================================================================ Tomoe, soup
== tomoe_soup1 | do you need anything taken somewhere | who:tomoe kind:soup
tomoe>: Yes. Somebody has not come for his soup in two days.
tomoe>: So the soup goes to him.
? ill take it
tomoe>: Good. It is hot now. It should be hot there.
@job soup
? i cant today
tomoe>: Then I will shut the van and go. It is only a knee.
@nojob
?end
== tomoe_soup2 | anything i can carry for you | who:tomoe kind:soup
tomoe>: One pot. One street. No hands free.
? coming
tomoe>: Eat something first. I can hear you have not.
@job soup
? sorry not now
tomoe>: It is all right. I asked early.
@nojob
?end
== tomoe_no | do you need anything taken somewhere | who:tomoe
tomoe>: Today everybody came by themselves. I counted.
== tomoe_off | i cant do it after all. sorry | who:tomoe
tomoe>: Bring me the pot back when you can. I only have the four.
== tomoe_paid | x | who:tomoe
tomoe>: The pot was empty. That is the best thing a pot can be.
tomoe>: I put something in your account. Do not send it back. I know you.
== tomoe_paidhurt | x | who:tomoe
tomoe>: It was cold, I hear. Cold is still eaten. Next time a little quicker.
== tomoe_get | Tomoe
tomoe: Keep it level. If it comes out at the side, it isn't soup any more, it's washing.
tomoe: They won't say thank you. They'll say it's too much. It's the same thing.
tomoe: Straight there. Not by way of anywhere.

// ================================================================ Ren, the noodle place
== ren_food1 | need a driver today | who:ren kind:food
ren>: YES
ren>: two bowls, ten minutes away, and im alone in here with a fryer
? pack it up, im coming
ren>: its packed. its been packed. its looking at me
@job food
? sorry man not today
ren>: ok. ok its fine. ill just clone myself
@nojob
?end
== ren_food2 | any orders going out | who:ren kind:food
ren>: one. same address as every night. same order. they never write anything in the note
? ill bring it
ren>: legend. its on the counter outside
@job food
? cant tonight
ren>: k. they wont complain. thats the worst part
@nojob
?end
== ren_hi | hey | who:ren kind:food
ren>: yo is this kai. im ren, i cook at the noodle place. our delivery guy fell in love and moved to osaka
ren>: do you want his job for like twenty minutes
? just the twenty minutes
ren>: thats what he said
@job food
? im good thanks
ren>: understandable
@nojob
?end
== ren_no | need a driver today | who:ren
ren>: dead in here. im cutting onions for fun
== ren_off | cant do it after all sorry | who:ren
ren>: nooo. ok. staff meal it is
== ren_paid | x | who:ren
ren>: they said it was still steaming. STEAMING. i told everyone. theres nobody here but i told them
ren>: money's sent. you're faster than osaka guy
ren>: no complaints, thats basically five stars
== ren_paidhurt | x | who:ren
ren>: they say it was cold. not your fault. ok a bit your fault. sent you what i could
== ren_get | Ren
ren: Hot. And I mean hot at theirs, not just hot here.
ren: It's one bowl. He rings up every night, orders one bowl, and then asks me how my day was.
ren: If they ask about the egg, there's an egg in it. Everybody asks about the egg.

// ================================================================ Goro, driving somebody
== goro_ride1 | does anyone need driving | who:goro kind:ride
goro>: Good evening. One passenger, one address. My back has gone home without me.
goro>: You have a car, I hope. And a licence. I won't ask about the licence.
? ill drive
goro>: Drive as if there were a glass of water on the dashboard. I did that for thirty years. There was a glass.
@job ride
? not tonight sorry
goro>: No harm done. There are eleven thousand taxis in this city. One of them will stop.
@nojob
?end
== goro_ride2 | anyone waiting for a taxi | who:goro kind:ride
goro>: Somebody is standing in the street and I told them ten minutes. That was ten minutes ago.
? where
goro>: Stop right in front of them. Nobody likes to run after a car.
@job ride
? i cant
goro>: Then I will ring them and be ashamed. I'm used to it.
@nojob
?end
== goro_hi | good evening | who:goro kind:ride
goro>: Good evening. My name is Goro, I drive a taxi. Tetsu says you have a car and nothing against driving at night.
goro>: I have a passenger too many. Would you?
? why not
goro>: I'm obliged to you. Go gently. They're people, not parcels, whatever Tetsu says.
@job ride
? rather not
goro>: That's an honest answer. Good night.
@nojob
?end
== goro_no | does anyone need driving | who:goro
goro>: Nobody. They've all got home. It's a nice thought, isn't it.
== goro_off | i cant do it after all. sorry | who:goro
goro>: Better now than at the kerb. I'll see to it.
== goro_paid | x | who:goro
goro>: They rang to say thank you. Nobody ever rings to say thank you.
goro>: Your part of the fare is with you. I kept the coins for the glass.
goro>: Well driven, I'm told.
== goro_paidhurt | x | who:goro
goro>: I hear the glass fell over. I've sent you the fare. The tip went to the dry cleaner's.

// ================================================================ Rika, the case
== rika_case1 | need anything fetched | who:rika kind:case
rika>: I've done something stupid. My case is still standing in somebody's hall and I'm already at the next piano.
? ill get it
rika>: You're an angel. Carry it upright, please. It's older than both of us.
@job case
? i cant right now
rika>: It's all right. I'll tune this one by ear and apologise.
@nojob
?end
== rika_case2 | everything ok | who:rika kind:case
rika>: No. I've left the case again. Don't laugh.
? im not laughing. where is it
rika>: You are. I can hear it from here.
@job case
? cant today sorry
rika>: Then I'll walk back. It'll teach me. It won't.
@nojob
?end
== rika_no | need anything fetched | who:rika
rika>: For once I've got everything with me. I've checked twice. I'm checking again.
== rika_off | i cant do it after all. sorry | who:rika
rika>: Then I'll go and get it tonight. Don't worry.
== rika_case | Rika
rika: There it is. It was my teacher's. I've never once left it anywhere, and today I just walked out.
rika: You carried it upright. Nobody carries it upright.
== rika_paid | Rika
rika: Here. And don't argue, I've had a very out of tune afternoon.
rika: Take it. If you say it's too much, I'll make you turn the pages.

// ================================================================ Mrs. Oda, two houses on
== oda_shop1 | do you need anything from the shop | who:oda kind:groceries
oda>: THIS IS MRS ODA. I DO. THE STAIRS ARE WET AND I AM SEVENTY SIX
oda>: LEEKS AND MILK. NOT THE BLUE MILK
? leeks and milk. ok
oda>: AND A RECEIPT PLEASE
@job groceries
? i cant today, sorry
oda>: THEN I WILL EAT RICE
@nojob
?end
== oda_shop2 | is there anything i can get you | who:oda kind:groceries
oda>: HOW DID YOU KNOW. THERE IS NO MILK. THERE IS ALSO NO LEEK BUT I CAN LIVE WITHOUT LEEK
oda>: I WOULD RATHER NOT
? ill bring both
oda>: I AM PUTTING THE KETTLE ON FOR WHEN YOU SAY NO TO TEA
@job groceries
? not today mrs oda
oda>: ALL RIGHT. I HAVE A TIN
@nojob
?end
== oda_no | do you need anything from the shop | who:oda
oda>: NO THANK YOU. I HAVE EVERYTHING. I HAVE FOUR LEEKS
== oda_off | im sorry, i cant make it | who:oda
oda>: THAT IS ALL RIGHT. ARE YOU EATING PROPERLY
== oda_first | Mrs. Oda
oda: Young man. Young man! You live over there, don't you. Under the lamp that doesn't work.
oda: I've bought too much again. It was cheap, and then it was heavy.
== oda_yes | Mrs. Oda
oda: That's kind. It isn't far. It's only far with leeks.
== oda_again | Mrs. Oda
oda: There you are. I said I'd only buy the tofu. Look at it. Look at it all.
oda: You again! I wasn't waiting for you. I was waiting for my arms.
== oda_slow | Mrs. Oda
oda: Not so fast. I've only got the one pair of knees.
oda: Wait for me. The leeks aren't in a hurry.
== oda_walk | Mrs. Oda
oda: My husband used to carry the bags. That's eleven years now, and I still buy for two. You'd think I'd learn.
oda: There was a cinema on this corner. I saw the same film nine times. It wasn't a good film. It was a good cinema.
oda: You're thin. I'm not saying anything.
oda: I hear you come home, you know. Four in the morning, sometimes. I don't mind. I turn over and think, good, he's in.
oda: My daughter wants me to move in with her, in Nagoya. She's got a lift. What do I want with a lift?
oda: Say good evening to me when you see me. The last one never did. He was very quiet, and then he'd moved out.
== oda_bye | Mrs. Oda
oda: This is me. No, take it. It isn't for the carrying, it's so that I can ask you again.
oda: Here, for you. And don't tell me you don't want it. I was married to a man like that.
== oda_got | Mrs. Oda
oda: Leeks, milk. And he's kept the receipt! Who brought you up?
oda: What did they want for that? For a leek? Well. Put it down there. Thank you.

// ================================================================ Kenta, posters
== kenta_posters1 | still got posters | who:kenta kind:posters
kenta>: always. i printed two hundred. there are four of us and my mum
? ill put some up
kenta>: youre the best. ill give you some
@job posters
? not today
kenta>: all good. they keep
@nojob
?end
== kenta_posters2 | is there another gig | who:kenta kind:posters
kenta>: there is!! same place, new song, old mistakes
kenta>: could you do a few posters round there
? yeah why not
kenta>: ill be the one standing next to a wall looking guilty
@job posters
? cant sorry
kenta>: come anyway. its free if you say youre my cousin
@nojob
?end
== kenta_no | still got posters | who:kenta
kenta>: no gig this week. drummers got a cold. the neighbours sent him flowers
== kenta_off | cant do it after all sorry | who:kenta
kenta>: no stress. put them under something heavy so they stay flat
== kenta_paid | x | who:kenta
kenta>: i walked past one just now. its straight!! i stood there like an idiot
kenta>: money's through. if nobody comes its not the posters
kenta>: somebody already drew a moustache on me. thats fame
== kenta_first | Kenta
kenta: Sorry, have you got ten minutes? I've got all these posters, and the gig's on Saturday.
kenta: We're called Slow Elevator. I know. There was a vote.
== kenta_yes | Kenta
kenta: Really? People usually say they've got a train.
== kenta_get | Kenta
kenta: The poles are best. People read a pole while they're waiting. Straight, if you can.
kenta: Not over anybody else's, please. There's a man who's been looking for his dog since March.
kenta: Here. Don't look at the photo too long. The drummer blinked. The drummer always blinks.

// ================================================================ Emi, the cat and the cake
== emi_cat1 | hows the cat | who:emi kind:cat
emi>: gone. i opened the door for the post and he walked out like he had an appointment
? im coming, where did you see him last
emi>: outside our house. he wont be far, hes much too fat
@job cat
? oh no. i cant help today
emi>: its ok. ill sit on the step with a tin. again
@nojob
?end
== emi_cake1 | do you need any help | who:emi kind:cake
emi>: actually. yes. the cake is at the bakers and i cant leave, there are eleven six year olds in my flat
? ill bring the cake
emi>: please carry it flat. FLAT. i drew it for them on a napkin so theyd understand how important it is
@job cake
? sorry, not today
emi>: then its toast with candles
@nojob
?end
== emi_no | hows the cat | who:emi
emi>: asleep. on the bread
== emi_off | i cant do it after all. sorry | who:emi
emi>: thats ok. thank you for saying so
== emi_first | Emi
emi: Excuse me. You haven't seen a cat, have you? Grey, fat, looks at you as if you owed him something.
emi: He's never been outside. He thinks birds are something on television.
emi: He won't come to me when I'm upset. If you've got a minute, would you look? He can't be far.
== emi_yes | Emi
emi: Thank you. Go slowly when you see him. And don't call him by his name, he hates his name.
== emi_catgot | Emi
emi: Oh, you idiot. Not you. Him. Come here. Come here, you big fat idiot.
emi: He smells of fish. Where's he been? No, don't tell me.
== emi_catpaid | Emi
emi: Please, take this. He'd pay you himself, but he hasn't got any pockets.
emi: That's for you. I had it in my hand for the vet anyway.
== emi_cakegot | Emi
emi: It's whole. You've no idea. He's been telling people about this cake since May.
emi: Can you hear that? That's eleven children and one trumpet. I didn't buy the trumpet.
== emi_cakehurt | Emi
emi: Well. It's got a slope now. It's all right. We'll say it's a mountain.
== emi_paid | Emi
emi: Here. And thank you. I'd ask you in, but I like you.

// ================================================================ Saki, moving house
== saki_boxes1 | need a hand with anything | who:saki kind:boxes
saki>: Five boxes. One person. That person's back
? where
saki>: Standing next to them. You can't miss me I'm the one swearing
@job boxes
? not today
saki>: Fine. I'll look at them until they move
@nojob
?end
== saki_boxes2 | got work today | who:saki kind:boxes
saki>: Got boxes. My partner's at the dentist, he says
? ill come
saki>: Good. Bring your arms
@job boxes
? cant sorry
saki>: Ok. Tell me how it feels, not having to
@nojob
?end
== saki_no | got work today | who:saki
saki>: Nobody's moving. Everybody's happy where they are. Terrible day
== saki_off | cant do it after all sorry | who:saki
saki>: Ok
== saki_first | Saki
saki: You there. Have you got a back? Mine's gone. And my partner's at the dentist, he says.
saki: Five boxes, from here to that door. It's books. It's always books.
== saki_yes | Saki
saki: Good. From the knees, please, not from the pride.
== saki_work | Saki
saki: This one says kitchen, that one says kitchen, they all say kitchen. Somebody left in a hurry.
saki: Halfway's the worst. Everybody stops halfway and has a think.
saki: I moved a man last week who only had a lamp. He'd booked the big van.
saki: That one's light. The light ones are the ones they ring you about afterwards.
== saki_done | Saki
saki: That's the lot. You can say what you like about boxes, but they do end.
saki: Done. Twenty minutes, and it took them eleven years to fill.
== saki_paid | Saki
saki: Here. Now go home and lie on the floor. It helps.
saki: That's yours. If your back says anything tomorrow, it's lying.

// ================================================================ Kai
== kai_door | Kai
kai: Delivery.
kai: Hi. This is for you.
== kai_case | Kai
kai: Hi. I'm here for the case. For the piano lady.
== kai_wallet | Kai
kai: I think this is yours. It was lying in the street.
== kai_cat | Kai
kai: [quietly] All right. I'm not doing anything. I'm just sitting here as well.
kai: [quietly] There you are. There's somebody out there going mad because of you.

// ================================================================ at the doors: a young man
== resa_open | Young man
resa: Yeah? Hang on, I'm coming. I'm not dressed. Now I'm dressed.
resa: If it's about the music, it's off. Listen. Off.
== resa_parcels | Young man
resa: Already? I ordered that at four in the morning. I don't even know what it is.
resa: Oh, that's mine. Don't ask.
== resa_flowers | Young man
resa: For me? Nobody sends me flowers. Is somebody dead?
== resa_food | Young man
resa: You're my favourite person today. I haven't met many, but still.
resa: That smells like I'm going to finish this essay.
== resa_cold | Young man
resa: It's cold. It's all right. I know a microwave.
== resa_case | Young man
resa: The piano lady's? Here. I didn't touch it. I opened it, but I didn't touch it.
== resa_wallet | Young man
resa: No way. And it's all still in there? What's wrong with you? No, in a good way.
== resa_hi | Young man
resa: You're not Goro. You're about half of Goro.
== resa_talk | Young man
resa: I've got an interview tomorrow. I thought, if I go and look at the building tonight, it'll be smaller in the morning.
resa: You can put some music on. Or not. Not's good too.
== resa_rough | Young man
resa: Are we in a hurry, or are you just like this?
== resa_bye | Young man
resa: That's it, that's the building. God. No, it's not smaller. Thanks, though.

// ================================================================ a young woman
== resb_open | Young woman
resb: One second, the door sticks. You have to hate it a bit.
resb: Hello? Oh. I thought you were my sister.
== resb_parcels | Young woman
resb: That's the curtains! I've had a bed sheet up since January. The neighbours know me very well now.
resb: Do I sign? I love signing. It's the only time I look important.
== resb_flowers | Young woman
resb: Oh no. Oh, they're lovely. Oh no. Did he look sorry when he bought them?
resb: He remembered. Three days late, but he remembered.
== resb_food | Young woman
resb: I'd laid the table for two. Then I thought, no, I'll just eat his as well.
== resb_cold | Young woman
resb: It's gone cold. Well. So has the evening.
== resb_wallet | Young woman
resb: My wallet! I've been crying in a bank for an hour. It's not the money. Look, that's my dad. That's the only one I've got of him.
== resb_hi | Young woman
resb: Are you the car? Can I sit in front? I get sick in the back.
== resb_talk | Young woman
resb: I've just told him I'm moving out. I took one bag. I forgot my toothbrush, and I'm not going back for a toothbrush.
resb: Can you go past the river? No. Don't. Just drive.
== resb_rough | Young woman
resb: Please. I've had enough for one day.
== resb_bye | Young woman
resb: This is my friend's. Look at that. She's left the light on.

// ================================================================ a man of forty five
== resc_open | Man
resc: Yes, yes. I heard it the first time.
resc: You're early. Nobody's ever early. What's wrong?
== resc_parcels | Man
resc: My wife's name, my money. Give it here.
resc: That's for number nine. No. We are number nine. I've lived here for six years.
== resc_flowers | Man
resc: Flowers. From who? From my daughter. Good. That's all right, then.
== resc_food | Man
resc: Did they put the egg in? They never put the egg in.
== resc_cold | Man
resc: I could've cooked in that time. And I can't cook.
== resc_case | Man
resc: That thing's been standing in my hall all day like a very small undertaker.
== resc_wallet | Man
resc: You could've just kept it. I would've. I'd like to think I wouldn't, but I would've.
== resc_hi | Man
resc: Good evening. I don't talk in cars, just so you know.
== resc_talk | Man
resc: My daughter's dancing tonight. Well, she's a tree. But she's a tree at the front.
== resc_rough | Man
resc: I'd like to see her being a tree. Alive, if possible.
== resc_bye | Man
resc: Here will do. And I did talk, didn't I. Don't tell Goro.

// ================================================================ a woman of fifty
== resd_open | Woman
resd: Who is it? Wait, the dog. Not you, the dog.
resd: Come a bit closer, I haven't got my glasses on. Ah. There you are.
== resd_parcels | Woman
resd: That'll be the wool. I've told everybody I've given it up.
resd: My son usually takes these in. He's twenty now. He's got a kettle of his own.
== resd_flowers | Woman
resd: From the office. Twenty six years, and they've spelt my name wrong. No, they're beautiful. Look at them.
== resd_food | Woman
resd: You've carried that all the way? Have you eaten? You haven't eaten. I can hear it.
== resd_cold | Woman
resd: Doesn't matter. I've got a stove, and I'm not going anywhere.
== resd_case | Woman
resd: Is that for the piano lady? She plays a little at the end, when she thinks nobody's there. I stood in the kitchen and didn't breathe.
== resd_wallet | Woman
resd: And you came all this way with it. I hope your mother knows.
== resd_hi | Woman
resd: Slowly, please. I've got a cake on my knees and a hip from last year.
== resd_talk | Woman
resd: I'm going to see my sister. We haven't spoken for nine years. I've forgotten what it was about. I'm hoping she has too.
== resd_rough | Woman
resd: The cake! Young man. The cake.
== resd_bye | Woman
resd: That's the house. She's still got the same curtains. Would you wait until somebody opens? Thank you.

// ================================================================ an old man
== rese_open | Old man
rese: I'm coming. It takes as long as it takes.
rese: If you're selling something, I've got one already.
== rese_parcels | Old man
rese: A parcel. Who'd send me a parcel? Ah. I did. So that I'd have something coming.
rese: Is it heavy? Everything's heavy. Give it here, I'll manage.
== rese_flowers | Old man
rese: They're for her birthday. I still order them. She can't complain about the colour any more, so I take the yellow ones.
== rese_soup | Old man
rese: That's far too much. Tell Tomoe it's far too much.
rese: I'd have come tomorrow. It's only the stairs. Tell her I'd have come tomorrow.
== rese_cold | Old man
rese: Cold soup's still soup. I was on a ship once, we used to dream about cold soup.
== rese_wallet | Old man
rese: I hadn't even noticed. That's what frightens me, you see. Thank you, boy.
== rese_hi | Old man
rese: Is Goro ill? He's never ill. Tell him I asked.
== rese_talk | Old man
rese: There was a dance hall down there. I was no good at it. That's how I met her, I stood on her foot.
== rese_rough | Old man
rese: I've been in a typhoon, boy. It was smoother.
== rese_bye | Old man
rese: Here. She's in the third row, by the wall. You don't have to wait. I talk for a long time.

// ================================================================ an old woman
== resf_open | Old woman
resf: Wait, wait. I'm looking for the key. It's in the door. Here I am.
resf: Oh, a visitor.
== resf_parcels | Old woman
resf: From my grandson. He sends me things for the telephone. The telephone's the one on the wall.
resf: You ring so politely. The other one rings as if the house was on fire.
== resf_flowers | Old woman
resf: Who sends an old woman flowers? That's Kayo. She does that whenever I tell her I'm fine.
== resf_soup | Old woman
resf: Oh, the pot. Bless her. The last one I gave back full of plums. Did she like the plums? She won't have said.
== resf_cold | Old woman
resf: It's a bit cold, dear. So am I. We'll warm up together, the pot and me.
== resf_wallet | Old woman
resf: There's only eleven euros in it. And you walked all this way.
`;
