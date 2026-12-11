import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownToLine, ArrowUpRight, Bell, BookOpen, ChevronDown,
  ChevronLeft, ChevronRight, CircleHelp, Command, GraduationCap, LayoutDashboard,
  MoreHorizontal, Plus, Search, Settings, SlidersHorizontal, Sparkles, Trash2,
  UserRound, Users, X, Pencil, Mail, Phone, CalendarDays, Check, Menu
} from "lucide-react";

const starterStudents = [
  { id: "CDS24001", name: "Aarav Sharma", email: "aarav.sharma@mail.com", phone: "9876543210", department: "Computer Science", year: "3rd Year", gender: "Male", joined: "2026-11-28", status: "Active" },
  { id: "CDS24002", name: "Diya Krishnan", email: "diya.k@mail.com", phone: "9876543211", department: "Information Technology", year: "2nd Year", gender: "Female", joined: "2026-11-25", status: "Active" },
  { id: "CDS24003", name: "Kabir Menon", email: "kabir.menon@mail.com", phone: "9876543212", department: "Electronics", year: "4th Year", gender: "Male", joined: "2026-11-21", status: "Active" },
  { id: "CDS24004", name: "Meera Iyer", email: "meera.iyer@mail.com", phone: "9876543213", department: "Computer Science", year: "1st Year", gender: "Female", joined: "2026-11-18", status: "Pending" },
  { id: "CDS24005", name: "Rohan Das", email: "rohan.das@mail.com", phone: "9876543214", department: "Mechanical", year: "3rd Year", gender: "Male", joined: "2026-11-14", status: "Active" },
  { id: "CDS24006", name: "Ananya Rao", email: "ananya.rao@mail.com", phone: "9876543215", department: "Information Technology", year: "2nd Year", gender: "Female", joined: "2026-11-10", status: "Active" },
  { id: "CDS24007", name: "Ishaan Patel", email: "ishaan.patel@mail.com", phone: "9876543216", department: "Civil", year: "4th Year", gender: "Male", joined: "2026-11-06", status: "Inactive" },
];

const emptyForm = { name: "", email: "", phone: "", gender: "", department: "", year: "" };
const departments = ["Computer Science", "Information Technology", "Electronics", "Mechanical", "Civil", "Electrical"];
const initials = (name) => name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase();
const colors = ["lavender", "mint", "peach", "blue", "rose"];

