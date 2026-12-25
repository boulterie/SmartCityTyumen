import {ApiService} from './api';
import {resources} from '../components/ServicesPage';
import type {ProjectData} from '../types';

export type Link = {label:string;page?:string;anchor?:string;href?:string;project?:ProjectData;ask?:string};
export type Answer = {text:string;links:Link[]};
const page=(label:string,page:string,anchor?:string)=>({label,page,anchor});
const profile=page('Личный кабинет','profile');
const projects=page('Поиск проектов','search-projects');
const teams=page('Команды','campus','campus-teams');
const services=page('Все сервисы','services');
const links:Link[]=resources.map(r=>({label:r.title.replace(/\s+/g,' '),href:r.href}));
const reply=(text:string,...links:Link[]):Answer=>({text,links});
export const welcome=reply('Помогу найти проект, вступить в команду или открыть городской сервис. Что хотите сделать?',
 ...['Создать проект','Найти команду','Городские сервисы','Войти на сайт'].map(ask=>({label:ask,ask})));
const clean=(s:string)=>s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]+/g,' ').trim();
const aliases=[/правительств.*(рф|росси)/,/правительств.*област/,/администрац/,/дум[ауые]/,/жкх|наш дом|мусор|уборк|ям[ауые]|благоустрой/,/школ|дневник|оценк/,/врач|терапевт|поликлиник|медицин|больниц/,/цифровых сервис/,/госуслуг|муниципальн|портал услуг/,/я решаю|голосован/];

