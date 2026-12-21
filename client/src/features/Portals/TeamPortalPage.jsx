import { useCallback, useEffect, useState } from "react";
import { FileText, Plus, Trash2, Upload, Users } from "lucide-react";
import { PortalFrame } from "./PortalFrame";
import { portalsApi } from "../../services";
import { useToast } from "../../hooks";
import { EmptyState, ErrorState, Spinner } from "../../components/ui";

const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];

export function TeamPortalPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState("teams");
  const [teams, setTeams] = useState([]);
  const [activeTeamId, setActiveTeamId] = useState("");
  const [rosterData, setRosterData] = useState({ team: null, members: [], quotations: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newTeam, setNewTeam] = useState({ name: "", sportSlug: "cricket", city: "", primaryColor: "#0F172A", secondaryColor: "#EA580C" });
  const [newPlayer, setNewPlayer] = useState({ playerName: "", jerseyNumber: "", size: "M", position: "", isCaptain: false });
  const [newQuote, setNewQuote] = useState({ quantity: 15, notes: "" });

  const loadTeams = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await portalsApi.getTeams();
      const list = res.teams || [];
      setTeams(list);
      if (list.length && !activeTeamId) {
        setActiveTeamId(list[0].id);
      }
    } catch (err) {
      setError(err.message || "Unable to load teams.");
    } finally {
      setLoading(false);
    }
  }, [activeTeamId]);

  const loadRoster = useCallback(async (teamId) => {
    if (!teamId) return;
    try {
      const res = await portalsApi.getTeamRoster(teamId);
      setRosterData(res);
    } catch (err) {
      showToast(err.message || "Unable to load roster.", "error");
    }
  }, [showToast]);

  useEffect(() => {
    loadTeams();
  }, [loadTeams]);

  useEffect(() => {
    if (activeTeamId) loadRoster(activeTeamId);
  }, [activeTeamId, loadRoster]);

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    try {
      const res = await portalsApi.createTeam(newTeam);
      showToast("Team created.", "success");
      setNewTeam({ name: "", sportSlug: "cricket", city: "", primaryColor: "#0F172A", secondaryColor: "#EA580C" });
      setActiveTeamId(res.id);
      setTab("teams");
      await loadTeams();
    } catch (err) {
      showToast(err.message || "Could not create team.", "error");
    }
  };

  const handleAddPlayer = async (e) => {
    e.preventDefault();
    if (!activeTeamId) return;
    try {
      await portalsApi.addRosterMember(activeTeamId, newPlayer);
      setNewPlayer({ playerName: "", jerseyNumber: "", size: "M", position: "", isCaptain: false });
      showToast("Player added to roster.", "success");
      await loadRoster(activeTeamId);
      await loadTeams();
    } catch (err) {
      showToast(err.message || "Could not add player.", "error");
    }
  };

  const handleCsvUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !activeTeamId) return;
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      let added = 0;
      let skipped = 0;
      for (const [idx, line] of lines.entries()) {
        if (idx === 0 && /name/i.test(line) && /number/i.test(line)) continue;
        const [playerName, jerseyNumber, size = "M", position = ""] = line.split(",").map((c) => c.trim());
        if (!playerName || !jerseyNumber) { skipped++; continue; }
        try {
          await portalsApi.addRosterMember(activeTeamId, {
            playerName,
            jerseyNumber,
            size: SIZES.includes(size.toUpperCase()) ? size.toUpperCase() : "M",
            position
          });
          added++;
        } catch {
          skipped++;
        }
      }
      await loadRoster(activeTeamId);
      await loadTeams();
      showToast(`CSV import complete: ${added} added, ${skipped} skipped/duplicates.`, added ? "success" : "warning");
    } catch {
      showToast("Unable to parse CSV file.", "error");
    }
  };

  const handleRemovePlayer = async (memberId) => {
    if (!activeTeamId) return;
    try {
      await portalsApi.deleteRosterMember(activeTeamId, memberId);
      await loadRoster(activeTeamId);
      await loadTeams();
    } catch (err) {
      showToast(err.message || "Could not remove player.", "error");
    }
  };

  const handleQuote = async (e) => {
    e.preventDefault();
    if (!activeTeamId) return;
    try {
      await portalsApi.requestQuotation(activeTeamId, {
        quantity: Number(newQuote.quantity) || 15,
        notes: newQuote.notes
      });
      setNewQuote({ quantity: 15, notes: "" });
      showToast("Bulk quotation submitted.", "success");
      await loadRoster(activeTeamId);
    } catch (err) {
      showToast(err.message || "Could not submit quotation.", "error");
    }
  };

  const navItems = [
    { id: "teams", label: "Team & Roster", icon: Users },
    { id: "quotes", label: "Bulk Quotations", icon: FileText },
    { id: "create", label: "Create Team", icon: Plus }
  ];

  return (
    <PortalFrame
      portalName="Team & Club Portal"
      roleLabel="TEAM / CLUB"
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
    >
      {loading ? (
        <Spinner label="Loading teams..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadTeams} />
      ) : tab === "create" ? (
        <form onSubmit={handleCreateTeam} className="si-card" style={{ padding: 24, maxWidth: 520, display: "grid", gap: 14 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Create Team / Club Profile</h2>
          <label className="si-field">
            <span className="si-field-label">Team Name *</span>
            <input className="si-input" required value={newTeam.name} onChange={(e) => setNewTeam({ ...newTeam, name: e.target.value })} />
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <label className="si-field">
              <span className="si-field-label">Sport</span>
              <input className="si-input" value={newTeam.sportSlug} onChange={(e) => setNewTeam({ ...newTeam, sportSlug: e.target.value })} />
            </label>
            <label className="si-field">
              <span className="si-field-label">City</span>
              <input className="si-input" value={newTeam.city} onChange={(e) => setNewTeam({ ...newTeam, city: e.target.value })} />
            </label>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <label className="si-field">
              <span className="si-field-label">Primary Colour</span>
              <input type="color" value={newTeam.primaryColor} onChange={(e) => setNewTeam({ ...newTeam, primaryColor: e.target.value })} />
            </label>
            <label className="si-field">
              <span className="si-field-label">Secondary Colour</span>
              <input type="color" value={newTeam.secondaryColor} onChange={(e) => setNewTeam({ ...newTeam, secondaryColor: e.target.value })} />
            </label>
          </div>
          <button type="submit" className="si-btn si-btn-primary">Create Team</button>
        </form>
      ) : !teams.length ? (
        <EmptyState
          icon={Users}
          title="No teams yet"
          description="Create your first team or club profile to manage player rosters, import CSV lists, and request bulk kit quotations."
          action={<button type="button" className="si-btn si-btn-primary si-btn-sm" onClick={() => setTab("create")}>Create Team</button>}
        />
      ) : (
        <div style={{ display: "grid", gap: 20 }}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            {teams.map((t) => (
              <button
                key={t.id}
                type="button"
                className={activeTeamId === t.id ? "si-btn si-btn-primary si-btn-sm" : "si-btn si-btn-outline si-btn-sm"}
                onClick={() => setActiveTeamId(t.id)}
              >
                {t.name} ({t.rosterCount})
              </button>
            ))}
          </div>

          {tab === "quotes" ? (
            <section style={{ display: "grid", gap: 18, maxWidth: 640 }}>
              <form onSubmit={handleQuote} className="si-card" style={{ padding: 20, display: "grid", gap: 12 }}>
                <h2 style={{ margin: 0, fontSize: 18 }}>Request Bulk Quotation</h2>
                <label className="si-field">
                  <span className="si-field-label">Quantity (min 5)</span>
                  <input className="si-input" type="number" min={5} max={10000} value={newQuote.quantity} onChange={(e) => setNewQuote({ ...newQuote, quantity: e.target.value })} />
                </label>
                <label className="si-field">
                  <span className="si-field-label">Notes</span>
                  <textarea className="si-textarea" rows={3} value={newQuote.notes} onChange={(e) => setNewQuote({ ...newQuote, notes: e.target.value })} placeholder="Kit type, target delivery date, special printing notes..." />
                </label>
                <button type="submit" className="si-btn si-btn-primary si-btn-sm">Submit Quotation Request</button>
              </form>
              <div className="si-table-wrap">
                <table className="si-table">
                  <thead>
                    <tr><th>Qty</th><th>Status</th><th>Notes</th></tr>
                  </thead>
                  <tbody>
                    {!rosterData.quotations?.length ? (
                      <tr><td colSpan={3} style={{ color: "var(--ink-muted)" }}>No quotation requests yet.</td></tr>
                    ) : rosterData.quotations.map((q) => (
                      <tr key={q.id}>
                        <td>{q.quantity}</td>
                        <td><span className="si-badge">{q.status}</span></td>
                        <td>{q.notes || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : (
            <section style={{ display: "grid", gap: 18 }}>
              <form onSubmit={handleAddPlayer} className="si-card" style={{ padding: 20, display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-end" }}>
                <label className="si-field" style={{ minWidth: 180 }}>
                  <span className="si-field-label">Player Name *</span>
                  <input className="si-input" required value={newPlayer.playerName} onChange={(e) => setNewPlayer({ ...newPlayer, playerName: e.target.value })} />
                </label>
                <label className="si-field" style={{ width: 90 }}>
                  <span className="si-field-label">No. *</span>
                  <input className="si-input" required value={newPlayer.jerseyNumber} onChange={(e) => setNewPlayer({ ...newPlayer, jerseyNumber: e.target.value })} />
                </label>
                <label className="si-field" style={{ width: 90 }}>
                  <span className="si-field-label">Size</span>
                  <select className="si-select" value={newPlayer.size} onChange={(e) => setNewPlayer({ ...newPlayer, size: e.target.value })}>
                    {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
                <label className="si-field" style={{ width: 140 }}>
                  <span className="si-field-label">Position</span>
                  <input className="si-input" value={newPlayer.position} onChange={(e) => setNewPlayer({ ...newPlayer, position: e.target.value })} />
                </label>
                <button type="submit" className="si-btn si-btn-primary si-btn-sm">Add Player</button>
                <label className="si-btn si-btn-outline si-btn-sm" style={{ cursor: "pointer" }}>
                  <Upload size={14} aria-hidden="true" /> Import CSV
                  <input type="file" accept=".csv,text/csv" onChange={handleCsvUpload} style={{ display: "none" }} />
                </label>
              </form>

              <div className="si-table-wrap">
                <table className="si-table">
                  <thead>
                    <tr><th>#</th><th>Player</th><th>Size</th><th>Position</th><th></th></tr>
                  </thead>
                  <tbody>
                    {!rosterData.members?.length ? (
                      <tr><td colSpan={5} style={{ color: "var(--ink-muted)" }}>No players added yet.</td></tr>
                    ) : rosterData.members.map((m) => (
                      <tr key={m.id}>
                        <td><strong>{m.jerseyNumber}</strong></td>
                        <td>{m.playerName}</td>
                        <td>{m.size}</td>
                        <td>{m.position || "—"}</td>
                        <td>
                          <button type="button" className="si-btn si-btn-outline si-btn-sm" onClick={() => handleRemovePlayer(m.id)} aria-label={`Remove ${m.playerName}`}>
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}
    </PortalFrame>
  );
}
