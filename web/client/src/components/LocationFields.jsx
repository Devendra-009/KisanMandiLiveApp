import { useState } from "react";
import catalog from "./indiaDistricts.json";

export default function LocationFields({state, district, onChange}) {
  const [manual, setManual] = useState(false);
  const states = [...new Set([...Object.keys(catalog), ...(state ? [state] : [])])];
  const districts = [...new Set([...(catalog[state] ?? []), ...(district ? [district] : [])])];
  return <>
    <label className="block text-sm font-semibold">State
      <select value={state} className="input-premium" onChange={event => { setManual(false); onChange(event.target.value, ""); }}>
        <option value="">Select state</option>{states.map(item => <option key={item}>{item}</option>)}
      </select>
    </label>
    <label className="block text-sm font-semibold">District
      {manual ? <input className="input-premium" value={district} maxLength={80} onChange={event => onChange(state, event.target.value)}/>
        : <select value={district} disabled={!state} className="input-premium" onChange={event => onChange(state, event.target.value)}>
          <option value="">Select district</option>{districts.map(item => <option key={item}>{item}</option>)}
        </select>}
    </label>
    {state && !manual && <button type="button" onClick={() => setManual(true)} className="text-sm underline">Enter district manually</button>}
  </>;
}
