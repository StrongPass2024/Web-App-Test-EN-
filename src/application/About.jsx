import React from 'react'
import { View } from 'react-native'
import {
  ArrowRight, BookOpen, Database, Download, GraduationCap, Info, Languages, ListOrdered,
  MonitorSmartphone,
} from 'lucide-react-native'
import app from '../../app.json'
import BookArt from '../components/BookArt'
import InstallGuide from './InstallGuide'
import { navigation } from './Sidebar'
import { Btn, Card, Heading, LinkGrid, Muted, Row, Txt, useStudy } from '../components/ui'

const developer = 'Khounnatham Nunthavong'

function Feature({ icon: Icon, title, children, action }) {
  const { p } = useStudy()
  return (
    <Card style={{ flexGrow: 1, flexDirection: 'row', alignItems: 'flex-start' }}>
      <View style={{ padding: 8, backgroundColor: p.tint, borderRadius: 10 }}>
        <Icon color={p.brand} size={18} />
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <Txt bold size="subtitle">{title}</Txt>
        <Muted>{children}</Muted>
        {action}
      </View>
    </Card>
  )
}

function InstallLink() {
  const { t, go } = useStudy()
  return (
    <Feature icon={Download} title={t('ຕິດຕັ້ງ Folio ເປັນ PWA', 'Install Folio as a PWA', 'ติดตั้ง Folio เป็น PWA')}
      action={<Btn icon={ArrowRight} style={{ alignSelf: 'flex-start', marginTop: 4 }} onPress={() => go('about/install')}>
        {t('ວິທີຕິດຕັ້ງ', 'How to install', 'วิธีติดตั้ง')}
      </Btn>}>
      {t('ເພີ່ມ Folio ໄວ້ໜ້າຈໍຫຼັກ ແລະ ດາວໂຫຼດບົດຮຽນໄວ້ຮຽນອອບລາຍ.',
        'Add Folio to your home screen and download lessons for offline study.',
        'เพิ่ม Folio ไว้ที่หน้าจอหลัก แล้วดาวน์โหลดบทเรียนไว้เรียนออฟไลน์ได้')}
    </Feature>
  )
}

function Overview() {
  const { p, t, skillName, go, wide, ui } = useStudy()
  return <>
    <Card style={{ backgroundColor: p.hero, flexDirection: 'row', alignItems: 'center' }}>
      <View style={{ flex: 1, gap: 10 }}>
        <Txt bold accessibilityRole="header" size="section">{t('ຮູ້ຈັກ Folio', 'About Folio', 'รู้จัก Folio')}</Txt>
        <Txt>{t(
          'Folio ແມ່ນເວັບແອັບຝຶກພາສາອັງກິດຟຣີ ຄົບ 6 ທັກສະ ຕັ້ງແຕ່ລະດັບ A1–C2.',
          'Folio is a free web app for practising six English skills at levels A1–C2.',
          'Folio เป็นเว็บแอปฝึกภาษาอังกฤษฟรี ครบ 6 ทักษะ ตั้งแต่ระดับ A1–C2',
        )}</Txt>
        <Row>{['Grammar', 'Vocabulary', 'Reading', 'Listening', 'Writing', 'Speaking'].map(skill =>
          <View key={skill} style={{ backgroundColor: p.card, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 }}>
            <Txt bold size="label">{skillName(skill)}</Txt>
          </View>)}</Row>
        <Btn primary icon={ArrowRight} style={{ alignSelf: 'flex-start' }} onPress={() => go('about/guide')}>
          {t('ເລີ່ມໃນ 5 ຂັ້ນຕອນ', 'Get started in 5 steps', 'เริ่มต้นใน 5 ขั้นตอน')}
        </Btn>
      </View>
      {wide && ui.scale === 1 && <View style={{ width: '23%' }}><BookArt height={128} /></View>}
    </Card>
    <LinkGrid>
      <Feature icon={MonitorSmartphone} title={t('ຮຽນໄດ້ທຸກບ່ອນ', 'Study on any screen', 'เรียนได้ทุกหน้าจอ')}>
        {t('ເປີດ Folio ໃນບຣາວເຊີເທິງມືຖື ແທັບເລັດ ຫຼື ຄອມພິວເຕີ.',
          'Open Folio in a browser on your phone, tablet or computer.',
          'เปิด Folio ผ่านเบราว์เซอร์บนมือถือ แท็บเล็ต หรือคอมพิวเตอร์')}
      </Feature>
      <Feature icon={Languages} title="ລາວ · ไทย · EN">
        {t('ປ່ຽນພາສາເມນູແລະຄຳອະທິບາຍໄດ້ ແລະ ເລືອກໂໝດແຈ້ງ ຫຼື ມືດ.',
          'Switch between Lao, Thai and English. Choose light or dark mode.',
          'สลับภาษาลาว ไทย และอังกฤษ พร้อมเลือกโหมดสว่างหรือมืดได้')}
      </Feature>
      <Feature icon={Database} title={t('ຂໍ້ມູນການຮຽນຂອງເຈົ້າ', 'Your study data', 'ข้อมูลการเรียนของคุณ')}>
        {t('ບັນທຶກຜົນການຮຽນໄວ້ໃນອຸປະກອນ. ສົ່ງອອກ ຫຼື ນຳເຂົ້າ JSON ໄດ້ທີ່ໜ້າຜົນການຮຽນ.',
          'Progress is saved on this device. Use Export JSON and Import JSON in My progress to back up and restore your data.',
          'บันทึกผลการเรียนส่วนตัวไว้ในเครื่อง ส่งออกและนำเข้าไฟล์ JSON ได้ที่หน้าผลการเรียน')}
      </Feature>
      <InstallLink />
    </LinkGrid>
    <Card>
      <Row><Info size={17} color={p.brand} /><Txt bold>Folio · {t('ລຸ້ນ', 'Version', 'เวอร์ชัน')} {app.expo.version}</Txt></Row>
      <Txt>{t('ຜູ້ພັດທະນາ', 'Developer', 'ผู้พัฒนา')} · {developer}</Txt>
    </Card>
  </>
}

