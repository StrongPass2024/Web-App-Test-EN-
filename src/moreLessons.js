export const moreLessons = [
  {
    id: 'introductions', track: 'everyday', level: 'A1', minutes: 5,
    title: ["ທັກທາຍຄັ້ງທຳອິດ","First introductions"],
    intro: ["ແນະນຳຊື່ ແລະ ຖາມຊື່ຫຼິ້ນ.","Introduce yourself and ask what to call someone."],
    examples: [
      {"text":"My name is Lin.","note":["ເນັ້ນສຽງທີ່ຊື່ Lin.","Give your name the strongest beat."]},
      {"text":"What should I call you?","note":["ໃຊ້ຖາມວ່າໝູ່ຢາກໃຫ້ເອີ້ນວ່າຫຍັງ.","Ask this to learn a person's preferred name."]},
    ],
    checks: [
      {"prompt":"Someone says, “What should I call you?”","options":["Call me Lin.","At noon.","By bus."],"answer":0,"why":["ແນະນຳຊື່ ແລະ ຖາມຊື່ຫຼິ້ນ. “Call me Lin.”","Here the appropriate response is “Call me Lin.”"]},
      {"prompt":"My ___ is Lin.","options":["seat","name","train"],"answer":1,"why":["ປະໂຫຍກເຕັມແມ່ນ “My name is Lin.”","The complete sentence is “My name is Lin.”"]},
    ],
  },
  {
    id: 'ordering-lunch', track: 'everyday', level: 'A1', minutes: 5,
    title: ["ສັ່ງອາຫານທ່ຽງ","Ordering lunch"],
    intro: ["ຝຶກສັ່ງອາຫານ ແລະ ຂໍປ່ຽນສ່ວນປະກອບ.","Order lunch and ask for a small change."],
    examples: [
      {"text":"I'd like the noodles, please.","note":["I'd like ໃຊ້ບອກສິ່ງທີ່ຕ້ອງການ.","I'd like means I would like. Say I'd as one beat."]},
      {"text":"Could I have mine without onions?","note":["without ໝາຍເຖິງບໍ່ໃສ່.","Use without before an ingredient you want left out."]},
    ],
    checks: [
      {"prompt":"You want noodles with no onions. What do you ask?","options":["Where are the noodles?","Could I have mine without onions?","Are onions sweet?"],"answer":1,"why":["ຝຶກສັ່ງອາຫານ ແລະ ຂໍປ່ຽນສ່ວນປະກອບ. “Could I have mine without onions?”","Here the appropriate response is “Could I have mine without onions?”"]},
      {"prompt":"I'd ___ the noodles, please.","options":["like","likes","liking"],"answer":0,"why":["ປະໂຫຍກເຕັມແມ່ນ “I'd like the noodles, please.”","The complete sentence is “I'd like the noodles, please.”"]},
    ],
  },
  {
    id: 'making-time', track: 'everyday', level: 'A2', minutes: 5,
    title: ["ນັດເວລາ","Finding a time"],
    intro: ["ນັດເວລາ ແລະ ຢືນຢັນນັດ.","Suggest a meeting time and confirm it."],
    examples: [
      {"text":"Are you free at half past three?","note":["half past three ແມ່ນສາມໂມງເຄິ່ງ.","Half past three is thirty minutes after three."]},
      {"text":"That works for me.","note":["ໃຊ້ຕອບຮັບເວລານັດ.","Stress works to show that the proposed time suits you."]},
    ],
    checks: [
      {"prompt":"Which reply accepts a suggested time?","options":["I missed it.","How much?","That works for me."],"answer":2,"why":["ນັດເວລາ ແລະ ຢືນຢັນນັດ. “That works for me.”","Here the appropriate response is “That works for me.”"]},
      {"prompt":"Half ___ three means 3:30.","options":["to","past","on"],"answer":1,"why":["ປະໂຫຍກເຕັມແມ່ນ “Half past three means 3:30.”","The complete sentence is “Half past three means 3:30.”"]},
    ],
  },
  {
    id: 'borrowing-things', track: 'everyday', level: 'A2', minutes: 5,
    title: ["ຂໍຢືມສິ່ງຂອງ","Can I borrow it?"],
    intro: ["ຂໍຢືມຂອງ ແລະ ບອກເວລາສົ່ງຄືນ.","Ask to borrow an item and promise to return it."],
    examples: [
      {"text":"Could I borrow your pencil?","note":["borrow ແມ່ນຢືມມາໃຊ້ແລ້ວສົ່ງຄືນ.","Borrow means take something temporarily. Stress the first syllable."]},
      {"text":"I'll give it back after class.","note":["give it back ແມ່ນສົ່ງຂອງຄືນ.","Give it back means return the item."]},
    ],
    checks: [
      {"prompt":"When will the speaker return the pencil?","options":["After class.","Before breakfast.","Next year."],"answer":0,"why":["ຂໍຢືມຂອງ ແລະ ບອກເວລາສົ່ງຄືນ. “After class.”","Here the appropriate response is “After class.”"]},
      {"prompt":"Could I ___ your pencil?","options":["lend","keep from","borrow"],"answer":2,"why":["ປະໂຫຍກເຕັມແມ່ນ “Could I borrow your pencil?”","The complete sentence is “Could I borrow your pencil?”"]},
    ],
  },
  {
    id: 'hotel-arrival', track: 'travel', level: 'A2', minutes: 5,
    title: ["ເຂົ້າພັກໂຮງແຮມ","Checking in"],
    intro: ["ແຈ້ງຊື່ທີ່ໃຊ້ຈອງຫ້ອງ.","Give the name on a hotel reservation."],
    examples: [
      {"text":"I have a reservation under Lee.","note":["under Lee ໝາຍເຖິງຈອງໄວ້ໃນຊື່ Lee.","Under Lee means the booking is in Lee's name."]},
      {"text":"What time is breakfast?","note":["What time ໃຊ້ຖາມເວລາ.","Start with what time when you need an hour."]},
    ],
    checks: [
      {"prompt":"Which sentence helps the receptionist find a booking?","options":["Breakfast is lovely.","I have a reservation under Lee.","I like this city."],"answer":1,"why":["ແຈ້ງຊື່ທີ່ໃຊ້ຈອງຫ້ອງ. “I have a reservation under Lee.”","Here the appropriate response is “I have a reservation under Lee.”"]},
      {"prompt":"What ___ is breakfast?","options":["time","room","way"],"answer":0,"why":["ປະໂຫຍກເຕັມແມ່ນ “What time is breakfast?”","The complete sentence is “What time is breakfast?”"]},
    ],
  },
  {
    id: 'bus-stops', track: 'travel', level: 'A1', minutes: 5,
    title: ["ຂຶ້ນລົດເມ","Catching the bus"],
    intro: ["ກວດເສັ້ນທາງ ແລະ ຖາມປ້າຍລົງ.","Check a bus route and ask where to get off."],
    examples: [
      {"text":"Does this bus go to the museum?","note":["ຫຼັງ does ໃຊ້ go.","Use go after does. Put the strongest beat on museum."]},
      {"text":"Where should I get off?","note":["get off ແມ່ນລົງຈາກລົດ.","Get off means leave the bus at a stop."]},
    ],
    checks: [
      {"prompt":"You need the correct stop. What do you ask?","options":["Where should I get off?","How old is the bus?","Who built the road?"],"answer":0,"why":["ກວດເສັ້ນທາງ ແລະ ຖາມປ້າຍລົງ. “Where should I get off?”","Here the appropriate response is “Where should I get off?”"]},
      {"prompt":"Does this bus ___ to the museum?","options":["goes","going","go"],"answer":2,"why":["ປະໂຫຍກເຕັມແມ່ນ “Does this bus go to the museum?”","The complete sentence is “Does this bus go to the museum?”"]},
    ],
  },
  {
    id: 'lost-property', track: 'travel', level: 'A2', minutes: 5,
    title: ["ແຈ້ງຂອງເສຍ","Lost and found"],
    intro: ["ຝຶກບອກຮູບຮ່າງຂອງທີ່ເສຍ.","Describe a missing item so someone can recognise it."],
    examples: [
      {"text":"I left my bag on the train.","note":["left ໃນທີ່ນີ້ແມ່ນປະໄວ້.","Left is the past of leave. Keep the final t light."]},
      {"text":"It has a red pocket on the front.","note":["ໃຊ້ has ເພື່ອບອກຈຸດສັງເກດ.","Name a detail such as the pocket colour to identify your bag."]},
    ],
    checks: [
      {"prompt":"Which detail identifies this bag?","options":["Its ticket price.","The train time.","A red pocket."],"answer":2,"why":["ຝຶກບອກຮູບຮ່າງຂອງທີ່ເສຍ. “A red pocket.”","Here the appropriate response is “A red pocket.”"]},
      {"prompt":"Yesterday I ___ my bag on the train.","options":["leaving","left","leave"],"answer":1,"why":["ປະໂຫຍກເຕັມແມ່ນ “Yesterday I left my bag on the train.”","The complete sentence is “Yesterday I left my bag on the train.”"]},
    ],
  },
  {
    id: 'ticket-counter', track: 'travel', level: 'A2', minutes: 5,
    title: ["ຊື້ປີ້","At the ticket counter"],
    intro: ["ເລືອກປີ້ທ່ຽວດຽວ ຫຼື ໄປກັບ.","Choose between a one-way ticket and a return ticket."],
    examples: [
      {"text":"A return ticket to York, please.","note":["ປີ້ return ໃຊ້ໄປ ແລະ ກັບ.","A return ticket covers both directions. Stress turn in return."]},
      {"text":"Is there a later train?","note":["later ໝາຍເຖິງຊ້າກວ່າເວລານີ້.","Ask for a later train when you want to leave after the offered time."]},
    ],
    checks: [
      {"prompt":"You need to come back too. Which ticket do you want?","options":["A return ticket.","A one-way ticket.","A parking ticket."],"answer":0,"why":["ເລືອກປີ້ທ່ຽວດຽວ ຫຼື ໄປກັບ. “A return ticket.”","Here the appropriate response is “A return ticket.”"]},
      {"prompt":"Is there a ___ train? I need more time.","options":["last night","soonest yesterday","later"],"answer":2,"why":["ປະໂຫຍກເຕັມແມ່ນ “Is there a later train? I need more time.”","The complete sentence is “Is there a later train? I need more time.”"]},
    ],
  },
  {
    id: 'character-portraits', track: 'stories', level: 'A2', minutes: 5,
    title: ["ບັນຍາຍຕົວລະຄອນ","Meet the character"],
    intro: ["ບັນຍາຍຮູບຮ່າງ ແລະ ນິໄສ.","Describe how a character looks and behaves."],
    examples: [
      {"text":"Sam has curly hair.","note":["ໃຊ້ has ກັບລັກສະນະຂອງຜົມ.","Use has to describe someone's hair."]},
      {"text":"Sam is kind to strangers.","note":["ໃຊ້ is ກ່ອນ kind ເພື່ອບອກນິໄສ.","Use is before an adjective like kind."]},
    ],
    checks: [
      {"prompt":"Which sentence describes personality?","options":["Sam has curly hair.","Sam is kind to strangers.","Sam wears boots."],"answer":1,"why":["ບັນຍາຍຮູບຮ່າງ ແລະ ນິໄສ. “Sam is kind to strangers.”","Here the appropriate response is “Sam is kind to strangers.”"]},
      {"prompt":"Sam ___ curly hair.","options":["has","is","are"],"answer":0,"why":["ປະໂຫຍກເຕັມແມ່ນ “Sam has curly hair.”","The complete sentence is “Sam has curly hair.”"]},
    ],
  },
  {
    id: 'because-so', track: 'stories', level: 'A2', minutes: 5,
    title: ["ເຫດ ແລະ ຜົນ","Cause and effect"],
    intro: ["ເຊື່ອມເຫດການກັບຜົນທີ່ຕາມມາ.","Connect an event to its cause or result."],
    examples: [
      {"text":"We stayed inside because it rained.","note":["because ນຳໜ້າເຫດຜົນ.","Because introduces the reason for staying inside."]},
      {"text":"It rained, so we stayed inside.","note":["so ນຳໜ້າຜົນທີ່ຕາມມາ.","Pause briefly before so, then give the result."]},
    ],
    checks: [
      {"prompt":"Why did the people stay inside?","options":["They had visitors.","It was sunny.","It rained."],"answer":2,"why":["ເຊື່ອມເຫດການກັບຜົນທີ່ຕາມມາ. “It rained.”","Here the appropriate response is “It rained.”"]},
      {"prompt":"It rained, ___ we stayed inside.","options":["because","so","until"],"answer":1,"why":["ປະໂຫຍກເຕັມແມ່ນ “It rained, so we stayed inside.”","The complete sentence is “It rained, so we stayed inside.”"]},
    ],
  },
  {
    id: 'surprise-ending', track: 'stories', level: 'B1', minutes: 6,
    title: ["ຕອນຈົບທີ່ຄາດບໍ່ເຖິງ","A surprise ending"],
    intro: ["ສ້າງຄວາມຄາດຫວັງ ແລ້ວເປີດເຜີຍສິ່ງທີ່ເກີດຂຶ້ນ.","Set up an expectation and reveal what actually happened."],
    examples: [
      {"text":"I thought the box was empty.","note":["thought ບອກສິ່ງທີ່ຄິດໃນຕອນທຳອິດ.","Thought introduces an earlier belief."]},
      {"text":"To my surprise, a kitten jumped out.","note":["ຢຸດສັ້ນໆຫຼັງ surprise ກ່ອນບອກສິ່ງທີ່ເຫັນ.","Pause after surprise to give the reveal more emphasis."]},
    ],
    checks: [
      {"prompt":"What did the narrator expect to find?","options":["Nothing.","A kitten.","A letter."],"answer":0,"why":["ສ້າງຄວາມຄາດຫວັງ ແລ້ວເປີດເຜີຍສິ່ງທີ່ເກີດຂຶ້ນ. “Nothing.”","Here the appropriate response is “Nothing.”"]},
      {"prompt":"To my ___, a kitten jumped out.","options":["surprised","surprisingly","surprise"],"answer":2,"why":["ປະໂຫຍກເຕັມແມ່ນ “To my surprise, a kitten jumped out.”","The complete sentence is “To my surprise, a kitten jumped out.”"]},
    ],
  },
  {
    id: 'story-review', track: 'stories', level: 'B1', minutes: 6,
    title: ["ແນະນຳປຶ້ມ","Recommend a story"],
    intro: ["ແນະນຳເລື່ອງອ່ານພ້ອມເຫດຜົນ.","Recommend a story and explain who might enjoy it."],
    examples: [
      {"text":"I'd recommend this story to my sister.","note":["recommend ເນັ້ນສຽງພະຍາງສຸດທ້າຍ.","Stress the last syllable of recommend."]},
      {"text":"She enjoys solving mysteries.","note":["ຫຼັງ enjoys ໃຊ້ຄຳກິລິຍາທີ່ລົງທ້າຍດ້ວຍ -ing.","After enjoys, use the -ing form of the activity."]},
    ],
    checks: [
      {"prompt":"Why might the sister enjoy a detective story?","options":["She likes cooking.","She enjoys solving mysteries.","She needs a map."],"answer":1,"why":["ແນະນຳເລື່ອງອ່ານພ້ອມເຫດຜົນ. “She enjoys solving mysteries.”","Here the appropriate response is “She enjoys solving mysteries.”"]},
      {"prompt":"She enjoys ___ mysteries.","options":["solve","solving","solved"],"answer":1,"why":["ປະໂຫຍກເຕັມແມ່ນ “She enjoys solving mysteries.”","The complete sentence is “She enjoys solving mysteries.”"]},
    ],
  },
]
