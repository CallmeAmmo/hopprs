import { Eye, Layers3, Radio, Settings2, CircleHelp, ChevronDown, Sparkles } from 'lucide-react';

const icons = { campaign: Layers3, guest: Eye, operations: Radio };

export default function Sidebar({ active, onChange }) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#home" aria-label="HOPPRS home"><span className="brand-mark">h</span><span>hopprs<span className="brand-dot">.</span></span></a>
      <button className="workspace-switch"><span className="workspace-avatar">J</span><span className="workspace-copy"><b>The Juniper Room</b><small>Restaurant workspace</small></span><ChevronDown size={15}/></button>
      <div className="side-label">WORKSPACE</div>
      <nav className="side-nav" aria-label="Workspace">
        {[{ id: 'campaign', label: 'Campaign studio' }, { id: 'guest', label: 'Guest experience' }, { id: 'operations', label: 'Live operations' }].map(item => {
          const Icon = icons[item.id];
          return <button key={item.id} className={`side-link ${active === item.id ? 'selected' : ''}`} onClick={() => onChange(item.id)}><Icon size={17}/><span>{item.label}</span>{item.id === 'operations' && <i className="live-dot"/>}</button>;
        })}
      </nav>
      <div className="sidebar-bottom">
        <div className="pilot-card"><span className="pilot-icon"><Sparkles size={15}/></span><b>Your pilot workspace</b><p>Build a campaign for your next great night.</p><button onClick={() => onChange('campaign')}>Explore studio <span>↗</span></button></div>
        <button className="side-link muted-link"><CircleHelp size={17}/><span>Help & feedback</span></button>
        <button className="side-link muted-link"><Settings2 size={17}/><span>Workspace settings</span></button>
        <div className="profile-row"><span className="profile-avatar">AM</span><span><b>Alex Morgan</b><small>Workspace owner</small></span><button aria-label="Profile menu"><ChevronDown size={15}/></button></div>
      </div>
    </aside>
  );
}
