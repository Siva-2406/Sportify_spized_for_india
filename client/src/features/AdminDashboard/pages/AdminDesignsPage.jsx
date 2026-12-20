import { useEffect, useRef, useState } from "react";
import { designApi } from "../../../services/designApi";
import { GarmentIllustration2D } from "../../Customizer";
import { useToast } from "../../../hooks";
import "../styles/admin-portal.css";
const labels = {pending:"Pending Review", approved:"Approved", revision_requested:"Revision Requested"};
export function AdminDesignsPage() {
  const {showToast}=useToast();
  const [filter,setFilter]=useState("pending");
  const [rows,setRows]=useState([]), [loading,setLoading]=useState(true), [error,setError]=useState("");
  const [notes,setNotes]=useState({}), [busy,setBusy]=useState(false);
  const generation=useRef(0), lock=useRef(false);
  async function load(status) {
    const token=++generation.current;
    setLoading(true); setError(""); setRows([]); setNotes({});
    try { const data=await designApi.adminList(status); if(!Array.isArray(data?.designs)) throw Error("Invalid design response."); if(token===generation.current)setRows(data.designs); }
    catch(e){if(token===generation.current)setError(e.message||"Unable to load designs.");}
    finally{if(token===generation.current)setLoading(false);}
  }
  useEffect(()=>{load(filter);return()=>{generation.current++;};},[filter]);
  async function review(d,status){
    if(lock.current||loading||d.reviewStatus!=="pending")return;
    const note=(notes[d.designId]||"").trim();
    if(status==="revision_requested"&&!note){showToast("Enter revision feedback first.","error");return;}
    if(!Number.isInteger(d.reviewVersion)){showToast("Refresh to obtain the submission version.","error");return;}
    lock.current=true;setBusy(true);
    try{const result=await designApi.review(d.designId,status,note,d.reviewVersion);if(result?.design?.reviewStatus!==status)throw Error("Review was not confirmed.");showToast(labels[status],"success");await load(filter);}
    catch(e){showToast(e.message||"Review failed.","error");await load(filter);}
    finally{lock.current=false;setBusy(false);}
  }
  return <section><h1>Design Management</h1><p>Review submitted customer designs. Latest 20 per filter; previews are read-only.</p>
    <div className="si-hero-actions"><label>Status <select value={filter} disabled={busy} onChange={e=>setFilter(e.target.value)}><option value="">All submissions</option>{Object.entries(labels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><button className="si-btn si-btn-outline" disabled={busy||loading} onClick={()=>load(filter)}>Refresh</button></div>
    {loading?<p role="status">Loading submissions...</p>:error?<p role="alert">{error}</p>:!rows.length?<p>No submissions in this filter.</p>:<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,320px),1fr))",gap:16,marginTop:16}}>{rows.map(d=><article className="si-card" style={{padding:16,minWidth:0,overflowWrap:"anywhere"}} key={d.designId}>
      <div style={{display:"flex",justifyContent:"center",minHeight:140}}>{d.previewDataUrl?<img src={d.previewDataUrl} alt={d.title} style={{maxWidth:"100%",maxHeight:240,objectFit:"contain"}}/>:<GarmentIllustration2D garmentType={d.garmentType||"jersey"} colour={d.colours?.body||"#06038D"} secondary={d.colours?.secondary||"#FF671F"} accent={d.colours?.trim||"#FFFFFF"} pattern={d.patternId||"solid"} size={160}/>}</div>
      <h2>{d.title}</h2><p>Customer: {d.authorName}</p><p>{d.productName} · {d.sportName} · {d.size} · Qty {d.quantity}</p><p><strong>{labels[d.reviewStatus]||d.reviewStatus}</strong> · Version {d.reviewVersion}</p><p>Submitted: {d.submittedAt?new Date(d.submittedAt).toLocaleString("en-IN"):"—"}</p>
      <details><summary>Design specifications</summary><p>Fit: {d.fit} · Fabric: {d.fabric} · Pattern: {d.patternId}</p><p>Team: {d.text?.teamName||"—"} · Logos: {d.logos?.length||0} · Roster: {d.teamRoster?.length||0}</p></details>
      {d.reviewNotes && (
        <div className="si-design-feedback-box">
          <strong>Review Feedback</strong>
          <p>{d.reviewNotes}</p>
        </div>
      )}

      {d.reviewStatus === "pending" && (
        <div className="si-design-review-panel">
          <label htmlFor={`feedback-${d.designId}`}>
            Review Feedback
          </label>

          <textarea
            id={`feedback-${d.designId}`}
            className="si-design-feedback-input"
            placeholder="Enter feedback or changes required..."
            maxLength={1000}
            rows={4}
            disabled={busy}
            value={notes[d.designId] || ""}
            onChange={(e) =>
              setNotes((n) => ({
                ...n,
                [d.designId]: e.target.value
              }))
            }
          />

          <div className="si-design-feedback-meta">
            <small>Feedback is required for revision requests.</small>
            <small>
              {(notes[d.designId] || "").length}/1000
            </small>
          </div>

          <div className="si-hero-actions">
            <button
              type="button"
              className="si-btn si-btn-primary si-btn-sm"
              disabled={busy}
              onClick={() => review(d, "approved")}
            >
              Approve
            </button>

            <button
              type="button"
              className="si-btn si-btn-outline si-btn-sm"
              disabled={busy}
              onClick={() => review(d, "revision_requested")}
            >
              Request Revision
            </button>
          </div>
        </div>
      )}
    </article>)}</div>}
  </section>;
}
