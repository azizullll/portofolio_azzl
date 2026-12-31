import { useState, useRef, useEffect, type FormEvent } from "react";
import { useProjects, type ProjectData, type ProjectLink, type ProjectPartner } from "../../context/ProjectContext";
import { useAchievements } from "../../context/AchievementContext";
import { AZIZUL_PROJECTS } from "../../data/projects";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";
import "./Admin.css";

type MockupType = ProjectData["mockup"];

const MOCKUP_OPTIONS: { value: MockupType; label: string }[] = [
  { value: "phones", label: "📱📱 Dual Phones" },
  { value: "phone", label: "📱 Single Phone" },
  { value: "browser", label: "🌐 Browser" },
  { value: "laptop", label: "💻 Laptop" },
];

const CATEGORY_OPTIONS = [
  "WEB DEVELOPMENT", "MOBILE APPS", "DESKTOP APP", "UI/UX DESIGN", "ANIMATION", "3D MODELING", "VIDEO EDITING", "CREATIVE TECH", "Add New Category..."
];

const COLOR_PRESETS = [
  "#a8d5a2", "#5a8f5a", "#e74c3c", "#c0392b", "#5b9bd5",
  "#f39c12", "#9b59b6", "#1abc9c", "#34495e", "#e67e22",
];

export default function AdminPanel({ onClose }: { onClose: () => void }) {
  const [authenticated, setAuthenticated] = useState(
    () => sessionStorage.getItem("admin_auth") === "1"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Verify saved login against the Supabase Auth session on mount
  useEffect(() => {
    let cancelled = false;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (cancelled) return;
      if (session) {
        sessionStorage.setItem("admin_auth", "1");
        setAuthenticated(true);
      } else {
        sessionStorage.removeItem("admin_auth");
        setAuthenticated(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      setError("Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env first.");
      return;
    }
    setLoggingIn(true);
    setError("");
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) throw authError;
      if (!data.session) throw new Error("Login succeeded but no session was returned.");
      sessionStorage.setItem("admin_auth", "1");
      setAuthenticated(true);
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  };

  if (!authenticated) {
    return (
      <div className="admin-overlay">
        <div className="admin-login">
          <button className="admin-close" onClick={onClose}>
            <i className="fas fa-times" />
          </button>
          <div className="admin-login-icon">
            <i className="fas fa-lock" />
          </div>
          <h2>Admin Login</h2>
          <p>Sign in with your Supabase account</p>
          <form onSubmit={handleLogin}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              autoFocus
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
            {error && <span className="admin-error">{error}</span>}
            <button type="submit" className="admin-btn primary" disabled={loggingIn}>
              {loggingIn ? "Signing in..." : "Login"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await supabase.auth.signOut();
    sessionStorage.removeItem("admin_auth");
    setAuthenticated(false);
    setEmail("");
    setPassword("");
    setError("");
  };

  return (
    <div className="admin-overlay">
      <div className="admin-panel">
        <div className="admin-header">
          <h2>
            <i className="fas fa-cog" /> Admin Panel
          </h2>
          <div className="admin-header-actions">
            <button className="admin-btn small danger" onClick={handleLogout} title="Logout">
              <i className="fas fa-sign-out-alt" /> Logout
            </button>
            <button className="admin-close" onClick={onClose}>
              <i className="fas fa-times" />
            </button>
          </div>
        </div>
        {!isSupabaseConfigured && (
          <div style={{ margin: "0 24px 16px", padding: "12px 16px", borderRadius: 10, background: "rgba(245, 158, 11, 0.12)", border: "1px solid rgba(245, 158, 11, 0.35)", color: "#fbbf24", fontSize: 13, lineHeight: 1.5 }}>
            <strong>Static mode:</strong> Supabase is not configured, so changes here cannot be saved. Edit <code>src/data/projects.ts</code>, <code>src/data/achievements.ts</code>, and <code>public/cv.pdf</code> instead.
          </div>
        )}
        <AdminDashboard />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Dashboard                                                         */
/* ------------------------------------------------------------------ */
function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<"projects" | "achievements" | "hero">("hero");

  return (
    <div className="admin-body">
      {/* Tabs */}
      <div className="admin-tabs">
        <button
          className={`admin-tab${activeTab === "hero" ? " active" : ""}`}
          onClick={() => setActiveTab("hero")}
        >
          <i className="fas fa-user" /> Hero
        </button>
        <button
          className={`admin-tab${activeTab === "projects" ? " active" : ""}`}
          onClick={() => setActiveTab("projects")}
        >
          <i className="fas fa-folder" /> Projects
        </button>
        <button
          className={`admin-tab${activeTab === "achievements" ? " active" : ""}`}
          onClick={() => setActiveTab("achievements")}
        >
          <i className="fas fa-trophy" /> Achievements
        </button>
      </div>

      {activeTab === "projects" && <ProjectsTab />}
      {activeTab === "achievements" && <AchievementsTab />}
      {activeTab === "hero" && <HeroTab />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Hero Tab                                                          */
/* ------------------------------------------------------------------ */
function HeroTab() {
  const { achievements, addAchievement, updateAchievement, uploadImage, uploadDocument } = useAchievements();
  
  // Find existing hero profile
  const existingHero = achievements.find(a => {
    try { return JSON.parse(a.text).type === "hero_profile"; } catch { return false; }
  });

  const parsedHero = existingHero ? JSON.parse(existingHero.text) : {};

  const [name, setName] = useState(parsedHero.name || "Ahmad Azizul Amin");
  const [roles, setRoles] = useState<string>(parsedHero.roles ? parsedHero.roles.join(', ') : "Informatics Engineering Student, IoT Enthusiast, Mobile & Web Developer, Capital Market Learner, Public Speaker, Photographer");
  const [bio, setBio] = useState(parsedHero.bio || `First-semester student in the Advanced Standing (Alih Jenjang) Program for Informatics Engineering, Department of Information Technology, Politeknik Negeri Jember.\n\nPassionate about capital markets, information technology, IoT, mobile and web application development, public speaking, and photography.`);
  const [image, setImage] = useState<string | undefined>(existingHero?.image || "/foto-azizul.jpeg");
  const [cvUrl, setCvUrl] = useState<string | undefined>(parsedHero.cvUrl || "");
  
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingCv, setUploadingCv] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const cvRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) return alert("File is too large! Maximum 5MB.");
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setImage(url);
    } catch {
      alert("Failed to upload image!");
    } finally {
      setUploading(false);
    }
  };

  const handleUploadCv = async (file: File) => {
    if (file.type !== "application/pdf") return alert("Only PDF files are allowed!");
    if (file.size > 10 * 1024 * 1024) return alert("File is too large! Maximum 10MB.");
    setUploadingCv(true);
    try {
      const url = await uploadDocument(file);
      setCvUrl(url);
    } catch {
      alert("Failed to upload CV!");
    } finally {
      setUploadingCv(false);
    }
  };


  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = JSON.stringify({
        type: "hero_profile",
        name: name.trim(),
        roles: roles.split(',').map(r => r.trim()).filter(Boolean),
        bio: bio.trim(),
        cvUrl: cvUrl || "",
      });

      if (existingHero) {
        await updateAchievement(existingHero.id, payload, image, undefined);
      } else {
        await addAchievement(payload, image, undefined);
      }
      alert("Profile saved successfully!");
    } catch (err) {
      alert("Failed to save profile! " + (err instanceof Error ? err.message : ""));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <form className="admin-achievement-form" onSubmit={handleSave}>
        <label className="admin-form-label">Name</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />

        <label className="admin-form-label">Roles (separate with commas)</label>
        <textarea rows={2} value={roles} onChange={(e) => setRoles(e.target.value)} required />

        <label className="admin-form-label">Biography</label>
        <textarea rows={6} value={bio} onChange={(e) => setBio(e.target.value)} required />

        <label className="admin-form-label">Profile Photo (transparent background recommended)</label>
        <div className="admin-cert-upload">
          {image ? (
            <div className="admin-cert-preview">
              <img src={image} alt="preview" style={{objectFit: 'contain'}} />
              <button type="button" className="admin-btn small danger" onClick={() => setImage(undefined)}>
                <i className="fas fa-times" /> Remove
              </button>
            </div>
          ) : (
            <button type="button" className="admin-btn small" disabled={uploading} onClick={() => fileRef.current?.click()}>
              <i className={uploading ? "fas fa-spinner fa-spin" : "fas fa-upload"} />
              {uploading ? " Uploading..." : " Upload Photo"}
            </button>
          )}
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); }} />
        </div>

        <label className="admin-form-label" style={{ marginTop: 16 }}>File CV (PDF)</label>
        <div className="admin-cert-upload">
          {cvUrl ? (
            <div className="admin-cert-preview" style={{ background: 'transparent' }}>
              <a href={cvUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--color-brand)', textDecoration: 'underline' }}>View Saved CV</a>
              <button type="button" className="admin-btn small danger" onClick={() => setCvUrl("")} style={{ marginLeft: 16 }}>
                <i className="fas fa-times" /> Remove
              </button>
            </div>
          ) : (
            <button type="button" className="admin-btn small" disabled={uploadingCv} onClick={() => cvRef.current?.click()}>
              <i className={uploadingCv ? "fas fa-spinner fa-spin" : "fas fa-upload"} />
              {uploadingCv ? " Uploading..." : " Upload CV (PDF)"}
            </button>
          )}
          <input ref={cvRef} type="file" accept="application/pdf" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUploadCv(f); }} />
        </div>

        <div className="admin-form-actions" style={{ marginTop: 24 }}>
          <button type="submit" className="admin-btn primary" disabled={saving || uploading || uploadingCv} style={{ width: '100%' }}>
            <i className={saving ? "fas fa-spinner fa-spin" : "fas fa-save"} />
            {saving ? " Saving Profile..." : " Save Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Projects Tab                                                      */
/* ------------------------------------------------------------------ */
function ProjectsTab() {
  const { projects, addProject, updateProject, deleteProject, uploadImage } = useProjects();
  const [editing, setEditing] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [clearing, setClearing] = useState(false);

  const handleDeleteAll = async () => {
    if (
      !confirm(
        `⚠️ Delete ALL ${projects.length} projects from Supabase? This action cannot be undone!`
      )
    )
      return;
    setClearing(true);
    try {
      for (const project of projects) {
        await deleteProject(project.id);
      }
      alert("✅ All projects deleted from Supabase!");
    } catch (err) {
      alert("Failed to delete: " + (err instanceof Error ? err.message : ""));
    } finally {
      setClearing(false);
    }
  };

  const handleSeedProjects = async () => {
    if (
      !confirm(
        `Add ${AZIZUL_PROJECTS.length} sample projects to Supabase? Existing projects will not be deleted.`
      )
    )
      return;
    setSeeding(true);
    try {
      for (const project of AZIZUL_PROJECTS) {
        await addProject(project);
      }
      alert("✅ All projects added successfully!");
    } catch (err) {
      alert("Failed to seed: " + (err instanceof Error ? err.message : ""));
    } finally {
      setSeeding(false);
    }
  };

  const handleSave = async (data: Omit<ProjectData, "id">, id?: string) => {
    setSaving(true);
    try {
      if (id) {
        await updateProject(id, data);
        setEditing(null);
      } else {
        await addProject(data);
        setShowAdd(false);
      }
    } catch (err) {
      alert("Failed to save! " + (err instanceof Error ? err.message : ""));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project: ProjectData) => {
    if (!confirm(`Delete "${project.name}"?`)) return;
    try {
      await deleteProject(project.id);
    } catch (err) {
      alert("Failed to delete! " + (err instanceof Error ? err.message : ""));
    }
  };

  return (
    <>
      <div className="admin-toolbar">
        <span className="admin-count">
          {projects.length} project{projects.length !== 1 && "s"}
        </span>
        {projects.length > 0 && (
          <button
            className="admin-btn danger"
            onClick={handleDeleteAll}
            disabled={clearing}
            title="Delete all projects from Supabase"
          >
            {clearing ? (
              <><i className="fas fa-spinner fa-spin" /> Deleting...</>
            ) : (
              <><i className="fas fa-trash" /> Delete All</>
            )}
          </button>
        )}
        <button
          className="admin-btn secondary"
          onClick={handleSeedProjects}
          disabled={seeding}
          title="Seed Azizul's sample projects to Supabase"
        >
          {seeding ? (
            <><i className="fas fa-spinner fa-spin" /> Seeding...</>
          ) : (
            <><i className="fas fa-database" /> Seed Projects</>
          )}
        </button>
        <button
          className="admin-btn primary"
          onClick={() => {
            setShowAdd(true);
            setEditing(null);
          }}
        >
          <i className="fas fa-plus" /> Add Project
        </button>
      </div>

      {/* Add Form */}
      {showAdd && (
        <ProjectForm
          saving={saving}
          onUploadImage={uploadImage}
          onSave={(data) => handleSave(data)}
          onCancel={() => setShowAdd(false)}
        />
      )}

      {/* Project List */}
      <div className="admin-list">
        {projects.map((project, i) => (
          <div key={project.id} className="admin-card">
            {editing === project.id ? (
              <ProjectForm
                initial={project}
                saving={saving}
                onUploadImage={uploadImage}
                onSave={(data) => handleSave(data, project.id)}
                onCancel={() => setEditing(null)}
              />
            ) : (
              <div className="admin-card-row">
                <div className="admin-card-preview">
                  {project.image ? (
                    <img src={project.image.split(',')[0]} alt={project.name} />
                  ) : (
                    <div
                      className="admin-card-color"
                      style={{ background: project.color }}
                    >
                      <span>{project.mockup}</span>
                    </div>
                  )}
                </div>

                <div className="admin-card-info">
                  <span className="admin-card-num">#{i + 1}</span>
                  <h4>{project.name}</h4>
                  <p>{project.desc}</p>
                </div>

                <div className="admin-card-actions">
                  <button
                    className="admin-btn icon"
                    title="Edit"
                    onClick={() => {
                      setEditing(project.id);
                      setShowAdd(false);
                    }}
                  >
                    <i className="fas fa-pen" />
                  </button>
                  <button
                    className="admin-btn icon danger"
                    title="Delete"
                    onClick={() => handleDelete(project)}
                  >
                    <i className="fas fa-trash" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Achievements & Academics Tab                                      */
/* ------------------------------------------------------------------ */
function AchievementsTab() {
  const { achievements, addAchievement, updateAchievement, deleteAchievement, uploadImage } = useAchievements();
  const [subTab, setSubTab] = useState<"certificate" | "academic">("certificate");
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  // Certificate state
  const [certText, setCertText] = useState("");
  const [certImage, setCertImage] = useState<string | undefined>();
  const [certLogo, setCertLogo] = useState<string | undefined>();
  
  // Academic state
  const [acadTitle, setAcadTitle] = useState("");
  const [acadInst, setAcadInst] = useState("");
  const [acadPeriod, setAcadPeriod] = useState("");
  const [acadGrade, setAcadGrade] = useState("");
  const [acadImage, setAcadImage] = useState<string | undefined>();

  const fileRef = useRef<HTMLInputElement>(null);
  const logoRef = useRef<HTMLInputElement>(null);

  const parsedItems = achievements.map(ach => {
    try {
      const parsed = JSON.parse(ach.text);
      if (parsed.type) return { ...ach, ...parsed };
    } catch (e) {
      // ignore
    }
    return { ...ach, type: "certificate", title: ach.text };
  });

  const filteredItems = parsedItems.filter(a => a.type === subTab);

  const handleUpload = async (file: File, setter: (v: string) => void) => {
    if (file.size > 5 * 1024 * 1024) return alert("File is too large! Maximum 5MB.");
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setter(url);
    } catch {
      alert("Failed to upload image!");
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setShowAdd(false);
    setEditingId(null);
    setCertText(""); setCertImage(undefined); setCertLogo(undefined);
    setAcadTitle(""); setAcadInst(""); setAcadPeriod(""); setAcadGrade(""); setAcadImage(undefined);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (subTab === "certificate") {
        if (!certText.trim()) throw new Error("Title is required!");
        const payload = JSON.stringify({ type: "certificate", title: certText.trim() });
        if (editingId) {
          await updateAchievement(editingId, payload, certImage, certLogo);
        } else {
          await addAchievement(payload, certImage, certLogo);
        }
      } else {
        if (!acadTitle.trim()) throw new Error("Degree/Major is required!");
        const payload = JSON.stringify({
          type: "academic",
          title: acadTitle.trim(),
          institution: acadInst.trim(),
          period: acadPeriod.trim(),
          grade: acadGrade.trim()
        });
        if (editingId) {
          await updateAchievement(editingId, payload, acadImage, undefined);
        } else {
          await addAchievement(payload, acadImage, undefined);
        }
      }
      resetForm();
    } catch (err) {
      alert("Failed to save! " + (err instanceof Error ? err.message : ""));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;
    try {
      await deleteAchievement(id);
    } catch (err) {
      alert("Failed to delete!");
    }
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    if (item.type === "certificate") {
      setCertText(item.title || item.text);
      setCertImage(item.image);
      setCertLogo(item.logo);
    } else {
      setAcadTitle(item.title || "");
      setAcadInst(item.institution || "");
      setAcadPeriod(item.period || "");
      setAcadGrade(item.grade || "");
      setAcadImage(item.image);
    }
    setShowAdd(true);
  };

  return (
    <>
      <div className="admin-tabs" style={{ marginBottom: 16, borderBottom: 'none' }}>
        <button className={`admin-tab${subTab === "certificate" ? " active" : ""}`} onClick={() => { setSubTab("certificate"); resetForm(); }}>
          Certificates
        </button>
        <button className={`admin-tab${subTab === "academic" ? " active" : ""}`} onClick={() => { setSubTab("academic"); resetForm(); }}>
          Academic Path
        </button>
      </div>

      <div className="admin-toolbar">
        <span className="admin-count">
          {filteredItems.length} {subTab === "certificate" ? "certificates" : "academic records"}
        </span>
        <button className="admin-btn primary" onClick={() => { resetForm(); setShowAdd(true); }}>
          <i className="fas fa-plus" /> Add {subTab === "certificate" ? "Certificate" : "Record"}
        </button>
      </div>

      {showAdd && (
        <form className="admin-achievement-form" onSubmit={handleSave}>
          {subTab === "certificate" ? (
            <>
              <label className="admin-form-label">Certificate Title</label>
              <textarea rows={2} placeholder="e.g. AWS Cloud Practitioner..." value={certText} onChange={(e) => setCertText(e.target.value)} autoFocus />
              <label className="admin-form-label">Certificate Image (optional)</label>
              <div className="admin-cert-upload">
                {certImage ? (
                  <div className="admin-cert-preview">
                    <img src={certImage} alt="preview" />
                    <button type="button" className="admin-btn small danger" onClick={() => setCertImage(undefined)}><i className="fas fa-times" /> Remove</button>
                  </div>
                ) : (
                  <button type="button" className="admin-btn small" disabled={uploading} onClick={() => fileRef.current?.click()}>
                    <i className={uploading ? "fas fa-spinner fa-spin" : "fas fa-upload"} /> Upload
                  </button>
                )}
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f, setCertImage); }} />
              </div>
              <label className="admin-form-label">Issuer Logo (optional)</label>
              <div className="admin-cert-upload">
                {certLogo ? (
                  <div className="admin-cert-preview" style={{width: 80}}>
                    <img src={certLogo} alt="logo" style={{objectFit: 'contain'}} />
                    <button type="button" className="admin-btn small danger" onClick={() => setCertLogo(undefined)}><i className="fas fa-times" /></button>
                  </div>
                ) : (
                  <button type="button" className="admin-btn small" disabled={uploading} onClick={() => logoRef.current?.click()}>
                    <i className={uploading ? "fas fa-spinner fa-spin" : "fas fa-upload"} /> Upload Logo
                  </button>
                )}
                <input ref={logoRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f, setCertLogo); }} />
              </div>
            </>
          ) : (
            <>
              <label className="admin-form-label">Degree / Major</label>
              <input type="text" placeholder="e.g. D4 Informatics Engineering (Advanced Standing)" value={acadTitle} onChange={(e) => setAcadTitle(e.target.value)} autoFocus />
              <label className="admin-form-label">Institution</label>
              <input type="text" placeholder="e.g. Politeknik Negeri Jember" value={acadInst} onChange={(e) => setAcadInst(e.target.value)} />
              <label className="admin-form-label">Period</label>
              <input type="text" placeholder="e.g. 2025 - Present (Semester 1)" value={acadPeriod} onChange={(e) => setAcadPeriod(e.target.value)} />
              <label className="admin-form-label">Grade / GPA (Optional)</label>
              <input type="text" placeholder="e.g. GPA 3.80 / 4.00" value={acadGrade} onChange={(e) => setAcadGrade(e.target.value)} />
              <label className="admin-form-label">Institution Logo (Optional)</label>
              <div className="admin-cert-upload">
                {acadImage ? (
                  <div className="admin-cert-preview">
                    <img src={acadImage} alt="preview" style={{objectFit: 'contain'}} />
                    <button type="button" className="admin-btn small danger" onClick={() => setAcadImage(undefined)}><i className="fas fa-times" /> Remove</button>
                  </div>
                ) : (
                  <button type="button" className="admin-btn small" disabled={uploading} onClick={() => fileRef.current?.click()}>
                    <i className={uploading ? "fas fa-spinner fa-spin" : "fas fa-upload"} /> Upload Logo
                  </button>
                )}
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f, setAcadImage); }} />
              </div>
            </>
          )}

          <div className="admin-form-actions">
            <button type="button" className="admin-btn" onClick={resetForm}>Cancel</button>
            <button type="submit" className="admin-btn primary" disabled={saving || uploading}>
              <i className={saving ? "fas fa-spinner fa-spin" : "fas fa-save"} />
              {saving ? " Saving..." : " Save"}
            </button>
          </div>
        </form>
      )}

      {!showAdd && (
        <div className="admin-list">
          {filteredItems.map((item, i) => (
            <div key={item.id} className="admin-card">
              <div className="admin-card-row">
                {item.image && (
                  <div className="admin-card-preview">
                    <img src={item.image} alt={item.title} style={{objectFit: subTab === 'academic' ? 'contain' : 'cover'}} />
                  </div>
                )}
                {item.logo && (
                  <div className="admin-card-preview" style={{width: 40, background: 'transparent', padding: 2}}>
                    <img src={item.logo} alt="logo" style={{objectFit: 'contain'}} />
                  </div>
                )}
                <div className="admin-card-info">
                  <span className="admin-card-num">#{i + 1}</span>
                  <h4>{item.title}</h4>
                  {subTab === "academic" && <p>{item.institution} • {item.period}</p>}
                </div>
                <div className="admin-card-actions">
                  <button className="admin-btn icon" title="Edit" onClick={() => handleEdit(item)}>
                    <i className="fas fa-pen" />
                  </button>
                  <button className="admin-btn icon danger" title="Delete" onClick={() => handleDelete(item.id, item.title)}>
                    <i className="fas fa-trash" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filteredItems.length === 0 && (
            <p className="admin-empty">No data yet. Click "Add" to get started.</p>
          )}
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Project Form (Add / Edit)                                         */
/* ------------------------------------------------------------------ */
interface ProjectFormProps {
  initial?: ProjectData;
  saving?: boolean;
  onUploadImage: (file: File) => Promise<string>;
  onSave: (data: Omit<ProjectData, "id">) => void;
  onCancel: () => void;
}

function ProjectForm({ initial, saving, onUploadImage, onSave, onCancel }: ProjectFormProps) {
  const initialCategories = initial?.category ? initial.category.split(',').map(c => c.trim()) : [];
  const initialSelected = initialCategories.filter(c => CATEGORY_OPTIONS.includes(c));
  const initialCustom = initialCategories.filter(c => !CATEGORY_OPTIONS.includes(c)).join(', ');

  const [name, setName] = useState(initial?.name ?? "");
  const [desc, setDesc] = useState(initial?.desc ?? "");
  const [color, setColor] = useState(initial?.color ?? COLOR_PRESETS[0]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(initialSelected.length ? initialSelected : [CATEGORY_OPTIONS[0]]);
  const [customCategory, setCustomCategory] = useState(initialCustom);
  const [mockup, setMockup] = useState<MockupType>(initial?.mockup ?? "phones");
  const [images, setImages] = useState<string[]>(initial?.image ? initial.image.split(',') : []);
  const [youtubeUrl, setYoutubeUrl] = useState(initial?.youtubeUrl ?? "");
  const [thumbnail, setThumbnail] = useState<string | undefined>(
    initial?.thumbnail || (initial?.youtubeUrl ? initial.image : undefined)
  );
  const thumbRef = useRef<HTMLInputElement>(null);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  
  const getYoutubeId = (url: string) => {
    const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/|youtube\.com\/shorts\/)([^"&?\/\s]{11})/i;
    const match = url.match(regExp);
    return match ? match[1] : null;
  };
  const youtubeId = getYoutubeId(youtubeUrl);
  const isYoutubeMode = !!youtubeId;

  const [uploading, setUploading] = useState(false);
  const [numberColor, setNumberColor] = useState(
    initial?.numberColor ?? "rgba(0,0,0,0.25)"
  );
  const [description, setDescription] = useState(initial?.description ?? "");
  const [featuresText, setFeaturesText] = useState(
    (initial?.features ?? []).join("\n")
  );
  const [developedByText, setDevelopedByText] = useState(
    (initial?.developedBy ?? []).join("\n")
  );
  const [links, setLinks] = useState<ProjectLink[]>(initial?.links ?? []);
  const [partners, setPartners] = useState<ProjectPartner[]>(initial?.partners ?? []);
  const fileRef = useRef<HTMLInputElement>(null);
  const linksEndRef = useRef<HTMLDivElement>(null);

  const handleImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    if (images.length + files.length > 5) {
      alert("Maximum 5 photos per project!");
      return;
    }

    setUploading(true);
    try {
      const newImages = [...images];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.size > 5 * 1024 * 1024) {
          alert(`File ${file.name} is too large! Maximum 5MB.`);
          continue;
        }
        const url = await onUploadImage(file);
        newImages.push(url);
      }
      setImages(newImages);
    } catch {
      alert("Failed to upload image!");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return alert("Project name is required!");
    if (images.length === 0 && !isYoutubeMode) return alert("Image is required! Upload a project image first.");

    const features = featuresText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const developedBy = developedByText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const cleanLinks = links.filter((l) => l.url.trim()).map((l) => ({
      label: l.label.trim() || l.url.trim(),
      url: l.url.trim(),
    }));

    const cleanPartners = partners.filter((p) => p.name.trim() || p.logo).map((p) => ({
      name: p.name.trim(),
      logo: p.logo,
    }));

    const finalCategoryArray = [
      ...selectedCategories,
      ...customCategory.split(',').map(c => c.trim()).filter(Boolean)
    ];
    const uniqueCategories = Array.from(new Set(finalCategoryArray.map(c => c.toUpperCase()))).filter(c => c !== "ADD NEW CATEGORY...");
    const finalCategory = uniqueCategories.join(', ');

    onSave({
      name: name.trim(),
      desc: desc.trim(),
      color,
      category: finalCategory,
      mockup,
      numberColor,
      image: isYoutubeMode ? (thumbnail || "") : images.join(','),
      thumbnail: thumbnail || undefined,
      youtubeUrl: youtubeUrl.trim(),
      description: description.trim(),
      features,
      developedBy,
      links: cleanLinks,
      partners: cleanPartners,
    });
  };

  // Derive numberColor from color
  const handleColorChange = (c: string) => {
    setColor(c);
    const r = parseInt(c.slice(1, 3), 16);
    const g = parseInt(c.slice(3, 5), 16);
    const b = parseInt(c.slice(5, 7), 16);
    setNumberColor(`rgba(${r}, ${g}, ${b}, 0.25)`);
  };

  const addLink = () => {
    setLinks((prev) => [...prev, { label: "", url: "" }]);
    setTimeout(() => {
      linksEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 50);
  };
  const removeLink = (i: number) =>
    setLinks((prev) => prev.filter((_, idx) => idx !== i));
  const updateLink = (i: number, field: "label" | "url", value: string) =>
    setLinks((prev) =>
      prev.map((l, idx) => (idx === i ? { ...l, [field]: value } : l))
    );

  const addPartner = () => setPartners([...partners, { name: "", logo: "" }]);
  const removePartner = (i: number) => setPartners(partners.filter((_, idx) => idx !== i));
  const updatePartner = (i: number, field: keyof ProjectPartner, value: string) => {
    const newPartners = [...partners];
    newPartners[i][field] = value;
    setPartners(newPartners);
  };
  const uploadPartnerLogo = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return alert("Logo must be 2MB or smaller!");
    setUploading(true);
    try {
      const url = await onUploadImage(file);
      updatePartner(idx, "logo", url);
    } catch {
      alert("Failed to upload partner logo!");
    } finally {
      setUploading(false);
    }
  };

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      <h3>{initial ? "Edit Project" : "Add New Project"}</h3>

      <div className="admin-form-grid">
        {/* Image upload */}
        <div className="admin-form-image">
          {isYoutubeMode ? (
            <div className="admin-image-preview" style={{ background: '#000', padding: 0, position: 'relative' }}>
              <img src={thumbnail || `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`} alt="YouTube Thumbnail" style={{ opacity: 1, objectFit: 'cover' }} />
              {thumbnail && <div style={{ position: 'absolute', top: 4, left: 4, background: 'rgba(16, 185, 129,0.85)', color: '#fff', fontSize: 10, padding: '2px 8px', borderRadius: 6, fontWeight: 700 }}>CUSTOM</div>}
            </div>
          ) : images.length > 0 ? (
            <div className="admin-images-grid">
              {images.map((img, idx) => (
                <div key={idx} className="admin-image-preview-small">
                  <img src={img} alt={`preview ${idx}`} />
                  <button type="button" className="admin-btn small danger" onClick={() => setImages(images.filter((_, i) => i !== idx))}>
                     <i className="fas fa-times" />
                  </button>
                </div>
              ))}
              {images.length < 5 && (
                <div className="admin-image-placeholder-small" onClick={() => fileRef.current?.click()}>
                  <i className="fas fa-plus" />
                </div>
              )}
            </div>
          ) : (
            <div
              className="admin-image-preview"
              style={{ background: color }}
              onClick={() => fileRef.current?.click()}
            >
              <div className="admin-image-placeholder">
                <i className="fas fa-camera" />
                <span>Upload Photos (Max 5)</span>
              </div>
            </div>
          )}
          {isYoutubeMode ? (
            <>
              <input
                ref={thumbRef}
                type="file"
                accept="image/*"
                hidden
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  if (f.size > 5 * 1024 * 1024) return alert("File is too large! Maximum 5MB.");
                  setUploadingThumb(true);
                  try {
                    const url = await onUploadImage(f);
                    setThumbnail(url);
                  } catch {
                    alert("Failed to upload thumbnail!");
                  } finally {
                    setUploadingThumb(false);
                  }
                }}
              />
              <div className="admin-image-btns">
                <button
                  type="button"
                  className="admin-btn small"
                  disabled={uploadingThumb}
                  onClick={() => thumbRef.current?.click()}
                >
                  <i className={uploadingThumb ? "fas fa-spinner fa-spin" : "fas fa-image"} />
                  {uploadingThumb ? " Uploading..." : thumbnail ? " Change Thumbnail" : " Upload Custom Thumbnail"}
                </button>
                {thumbnail && (
                  <button
                    type="button"
                    className="admin-btn small danger"
                    onClick={() => setThumbnail(undefined)}
                  >
                    <i className="fas fa-times" /> Remove Thumbnail
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={handleImage}
              />
              <div className="admin-image-btns">
                <button
                  type="button"
                  className="admin-btn small"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                >
                  <i className={uploading ? "fas fa-spinner fa-spin" : "fas fa-upload"} />
                  {uploading ? " Uploading..." : " Upload"}
                </button>
                {images.length > 0 && (
                  <button
                    type="button"
                    className="admin-btn small danger"
                    onClick={() => setImages([])}
                  >
                    <i className="fas fa-times" /> Remove All
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        {/* Fields */}
        <div className="admin-form-fields">
          <label>
            YouTube Video URL (Optional, e.g. for Video Editing category)
            <input
              type="url"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="e.g. https://www.youtube.com/watch?v=..."
            />
          </label>
          <label>
            Project Name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. StockTrack"
            />
          </label>

          <label>
            Short Description
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Short project description..."
              rows={2}
            />
          </label>

          <div className="admin-form-group" style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Category (multiple selection allowed)</label>
            <div className="admin-category-checkboxes" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
              {CATEGORY_OPTIONS.filter(opt => opt !== "Add New Category...").map((opt) => (
                <label key={opt} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '14px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(opt)}
                    onChange={(e) => {
                      if (e.target.checked) setSelectedCategories([...selectedCategories, opt]);
                      else setSelectedCategories(selectedCategories.filter(c => c !== opt));
                    }}
                  />
                  {opt}
                </label>
              ))}
            </div>
            <input
              type="text"
              placeholder="Custom category (comma-separated if multiple)"
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
            />
          </div>

          <label>
            Mockup Type
            <select
              value={mockup}
              onChange={(e) => setMockup(e.target.value as MockupType)}
            >
              {MOCKUP_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            Warna Background
            <div className="admin-color-row">
              <input
                type="color"
                value={color}
                onChange={(e) => handleColorChange(e.target.value)}
              />
              <div className="admin-color-presets">
                {COLOR_PRESETS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`admin-color-dot${c === color ? " active" : ""}`}
                    style={{ background: c }}
                    onClick={() => handleColorChange(c)}
                  />
                ))}
              </div>
            </div>
          </label>
        </div>
      </div>

      {/* Detail Fields (for popup) */}
      <div className="admin-detail-section">
        <h4 className="admin-detail-title">
          <i className="fas fa-info-circle" /> Detail Popup
        </h4>

        <label>
          Description (Full details)
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Full project description shown in the popup..."
            rows={3}
          />
        </label>

        <label>
          Main Features (one per line)
          <textarea
            value={featuresText}
            onChange={(e) => setFeaturesText(e.target.value)}
            placeholder={"Feature 1\nFeature 2\nFeature 3"}
            rows={4}
          />
        </label>

        <label>
          Developed By (one per line)
          <textarea
            value={developedByText}
            onChange={(e) => setDevelopedByText(e.target.value)}
            placeholder={"Name (Role)\nName 2 (Role)"}
            rows={2}
          />
        </label>

        <div className="admin-links-section">
          <div className="admin-links-header">
            <span>Product Links</span>
            <button type="button" className="admin-btn small" onClick={addLink}>
              <i className="fas fa-plus" /> Add Link
            </button>
          </div>
          {links.map((link, i) => (
            <div key={i} className="admin-link-row">
              <input
                type="text"
                placeholder="Label (e.g. Website)"
                value={link.label}
                onChange={(e) => updateLink(i, "label", e.target.value)}
              />
              <input
                type="text"
                placeholder="https://..."
                value={link.url}
                onChange={(e) => updateLink(i, "url", e.target.value)}
              />
              <button
                type="button"
                className="admin-btn icon danger"
                onClick={() => removeLink(i)}
              >
                <i className="fas fa-times" />
              </button>
            </div>
          ))}
          {links.length === 0 && (
            <p className="admin-links-empty">No links added yet</p>
          )}
          <div ref={linksEndRef} />
        </div>

        {/* Partners Section */}
        <h4 className="admin-detail-title" style={{ marginTop: "24px" }}>
          <i className="fas fa-handshake" /> Partners
        </h4>
        <div className="admin-links-section">
          <div className="admin-links-header">
            <span>Partners List</span>
            <button type="button" className="admin-btn small" onClick={addPartner}>
              <i className="fas fa-plus" /> Add Partner
            </button>
          </div>
          {partners.map((partner, i) => (
            <div key={i} className="admin-link-row" style={{ alignItems: 'center' }}>
               <div className="admin-partner-logo-preview" onClick={() => document.getElementById(`partner-file-${i}`)?.click()}>
                 {partner.logo ? (
                    <img src={partner.logo} alt="logo" />
                 ) : (
                    <div className="admin-partner-logo-placeholder">
                      <i className="fas fa-image" />
                    </div>
                 )}
               </div>
               <input type="file" id={`partner-file-${i}`} accept="image/*" hidden onChange={(e) => uploadPartnerLogo(i, e)} />
               <input
                 type="text"
                 placeholder="Partner Name"
                 value={partner.name}
                 onChange={(e) => updatePartner(i, "name", e.target.value)}
                 style={{ flex: 1 }}
               />
               <button type="button" className="admin-btn icon danger" onClick={() => removePartner(i)}>
                 <i className="fas fa-times" />
               </button>
            </div>
          ))}
          {partners.length === 0 && (
            <p className="admin-links-empty">No partners added yet</p>
          )}
        </div>
      </div>

      <div className="admin-form-actions">
        <button type="button" className="admin-btn" onClick={onCancel} disabled={saving || uploading}>
          Cancel
        </button>
        <button type="submit" className="admin-btn primary" disabled={saving || uploading}>
          <i className={saving ? "fas fa-spinner fa-spin" : "fas fa-save"} />
          {saving ? " Saving..." : initial ? " Save" : " Add"}
        </button>
      </div>
    </form>
  );
}
