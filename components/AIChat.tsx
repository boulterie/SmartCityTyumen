import React, {useState,useRef,useEffect} from 'react';
import {InfoModal} from './InfoModal';
import {answer,welcome,Answer,Link} from '../services/assistant';
import type {ProjectData} from '../types';

type Message=Answer & {role:'user'|'ai'};
interface Props {
 isOpen:boolean;
 onClose:()=>void;
 current:string;
 go:(page:string,anchor?:string)=>void;
}

export function AIChat({isOpen,onClose,current,go}:Props){
    const [messages,setMessages]=useState<Message[]>([{...welcome,role:'ai'}]);
    const [input,setInput]=useState('');
    const [loading,setLoading]=useState(false);
    const [project,select]=useState<ProjectData|null>(null);
    const scrollRef=useRef<HTMLDivElement>(null);
    const field=useRef<HTMLInputElement>(null);
    useEffect(()=>{
      if(isOpen) field.current?.focus({preventScroll:true});
      else select(null);
    },[isOpen]);
    useEffect(()=>{
      if(scrollRef.current) scrollRef.current.scrollTop=scrollRef.current.scrollHeight;
    },[messages,loading,isOpen]);
    async function handleSend(value:string){
      const text=value.trim();
      if(loading||!text)return;
      setLoading(true);
      setInput('');
      field.current?.focus();

      setMessages(old=>[...[old[0],...old.slice(1).slice(-38)],{role:'user',text,links:[]}]);
      try{
        const result=await answer(text,current,messages);
        setMessages(old=>[...old,{role:'ai',...result}]);
      }catch{
        setMessages(old=>[...old,{role:'ai',text:'Не удалось получить данные. Попробуйте ещё раз.',links:[{label:'Повторить',ask:text}]}]);
      }finally{setLoading(false)}
    }
    function follow(link:Link){
      if(link.ask)handleSend(link.ask);
      else if(link.page)go(link.page,link.anchor);
      else if(link.project)select(link.project);
    }
    function close(){
      onClose();
      document.querySelector<HTMLButtonElement>('[aria-label="ИИ-помощник"]')?.focus({preventScroll:true});
    }
    if (!isOpen) return null;

    return (
        <>
            <div id="city-assistant" role="dialog" aria-label="Тюмень.Ассистент" onKeyDown={e=>{if(e.key==="Escape")close()}} className="city-chat fixed bottom-4 right-[5vw] md:bottom-10 md:right-10 z-[200] flex flex-col bg-panel rounded-none animate-in slide-in-from-bottom-5 overflow-hidden"
                style={{ width: '400px', height: '600px', maxWidth: '90vw', maxHeight: '90dvh', resize: 'both' }}>
                
                {/* Header */}
                <div className="flex-none p-5 border-b border-paper/10 flex justify-between items-center bg-ocean">
                    <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-sun rounded-full"></div>
                        <span className="chat-title">Тюмень.Ассистент</span>
                    </div>
                    <button className="text-xs text-mist" disabled={loading} onClick={()=>{setMessages([{...welcome,role:'ai'}]);setInput('');field.current?.focus()}}>Очистить</button>
                    <button onClick={close} aria-label="Закрыть" className="dialog-close">&times;</button>
                </div>

                {/* Chat Area */}
                <div role="log" aria-live="polite" ref={scrollRef} className="flex-grow p-6 overflow-y-auto space-y-6 bg-ocean custom-scrollbar">
                    {messages.map((m, i) => (
                        <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[90%] [overflow-wrap:anywhere] p-4 rounded-none text-sm leading-relaxed whitespace-pre-wrap ${
                                m.role === 'user' ? 'bg-sand text-ocean font-medium' : 'bg-panel text-paper'
                            }`}>
                                {m.text}
                                {!!m.links.length&&<div className="mt-3 flex flex-wrap">
                                  {m.links.map((link,n)=>link.href
                                    ?<a className="chat-link" key={n} href={link.href} target="_blank" rel="noopener noreferrer">{link.label} ↗</a>
                                    :<button className="chat-link" key={n} disabled={loading} onClick={()=>follow(link)}>{link.label}</button>)}
                                </div>}
                            </div>
                        </div>
                    ))}
                    {loading && <div className="text-xs text-mist text-center animate-pulse">Поиск информации...</div>}
                </div>

                {/* Input */}
                <div className="p-4 bg-ocean border-t border-paper/5">
                    <div className="flex gap-2">
                        <input 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            ref={field} maxLength={1000} aria-label="Вопрос помощнику" onKeyDown={e=>{if(e.key==="Enter"&&!e.nativeEvent.isComposing)handleSend(input)}}
                            placeholder="Задайте вопрос о сайте"
                            className="flex-grow bg-panel px-4 py-3 rounded-none text-sm text-paper outline-none focus:ring-1 focus:ring-sun/50 transition-colors"
                        />
                        <button onClick={()=>handleSend(input)} disabled={loading||!input.trim()} aria-label="Отправить" className="send-message">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7"/></svg>
                        </button>
                    </div>
                </div>
            </div>

            {project&&<InfoModal data={{id:project.id,title:project.title,desc:project.desc,category:project.category,status:project.status,image:project.imageUrl}} onClose={()=>select(null)}/>}
        </>
    );
}
