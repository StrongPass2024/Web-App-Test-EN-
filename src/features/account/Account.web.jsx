import {clearRecordings} from '../audio/Recordings.web'
import React, { useEffect, useState } from 'react'
import { Btn, Card, Input, Muted, Row, Txt, useStudy } from '../../components/ui'
import { backup, parseFile, mergeGuest } from '../../core/storageBackup'
import { download, BackupSummary } from './DataBackup'

export default function Account() {
  const { state, t, cloud, commit, refresh } = useStudy()
  const [preview,setPreview]=useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [confirmation, setConfirmation] = useState('')
  useEffect(() => { setName(cloud?.profile?.display_name || '') }, [cloud?.profile])
  if (!cloud) return <Muted>{t('ໂໝດຜູ້ເຂົ້າຊົມ · ເກັບຂໍ້ມູນໃນເຄື່ອງ','Guest mode · stored on this device','โหมดผู้เยี่ยมชม · เก็บข้อมูลในเครื่อง')}</Muted>
  const { client, user, profile, queue, guest, status } = cloud
  const auth = client.auth
  const redirectTo = location.origin + location.pathname
  const credentials = {email:email.trim(),password}
  async function run(fn) {
    setBusy(true)
    setMessage('')
    try {
      const response = await fn()
      if (response?.error) throw response.error
      setPassword('')
      setMessage(t('ສຳເລັດ ກວດອີເມວຖ້າຕ້ອງຢືນຢັນ','Done. Check your email if verification is required.','เรียบร้อย ตรวจอีเมลหากต้องยืนยัน'))
    } catch { setMessage(t('ບໍ່ສຳເລັດ ກວດຂໍ້ມູນແລະອິນເຕີເນັດ','Could not complete the request. Check your details and connection.','ดำเนินการไม่ได้ ตรวจข้อมูลและการเชื่อมต่อ')) }
    finally { setBusy(false) }
  }
  const action = (label, fn, disabled = false) => <Btn disabled={busy || disabled} onPress={() => run(fn)}>{label}</Btn>
  async function restore() {
    const {data, error} = await client.from('folio_progress').select('revision,payload').eq('id',user.id).single()
    if (error) throw error
    const incoming = parseFile(JSON.stringify(data.payload))
    if (!window.confirm(t('ແທນທີ່ຂໍ້ມູນບັນຊີໃນເຄື່ອງດ້ວຍສຳເນົາອອນລາຍ?', 'Replace this account’s local changes with the cloud copy?', 'แทนที่การแก้ไขในบัญชีนี้ด้วยข้อมูลคลาวด์หรือไม่'))) throw Error()
    cloud.revision = data.revision
    if (!commit(incoming)) throw Error()
    refresh()
  }
  return <Card>
    <Txt bold size="section">{user ? user.email : t('ບັນຊີ','Account','บัญชี')}</Txt>
    {!user ? <>
      <Muted>{t('ເມື່ອເຂົ້າລະບົບ ຂໍ້ມູນການຮຽນໃໝ່ຈະຊິງກັບ Supabase.','Signing in syncs new study activity with Supabase. Guest data stays separate.','เมื่อเข้าสู่ระบบ ข้อมูลการเรียนใหม่จะซิงก์กับ Supabase แยกจากข้อมูลผู้เยี่ยมชม')}</Muted>
      <Input label={t('ອີເມວ','Email','อีเมล')} value={email} onChangeText={setEmail} autoCapitalize="none" />
      <Input label={t('ລະຫັດຜ່ານ','Password','รหัสผ่าน')} secureTextEntry value={password} onChangeText={setPassword} />
      <Row>
        {action(t('ເຂົ້າລະບົບ','Sign in','เข้าสู่ระบบ'), () => auth.signInWithPassword(credentials))}
        {action(t('ລົງທະບຽນ','Register','สมัครสมาชิก'), () => auth.signUp({...credentials,options:{emailRedirectTo:redirectTo}}))}
        {action('Google', () => auth.signInWithOAuth({provider:'google',options:{redirectTo}}))}
        {action(t('ລືມລະຫັດຜ່ານ','Forgot password','ลืมรหัสผ่าน'), () => auth.resetPasswordForEmail(email.trim(), {redirectTo}))}
      </Row>
    </> : <>
      <Muted>{profile?.role} · {status}</Muted>
      <Input label={t('ຊື່ທີ່ສະແດງ','Display name','ชื่อที่แสดง')} value={name} maxLength={80} onChangeText={setName} />
      <Row>
        {action(t('ບັນທຶກໂປຣໄຟລ໌','Save profile','บันทึกโปรไฟล์'), () => client.from('folio_profiles').update({display_name:name.trim()}).eq('id',user.id).select().single())}
        {action(t('ອອກຈາກລະບົບ','Sign out','ออกจากระบบ'), async () => {
          const result = await auth.signOut({scope:'local'})
          if (!result.error) sessionStorage.removeItem(cloud.cacheKey)
          return result
        }, queue.busy())}
      </Row>
      <Input label={t('ລະຫັດຜ່ານໃໝ່','New password','รหัสผ่านใหม่')} secureTextEntry value={password} onChangeText={setPassword} />
      {action(t('ປ່ຽນລະຫັດຜ່ານ','Update password','เปลี่ยนรหัสผ่าน'), () => auth.updateUser({password}), !password)}
      <Row>
        <Btn onPress={()=>setPreview(!preview)}>{t('ທຽບຂໍ້ມູນ','Compare guest and account','เปรียบเทียบข้อมูลผู้เยี่ยมชมและบัญชี')}</Btn>
        {preview && <BackupSummary incoming={guest.state} />}
        {preview && action(t('ລວມຂໍ້ມູນ','Add missing study records and keep account versions','เพิ่มประวัติที่ขาดและเก็บฉบับบัญชี'),async()=>{
          if (!confirm(t('ສົ່ງບັນທຶກ ຮ່າງ ແລະ ຜົນການຮຽນໄປ Supabase?', 'Upload guest notes, drafts and study records to Supabase? Settings and teacher tests stay unchanged.', 'ส่งโน้ต ร่าง และประวัติการเรียนไป Supabase หรือไม่ คงการตั้งค่าและชุดข้อสอบครูเดิม'))) return
          if (!commit(mergeGuest(state,guest.state))) throw Error()
          refresh()
        },queue.busy() || guest.state.storageIssue)}
        {preview && action(t('ຄັດລອກຂໍ້ມູນຜູ້ຢ້ຽມຊົມ','Copy guest data to account','คัดลอกข้อมูลผู้เยี่ยมชมเข้าบัญชี'), async () => {
          if (guest.state.storageIssue || !confirm(t('ແທນທີ່ບັນຊີດ້ວຍຂໍ້ມູນຜູ້ຢ້ຽມຊົມ ລວມບັນທຶກ ແລ້ວສົ່ງໄປ Supabase?', 'Replace account progress with all guest data, including private notes and drafts, and upload it to Supabase?', 'แทนที่ข้อมูลบัญชีด้วยข้อมูลผู้เยี่ยมชม รวมโน้ตและร่างส่วนตัว แล้วส่งไป Supabase หรือไม่'))) throw Error()
          if (!commit(parseFile(JSON.stringify(backup(guest.state))))) throw Error()
          refresh()
        }, queue.busy())}
        {action(t('ກູ້ຂໍ້ມູນຈາກຄລາວ','Restore cloud copy','กู้สำเนาจากคลาวด์'), restore, status === 'pending')}
        {action(t('ສົ່ງອອກຂໍ້ມູນບັນຊີ JSON','Export account JSON','ส่งออกบัญชี JSON'), async () => {
          const {data,error} = await client.from('folio_profiles').select().single()
          if (error) throw error
          const [members, work, rooms, tasks, history] = await Promise.all([
            client.from('folio_members').select().eq('student_id',user.id),
            client.from('folio_work').select().eq('student_id',user.id),
            client.from('folio_rooms').select('id,title'),
            client.from('folio_tasks').select(),
            client.from('folio_history').select().eq('student_id',user.id),
          ])
          if ([members,work,rooms,tasks,history].some(r=>r.error)) throw Error()
          download({...backup(state), profile:data, email:user.email, membership:members.data,
            submissions:work.data, history:history.data, ownedRooms:rooms.data, assignments:tasks.data})
        })}
      </Row>
      <Input label={t('ພິມ DELETE ເພື່ອລຶບບັນຊີ','Type DELETE to delete this cloud account','พิมพ์ DELETE เพื่อลบบัญชีนี้')} value={confirmation} onChangeText={setConfirmation}/>
      {action(t('ລຶບບັນຊີ','Delete account','ลบบัญชี'), async () => {
        if (!confirm(t('ລຶບບັນຊີ ຂໍ້ມູນ ຫ້ອງຮຽນ ແລະ ສຽງໃນເຄື່ອງນີ້ຖາວອນບໍ?', 'Permanently delete this account and its cloud data, including owned classes and recordings stored for this account in this browser?', 'ลบบัญชี ข้อมูลบนคลาวด์ ห้องเรียนที่สร้าง และเสียงของบัญชีนี้บนเบราว์เซอร์นี้ถาวรหรือไม่'))) throw Error()
        const {error} = await client.rpc('folio_delete_me',{confirmation})
        if (error) throw error
        queue.close()
        if(window.caches) await clearRecordings(user.id).catch(()=>{})
        sessionStorage.removeItem(cloud.cacheKey)
        await auth.signOut({scope:'local'})
        location.reload()
      }, confirmation !== 'DELETE' || queue.busy())}
    </>}
    {!!message && <Muted accessibilityLiveRegion="polite">{message}</Muted>}
  </Card>
}
