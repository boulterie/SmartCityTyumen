import { supabase } from './supabase';
import * as CONSTANTS from '../constants';
import { NewsArticle, ProjectData, StudentStory, CampusTeam, CampusEvent, Member, Resource } from '../types';

const networkDelay = () => new Promise(res => setTimeout(res, 300));


const db = {
  get: (key: string, defaultValue: any) => {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
      return defaultValue;
    }
  }
};

export const ApiService = {
  
  async getNews(): Promise<NewsArticle[]> {
    const base = import.meta.env.BASE_URL;
    const feeds = await Promise.all(['news_data.json', 'it_news_data.json'].map(async file => {
      try {
        const live = base === '/' ? await fetch('/api/' + file, { cache: 'no-cache' }).catch(() => null) : null;
        const response = live?.ok && live.headers.get('content-type')?.includes('application/json')
          ? live : await fetch(base + file, { cache: 'no-cache' });
        if (!response.ok) throw new Error(String(response.status));
        const rows = await response.json();
        if (!Array.isArray(rows)) throw new Error('Некорректная лента');
        return rows.filter((row): row is NewsArticle => row && typeof row.title === 'string'
          && typeof row.link === 'string' && /^https?:\/\//i.test(row.link));
      } catch (error) {
        console.warn('Ошибка загрузки', file, error);
        return [];
      }
    }));
    const byLink = new Map<string, NewsArticle>();
    for (const article of feeds.flat()) {
      const key = article.link!.split('#')[0];
      if (byLink.has(key)) continue;
      const image = article.imageUrl;
      byLink.set(key, {
        ...article,
        imageUrl: image?.startsWith('/') ? base + image.slice(1) : image || base + 'design/imgImage1.png'
      });
    }
    const timestamp = (item: NewsArticle) => Date.parse(item.date) || 0;
    return byLink.size ? [...byLink.values()].sort((a, b) => timestamp(b) - timestamp(a))
      : CONSTANTS.NEWS_ARTICLES;
  },

  async getProjects(): Promise<ProjectData[]> {
    const { data, error } = await supabase.from('projects')
      .select('id,title,category,description,status,status_color,image_url,votes,rating,team_name,participants,project_type')
      .eq('published', true).order('votes', { ascending: false, nullsFirst: false }).order('id');
    if (error) throw error;
    return data.map(row => ({
      id: row.id, title: row.title, category: row.category ?? '',
      desc: row.description ?? '', status: row.status ?? '',
      statusColor: row.status_color || 'bg-blue-600',
      imageUrl: row.image_url || import.meta.env.BASE_URL + 'design/imgImage2.png',
      rating: Number(row.rating ?? 0), votes: row.votes ?? 0,
      team: row.team_name ?? '', participants: row.participants ?? 0,
      projectType: row.project_type,
      tags: (row.category ?? '').split(',').map((tag: string) => tag.trim()).filter(Boolean)
    }));
  },

  async getServices() {
    const { data, error } = await supabase.from('services')
      .select('id,title,category,description,image_url,button_text').order('id');
    if (error) throw error;
    return data;
  },

  async getCampusData() {
    const [directory,posts]=await Promise.all([
      supabase.rpc('campus_directory'),
      supabase.from('campus_posts').select('*').eq('published',true).order('id',{ascending:false})
    ]);
    if(directory.error || posts.error) throw new Error('Ошибка загрузки');
    const format=(date:string,time=false)=>new Date(date).toLocaleString('ru-RU',{
      timeZone:'Asia/Yekaterinburg',...(time?{timeStyle:'short'}:{dateStyle:'long'})
    });
    return {
      ...directory.data,
      stories: db.get('student_stories', CONSTANTS.STUDENT_STORIES) as StudentStory[],
      notices:posts.data.filter(p=>p.kind==='notice').map(p=>({...p,type:p.category,date:format(p.created_at)})),
      events:posts.data.filter(p=>p.kind==='event'&&Date.parse(p.starts_at)>=Date.now())
        .sort((a,b)=>Date.parse(a.starts_at)-Date.parse(b.starts_at))
        .map(p=>({...p,type:p.category,date:format(p.starts_at),time:format(p.starts_at,true)})),
      resources: db.get('campus_resources', CONSTANTS.STUDENT_RESOURCES) as Resource[]
    };
  },

  async getManagementStructure() {
    await networkDelay();
    return {
      council: db.get('council_members', CONSTANTS.COUNCIL_MEMBERS) as Member[],
      committee: db.get('committee_members', CONSTANTS.COMMITTEE_MEMBERS) as Member[],
      monitoring: db.get('monitoring_members', CONSTANTS.MONITORING_MEMBERS) as Member[]
    };
  }
};