function Guide() {
  const { t, p, go } = useStudy()
  const steps = [
    [
      t('ຫາລະດັບເລີ່ມຕົ້ນ', 'Find your starting level', 'หาระดับเริ่มต้น'),
      t('ເຮັດແບບທົດສອບວັດລະດັບ 12 ຂໍ້ ເພື່ອເບິ່ງລະດັບແນະນຳ A1–C2.',
        'Take the 12-question placement test for a suggested level from A1 to C2.',
        'ทำแบบทดสอบวัดระดับ 12 ข้อ เพื่อดูระดับที่แนะนำตั้งแต่ A1 ถึง C2'),
      ['placement'],
    ],
    [
      t('ຕັ້ງເປົ້າໝາຍ ແລ້ວເລືອກບົດຮຽນ', 'Set a goal and pick a lesson', 'ตั้งเป้าและเลือกบทเรียน'),
      t('ຕັ້ງເປົ້າໝາຍຄຳສັບປະຈຳວັນໃນໜ້າຜົນການຮຽນ. ເລືອກບົດຮຽນ ຫຼື ຝຶກໄວຍາກອນຕາມລະດັບ.',
        'Set your daily word goal in My progress. Choose your level in the Lesson library or Grammar lab.',
        'ตั้งเป้าคำศัพท์รายวันที่หน้าผลการเรียน แล้วเลือกเรียนตามระดับในคลังบทเรียนหรือฝึกไวยากรณ์'),
      ['history', 'courses', 'grammar'],
    ],
    [
      t('ຝຶກໃຊ້ຄຳສັບ', 'Put new words to work', 'ฝึกใช้คำศัพท์'),
      t('ທົບທວນຄຳດ້ວຍບັດຄຳ ລອງຮຽງປະໂຫຍກ ແລ້ວຝຶກຟັງແລະເວົ້າຕາມ.',
        'Review vocabulary with flashcards, build a sentence, then listen and practise saying it aloud.',
        'ทบทวนศัพท์ด้วยบัตรคำ ลองเรียงเป็นประโยค แล้วฝึกฟังและพูดตาม'),
      ['words', 'cards', 'build', 'listen', 'speak'],
    ],
    [
      t('ລອງສອບ ແລ້ວທົບທວນ', 'Test yourself and review', 'ลองสอบแล้วทบทวน'),
      t('ສົ່ງຄຳຕອບເພື່ອເບິ່ງຄຳຕອບທີ່ຖືກ ແລ້ວລອງເຮັດຂໍ້ທີ່ພາດອີກຄັ້ງ.',
        'Submit a mock exam to see the answers. Retry missed questions in the Mistake notebook.',
        'ส่งข้อสอบจำลองเพื่อดูเฉลย แล้วลองทำข้อที่พลาดอีกครั้งในสมุดข้อผิดพลาด'),
      ['library', 'mistakes'],
    ],
    [
      t('ສຳຮອງຂໍ້ມູນ', 'Back up your progress', 'สำรองข้อมูลเป็นประจำ'),
      t('ໃນໜ້າຜົນການຮຽນ ເລືອກ ສົ່ງອອກ JSON ເປັນປະຈຳ ແລະ ກ່ອນປ່ຽນອຸປະກອນ.',
        'In My progress, choose Export JSON regularly and before switching devices. Keep the file somewhere private.',
        'ที่หน้าผลการเรียน เลือกส่งออก JSON เป็นระยะและก่อนเปลี่ยนเครื่อง เก็บไฟล์ไว้ในที่ส่วนตัว'),
      ['history'],
    ],
  ]
  return <>
    <Heading title={t('ເລີ່ມໃນ 5 ຂັ້ນຕອນ', 'Quick start guide', 'เริ่มต้นใน 5 ขั้นตอน')} />
    {steps.map(([title, text, routes], i) => (
      <Card key={i} style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        <View style={{ backgroundColor: p.tint, borderRadius: 24, minWidth: 32, minHeight: 32,
          alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}>
          <Txt bold color={p.brand}>{i + 1}</Txt>
        </View>
        <View style={{ flex: 1, gap: 7 }}>
          <Txt bold size="subtitle">{title}</Txt>
          <Txt>{text}</Txt>
          <Row>{routes.map(route => {
            const link = navigation.find(item => item.key === route)
            return <Btn key={route} icon={link?.icon || BookOpen} onPress={() => go(route)}>
              {link ? t(...link.label) : t('ທົດສອບວັດລະດັບ', 'Placement test')}
            </Btn>
          })}</Row>
        </View>
      </Card>
    ))}
    <Card>
      <Row><GraduationCap color={p.brand} size={19} /><Txt bold>{t('ຫ້ອງຄູ', 'Teacher studio')}</Txt></Row>
      <Txt>{t('ຄູສ້າງຄຳຖາມ ຈັດຊຸດສອບ ແລະ ແບ່ງປັນຊຸດຝຶກເປັນໄຟລ໌ JSON ໄດ້.',
        'Teachers can write questions, assemble tests and share practice sets as JSON files.',
        'ครูสร้างคำถาม จัดชุดข้อสอบ และแชร์ชุดฝึกเป็นไฟล์ JSON ได้')}</Txt>
      <Btn icon={ArrowRight} style={{ alignSelf: 'flex-start' }} onPress={() => go('studio')}>
        {t('ເປີດຫ້ອງຄູ', 'Open Teacher studio', 'เปิดห้องครู')}
      </Btn>
    </Card>
    <Feature icon={Languages} title={t('ປ່ຽນພາສາ', 'Change language', 'เปลี่ยนภาษา')}>
      {t('ເລືອກ ລາວ, ไทย ຫຼື EN ຢູ່ແຖບເທິງຂອງທຸກໜ້າ.',
        'Choose ລາວ, ไทย or EN in the top bar on any page.',
        'เลือก ລາວ, ไทย หรือ EN ที่แถบด้านบนได้ทุกหน้า')}
    </Feature>
    <InstallLink />
  </>
}

export default function About({ section }) {
  const { t, go } = useStudy()
  return <>
    <Row>
      <Btn icon={Info} selected={!section} onPress={() => go('about')}>{t('ແນະນຳເວັບ', 'About', 'แนะนำเว็บ')}</Btn>
      <Btn icon={ListOrdered} selected={section === 'guide'} onPress={() => go('about/guide')}>{t('ວິທີໃຊ້ງານ', 'How to use', 'วิธีใช้งาน')}</Btn>
      <Btn icon={Download} selected={section === 'install'} onPress={() => go('about/install')}>PWA</Btn>
    </Row>
    {section === 'install' ? <InstallGuide /> : section === 'guide' ? <Guide /> : <Overview />}
  </>
}