async function localAnswer(question:string,current:string,previous:string):Promise<Answer>{
 let q=clean(question);
 const last=clean(previous);
 if(/^(а )?(как|где|что дальше|подробнее|как это сделать|куда нажать|как туда попасть)$/.test(q)&&last)q=last;
 if(/^(а )?(как )?(создать|добавить|собрать)( свою| свой)?$/.test(q)){
   q+=/команд/.test(last)?' команду':' проект';
 }
 if(/^(а )?(как )?(вступить|присоединиться|подать заявку)( в нее| туда)?$/.test(q))q='вступить в команду';
 if(/^(спасибо|благодарю|спасибо большое)$/.test(q))return reply('Пожалуйста! Если понадобится помощь, я здесь.',...welcome.links);
 if(/^(главная|на главную|домой|открой главную)$/.test(q))return reply('Вернуться на главную страницу можно и по гербу в шапке.',page('На главную','home'));
 if(/как (работает|пользоваться)|что это за сайт|расскажи о сайте|что здесь/.test(q))return reply('Здесь можно следить за новостями Тюмени, находить городские сервисы, предлагать проекты и вступать в команды. Для заявок нужен аккаунт.',projects,services,teams,profile);
 const signed= 'Если ещё не вошли, сначала войдите или зарегистрируйтесь.';
 if(!q||/^(привет|здравствуй(те)?|помощь|меню|что ты умеешь|помоги|добрый день)$/.test(q))return welcome;
 if(/отозв|отменить заяв|принять заяв|рассмотр.*заяв|отклон.*заяв/.test(q))return reply('Откройте «Заявки в команды» в кабинете. До решения автор может отозвать заявку, а владелец команды — принять или отклонить её.',profile);
 if(/регистрац.*событ|зарегистр.*мероприят/.test(q))q='календарь событий';
 if(/парол|восстанов/.test(q))return reply('В форме восстановления укажите почту и откройте ссылку из письма. Если вы уже вошли, сначала выйдите из кабинета.',page('Восстановить пароль','recover'));
 if(/админ|модерац|отклон|одобр|проверке/.test(q))return reply('В кабинете у автора видны статус и причина отказа. Отклонённый проект можно исправить и отправить повторно. Администратору доступна вкладка «Модерация» в админ-панели.',profile);
 if(/регистрац|зарегистр|создать аккаунт/.test(q)&&!(/событ|мероприят|врач|школ/.test(q)))return reply('Укажите имя, почту и пароль от 8 символов. Подтвердите адрес по ссылке из письма.',page('Регистрация','register'));
 if(/войти|вход|профил|кабинет|выйти|мои проект|мои команд|мои заяв|статус заяв/.test(q))return reply('В кабинете можно изменить имя, посмотреть свои проекты, команды и заявки. Для выхода нажмите «Выйти».',profile);
 const create=/созда|созд[аё]ю|открыть новую|добав|опубликов|размест|организов|собра|свою|предлож|подать проект|есть идея/.test(q);
 if(create&&/команд/.test(q))return reply('Выберите свой проект, укажите название команды и кого ищете. Если проекта ещё нет, сначала создайте его.',page('Создать команду','create-team'),page('Создать проект','create-project'));
 if(create&&/проект|иде[юя]|инициатив/.test(q))return reply('Введите название и описание от 100 символов, выберите тип проекта и нажмите «Создать проект». После модерации он появится в каталоге. '+signed,page('Создать проект','create-project'),profile);
 if(/команд|вступ|присоедин|кандидатур|подать заяв/.test(q)){
   if(/принять|рассмотр|отозв/.test(q)) return reply('Откройте «Заявки в команды» в кабинете. Владелец может принять или отклонить заявку. Автор может отозвать её до решения.',profile);
   try{
    const {teams:rows}=await ApiService.getCampusData();
    const available=rows.filter((t:{open:boolean})=>t.open);
    return reply(available.length?'Набор открыт — '+available.map((t:{title:string})=>t.title).slice(0,5).join(', ')+'. Нажмите «Присоединиться», расскажите о своих навыках и подтвердите отправку.':'Сейчас нет команд с открытым набором.',teams,profile);
   }catch{return reply('Не удалось проверить набор. В разделе «Студентам» выберите команду и нажмите «Присоединиться».',teams)}
 }
 if(/событи|календар|объявлен|мероприят/.test(q)){
   const events=!q.includes('объявлен');
   const target=page(events?'Календарь событий':'Объявления','campus',events?'campus-events':'campus-notices');
   if(create)return reply('В админ-панели откройте нужную вкладку, заполните форму и нажмите «Опубликовать».',profile);
   try{
    const campus=await ApiService.getCampusData();
    const list=events?campus.events:campus.notices;
    return reply(list.length?list.slice(0,3).map((e:any)=>[e.date,e.time,e.title].filter(Boolean).join(' · ')).join('\n'):events?'Предстоящих событий пока нет.':'Объявлений пока нет.',target);
   }catch{return reply('Не удалось загрузить публикации. Попробуйте открыть раздел.',target)}
 }
 if(/новост/.test(q)){
   const news=await ApiService.getNews();
   return reply(news.slice(0,3).map(n=>n.title).join('\n')||'Новости доступны в общей ленте.',page('Все новости','all-news'));
 }
 if(/рейтинг.*(город|тюмен)|позиц.*город|^рейтинг$/.test(q))return reply('Позиции Тюмени в рейтингах собраны на главной.',page('Рейтинги','home','rankings-title'));
 if(/комитет/.test(q))return reply('Состав рабочего комитета находится в разделе «Умный город».',page('Рабочий комитет','committee'));
 if(/мониторингов/.test(q))return reply('Откройте состав мониторинговой группы.',page('Мониторинговая группа','monitoring'));
 if(/коммерческ|заказ.*бизнес/.test(q))return reply('Открою поиск с фильтром «Коммерческие».',page('Коммерческие проекты','commercial-search'));
 if(/умный город|совет/.test(q))return reply('В разделе «Умный город» выберите совет, комитет или мониторинговую группу.',page('Умный город','management'));
 if(/студент|ресурс|шаблон/.test(q))return reply('В разделе «Студентам» есть объявления, команды, календарь и полезные ресурсы.',page('Студентам','campus'),teams);
 const projectQuery=/проект|портфолио/.test(q)||/^(а )?(по |про )?(экологи|транспорт|образовани|безопасност)/.test(q);
 const service=aliases.findIndex((re,i)=>re.test(q)||q.includes(clean(links[i].label)));
 if(!projectQuery&&/записать.*школ|зачисл.*школ/.test(q))return reply('Проверьте доступные услуги по зачислению на городском портале. Для электронного дневника откройте «Моя школа».',links[8],links[5]);
 if(!projectQuery&&service===6 && !/^мой терапевт( 72)?$/.test(q))return reply('Для записи к врачу откройте услугу на Госуслугах. Потребуется вход в ваш аккаунт.',{label:'Запись к врачу',href:'https://www.gosuslugi.ru/10700/1/form'},services);
 if(!projectQuery&&service===6)return reply('Здесь можно прочитать о приложении «Мой терапевт 72». Для записи используйте Госуслуги.',{...links[6],label:'Обзор приложения'},{label:'Запись к врачу',href:'https://www.gosuslugi.ru/10700/1/form'});
 if(!projectQuery&&service>=0&&!/цифровая школа/.test(q))return reply('Открою страницу сервиса «'+links[service].label+'». Дальнейшие действия выполняются на внешнем сайте.',links[service],services);
 if(!projectQuery&&/сервис|услуг/.test(q))return reply('Выберите сервис или напишите, что хотите сделать.',links[4],links[5],links[6],links[8],services);
 const words=q.split(' ').filter(w=>(w.length>=3||w==='ai')&&!/^(проек|най|покаж|каки|про$|есть|мне|для|по$|ищу|расскаж|хочу|откро|ли$|городск|теме|что|где|как)/.test(w));
 try{
   const rows=await ApiService.getProjects();
   const hits=rows.map(p=>{
     const title=clean(p.title),body=clean([p.category,p.team,p.desc].join(' '));
     const score=title&&(' '+q+' ').includes(' '+title+' ')?100:words.reduce((sum,w)=>{
       const stem=w.length>5?w.slice(0,-2):w;
       return sum+(title.includes(stem)?5:body.includes(stem)?1:0);
     },0);
     return {p,score};
   }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score).slice(0,3);
   if(hits.length&& (projectQuery||hits[0].score>=5))return reply(hits[0].score>=5?hits[0].p.title+' · '+hits[0].p.status+'\n'+hits[0].p.desc.slice(0,300):'Нашёл подходящие проекты. Откройте карточку, чтобы узнать подробности.',...hits.map(({p})=>({label:p.title,project:p})),projects);
   if(projectQuery)return reply('В каталоге опубликовано проектов — '+rows.length+'. Попробуйте поиск по названию, теме или команде.',projects,page('Создать проект','create-project'));
 }catch{if(projectQuery)return reply('Каталог временно недоступен. Повторите поиск позже.',projects)}
 const fallback=reply('Уточните, что хотите сделать на сайте. Например, «Как вступить в команду?» или «Где мои проекты?»',projects,teams,services,profile);
 return fallback;
}

