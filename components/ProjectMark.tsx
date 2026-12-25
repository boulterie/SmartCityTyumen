import React from 'react';

export function ProjectMark(){
 return <div className="project-mark" aria-hidden="true">
   <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
     <circle cx="40" cy="40" r="40" fill="currentColor" fillOpacity=".1" stroke="none"/>
     <path d="M17 55V26h17l6 6h23v23a4 4 0 0 1-4 4H21a4 4 0 0 1-4-4Z"/>
     <path d="M28 49v-6m10 6V39m10 10v-4m9 4V38"/>
   </svg>
 </div>
}
