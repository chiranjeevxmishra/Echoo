import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowUp, Check, CircleHelp, LogOut, MessageCircle, Moon, Search, Sun, Users, Wifi, WifiOff } from 'lucide-react'
import { chatApi } from '../api/chat'
import { apiError } from '../api/client'
import { useAuth } from '../context/AuthContext'
import Brand from '../components/Brand'

const stamp = value => value ? new Date(value).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}) : ''
const initials = name => (name || '?').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase()
const sameMessage = (a,b) => a.id && b.id ? String(a.id)===String(b.id) : a.sender===b.sender && a.recipient===b.recipient && a.body===b.body && a.sendAt===b.sendAt

export default function Chat(){
  const {user,signOut}=useAuth()
  const [conversations,setConversations]=useState([]),[active,setActive]=useState(null),[messages,setMessages]=useState([]),[search,setSearch]=useState(''),[results,setResults]=useState([]),[loadingList,setLoadingList]=useState(true),[loadingMessages,setLoadingMessages]=useState(false),[sending,setSending]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[connected,setConnected]=useState(false),[mobileChat,setMobileChat]=useState(false),[dark,setDark]=useState(true),[details,setDetails]=useState(false)
  const socket=useRef(null),retry=useRef(0),retryTimer=useRef(null),bottom=useRef(null),composer=useRef(null),activeRef=useRef(active)
  useEffect(()=>{activeRef.current=active},[active])
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';return()=>{delete document.documentElement.dataset.theme}},[dark])
  const loadConversations=useCallback(async()=>{try{setConversations(await chatApi.conversations());setError('')}catch(e){setError(apiError(e))}finally{setLoadingList(false)}},[])
  useEffect(()=>{loadConversations()},[loadConversations])
  useEffect(()=>{if(search.trim().length<1){setResults([]);return}const timer=setTimeout(()=>chatApi.search(search.trim()).then(setResults).catch(e=>setError(apiError(e))),220);return()=>clearTimeout(timer)},[search])
  const append = useCallback(message=>{if(!message?.sender||!message?.recipient)return;const peer=message.sender===user.username?message.recipient:message.sender;if(activeRef.current?.username===peer)setMessages(previous=>previous.some(x=>sameMessage(x,message))?previous:[...previous,message].sort((a,b)=>(a.id||0)-(b.id||0)));loadConversations()},[loadConversations,user.username])
  useEffect(()=>{
    let disposed=false
    const connect=()=>{if(disposed)return;const base=import.meta.env.VITE_API_BASE_URL||window.location.origin;const wsUrl=new URL('/ws',base);wsUrl.protocol=wsUrl.protocol==='https:'?'wss:':'ws:';const ws=new WebSocket(wsUrl);socket.current=ws
      ws.onopen=()=>{retry.current=0;setConnected(true)}
      ws.onmessage=event=>{try{append(JSON.parse(event.data))}catch{setNotice('Received an unreadable live update.')}}
      ws.onerror=()=>setConnected(false)
      ws.onclose=()=>{setConnected(false);if(!disposed){const delay=Math.min(1000*2**retry.current++,15000);retryTimer.current=setTimeout(connect,delay)}}
    }
    connect();return()=>{disposed=true;clearTimeout(retryTimer.current);socket.current?.close();socket.current=null}
  },[append])
  useEffect(()=>{bottom.current?.scrollIntoView({behavior:'smooth'})},[messages,active])
  async function openPerson(person){setActive(person);activeRef.current=person;setMobileChat(true);setSearch('');setResults([]);setMessages([]);setError('');setLoadingMessages(true);try{setMessages(await chatApi.history(person.username))}catch(e){setError(apiError(e))}finally{setLoadingMessages(false);composer.current?.focus()}}
  const shown=useMemo(()=>search.trim()?results:conversations.map(c=>({person:c.person,lastMessage:c.lastMessage})),[search,results,conversations])
  async function send(e){e.preventDefault();const body=composer.current?.value.trim();if(!body||!active||sending)return;setSending(true);setError('');try{const saved=await chatApi.send(active.username,body);append(saved);composer.current.value=''}catch(err){setError(apiError(err))}finally{setSending(false);composer.current?.focus()}}
  function onComposerKey(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();e.currentTarget.form.requestSubmit()}}
  async function logout(){await signOut();window.location.assign('/login')}
  return <main className={`chat-app ${mobileChat?'show-chat':''}`}>
    <aside className="sidebar"><header className="side-brand"><Brand/><button className="icon-button theme-toggle" onClick={()=>setDark(!dark)} aria-label={`Switch to ${dark?'light':'dark'} theme`}>{dark?<Sun size={18}/>:<Moon size={18}/>}</button></header>
      <button className="profile-card" onClick={()=>setDetails(!details)} aria-expanded={details}><span className="avatar avatar-me">{initials(user.displayName||user.username)}</span><span className="profile-copy"><b>{user.displayName||user.username}</b><small>@{user.username}</small></span><span className="online-dot" title="Signed in"/></button>
      <div className="sidebar-heading"><span>MESSAGES</span><span className="section-count">{conversations.length}</span></div>
      <div className="searchbox"><Search size={16}/><input aria-label="Search users" placeholder="Find someone…" value={search} onChange={e=>{setSearch(e.target.value);setError('')}}/>{search&&<button onClick={()=>setSearch('')} aria-label="Clear search">×</button>}</div>
      {search.trim()&&<p className="search-hint">Search matches username prefix</p>}
      <div className="conversation-list" aria-label="Conversations">
        {loadingList?<div className="list-loading"><span className="spinner small"/>Loading conversations</div>:shown.length?shown.map(item=>{const person=item.person||item;const last=item.lastMessage;const selected=active?.username===person.username;return <button key={person.username} onClick={()=>openPerson(person)} className={`conversation-row ${selected?'selected':''}`}><span className={`avatar avatar-${person.username.charCodeAt(0)%5}`}>{initials(person.displayName||person.username)}</span><span className="conversation-copy"><span className="conversation-title"><b>{person.displayName||person.username}</b>{last&&<time>{stamp(last.sendAt)}</time>}</span><span className="conversation-preview">{last?(last.sender===user.username?'You: ':'')+last.body:'Start a conversation'}</span></span></button>}):<div className="sidebar-empty"><span className="empty-symbol"><Users size={18}/></span><b>{search?'No one found':'No conversations yet'}</b><small>{search?'Try a username prefix.':'Search for someone to say hello.'}</small></div>}
      </div>
      <footer className="sidebar-footer"><span className={`connection-tag ${connected?'is-online':''}`}>{connected?<Wifi size={14}/>:<WifiOff size={14}/>} {connected?'Live connection':'Reconnecting'}</span><button className="logout-button" onClick={logout} aria-label="Log out"><LogOut size={17}/><span>Log out</span></button></footer>
    </aside>
    <section className="chat-panel">
      {active?<><header className="chat-header"><button className="icon-button mobile-back" onClick={()=>setMobileChat(false)} aria-label="Back to conversations"><ArrowLeft size={20}/></button><span className={`avatar avatar-${active.username.charCodeAt(0)%5}`}>{initials(active.displayName||active.username)}</span><div className="chat-heading"><b>{active.displayName||active.username}</b><span><i className={`presence-dot ${connected?'online':''}`}/>{connected?'Connected':'Connecting…'}</span></div><button className={`icon-button details-button ${details?'pressed':''}`} onClick={()=>setDetails(!details)} aria-label="Toggle conversation details"><CircleHelp size={18}/></button></header>
      {details&&<div className="detail-strip"><span className={`avatar avatar-large avatar-${active.username.charCodeAt(0)%5}`}>{initials(active.displayName||active.username)}</span><b>{active.displayName||active.username}</b><span>@{active.username}</span></div>}
      <div className="message-scroll"><div className="history-note"><span>THIS IS THE BEGINNING</span><p>Messages between you and {active.displayName||active.username} are private.</p></div>{loadingMessages?<div className="message-loading"><span className="spinner"/>Loading your conversation…</div>:messages.length?messages.map((m,i)=>{const mine=m.sender===user.username;return <div key={m.id??`${m.sendAt}-${i}`} className={`message-line ${mine?'mine':''}`}><div className={`message-bubble ${mine?'sent':'received'}`}><p>{m.body}</p><time>{stamp(m.sendAt)} {mine&&<Check size={12}/>}</time></div></div>}):<div className="no-messages"><span>✳</span><b>Every good conversation starts somewhere.</b><p>Send a little hello to {active.displayName||active.username}.</p></div>}<div ref={bottom}/></div>
      {error&&<div className="inline-error" role="alert">{error}<button onClick={()=>setError('')} aria-label="Dismiss error">×</button></div>}{notice&&<div className="inline-error">{notice}<button onClick={()=>setNotice('')} aria-label="Dismiss notice">×</button></div>}
      <form className="composer" onSubmit={send}><textarea ref={composer} rows={1} maxLength={4000} placeholder={`Message ${active.displayName||active.username}…`} onKeyDown={onComposerKey} aria-label="Message"/><span className="composer-hint">Enter to send · Shift + Enter for a new line</span><button className="send-button" disabled={sending||!connected} aria-label="Send message">{sending?<span className="spinner small"/>:<ArrowUp size={19}/>}</button></form>
      </>:<div className="welcome-state"><div className="welcome-graphic"><div className="graphic-ring ring-one"/><div className="graphic-ring ring-two"/><span className="welcome-icon"><MessageCircle size={27}/></span><i className="spark spark-one">✳</i><i className="spark spark-two">✦</i></div><p className="eyebrow">YOUR SPACE, IN SYNC</p><h1>Good conversations<br/>start with a hello.</h1><p className="muted">Choose a conversation or find someone new to talk to.</p><div className="welcome-status"><span className={`presence-dot ${connected?'online':''}`}/>{connected?'You’re connected and ready':'Connecting to Echoo…'}</div></div>}
    </section>
  </main>
}
