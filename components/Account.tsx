import React, { useContext, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../services/supabase';

export const Account = React.createContext<User | null | undefined>(undefined);

const authRedirectUrl = () => new URL(import.meta.env.BASE_URL, window.location.origin).href;

export function SignedIn({ children }: { children: (user: User) => React.ReactNode }) {
  const user = useContext(Account);
  if (user === undefined) return <p role="status">Проверяем вход…</p>;
  return user ? <React.Fragment key={user.id}>{children(user)}</React.Fragment> : <Login />;
}

export function authMessage(error: {code?: string; status?: number}) {
  if (error.code === 'over_email_send_rate_limit') return 'Достигнут лимит отправки писем. Проверьте входящие и спам. Если письма нет, повторите позже.';
  if (error.status === 429) return 'Слишком много попыток. Повторите позже.';
  switch (error.code) {
    case 'invalid_credentials': return 'Неверная почта или пароль.';
    case 'email_not_confirmed': return 'Подтвердите адрес по ссылке из письма.';
    case 'user_already_exists': return 'Попробуйте войти или восстановить пароль.';
    case 'weak_password': return 'Выберите более надёжный пароль.';
    case 'same_password': return 'Новый пароль должен отличаться от предыдущего.';
    case 'email_address_invalid': return 'Проверьте адрес электронной почты.';
    default: return 'Не удалось выполнить запрос. Проверьте соединение и повторите попытку.';
  }
}

const modes = ['Вход', 'Регистрация', 'Восстановление пароля', 'Новый пароль'];
export function Login({onRecovered,initial=0}: {initial?:number;onRecovered?: () => void}) {
  const [mode, setMode] = useState(onRecovered ? 3 : initial);
  const [email,setEmail] = useState('');
  const [notice,setNotice] = useState(() => /error_description=/.test(location.hash)
    ? 'Ссылка недействительна или устарела. Запросите новое письмо.' : '');
  const [busy,setBusy] = useState(false);
  const change = (next:number) => { setMode(next); setNotice(''); };
  async function resend() {
    setBusy(true);
    try {
      const {error} = await supabase.auth.resend({type:'signup', email:email.trim(),
        options:{emailRedirectTo:authRedirectUrl()}});
      setNotice(error ? authMessage(error) : 'Проверьте почту. Письмо может попасть в папку «Спам».');
    } finally {setBusy(false);}
  }
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password') || '');
    const name = String(form.get('name') || '').trim();
    if (mode === 1 && !name) return setNotice('Укажите имя.');
    if ((mode === 1 || mode === 3) && password !== form.get('repeat')) return setNotice('Пароли не совпадают.');
    const redirectTo = authRedirectUrl();
    const credentials = {email:email.trim(),password};
    setBusy(true); setNotice('');
    try {
      if (mode === 3) {
        const {error} = await supabase.auth.updateUser({password});
        if (error) return setNotice(authMessage(error));
        onRecovered?.();
      } else if (mode === 2) {
        const {error} = await supabase.auth.resetPasswordForEmail(credentials.email,{redirectTo});
        setNotice(error ? authMessage(error) : 'Если аккаунт существует, ссылка для смены пароля придёт на почту.');
      } else if (mode === 1) {
        const {data,error} = await supabase.auth.signUp({...credentials,options:{data:{full_name:name},emailRedirectTo:redirectTo}});
        if (error) return setNotice(authMessage(error));
        if (!data.session) {
          setMode(0);
          setNotice('Проверьте почту и подтвердите регистрацию по ссылке. Если уже регистрировались, войдите.');
        }
      } else {
        const {error} = await supabase.auth.signInWithPassword(credentials);
        if (error) setNotice(authMessage(error));
      }
    } catch { setNotice(authMessage({})); }
    finally { setBusy(false); }
  }
  return <section className="account-login city-form">
    <h2>{modes[mode]}</h2>
    <form key={mode} onSubmit={submit} className="grid gap-5">
      {mode === 1 && <label>Имя<input name="name" className="city-field mt-2" autoComplete="name" required maxLength={80}/></label>}
      {mode !== 3 && <label>Электронная почта<input type="email" autoComplete="email" required className="city-field mt-2" value={email} onChange={e=>setEmail(e.target.value)}/></label>}
      {mode !== 2 && <label>Пароль{mode !== 0 && ' (от 8 символов)'}<input name="password" type="password" required minLength={mode===0?1:8} autoComplete={mode===0?'current-password':'new-password'} className="city-field mt-2"/></label>}
      {(mode===1 || mode===3) && <label>Повторите пароль<input name="repeat" type="password" required autoComplete="new-password" className="city-field mt-2"/></label>}
      {notice && <p role="status" className="text-mist">{notice}</p>}
      {mode===0 && notice && email.trim() && <button type="button" className="text-mist" disabled={busy} onClick={resend}>Повторить письмо подтверждения</button>}
      <button className="city-action" disabled={busy}>{busy?'Подождите…':['Войти','Зарегистрироваться','Получить ссылку','Сохранить пароль'][mode]}</button>
    </form>
    {mode!==3 && <div className="flex flex-wrap justify-between gap-4">
      <button disabled={busy} onClick={()=>change(mode===0?1:0)}>{mode===0?'Регистрация':'Вернуться ко входу'}</button>
      {mode===0 && <button disabled={busy} onClick={()=>change(2)}>Забыли пароль?</button>}
    </div>}
  </section>;
}
