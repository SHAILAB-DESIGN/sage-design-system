import './theme-cases.css'
import ResearchCase from './ResearchCase'
import DashboardCase from './DashboardCase'
import ResearchChatCase from './ResearchChatCase'
import ResearchWebsiteCase from './ResearchWebsiteCase'
export default function ThemeCases({kind,onNavigate}:{kind:string;onNavigate:(kind:string)=>void}) {
 return <div className="theme-case-frame">{kind==='projects'?<ResearchCase/>:kind==='dashboard'?<DashboardCase/>:kind==='chat'?<ResearchChatCase/>:<ResearchWebsiteCase onStart={()=>onNavigate('chat')}/>}</div>
}

