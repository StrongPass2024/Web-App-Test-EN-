import React, { useEffect, useState } from 'react'
import { Btn, Card, Input, Muted, Row, Txt, useStudy } from './ui'
import { backup, parseFile } from './storageBackup'
import { download } from './DataBackup'

export default function Account() {
  const { state, t, cloud, commit, refresh } = useStudy()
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
    <Txt bold size={20}>{user ? user.email : t('ບັນຊີ','Account','บัญชี')}</Txt>
    {!user ? <>
      <Muted>{t('ເມື່ອເຂົ້າລະບົບ ຂໍ້ມູນການຮຽນໃໝ່ຈະຊິງກັບ Supabase.','Signing in syncs new study activity with Supabase. Guest data stays separate.','เมื่อเข้าสู่ระบบ ข้อมูลการเรียนใหม่จะซิงก์กับ Supabase แยกจากข้อมูลผู้เยี่ยมชม')}</Muted>
      <Input label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" />
      <Input label="Password" secureTextEntry value={password} onChangeText={setPassword} />
      <Row>
        {action('Sign in', () => auth.signInWithPassword(credentials))}
        {action('Register', () => auth.signUp({...credentials,options:{emailRedirectTo:redirectTo}}))}
        {action('Google', () => auth.signInWithOAuth({provider:'google',options:{redirectTo}}))}
        {action('Forgot password', () => auth.resetPasswordForEmail(email.trim(), {redirectTo}))}
      </Row>
    </> : <>
      <Muted>{profile?.role} · {status}</Muted>
      <Input label="Display name" value={name} maxLength={80} onChangeText={setName} />
      <Row>
        {action('Save profile', () => client.from('folio_profiles').update({display_name:name.trim()}).eq('id',user.id).select().single())}
        {action('Sign out', async () => {
          const result = await auth.signOut({scope:'local'})
          if (!result.error) sessionStorage.removeItem(cloud.cacheKey)
          return result
        }, queue.busy())}
      </Row>
      <Input label="New password" secureTextEntry value={password} onChangeText={setPassword} />
      {action('Update password', () => auth.updateUser({password}), !password)}
      <Row>
        {action('Copy guest data to account', async () => {
          if (guest.state.storageIssue || !confirm('Replace account progress with all guest data, including private notes and drafts, and upload it to Supabase?')) throw Error()
          if (!commit(parseFile(JSON.stringify(backup(guest.state))))) throw Error()
          refresh()
        }, queue.busy())}
        {action('Restore cloud copy', restore, status === 'pending')}
        {action('Export account JSON', async () => {
          const {data,error} = await client.from('folio_profiles').select().single()
          if (error) throw error
          const [members, work, rooms, tasks] = await Promise.all([
            client.from('folio_members').select().eq('student_id',user.id),
            client.from('folio_work').select().eq('student_id',user.id),
            client.from('folio_rooms').select('id,title'),
            client.from('folio_tasks').select(),
          ])
          if ([members,work,rooms,tasks].some(r=>r.error)) throw Error()
          download({...backup(state), profile:data, email:user.email, membership:members.data,
            submissions:work.data, ownedRooms:rooms.data, assignments:tasks.data})
        })}
      </Row>
      <Input label="Type DELETE to delete this cloud account" value={confirmation} onChangeText={setConfirmation}/>
      {action('Delete account', async () => {
        if (!confirm('Permanently delete this account and its cloud data, including owned classes?')) throw Error()
        const {error} = await client.rpc('folio_delete_me',{confirmation})
        if (error) throw error
        queue.close()
        sessionStorage.removeItem(cloud.cacheKey)
        await auth.signOut({scope:'local'})
        location.reload()
      }, confirmation !== 'DELETE' || queue.busy())}
    </>}
    {!!message && <Muted accessibilityLiveRegion="polite">{message}</Muted>}
  </Card>
}