type Turn=Answer & {role:'ai'|'user'};
const privateText=/@|sk-[a-z0-9_-]{10,}|парол[ья]?[ :=]+\S{6,}|\d{7,}/i;
export async function answer(question:string,current:string,messages:Turn[]):Promise<Answer>{
 const recent=messages.slice(1).reverse();
 const previous=recent.find(m=>m.role==='user')?.text||'';
 const prior=recent.find(m=>m.role==='ai');
 const q=clean(question);
 const focused=prior?.links.find(l=>l.project)?.project;
 if(focused&&!/отозв|отмен|рассмотр|отклон|принять|статус заяв/.test(q)&&/^(а )?(как .*вступ|как .*присоедин|есть ли .*команд|как .*заявк|кто .*команд|сколько .*участник|какой .*статус|подробнее|расскажи о нем)/.test(q)){
   try{
     const fresh=(await ApiService.getProjects()).find(p=>p.id===focused.id);
     if(!fresh)return reply('Этот проект больше не отображается в каталоге.',projects);
     const card={label:fresh.title,project:fresh};
     if(/вступ|присоедин|команд|заявк/.test(q)){
       const campus=await ApiService.getCampusData();
       const available=campus.teams.filter((t:{project:number;open:boolean})=>t.project===fresh.id&&t.open);
       return reply(available.length?'В проекте «'+fresh.title+'» открыт набор. Откройте карточку, нажмите «Вступить в команду проекта» и выберите команду.':'В проекте «'+fresh.title+'» сейчас нет открытого набора. Можно посмотреть другие команды.',card,teams);
     }
     return reply(fresh.title+' · '+fresh.status+'\nУчастников — '+fresh.participants+'\n'+fresh.desc,card,projects);
   }catch{return reply('Не удалось проверить актуальные сведения о проекте.',projects)}
 }
 if(!/составь|сократи|напиши|перепиши|дополни/.test(q)&&prior?.links.some(l=>l.page==='create-project')&&/символ|длин|знак|миним|максим|сколько слов|ограничен/.test(q)&&!q.includes('парол'))
   return reply('Описание проекта — от 100 до 10 000 символов, название — до 150. Пробелы по краям описания не учитываются.',page('Создать проект','create-project'));
 if(prior?.links.some(l=>l.page==='create-project')&&/^(а )?(как )?(команду|создать команду|как собрать команду)$/.test(q))question='Как создать команду?';


 const creative=/напиши|придумай|составь|помоги.*(состав|опис|напис|сформулир)|предложи|сравни|объясни|перепиши|сократи|улучши|черновик|дополни|сделай короче/.test(q);
 const draft=creative&&(/проект|иде[ияю]|описани/.test(q)||prior?.links.some(l=>l.page==='create-project'));
 const local=draft?reply('Начните с проблемы, предложите решение и опишите ожидаемый результат. Для проекта нужно от 100 до 10 000 символов.',page('Создать проект','create-project')):await localAnswer(question,current,previous);
 if(local===welcome || privateText.test(question) || (!creative&&!local.text.startsWith('Уточните, что хотите')))return local;
 const history=messages.slice(1).slice(-12)
   .filter(m=>!privateText.test(m.text)&&m.text.trim())
   .map(m=>({role:m.role==='ai'?'assistant':'user',content:m.text.slice(0,2000)}));
 while(history[0]?.role==='assistant')history.shift();
 const context=JSON.stringify({
   current, sections:['Главная','Умный город','Сервисы','Проекты','Студентам','Личный кабинет'],
   services:links.map(l=>l.label), hint:local.text.slice(0,1800),
   actions:local.links.map(l=>l.label),
   rules:'Для создания проекта требуется вход, название и описание от 100 символов. Проекты проходят модерацию. Автор создаёт команды для своих проектов. Заявки рассматривают владелец или администратор. Статусы видны в кабинете.'
 });
 try{
   const res=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},
     body:JSON.stringify({question,context,history}),signal:AbortSignal.timeout(42000)});
   if(res.ok){
     const text=(await res.json()).choices?.[0]?.message?.content;
     if(typeof text==='string'&&text.trim()&&!/https?:|\[\[/.test(text))return {...local,text};
   }
 }catch{}
 if(local.text.startsWith('Уточните, что хотите'))return {...local,text:'Сейчас доступна только справка по сайту. Могу помочь найти проект, команду или сервис.'};
 return local;
}
