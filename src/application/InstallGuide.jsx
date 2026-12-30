import React, { useState } from 'react'
import { Platform, View } from 'react-native'
import { Monitor, Smartphone, WifiOff } from 'lucide-react-native'
import Offline from './Offline'
import { Btn, Card, Heading, Muted, Row, Txt, useStudy } from '../components/ui'

function initialDevice() {
  if (Platform.OS !== 'web') return Platform.OS === 'ios' ? 'ios' : 'android'
  if (/Android/i.test(navigator.userAgent)) return 'android'
  if (/iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios'
  return 'desktop'
}

export default function InstallGuide() {
  const { p, t, wide, ui } = useStudy()
  const [device, select] = useState(initialDevice)
  const devices = [
    ['android', 'Android', Smartphone],
    ['ios', 'iPhone / iPad', Smartphone],
    ['desktop', t('ຄອມ', 'Computer', 'คอมฯ'), Monitor],
  ]
  const steps = {
    android: [
      t('ເປີດ Folio ໃນ Chrome ແລ້ວແຕະເມນູ ⋮ ຂ້າງແຖບທີ່ຢູ່.',
        'Open Folio in Chrome and tap the ⋮ menu beside the address bar.',
        'เปิด Folio ใน Chrome แล้วแตะเมนู ⋮ ข้างแถบที่อยู่'),
      t('ເລືອກ “ຕິດຕັ້ງ ແລະ ສ້າງທາງລັດ” ຫຼື “ເພີ່ມໃສ່ໜ້າຈໍຫຼັກ”.',
        'Choose “Install and create shortcut” or “Add to Home screen”.',
        'เลือก “ติดตั้งและสร้างทางลัด” หรือ “เพิ่มไปยังหน้าจอหลัก”'),
      t('ແຕະ “ຕິດຕັ້ງ” ແລ້ວຢືນຢັນເພື່ອເພີ່ມ Folio.',
        'Tap “Install” and confirm to add Folio.',
        'แตะ “ติดตั้ง” แล้วยืนยันเพื่อเพิ่ม Folio'),
    ],
    ios: [
      t('ເປີດ Folio ໃນ Safari ແລ້ວແຕະ “ແບ່ງປັນ”. ຖ້າບໍ່ເຫັນ ໃຫ້ແຕະເມນູ … ກ່ອນ.',
        'Open Folio in Safari and tap Share. If needed, open the … menu first.',
        'เปิด Folio ใน Safari แล้วแตะ “แชร์” หากไม่เห็นปุ่มแชร์ ให้แตะเมนู … ก่อน'),
      t('ເລື່ອນລົງແລ້ວເລືອກ “ເພີ່ມໃສ່ໜ້າຈໍຫຼັກ”. ຖ້າບໍ່ເຫັນ ໃຫ້ແຕະ “ເບິ່ງເພີ່ມ”.',
        'Choose “Add to Home Screen”. Tap “View More” if the option is hidden.',
        'เลือก “เพิ่มไปยังหน้าจอโฮม” หากยังไม่เห็น ให้แตะ “ดูเพิ่มเติม”'),
      t('ເປີດ “Open as Web App” ຖ້າມີ ແລ້ວແຕະ “ເພີ່ມ”.',
        'Turn on “Open as Web App” if shown, then tap “Add”.',
        'เปิด “เปิดเป็นแอปหน้าเว็บ” หากมีตัวเลือกนี้ แล้วแตะ “เพิ่ม”'),
    ],
    desktop: [
      t('ເປີດ Folio ໃນ Chrome ແລ້ວຄລິກເມນູ ⋮ ຢູ່ມຸມຂວາເທິງ.',
        'Open Folio in Chrome and click the ⋮ menu at the top right.',
        'เปิด Folio ใน Chrome แล้วคลิกเมนู ⋮ มุมขวาบน'),
      t('ເລືອກ “Cast, save, and share” ແລ້ວເລືອກ “Install page as app”.',
        'Choose “Cast, save, and share”, then “Install page as app”.',
        'เลือก “แคสต์ บันทึก และแชร์” แล้วเลือก “ติดตั้งหน้าเป็นแอป”'),
      t('ກວດເບິ່ງຊື່ Folio ແລ້ວຄລິກ “ຕິດຕັ້ງ”.',
        'Check the app name and click “Install”.',
        'ตรวจสอบชื่อ Folio แล้วคลิก “ติดตั้ง”'),
    ],
  }
  return <>
    <Heading title={t('ຕິດຕັ້ງ Folio ເປັນ PWA', 'Install Folio as a PWA', 'ติดตั้ง Folio เป็น PWA')}
      sub={t('ເລືອກອຸປະກອນເພື່ອເບິ່ງວິທີຕິດຕັ້ງ', 'Choose your device to see the steps.', 'เลือกอุปกรณ์เพื่อดูขั้นตอนติดตั้ง')} />
    <Card>
      <Row>{devices.map(([key, label, Icon]) =>
        <Btn key={key} icon={wide ? Icon : undefined} selected={device === key} onPress={() => select(key)}
          style={!wide && { paddingHorizontal: 7 }}>{label}</Btn>)}</Row>
      <View accessibilityLiveRegion="polite" style={{ gap: 10 }}>
        {steps[device].map((step, i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
            <View style={{ minWidth: 28, minHeight: 28, paddingHorizontal: 6, alignItems: 'center',
              justifyContent: 'center', borderRadius: 28, backgroundColor: p.tint }}>
              <Txt bold color={p.brand}>{i + 1}</Txt>
            </View>
            <Txt style={{ flex: 1, paddingTop: 2 }}>{step}</Txt>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 9, backgroundColor: p.tint, padding: 12, borderRadius: ui.controlRadius }}>
        <WifiOff color={p.brand} size={18} />
        <View style={{ flex: 1, gap: 4 }}>
          <Txt bold color={p.brand}>{t('ກ່ອນຮຽນອອບລາຍ', 'Before you go offline', 'ก่อนเรียนออฟไลน์')}</Txt>
          <Txt>{t(
            'ເປີດ Folio ຈາກໄອຄອນໃໝ່ຂະນະທີ່ຍັງຕໍ່ອິນເຕີເນັດ. ເລືອກ “ດາວໂຫຼດບົດຮຽນ” ຢູ່ໜ້ານີ້ ຫຼື ໜ້າຜົນການຮຽນ ແລ້ວລໍຖ້າຈົນເຫັນ “ພ້ອມໃຊ້ອອບລາຍ”.',
            'Open Folio from its new icon while online. Select “Download lessons” here or in My progress. Wait for “Ready offline” before disconnecting.',
            'เปิด Folio จากไอคอนใหม่ขณะยังต่ออินเทอร์เน็ต เลือก “ดาวน์โหลดบทเรียน” ในหน้านี้หรือหน้า “ผลการเรียน” แล้วรอจนขึ้น “พร้อมใช้ออฟไลน์” ก่อนตัดการเชื่อมต่อ',
          )}</Txt>
        </View>
      </View>
    </Card>
    <Offline fallback={<Muted>{t(
      'ຖ້າບໍ່ເຫັນປຸ່ມດາວໂຫຼດ ໃຫ້ເປີດເວັບ Folio ທີ່ເຜີຍແຜ່ແລ້ວຜ່ານ HTTPS ໃນບຣາວເຊີທີ່ຮອງຮັບການໃຊ້ງານອອບລາຍ.',
      'If the download button is missing, open the published Folio site over HTTPS in a browser that supports offline storage.',
      'หากไม่เห็นปุ่มดาวน์โหลด ให้เปิดเว็บไซต์ Folio ที่เผยแพร่แล้วผ่าน HTTPS ในเบราว์เซอร์ที่รองรับการจัดเก็บข้อมูลออฟไลน์',
    )}</Muted>} />
  </>
}
