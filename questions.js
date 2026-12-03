// ข้อสอบตัวอย่างสำหรับฝึกบนเครื่อง ระดับกำกับเนื้อหาแต่ละข้อ
const FolioSeed = (() => {
  const grammar = [
    ['A1','My brother ___ ten years old.','is|are|am','Use “is” with a singular third-person subject.','“My brother” ແມ່ນປະທານບຸລຸດທີສາມເອກະພົດ ຈຶ່ງໃຊ້ “is”.'],
    ['A1','___ you like mangoes?','Do|Does|Are','Use “do” for a present-simple question with “you”.','ເມື່ອຖາມກ່ຽວກັບສິ່ງທີ່ມັກ ໃຊ້ “Do you like …?”'],
    ['A1','I have ___ orange in my bag.','an|a|some','“Orange” begins with a vowel sound.','“Orange” ຂຶ້ນຕົ້ນດ້ວຍສຽງສະຫຼະ ຈຶ່ງໃຊ້ “an”.'],
    ['A2','We ___ the museum last Saturday.','visited|visit|visiting','A finished event in the past takes the past simple.','“Last Saturday” ບອກວ່າເຫດການຈົບໄປແລ້ວ. ຮູບອະດີດຂອງ “visit” ແມ່ນ “visited”.'],
    ['A2','This bus is ___ than the train.','slower|slowest|slow','Use a comparative before “than”.','ເມື່ອປຽບທຽບລົດສອງຊະນິດ ໃຊ້ “slower than” ໝາຍເຖິງ ຊ້າກວ່າ.'],
    ['A2','There are not ___ chairs for everyone.','enough','“Enough” comes before the noun and expresses sufficiency.','“Enough” ວາງໄວ້ກ່ອນຄຳນາມ. “Not enough chairs” ໝາຍເຖິງ ຕັ່ງມີບໍ່ພໍ.'],
    ['B1','I have lived here ___ 2020.','since|for|during','“Since” introduces the starting point.','“Since” ໃຊ້ກັບຈຸດເລີ່ມຕົ້ນຂອງໄລຍະເວລາ. ໃນຂໍ້ນີ້ແມ່ນປີ 2020.'],
    ['B1','If it rains tomorrow, we ___ indoors.','will stay|stayed|would have stayed','A real future possibility uses if + present, then will + verb.','ຖ້າເຫດການອາດເກີດຂຶ້ນໃນອະນາຄົດ ໃຊ້ “if” ກັບຮູບປັດຈຸບັນ ແລະໃຊ້ “will stay” ໃນສ່ວນທີ່ບອກຜົນ.'],
    ['B1','The letter was ___ by my sister. Use the past participle of “write”.','written','The passive uses be + past participle.','ຈົດໝາຍເປັນສິ່ງທີ່ຖືກຂຽນ. ຫຼັງ “was” ຈຶ່ງໃຊ້ “written” ເຊິ່ງເປັນກິລິຍາຊ່ອງທີສາມຂອງ “write”.'],
    ['B2','I wish I ___ more time right now.','had|have|will have','Use the past simple for an unreal present wish.','ຫຼັງ “I wish” ໃຊ້ຮູບອະດີດ “had” ເພື່ອບອກວ່າຢາກໃຫ້ປັດຈຸບັນແຕກຕ່າງຈາກຄວາມເປັນຈິງ.'],
    ['B2','By the time we arrived, the bus ___.','had left|has left|leaves','The past perfect marks the earlier of two past events.','ລົດເມອອກໄປກ່ອນທີ່ພວກເຮົາຈະມາຮອດ. “Had left” ບອກເຫດການໃນອະດີດທີ່ເກີດຂຶ້ນກ່ອນ.'],
    ['B2','If I had seen the message, I ___ replied yesterday.','would have|will have|had','A third conditional describes an unreal past result.','ຜູ້ເວົ້າສົມມຸດຜົນໃນອະດີດ. “Would have replied” ໝາຍເຖິງ ຄົງຈະໄດ້ຕອບກັບ.'],
    ['C1','Only after the meeting ___ the error.','did we notice|we noticed|we did notice','A fronted limiting phrase triggers subject–auxiliary inversion.','ເມື່ອ “Only after …” ຢູ່ຕົ້ນປະໂຫຍກ ໃຫ້ວາງ “did” ກ່ອນປະທານ “we” ແລ້ວຕາມດ້ວຍ “notice”.'],
    ['C1','The board insisted that the report ___ revised immediately.','be|is|was being','The mandative subjunctive uses the bare form “be”.','“Insisted that” ໃນທີ່ນີ້ເປັນການຮຽກຮ້ອງ. ຈຶ່ງໃຊ້ຮູບເດີມ “be” ໃນ “be revised”.'],
    ['C1','Hardly had the talk begun ___ the lights failed.','when','The standard pairing is “hardly … when”.','“Hardly … when …” ໃຊ້ເມື່ອເຫດການໜຶ່ງຫາກໍເລີ່ມ ແລ້ວອີກເຫດການໜຶ່ງກໍເກີດຂຶ້ນທັນທີ.'],
    ['C2','Were the grant to lapse, the lab ___ its doors.','would close|had closed|will have closed','“Were … to” introduces a formal hypothetical condition.','“Were the grant to lapse” ໝາຍເຖິງ ຖ້າເງິນທຶນໝົດລົງ. ຜົນທີ່ສົມມຸດຂຶ້ນຈຶ່ງໃຊ້ “would close”.'],
    ['C2','So intricate ___ that even the author needed a diagram.','was the argument|the argument was|the argument had','Fronted “so + adjective” allows subject–verb inversion.','ເມື່ອຂຶ້ນຕົ້ນດ້ວຍ “So intricate” ເພື່ອເນັ້ນຄວາມຊັບຊ້ອນ ໃຫ້ວາງ “was” ກ່ອນ “the argument”.'],
    ['C2','He disclosed the figures lest anyone ___ him of concealment. Choose the bare subjunctive.','accuse','“Lest” can introduce a clause in the subjunctive.','ຫຼັງ “lest” ສາມາດໃຊ້ກິລິຍາຮູບເດີມ “accuse” ເຖິງວ່າປະທານຈະເປັນ “anyone” ກໍຕາມ.']
  ];
  const vocabulary = [
    ['A1','Which word means the opposite of “cold”?','hot|small|slow','Hot and cold describe opposite temperatures.','“Hot” ແປວ່າ ຮ້ອນ ແລະ “cold” ແປວ່າ ເຢັນ. ສອງຄຳນີ້ມີຄວາມໝາຍກົງກັນຂ້າມ.'],
    ['A1','Where can you borrow a book?','library|bakery|station','A library lends books.','“Library” ແມ່ນຫໍສະໝຸດ ເຊິ່ງເປັນບ່ອນທີ່ສາມາດຢືມປຶ້ມໄດ້.'],
    ['A1','Complete the pair: morning and ___. Choose a time of day.','evening|winter|Monday','Evening is a time of day.','“Evening” ແປວ່າ ຕອນແລງ. ຄືກັບ “morning” ຄຳນີ້ບອກຊ່ວງເວລາຂອງມື້.'],
    ['A2','A ticket for going to a place and coming back is a ___ ticket.','return|single|lost','A return ticket covers both journeys.','“A return ticket” ແມ່ນປີ້ເດີນທາງໄປແລະກັບ.'],
    ['A2','Could I ___ your pencil? I will give it back.','borrow|lend|keep','The person receiving an item temporarily borrows it.','“Borrow” ແປວ່າ ຢືມ. ໃນປະໂຫຍກນີ້ຜູ້ເວົ້າເປັນຄົນຂໍຢືມສໍ.'],
    ['A2','Which two things are items of clothing?','scarf|jacket|pillow|curtain','A scarf and a jacket are worn on the body.','“Scarf” ແມ່ນຜ້າພັນຄໍ ແລະ “jacket” ແມ່ນເສື້ອຄຸມ. ທັງສອງເປັນເຄື່ອງນຸ່ງ.',[0,1]],
    ['B1','The match was put off until Friday. “Put off” means ___.','postponed|repeated|cancelled forever','A postponed event takes place later.','“Put off” ແລະ “postpone” ໝາຍເຖິງ ເລື່ອນໄປເວລາອື່ນ. ການແຂ່ງຂັນຈຶ່ງຍັງຈະມີຂຶ້ນ.'],
    ['B1','Which word describes someone you can depend on?','reliable|relieved|reluctant','A reliable person can be trusted to do what they promise.','“Reliable” ໃຊ້ບອກເຖິງຄົນທີ່ໄວ້ໃຈໄດ້ ເພາະເຂົາເຮັດຕາມທີ່ຮັບປາກ.'],
    ['B1','Complete the phrase: Please pay ___ to the instructions.','attention','The collocation is “pay attention to”.','“Pay attention to” ເປັນກຸ່ມຄຳທີ່ໃຊ້ນຳກັນ ໝາຍເຖິງ ໃສ່ໃຈ.'],
    ['B2','Which two words can describe a small difference?','slight|subtle|vast|enormous','Slight and subtle can both describe small differences.','“Slight” ບອກວ່າແຕກຕ່າງພຽງເລັກນ້ອຍ. “Subtle” ບອກວ່າແຕກຕ່າງແບບສັງເກດໄດ້ຍາກ.',[0,1]],
    ['B2','To “rule out” a possibility is to ___.','exclude it|welcome it|predict it','Ruling something out means removing it from consideration.','“Rule out” ໝາຍເຖິງ ຕັດຄວາມເປັນໄປໄດ້ນັ້ນອອກຈາກການພິຈາລະນາ.'],
    ['B2','Which verb fits: The council will ___ funds to the library.','allocate|imitate|appoint','To allocate funds is to designate them for a purpose.','“Allocate funds” ໝາຍເຖິງ ຈັດສັນເງິນທຶນເພື່ອຈຸດປະສົງໃດໜຶ່ງ.'],
    ['C1','An “equivocal” answer leaves the listener ___.','uncertain|delighted by its clarity|certain of refusal','Equivocal language admits more than one interpretation.','“Equivocal” ໝາຍເຖິງ ກຳກວມ. ຜູ້ຟັງບໍ່ແນ່ໃຈເພາະສາມາດຕີຄວາມໄດ້ຫຼາຍແບບ.'],
    ['C1','Which verb means to reduce the severity of a risk?','mitigate|compile|rescind','Mitigation makes harm less severe.','“Mitigate” ໝາຍເຖິງ ຫຼຸດຄວາມຮຸນແຮງຂອງຄວາມສ່ຽງ ຫຼື ຜົນເສຍຫາຍ.'],
    ['C1','A change that happens in small steps is ___.','incremental|incidental|intermittent','Incremental changes build gradually.','“Incremental” ໃຊ້ກັບການປ່ຽນແປງທີ່ຄ່ອຍໆເກີດຂຶ້ນເທື່ອລະຂັ້ນ.'],
    ['C2','A “specious” argument is ___.','plausible but flawed|brief but rigorous|unpopular but sound','Specious reasoning looks convincing on the surface.','“Specious” ໃຊ້ກັບເຫດຜົນທີ່ຟັງເບິ່ງໜ້າເຊື່ອຖື ແຕ່ມີຂໍ້ບົກພ່ອງ.'],
    ['C2','Which two words suggest that a benefit will be short-lived?','ephemeral|transient|enduring|perpetual','Ephemeral and transient both indicate short duration.','“Ephemeral” ແລະ “transient” ຕ່າງກໍໝາຍເຖິງ ຢູ່ພຽງຊົ່ວໄລຍະສັ້ນໆ.',[0,1]],
    ['C2','Which adjective describes a rule that has fallen out of use?','obsolete|implicit|innate','An obsolete rule is no longer current.','“Obsolete” ໝາຍເຖິງ ລ້າສະໄໝ ແລະເຊົາໃຊ້ແລ້ວ.']
  ];
  const reading = [
    ['A1','The café opens at nine. Tea is free with breakfast until ten.','When does the café open?','nine|ten|noon','The first sentence gives the opening time.','ປະໂຫຍກທຳອິດບອກວ່າຮ້ານເປີດເກົ້າໂມງ. ສິບໂມງແມ່ນເວລາສິ້ນສຸດຂອງການແຖມຊາ.'],
    ['A1','Meet me at the blue gate. Bring your red bag.','What colour is the gate?','blue','“Blue” describes the gate.','“Blue” ບອກສີຂອງປະຕູ. “Red” ບອກສີຂອງກະເປົາ.'],
    ['A2','The pool closes on Tuesday for cleaning. Your ticket is valid on Wednesday too.','Why is the pool closed?','cleaning|a race|a holiday','The notice gives cleaning as the reason.','ແຈ້ງການບອກວ່າສະລອຍນ້ຳປິດໃນວັນອັງຄານເພື່ອທຳຄວາມສະອາດ.'],
    ['A2','Anna walks to school on sunny days. Today she took the bus because of heavy rain.','How did Anna travel today?','by bus|on foot|by bicycle','The second sentence describes this particular day.','ປົກກະຕິ Anna ຍ່າງໄປໂຮງຮຽນໃນມື້ແດດອອກ. ແຕ່ມື້ນີ້ຝົນຕົກໜັກ ລາວຈຶ່ງຂຶ້ນລົດເມ.'],
    ['B1','Our train was late, so the guide moved the tour from ten to eleven. Lunch stayed at noon.','What changed?','the tour time|the lunch venue|the train route','Only the start of the tour moved.','ຜູ້ນຳທ່ຽວເລື່ອນເວລາເລີ່ມຈາກສິບໂມງເປັນສິບເອັດໂມງ. ເວລາກິນເຂົ້າທ່ຽງຍັງຄືເກົ່າ.'],
    ['B1','Leo wanted to buy a guitar. Instead, he rented one for a month to see if he enjoyed practising.','Why did Leo rent a guitar?','to try playing first|to give one away|to perform that night','He wanted to test his interest before buying.','Leo ເຊົ່າກີຕາເພື່ອລອງຝຶກເບິ່ງກ່ອນ ວ່າຕົນເອງມັກຫຼິ້ນແທ້ບໍ.'],
    ['B2','Visitors praised the new map, although many still asked staff where to find the exit.','Which conclusion fits the evidence?','The map helped but left a gap.|Staff disliked the map.|Nobody used the map.','Praise and continued questions suggest a partial success.','ຜູ້ມາຢ້ຽມຊົມຍ້ອງຍໍແຜນທີ່ ແຕ່ຍັງຕ້ອງຖາມທາງອອກ. ແຜນທີ່ຈຶ່ງຊ່ວຍໄດ້ພຽງບາງສ່ວນ.'],
    ['B2','The writer calls the garden public. Its gates, however, open only to residents with keys.','What does “however” introduce?','a qualification|a cause|a prediction','Restricted access qualifies the description “public”.','“However” ນຳເຂົ້າຂໍ້ຈຳກັດຂອງຄຳວ່າ “public” ເພາະມີແຕ່ຜູ້ອາໄສທີ່ມີກະແຈຈຶ່ງເຂົ້າໄດ້.'],
    ['C1','Sales rose after the redesign. During the same week the shop also halved its prices.','Why is the impact of the redesign uncertain?','Another change could explain the rise.|The shop recorded no sales.|The redesign came later.','The price reduction offers a competing explanation.','ຮ້ານຫຼຸດລາຄາລົງເຄິ່ງໜຶ່ງໃນອາທິດດຽວກັນ. ຍອດຂາຍທີ່ເພີ່ມຂຶ້ນອາດມາຈາກການຫຼຸດລາຄາ.'],
    ['C1','The reviewer admires the ambition of the novel, yet finds its final chapters rushed.','Which label fits the review?','qualified praise|complete rejection|unreserved approval','The reviewer balances admiration with a specific reservation.','ຜູ້ວິຈານຍ້ອງຍໍແນວຄິດຂອງນິຍາຍ ແຕ່ເຫັນວ່າບົດທ້າຍໆດຳເນີນເລື່ອງໄວເກີນໄປ.'],
    ['C2','The committee called its decision unanimous. Its minutes record only the votes of members who remained after the recess.','Which assumption underlies the claim of unanimity across the whole committee?','Absent members shared the recorded view.|The recess was brief.|Minutes were handwritten.','The recorded votes alone establish agreement only among those present.','ບົດບັນທຶກຢືນຢັນໄດ້ສະເພາະສຽງຂອງຜູ້ທີ່ຍັງຢູ່. ການອ້າງວ່າທັງຄະນະເຫັນດີຈຶ່ງອາໄສຂໍ້ສົມມຸດວ່າຜູ້ທີ່ອອກໄປກໍເຫັນດີ.'],
    ['C2','A critic concedes that the model predicts ordinary cases, then asks whether those cases ever needed a model.','What is the force of the question?','It challenges the practical value of the success.|It disputes every prediction.|It asks for a numerical answer.','The concession accepts accuracy while questioning its value.','ຜູ້ວິຈານຍອມຮັບວ່າແບບຈຳລອງຄາດຄະເນໄດ້ຖືກ ແຕ່ຕັ້ງຄຳຖາມວ່າມັນຊ່ວຍຫຍັງໄດ້ແທ້ໃນກໍລະນີທົ່ວໄປ.']
  ];
  const listening = [
    ['A1','Please put the yellow cup on the table.','What colour is the cup?','yellow|blue|pink','The speaker specifies the yellow cup.','ຜູ້ເວົ້າລະບຸວ່າ “the yellow cup” ເຊິ່ງແມ່ນຈອກສີເຫຼືອງ.'],
    ['A2','We usually meet on Friday, but this week come on Thursday.','When is the meeting this week?','Thursday|Friday|Monday','The speaker gives an exception for this week.','ປົກກະຕິນັດກັນວັນສຸກ ແຕ່ອາທິດນີ້ປ່ຽນເປັນວັນພະຫັດ.'],
    ['B1','I planned to cycle, but a flat tyre meant taking the train.','How did the speaker travel?','by train|by bicycle|by bus','The flat tyre changed the plan.','ຜູ້ເວົ້າຕັ້ງໃຈຈະຂີ່ລົດຖີບ ແຕ່ຢາງຮົ່ວ ຈຶ່ງຂຶ້ນລົດໄຟແທນ.'],
    ['B2','The hall is available, provided we finish before six.','What condition applies?','finish before six|start after six|invite six people','“Provided” introduces the deadline.','“Provided” ນຳເຂົ້າເງື່ອນໄຂວ່າ ຕ້ອງສຳເລັດກ່ອນຫົກໂມງ.'],
    ['C1','I would endorse the proposal in principle, though the budget gives me pause.','What is the speaker’s position?','support with a reservation|total opposition|unconditional support','The speaker supports the idea but questions the cost.','ຜູ້ເວົ້າເຫັນດີກັບຫຼັກການ ແຕ່ຍັງກັງວົນເລື່ອງງົບປະມານ.'],
    ['C2','One could call the trial a success, if success meant merely completing it.','What does the speaker imply?','Completion alone is an inadequate measure.|The trial exceeded expectations.|The trial was abandoned.','The conditional qualification signals doubt about the definition of success.','ຜູ້ເວົ້າຕັ້ງຂໍ້ສົງໄສຕໍ່ເກນຕັດສິນ. ການເຮັດການທົດລອງຈົບພຽງຢ່າງດຽວຍັງບໍ່ພໍຈະບອກວ່າສຳເລັດ.']
  ];
  const questions=[];
  function add(skill,level,prompt,options,explanation,explanationLo,correct,passage=''){
    const items=options.split('|');
    questions.push({id:'q'+(questions.length+1),skill,level,prompt,passage,type:correct?'multiple':items.length===1?'fill':'single',options:items.length>1?items:[],key:correct?correct.map(i=>items[i]):[items[0]],explanation,explanationLo});
  }
  for(const [skill,rows] of [['Grammar',grammar],['Vocabulary',vocabulary]]) for(const row of rows) add(skill,...row);
  for(const [skill,rows] of [['Reading',reading],['Listening',listening]]) for(const [level,passage,prompt,options,why,whyLo] of rows) add(skill,level,prompt,options,why,whyLo,null,passage);
  const sets=[];
  for(const [low,high,th,lo,en] of [['A1','A2','พื้นฐาน','ຂັ້ນພື້ນຖານ','Foundations'],['B1','B2','ต่อยอด','ຂັ້ນກາງ','Intermediate'],['C1','C2','ขั้นสูง','ຂັ້ນສູງ','Advanced']]){
    for(const [skill,thai,lao] of [['Grammar','ไวยากรณ์','ໄວຍາກອນ'],['Vocabulary','คำศัพท์','ຄຳສັບ'],['Reading','การอ่าน','ການອ່ານ']]){
      sets.push({id:skill+low,skill,level:low+'–'+high,legacyTitle:thai+th,title:lao+lo,en:en+' '+skill.toLowerCase(),minutes:skill==='Reading'?8:6,pass:70,limit:0,shuffle:true,log:false,ids:questions.filter(q=>q.skill===skill&&[low,high].includes(q.level)).map(q=>q.id)});
    }
  }
  return {questions,sets};
})();
export default FolioSeed
