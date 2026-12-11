import { BarChart3, MapPinned, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import useCrops from "@/hooks/useCrops";
import useMandis from "@/hooks/useMandis";
import { useFollowSuggestions } from "@/hooks/useFollow";
import FollowButton from "@/components/follow/FollowButton";

export default function RightSidebar(){
 const nav=useNavigate(); const {data:cropsRes}=useCrops(); const {data:mandisRes}=useMandis(); const {data:sugRes}=useFollowSuggestions();
 const crops=cropsRes?.data||[], mandis=mandisRes?.data||[], suggestions=sugRes?.data||[];
 return <div className="space-y-5">
  <div className="card p-5"><div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-slate-400">Marketplace</p><h3 className="mt-1 text-lg font-extrabold">Kisan Mandi pulse</h3></div><BarChart3 size={20} className="text-green-600"/></div>
   <div className="mt-5 grid grid-cols-2 gap-3"><Metric icon={Users} label="Crop library" value={crops.length}/><Metric icon={MapPinned} label="Mandis" value={mandis.length}/></div>
  </div>
  <div className="card p-5"><div className="flex items-center justify-between"><h3 className="font-extrabold">Popular crops</h3><button onClick={()=>nav("/crops")} className="text-xs font-bold text-green-700">View all</button></div>
    <div className="mt-4 space-y-2">{crops.slice(0,5).map((c,i)=><button key={c._id} onClick={()=>nav(`/search?q=${encodeURIComponent(c.name)}&type=crop`)} className="flex w-full items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 text-left hover:border-green-200 hover:bg-green-50"><span className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-lg bg-white">{["🌾","🌽","🧅","🥔","🫘"][i%5]}</span><span className="text-sm font-bold">{c.name}</span></span><span className="text-xs font-bold text-green-600">Explore</span></button>)}</div>
  </div>
  <div className="card p-5"><div className="flex items-center justify-between"><h3 className="font-extrabold">Mandi network</h3><MapPinned size={19} className="text-green-600"/></div><div className="mt-4 space-y-3">{mandis.slice(0,4).map(m=><button key={m._id} onClick={()=>nav("/mandis")} className="w-full rounded-xl border border-slate-100 p-3 text-left hover:border-green-200 hover:bg-green-50"><p className="truncate text-sm font-bold">{m.name}</p><p className="mt-1 text-xs text-slate-500">{m.district}, {m.state}</p></button>)}</div></div>
  {suggestions.length>0&&<div className="card p-5"><h3 className="font-extrabold">Farmers to discover</h3><div className="mt-4 space-y-3">{suggestions.slice(0,3).map(f=><div key={f._id} className="flex items-center gap-3"><img src={f.profileImage||`https://ui-avatars.com/api/?name=${encodeURIComponent(f.fullName||"Farmer")}&background=dcfce7&color=166534`} className="h-10 w-10 rounded-full object-cover"/><button onClick={()=>nav(`/profile/${f._id}`)} className="min-w-0 flex-1 text-left"><p className="truncate text-sm font-bold">{f.fullName}</p><p className="truncate text-xs text-slate-500">{f.village||f.district||"Kisan"}</p></button><FollowButton userId={f._id}/></div>)}</div></div>}
 </div>
}
function Metric({icon:Icon,label,value}){return <div className="rounded-xl bg-slate-50 p-3"><Icon size={17} className="text-green-600"/><p className="mt-2 text-xs text-slate-500">{label}</p><p className="text-lg font-black">{value}</p></div>}