function App() {
  const [students, setStudents] = useState(() => {
    try {
      const saved = localStorage.getItem("campusdesk-students");
      return saved ? JSON.parse(saved) : starterStudents;
    } catch { return starterStudents; }
  });
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("All departments");
  const [status, setStatus] = useState("All status");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState("");
  const [activeNav, setActiveNav] = useState("Overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(1);
  const perPage = 6;

  useEffect(() => {
    try { localStorage.setItem("campusdesk-students", JSON.stringify(students)); }
    catch { setToast("Unable to save data. Check browser storage space."); }
  }, [students]);
  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document.querySelector('input[aria-label="Search students"]')?.focus();
      }
      if (event.key === "Escape") { setModalOpen(false); setMobileNav(false); }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const filtered = useMemo(() => students.filter((student) => {
    const term = query.trim().toLowerCase();
    const matchesQuery = !term || [student.name, student.email, student.id].some((value) => value.toLowerCase().includes(term));
    const matchesDepartment = department === "All departments" || student.department === department;
    const matchesStatus = status === "All status" || student.status === status;
    return matchesQuery && matchesDepartment && matchesStatus;
  }), [students, query, department, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);
  const safePage = Math.min(page, totalPages);
  const visibleStudents = filtered.slice((safePage - 1) * perPage, safePage * perPage);
  const activeCount = students.filter((student) => student.status === "Active").length;
  const pendingCount = students.filter((student) => student.status === "Pending").length;

  function openCreate() {
    setEditing(null); setForm(emptyForm); setErrors({}); setModalOpen(true);
  }
  function openEdit(student) {
    setEditing(student.id);
    setForm({ name: student.name, email: student.email, phone: student.phone, gender: student.gender, department: student.department, year: student.year });
    setErrors({}); setModalOpen(true);
  }
  function validate() {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) next.name = "Enter a name with at least 2 characters.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (!/^[6-9]\d{9}$/.test(form.phone)) next.phone = "Enter a valid 10-digit Indian mobile number.";
    if (!form.gender) next.gender = "Please select a gender.";
    if (!form.department) next.department = "Choose a department.";
    if (!form.year) next.year = "Choose an academic year.";
    const duplicate = students.some((student) => student.email.toLowerCase() === form.email.toLowerCase() && student.id !== editing);
    if (duplicate) next.email = "This email is already registered.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }
  function saveStudent(event) {
    event.preventDefault();
    if (!validate()) return;
    if (editing) {
      setStudents((current) => current.map((student) => student.id === editing ? { ...student, ...form, name: form.name.trim() } : student));
      setToast("Student details updated successfully.");
    } else {
      const nextNumber = students.reduce((max, item) => Math.max(max, Number(item.id.replace(/\D/g, "")) || 0), 24000) + 1;
      const nextId = `CDS${nextNumber}`;
      setStudents((current) => [{ ...form, name: form.name.trim(), id: nextId, joined: new Date().toISOString().slice(0, 10), status: "Active" }, ...current]);
      setPage(1);
      setToast("New student registered successfully.");
    }
    setModalOpen(false);
  }
  function deleteStudent(student) {
    if (!window.confirm(`Delete ${student.name}'s record? This action cannot be undone.`)) return;
    setStudents((current) => current.filter((item) => item.id !== student.id));
    setSelectedIds((current) => current.filter((id) => id !== student.id));
    setToast("Student record deleted.");
  }
  function exportCsv() {
    const headings = ["Registration ID", "Name", "Email", "Phone", "Gender", "Department", "Year", "Status", "Joined"];
    const rows = filtered.map((s) => [s.id, s.name, s.email, s.phone, s.gender, s.department, s.year, s.status, s.joined]);
    const csv = [headings, ...rows].map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a"); link.href = url; link.download = "campusdesk-students.csv"; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000); setToast("CSV export is ready.");
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand"><div className="brand-mark"><GraduationCap size={22}/></div><span>campus<span className="brand-light">desk</span></span></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav">
          <button className={`nav-link ${activeNav === "Overview" ? "active" : ""}`} onClick={() => {setActiveNav("Overview"); setMobileNav(false);}}><LayoutDashboard size={18}/> Overview</button>
          <button className={`nav-link ${activeNav === "Students" ? "active" : ""}`} onClick={() => {setActiveNav("Students"); setMobileNav(false);}}><Users size={18}/> Students <span className="nav-count">{students.length}</span></button>
          <button className={`nav-link ${activeNav === "Courses" ? "active" : ""}`} onClick={() => {setActiveNav("Courses"); setMobileNav(false);}}><BookOpen size={18}/> Courses</button>
          <button className={`nav-link ${activeNav === "Reports" ? "active" : ""}`} onClick={() => {setActiveNav("Reports"); setMobileNav(false);}}><Activity size={18}/> Reports</button>
        </nav>
        <div className="workspace-label settings-label">PREFERENCES</div>
        <nav className="side-nav">
          <button className={`nav-link ${activeNav === "Settings" ? "active" : ""}`} onClick={() => {setActiveNav("Settings"); setMobileNav(false);}}><Settings size={18}/> Settings</button>
          <button className={`nav-link ${activeNav === "Help centre" ? "active" : ""}`} onClick={() => {setActiveNav("Help centre"); setMobileNav(false);}}><CircleHelp size={18}/> Help centre</button>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><Sparkles size={17}/></div><strong>Make admin simpler.</strong><p>Keep every student record in one organised place.</p><button onClick={() => setToast("You're already using CampusDesk. Welcome!")}>Explore CampusDesk <ArrowUpRight size={14}/></button></div>
          <div className="profile"><div className="profile-avatar">CD</div><div className="profile-info"><strong>CampusDesk</strong><span>Workspace account</span></div><MoreHorizontal size={19} className="muted-icon"/></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle menu"><Menu size={20}/></button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>{activeNav}</strong></div>
          <div className="top-actions"><div className="search-shortcut"><Command size={13}/> <span>K</span></div><button className="icon-button notification" aria-label="Notifications" onClick={() => setToast("You're all caught up.")}><Bell size={19}/><i/></button><div className="top-avatar">CD</div></div>
        </header>

        <div className="content-wrap">
          {activeNav === "Overview" || activeNav === "Students" ? <>
          <section className="welcome-row">
            <div><div className="eyebrow"><span className="eyebrow-dot"/> STUDENT ADMINISTRATION</div><h1>Welcome to CampusDesk <span>✳</span></h1><p className="subheading">Here's what's happening across your campus today.</p></div>
            <button className="primary-button" onClick={openCreate}><Plus size={17}/> Add student</button>
          </section>

          <section className="stats-grid">
            <StatCard title="Total students" value={students.length.toLocaleString("en-IN")} note="Registered records" icon={<Users size={19}/>} tone="violet" />
            <StatCard title="Active students" value={activeCount.toLocaleString("en-IN")} note={`${students.length ? Math.round(activeCount / students.length * 100) : 0}% of all students`} icon={<Activity size={19}/>} tone="green" />
            <StatCard title="Pending review" value={pendingCount.toLocaleString("en-IN")} note="Needs attention" icon={<CalendarDays size={19}/>} tone="amber" />
            <StatCard title="Departments" value={new Set(students.map((s) => s.department)).size.toString().padStart(2, "0")} note="Across your campus" icon={<BookOpen size={19}/>} tone="blue" />
          </section>

          <section className="directory-panel">
            <div className="panel-heading"><div><div className="section-kicker">DIRECTORY</div><h2>Student records <span className="record-count">{students.length}</span></h2><p>Manage your student information and registration details.</p></div><button className="export-button" onClick={exportCsv}><ArrowDownToLine size={16}/> Export CSV</button></div>
            {selectedIds.length > 0 && <div className="selection-bar"><span>{selectedIds.length} selected</span><button onClick={() => { if (window.confirm(`Delete ${selectedIds.length} selected student record(s)?`)) { setStudents((current) => current.filter((s) => !selectedIds.includes(s.id))); setSelectedIds([]); setToast("Selected records deleted."); } }}>Delete selected</button><button onClick={() => setSelectedIds([])}>Clear selection</button></div>}
            <div className="toolbar">
              <div className="search-field"><Search size={17}/><input value={query} onChange={(e) => {setQuery(e.target.value); setPage(1);}} placeholder="Search name, email or ID..." aria-label="Search students"/>{query && <button onClick={() => setQuery("")} aria-label="Clear search"><X size={14}/></button>}</div>
              <div className="filter-wrap"><SlidersHorizontal size={16}/><select value={department} onChange={(e) => {setDepartment(e.target.value); setPage(1);}} aria-label="Filter by department"><option>All departments</option>{departments.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14}/></div>
              <div className="filter-wrap status-filter"><select value={status} onChange={(e) => {setStatus(e.target.value); setPage(1);}} aria-label="Filter by status"><option>All status</option><option>Active</option><option>Pending</option><option>Inactive</option></select><ChevronDown size={14}/></div>
            </div>
            <div className="table-scroll">
              <table>
                <thead><tr><th><input type="checkbox" aria-label="Select all visible students" checked={visibleStudents.length > 0 && visibleStudents.every((s) => selectedIds.includes(s.id))} onChange={(e) => setSelectedIds((current) => e.target.checked ? [...new Set([...current, ...visibleStudents.map((s) => s.id)])] : current.filter((id) => !visibleStudents.some((s) => s.id === id)))}/></th><th>STUDENT</th><th>REGISTRATION ID</th><th>DEPARTMENT</th><th>YEAR</th><th>STATUS</th><th>JOINED</th><th></th></tr></thead>
                <tbody>
                  {visibleStudents.map((student, index) => <tr key={student.id}>
                    <td><input type="checkbox" aria-label={`Select ${student.name}`} checked={selectedIds.includes(student.id)} onChange={(e) => setSelectedIds((current) => e.target.checked ? [...current, student.id] : current.filter((id) => id !== student.id))}/></td>
                    <td><div className="student-cell"><div className={`student-avatar ${colors[index % colors.length]}`}>{initials(student.name)}</div><div><strong>{student.name}</strong><span>{student.email}</span></div></div></td>
                    <td><span className="id-text">{student.id}</span></td><td><span className="department-text">{student.department}</span></td><td>{student.year}</td>
                    <td><span className={`status-pill ${student.status.toLowerCase()}`}><i/>{student.status}</span></td>
                    <td className="date-text">{new Date(`${student.joined}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</td>
                    <td><div className="row-actions"><button title="Edit student" onClick={() => openEdit(student)}><Pencil size={15}/></button><button title="Delete student" onClick={() => deleteStudent(student)}><Trash2 size={15}/></button></div></td>
                  </tr>)}
                  {visibleStudents.length === 0 && <tr><td colSpan="8"><div className="empty-state"><div><Search size={22}/></div><strong>No students found</strong><span>Try changing your search or filters.</span><button onClick={() => {setQuery(""); setDepartment("All departments"); setStatus("All status");}}>Clear filters</button></div></td></tr>}
                </tbody>
              </table>
            </div>
            <div className="table-footer"><span>Showing <strong>{filtered.length ? (safePage - 1) * perPage + 1 : 0}–{Math.min(safePage * perPage, filtered.length)}</strong> of <strong>{filtered.length}</strong> students</span><div className="pagination"><button disabled={safePage === 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page"><ChevronLeft size={16}/></button><span>Page <strong>{safePage}</strong> of {totalPages}</span><button disabled={safePage >= totalPages} onClick={() => setPage((p) => p + 1)} aria-label="Next page"><ChevronRight size={16}/></button></div></div>
          </section>
          <footer className="page-footer"><span>© 2026 CampusDesk</span><span>Thoughtfully organised for better campus management.</span></footer></> : <WorkspacePage page={activeNav} students={students} onNavigate={setActiveNav} onToast={setToast} />}
        </div>
      </main>

      {mobileNav && <button className="scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation"/>}
      {modalOpen && <div className="modal-backdrop" onMouseDown={(e) => {if (e.target === e.currentTarget) setModalOpen(false);}}>
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div className="modal-header"><div><div className="section-kicker">{editing ? "UPDATE RECORD" : "NEW REGISTRATION"}</div><h2 id="modal-title">{editing ? "Edit student details" : "Register a student"}</h2><p>{editing ? "Make changes to this student's information." : "Add the details below to create a student record."}</p></div><button className="close-button" onClick={() => setModalOpen(false)} aria-label="Close"><X size={19}/></button></div>
          <form onSubmit={saveStudent} noValidate>
            <div className="form-grid">
              <Field label="Full name" error={errors.name}><input value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} placeholder="e.g. Ananya Rao" autoFocus/></Field>
              <Field label="Email address" error={errors.email}><input type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} placeholder="name@example.com"/></Field>
              <Field label="Phone number" error={errors.phone}><input value={form.phone} maxLength="10" inputMode="numeric" onChange={(e) => setForm({...form, phone: e.target.value.replace(/\D/g, "")})} placeholder="10-digit mobile number"/></Field>
              <Field label="Gender" error={errors.gender}><select value={form.gender} onChange={(e) => setForm({...form, gender: e.target.value})}><option value="">Select gender</option><option>Female</option><option>Male</option><option>Prefer not to say</option></select></Field>
              <Field label="Department" error={errors.department}><select value={form.department} onChange={(e) => setForm({...form, department: e.target.value})}><option value="">Select department</option>{departments.map((item) => <option key={item}>{item}</option>)}</select></Field>
              <Field label="Academic year" error={errors.year}><select value={form.year} onChange={(e) => setForm({...form, year: e.target.value})}><option value="">Select year</option>{["1st Year", "2nd Year", "3rd Year", "4th Year"].map((item) => <option key={item}>{item}</option>)}</select></Field>
            </div>
            <div className="form-note"><Check size={15}/> Student information is stored locally in this browser.</div>
            <div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setModalOpen(false)}>Cancel</button><button type="submit" className="primary-button">{editing ? "Save changes" : "Create student"} <ArrowUpRight size={16}/></button></div>
          </form>
        </div>
      </div>}
      {toast && <div className="toast"><span><Check size={16}/></span>{toast}</div>}
    </div>
  );
}

function WorkspacePage({ page, students, onNavigate, onToast }) {
  const [setting, setSetting] = useState(localStorage.getItem("campusdesk-compact") === "true");
  const [helpOpen, setHelpOpen] = useState("registration");
  const courses = [
    { code: "CS301", name: "Data Structures & Algorithms", department: "Computer Science", students: students.filter(s => s.department === "Computer Science").length },
    { code: "IT204", name: "Database Management Systems", department: "Information Technology", students: students.filter(s => s.department === "Information Technology").length },
    { code: "EC210", name: "Digital Electronics", department: "Electronics", students: students.filter(s => s.department === "Electronics").length },
    { code: "ME115", name: "Engineering Mechanics", department: "Mechanical", students: students.filter(s => s.department === "Mechanical").length },
  ];
  if (page === "Courses") return <section className="workspace-page"><div className="eyebrow">ACADEMIC DIRECTORY</div><h1>Courses</h1><p className="subheading">Course overview and student enrolment by department.</p><div className="course-grid">{courses.map(c => <article className="course-card" key={c.code}><span>{c.code}</span><h3>{c.name}</h3><p>{c.department}</p><strong>{c.students} <small>registered students</small></strong></article>)}</div><p className="page-hint">Course catalogue is sample data in this prototype. Student counts update when records change.</p></section>;
  if (page === "Reports") {
    const departments = [...new Set(students.map(s => s.department))].sort();
    return <section className="workspace-page"><div className="eyebrow">CAMPUS INSIGHTS</div><h1>Reports</h1><p className="subheading">Live summary calculated from your student records.</p><div className="report-grid"><article><span>Total records</span><strong>{students.length}</strong></article><article><span>Active</span><strong>{students.filter(s=>s.status==="Active").length}</strong></article><article><span>Pending</span><strong>{students.filter(s=>s.status==="Pending").length}</strong></article><article><span>Inactive</span><strong>{students.filter(s=>s.status==="Inactive").length}</strong></article></div><div className="report-panel"><h2>Students by department</h2>{departments.length ? departments.map(d => {const count=students.filter(s=>s.department===d).length;return <div className="bar-row" key={d}><span>{d}</span><div><i style={{width:`${students.length ? count/students.length*100 : 0}%`}}/></div><b>{count}</b></div>}) : <p>No records available yet.</p>}</div><button className="primary-button report-export" onClick={() => {const csv=["Department,Students",...departments.map(d=>`"${d}",${students.filter(s=>s.department===d).length}`)].join("\\n");const url=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));const a=document.createElement("a");a.href=url;a.download="campusdesk-report.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);onToast("Report exported.");}}>Export report <ArrowDownToLine size={15}/></button></section>;
  }
  if (page === "Settings") return <section className="workspace-page"><div className="eyebrow">PREFERENCES</div><h1>Settings</h1><p className="subheading">Manage the prototype's local workspace preferences.</p><div className="settings-panel"><div><strong>Compact table view</strong><p>Reduce row spacing in the student directory.</p></div><input type="checkbox" checked={setting} onChange={e=>{setSetting(e.target.checked);localStorage.setItem("campusdesk-compact",String(e.target.checked));document.body.classList.toggle("compact-view",e.target.checked);onToast(e.target.checked?"Compact view enabled.":"Compact view disabled.");}}/></div><div className="settings-panel"><div><strong>Local data storage</strong><p>Student records are saved in this browser using local storage. Clearing browser data may remove them.</p></div><span className="settings-tag">Enabled</span></div><div className="settings-panel"><div><strong>Reset sample data</strong><p>Replace current records with the original demonstration records.</p></div><button className="cancel-button" onClick={()=>{if(window.confirm("Reset all student records to the original sample data?")){localStorage.removeItem("campusdesk-students");window.location.reload();}}}>Reset data</button></div></section>;
  return <section className="workspace-page"><div className="eyebrow">SUPPORT</div><h1>Help centre</h1><p className="subheading">Quick guidance for using CampusDesk.</p><div className="help-list">{[{id:"registration",title:"How do I register a student?",body:"Open Students or Overview, select Add student, complete all required fields, then choose Create student. The form checks email format, mobile number and duplicate email addresses."},{id:"edit",title:"How do I edit or delete a record?",body:"In the student directory, use the pencil icon to edit a record or the trash icon to delete it. You can also select multiple rows and delete them together."},{id:"search",title:"How do search and filters work?",body:"Search by student name, email address or registration ID. Use the department and status dropdowns to narrow the list. Clear filters to restore all records."},{id:"export",title:"Can I export my records?",body:"Choose Export CSV on the student directory to download the currently filtered student list. Reports also has a department summary export."},{id:"storage",title:"Where is my data stored?",body:"This is a front-end prototype. Data is stored in this browser only; it is not synced to a server or shared between devices."}].map(item=><div className="help-item" key={item.id}><button onClick={()=>setHelpOpen(helpOpen===item.id?"":item.id)}>{item.title}<ChevronDown size={17}/></button>{helpOpen===item.id&&<p>{item.body}</p>}</div>)}</div><button className="primary-button" onClick={()=>onNavigate("Students")}>Go to student records <ArrowUpRight size={15}/></button></section>;
}

function StatCard({ title, value, note, icon, tone }) {
  return <article className="stat-card"><div className="stat-top"><span>{title}</span><div className={`stat-icon ${tone}`}>{icon}</div></div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></article>;
}
function Field({ label, error, children }) {
  return <label className={`form-field ${error ? "has-error" : ""}`}><span>{label}<i>*</i></span>{children}{error && <small>{error}</small>}</label>;
}

export default App;