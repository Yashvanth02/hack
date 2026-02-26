// =================== STATE ===================
let currentRole = 'user';
let currentTheme = 'light';
let activeFilter = 'all';
let currentInternId = null;

// =================== LOCAL STORAGE HELPERS ===================
const storage = {
  get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
  remove: (k) => localStorage.removeItem(k)
};

// =================== SEED DATA ===================
function seedData() {
  if (!storage.get('users')) {
    storage.set('users', [
      { id: 'admin', email: 'admin@interntrackai.com', password: 'admin123', role: 'admin', name: 'Admin' }
    ]);
  }
  if (!storage.get('internships')) {
    storage.set('internships', [
      {
        id: 'int1', company: 'Google India', role: 'Software Engineer Intern',
        description: 'Work on cutting-edge projects in Search, Maps, or Cloud. Collaborate with world-class engineers to build solutions that impact millions of users. Responsibilities include designing, coding, testing, and deployment of features.',
        stipend: '₹80,000/month', duration: '3 months', workType: 'full-time',
        locationType: 'onsite', location: 'Bengaluru, Karnataka',
        skills: ['Python', 'Algorithms', 'Data Structures'], deadline: '2025-03-30',
        logo: '', womenOnly: false, postedAt: new Date().toISOString()
      },
      {
        id: 'int2', company: 'Microsoft', role: 'Product Intern',
        description: 'Join Microsoft\'s product team to define features for Azure or Office 365. Work on roadmaps, customer research, and cross-functional collaboration to build best-in-class software products.',
        stipend: '₹70,000/month', duration: '2 months', workType: 'full-time',
        locationType: 'remote', location: '',
        skills: ['Product Management', 'SQL', 'Excel'], deadline: '2025-04-15',
        logo: '', womenOnly: false, postedAt: new Date().toISOString()
      },
      {
        id: 'int3', company: 'Nykaa', role: 'Frontend Developer Intern',
        description: 'Help build the next generation of Nykaa\'s e-commerce platform. Work with React, TypeScript and collaborate with designers on pixel-perfect UI. A great opportunity for women in tech.',
        stipend: '₹25,000/month', duration: '3 months', workType: 'full-time',
        locationType: 'hybrid', location: 'Mumbai, Maharashtra',
        skills: ['React', 'TypeScript', 'CSS'], deadline: '2025-04-01',
        logo: '', womenOnly: true, postedAt: new Date().toISOString()
      },
      {
        id: 'int4', company: 'Swiggy', role: 'Data Analyst Intern',
        description: 'Analyze large datasets to drive business insights. Work with the analytics team to create dashboards, run A/B tests, and present findings to stakeholders.',
        stipend: '₹30,000/month', duration: '2 months', workType: 'part-time',
        locationType: 'remote', location: '',
        skills: ['Python', 'SQL', 'Tableau'], deadline: '2025-03-20',
        logo: '', womenOnly: false, postedAt: new Date().toISOString()
      },
      {
        id: 'int5', company: 'WiproNext', role: 'UX Research Intern',
        description: 'Conduct user interviews, usability tests, and synthesize research findings. Collaborate with designers and product managers to shape user-centered products. Women encouraged to apply.',
        stipend: '₹20,000/month', duration: '6 months', workType: 'full-time',
        locationType: 'onsite', location: 'Hyderabad, Telangana',
        skills: ['Research', 'Figma', 'Communication'], deadline: '2025-05-01',
        logo: '', womenOnly: true, postedAt: new Date().toISOString()
      },
      {
        id: 'int6', company: 'Razorpay', role: 'Backend Engineer Intern',
        description: 'Build scalable payment infrastructure handling millions of transactions daily. Work with Go, Kafka, and PostgreSQL in a high-performance distributed environment.',
        stipend: '₹50,000/month', duration: '3 months', workType: 'full-time',
        locationType: 'onsite', location: 'Bengaluru, Karnataka',
        skills: ['Go', 'Distributed Systems', 'PostgreSQL'], deadline: '2025-04-10',
        logo: '', womenOnly: false, postedAt: new Date().toISOString()
      }
    ]);
  }
  if (!storage.get('applications')) storage.set('applications', []);
  if (!storage.get('queries')) storage.set('queries', []);
}

// =================== AUTH ===================
function selectRole(role, btn) {
  currentRole = role;
  document.querySelectorAll('.role-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function showAuthTab(tab) {
  document.querySelectorAll('.auth-tab').forEach((t, i) => t.classList.toggle('active', (i === 0 && tab === 'login') || (i === 1 && tab === 'register')));
  document.getElementById('login-form').classList.toggle('active', tab === 'login');
  document.getElementById('register-form').classList.toggle('active', tab === 'register');
}

function handleLogin() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  if (!email || !password) { showToast('Please fill in all fields.', 'error'); return; }

  const users = storage.get('users') || [];
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) { showToast('Invalid email or password.', 'error'); return; }
  if (currentRole === 'admin' && user.role !== 'admin') { showToast('Not authorized as admin.', 'error'); return; }
  if (currentRole === 'user' && user.role === 'admin') { showToast('Please use Admin login.', 'error'); return; }

  storage.set('currentUser', user);
  if (user.role === 'admin') {
    launchAdmin();
  } else {
    launchUser(user);
  }
}

function handleRegister() {
  const name = document.getElementById('reg-name').value.trim();
  const mobile = document.getElementById('reg-mobile').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  if (!name || !email || !password || !mobile) { showToast('Please fill required fields.', 'error'); return; }

  const users = storage.get('users') || [];
  if (users.find(u => u.email === email)) { showToast('Email already registered.', 'error'); return; }

  const newUser = {
    id: 'u_' + Date.now(), email, password, name, mobile, role: 'user',
    institute: document.getElementById('reg-institute').value.trim(),
    dept: document.getElementById('reg-dept').value.trim(),
    year: document.getElementById('reg-year').value,
    profession: document.getElementById('reg-profession').value.trim(),
    about: '', skills: [], education: [], experience: [], projects: []
  };
  users.push(newUser);
  storage.set('users', users);
  storage.set('currentUser', newUser);
  showToast('Account created! Welcome to InternTrackAI.', 'success');
  launchUser(newUser);
}

function logout() {
  storage.remove('currentUser');
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('auth-container').classList.add('active');
  showToast('Logged out successfully.');
}

// =================== LAUNCH PORTALS ===================
function launchUser(user) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('user-portal').classList.add('active');
  loadUserProfile();
  loadInternships();
  loadAIMatches();
  updateAdminStats();
  showToast(`Welcome back, ${user.name}!`, 'success');
}

function launchAdmin() {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('admin-portal').classList.add('active');
  updateAdminStats();
  loadAdminApplications();
  loadAdminQueries();
  showToast('Welcome, Admin!', 'success');
}

// =================== USER NAVIGATION ===================
function showUserPage(page, linkEl) {
  document.querySelectorAll('.user-page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('#user-portal .nav-link').forEach(l => l.classList.remove('active'));
  document.getElementById('user-' + page).classList.add('active');
  if (linkEl) linkEl.classList.add('active');
  if (page === 'find-intern') { loadInternships(); loadAIMatches(); }
  if (page === 'profile') loadUserProfile();
  if (page === 'contact') prefillContact();
}

function showAdminPage(page, linkEl) {
  document.querySelectorAll('.admin-page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('#admin-portal .nav-link').forEach(l => l.classList.remove('active'));
  document.getElementById('admin-' + page).classList.add('active');
  if (linkEl) linkEl.classList.add('active');
  if (page === 'applications') loadAdminApplications();
  if (page === 'queries') loadAdminQueries();
  if (page === 'dashboard') updateAdminStats();
}

// =================== THEME ===================
function toggleTheme() {
  const toggle = document.getElementById('theme-toggle');
  currentTheme = currentTheme === 'light' ? 'pink' : 'light';
  document.body.className = currentTheme + '-theme';
  toggle.classList.toggle('active', currentTheme === 'pink');
  storage.set('theme', currentTheme);
  loadInternships();
  loadAIMatches();
}

// =================== PROFILE ===================
function loadUserProfile() {
  const user = storage.get('currentUser');
  if (!user) return;
  document.getElementById('profile-display-name').textContent = user.name || 'Your Name';
  document.getElementById('profile-display-headline').textContent =
    [user.profession, user.dept, user.year, user.institute].filter(Boolean).join(' · ') || 'Complete your profile';
  document.getElementById('profile-avatar-initials').textContent = (user.name || '?')[0].toUpperCase();
  document.getElementById('profile-about-text').textContent = user.about || 'Add a brief description about yourself.';
  document.getElementById('profile-about-text').classList.toggle('muted-p', !user.about);
  document.getElementById('cinfo-email').textContent = user.email || '—';
  document.getElementById('cinfo-mobile').textContent = user.mobile || '—';
  document.getElementById('cinfo-institute').textContent = user.institute || '—';

  // Tags
  const tagsEl = document.getElementById('profile-tags');
  tagsEl.innerHTML = '';
  if (user.dept) tagsEl.innerHTML += `<span class="tag blue">${user.dept}</span>`;
  if (user.year) tagsEl.innerHTML += `<span class="tag green">${user.year}</span>`;
  if (user.profession) tagsEl.innerHTML += `<span class="tag">${user.profession}</span>`;

  // Resume
  if (user.resumeName) {
    document.getElementById('resume-upload-area').style.display = 'none';
    document.getElementById('resume-uploaded-row').style.display = 'flex';
    document.getElementById('resume-fn').textContent = user.resumeName;
  } else {
    document.getElementById('resume-upload-area').style.display = 'flex';
    document.getElementById('resume-uploaded-row').style.display = 'none';
  }

  renderEducation(user.education || []);
  renderExperience(user.experience || []);
  renderProjects(user.projects || []);
  renderSkills(user.skills || []);
}

function openEditProfile() {
  const user = storage.get('currentUser');
  if (!user) return;
  document.getElementById('edit-name').value = user.name || '';
  document.getElementById('edit-mobile').value = user.mobile || '';
  document.getElementById('edit-about').value = user.about || '';
  document.getElementById('edit-profession').value = user.profession || '';
  document.getElementById('edit-dept').value = user.dept || '';
  document.getElementById('edit-institute').value = user.institute || '';
  document.getElementById('edit-year').value = user.year || '';
  openModal('edit-profile-modal');
}

function saveProfile() {
  const user = storage.get('currentUser');
  if (!user) return;
  user.name = document.getElementById('edit-name').value.trim();
  user.mobile = document.getElementById('edit-mobile').value.trim();
  user.about = document.getElementById('edit-about').value.trim();
  user.profession = document.getElementById('edit-profession').value.trim();
  user.dept = document.getElementById('edit-dept').value.trim();
  user.institute = document.getElementById('edit-institute').value.trim();
  user.year = document.getElementById('edit-year').value.trim();
  storage.set('currentUser', user);
  // Update in users list
  const users = storage.get('users') || [];
  const idx = users.findIndex(u => u.id === user.id);
  if (idx !== -1) { users[idx] = user; storage.set('users', users); }
  closeAllModals();
  loadUserProfile();
  showToast('Profile updated!', 'success');
}

function handleResumeUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const user = storage.get('currentUser');
  user.resumeName = file.name;
  // In a real app, we'd upload. Here we store the name.
  storage.set('currentUser', user);
  const users = storage.get('users') || [];
  const idx = users.findIndex(u => u.id === user.id);
  if (idx !== -1) { users[idx] = user; storage.set('users', users); }
  document.getElementById('resume-upload-area').style.display = 'none';
  document.getElementById('resume-uploaded-row').style.display = 'flex';
  document.getElementById('resume-fn').textContent = file.name;
  showToast('Resume uploaded!', 'success');
}

function removeResume() {
  const user = storage.get('currentUser');
  delete user.resumeName;
  storage.set('currentUser', user);
  const users = storage.get('users') || [];
  const idx = users.findIndex(u => u.id === user.id);
  if (idx !== -1) { users[idx] = user; storage.set('users', users); }
  document.getElementById('resume-upload-area').style.display = 'flex';
  document.getElementById('resume-uploaded-row').style.display = 'none';
  showToast('Resume removed.');
}

// Education
function renderEducation(list) {
  const el = document.getElementById('education-list');
  if (!list.length) { el.innerHTML = '<p class="muted-p">Add your educational background.</p>'; return; }
  el.innerHTML = list.map((e, i) => `
    <div class="timeline-item">
      <div class="ti-header">
        <div class="ti-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg></div>
        <div class="ti-main">
          <div class="ti-title">${e.degree}</div>
          <div class="ti-sub">${e.institution}</div>
          <div class="ti-date">${e.start} – ${e.end} ${e.grade ? '· ' + e.grade : ''}</div>
        </div>
        <button class="icon-btn" onclick="removeEducation(${i})"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
      </div>
    </div>`).join('');
}

function saveEducation() {
  const user = storage.get('currentUser');
  const edu = {
    institution: document.getElementById('edu-institution').value.trim(),
    degree: document.getElementById('edu-degree').value.trim(),
    start: document.getElementById('edu-start').value.trim(),
    end: document.getElementById('edu-end').value.trim(),
    grade: document.getElementById('edu-grade').value.trim()
  };
  if (!edu.institution || !edu.degree) { showToast('Please fill required fields.', 'error'); return; }
  user.education = [...(user.education || []), edu];
  storage.set('currentUser', user);
  updateUserInList(user);
  closeAllModals();
  renderEducation(user.education);
  showToast('Education added!', 'success');
  ['edu-institution','edu-degree','edu-start','edu-end','edu-grade'].forEach(id => document.getElementById(id).value = '');
}

function removeEducation(idx) {
  const user = storage.get('currentUser');
  user.education.splice(idx, 1);
  storage.set('currentUser', user);
  updateUserInList(user);
  renderEducation(user.education);
}

// Experience
function renderExperience(list) {
  const el = document.getElementById('experience-list');
  if (!list.length) { el.innerHTML = '<p class="muted-p">Add your work experience.</p>'; return; }
  el.innerHTML = list.map((e, i) => `
    <div class="timeline-item">
      <div class="ti-header">
        <div class="ti-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg></div>
        <div class="ti-main">
          <div class="ti-title">${e.role}</div>
          <div class="ti-sub">${e.company}</div>
          <div class="ti-date">${e.start} – ${e.end}</div>
          ${e.description ? `<div class="ti-desc">${e.description}</div>` : ''}
        </div>
        <button class="icon-btn" onclick="removeExperience(${i})"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
      </div>
    </div>`).join('');
}

function saveExperience() {
  const user = storage.get('currentUser');
  const exp = {
    company: document.getElementById('exp-company').value.trim(),
    role: document.getElementById('exp-role').value.trim(),
    start: document.getElementById('exp-start').value.trim(),
    end: document.getElementById('exp-end').value.trim(),
    description: document.getElementById('exp-description').value.trim()
  };
  if (!exp.company || !exp.role) { showToast('Please fill required fields.', 'error'); return; }
  user.experience = [...(user.experience || []), exp];
  storage.set('currentUser', user);
  updateUserInList(user);
  closeAllModals();
  renderExperience(user.experience);
  showToast('Experience added!', 'success');
}

function removeExperience(idx) {
  const user = storage.get('currentUser');
  user.experience.splice(idx, 1);
  storage.set('currentUser', user);
  updateUserInList(user);
  renderExperience(user.experience);
}

// Projects
function renderProjects(list) {
  const el = document.getElementById('projects-list');
  if (!list.length) { el.innerHTML = '<p class="muted-p">Showcase your projects.</p>'; return; }
  el.innerHTML = list.map((p, i) => `
    <div class="timeline-item">
      <div class="ti-header">
        <div class="ti-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></div>
        <div class="ti-main">
          <div class="ti-title">${p.name} ${p.url ? `<a href="${p.url}" target="_blank" style="color:var(--accent);font-size:0.78rem;margin-left:6px;">View →</a>` : ''}</div>
          <div class="ti-sub">${p.tech}</div>
          ${p.description ? `<div class="ti-desc">${p.description}</div>` : ''}
        </div>
        <button class="icon-btn" onclick="removeProject(${i})"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
      </div>
    </div>`).join('');
}

function saveProject() {
  const user = storage.get('currentUser');
  const proj = {
    name: document.getElementById('proj-name').value.trim(),
    tech: document.getElementById('proj-tech').value.trim(),
    description: document.getElementById('proj-description').value.trim(),
    url: document.getElementById('proj-url').value.trim()
  };
  if (!proj.name) { showToast('Please enter project name.', 'error'); return; }
  user.projects = [...(user.projects || []), proj];
  storage.set('currentUser', user);
  updateUserInList(user);
  closeAllModals();
  renderProjects(user.projects);
  showToast('Project added!', 'success');
}

function removeProject(idx) {
  const user = storage.get('currentUser');
  user.projects.splice(idx, 1);
  storage.set('currentUser', user);
  updateUserInList(user);
  renderProjects(user.projects);
}

// Skills
function renderSkills(list) {
  const el = document.getElementById('skills-list');
  if (!list.length) { el.innerHTML = '<p class="muted-p">Add your skills.</p>'; return; }
  el.innerHTML = list.map((s, i) => `
    <span class="skill-tag">${s}
      <button onclick="removeSkill(${i})"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
    </span>`).join('');
}

function saveSkill() {
  const user = storage.get('currentUser');
  const skill = document.getElementById('skill-name').value.trim();
  if (!skill) { showToast('Please enter a skill.', 'error'); return; }
  user.skills = [...(user.skills || []), skill];
  storage.set('currentUser', user);
  updateUserInList(user);
  closeAllModals();
  renderSkills(user.skills);
  showToast('Skill added!', 'success');
  document.getElementById('skill-name').value = '';
}

function removeSkill(idx) {
  const user = storage.get('currentUser');
  user.skills.splice(idx, 1);
  storage.set('currentUser', user);
  updateUserInList(user);
  renderSkills(user.skills);
}

function updateUserInList(user) {
  const users = storage.get('users') || [];
  const idx = users.findIndex(u => u.id === user.id);
  if (idx !== -1) { users[idx] = user; storage.set('users', users); }
}

// =================== INTERNSHIPS ===================
function loadInternships() {
  const grid = document.getElementById('internships-grid');
  if (!grid) return;
  const allInternships = storage.get('internships') || [];
  const isPink = currentTheme === 'pink';
  
  let filtered = isPink
    ? allInternships.filter(i => i.womenOnly)
    : allInternships;

  if (activeFilter !== 'all') {
    filtered = filtered.filter(i =>
      i.locationType === activeFilter ||
      i.workType === activeFilter
    );
  }

  const searchTerm = (document.getElementById('intern-search')?.value || '').toLowerCase();
  if (searchTerm) {
    filtered = filtered.filter(i =>
      i.role.toLowerCase().includes(searchTerm) ||
      i.company.toLowerCase().includes(searchTerm) ||
      (i.skills || []).some(s => s.toLowerCase().includes(searchTerm))
    );
  }

  const user = storage.get('currentUser');
  const userSkills = (user?.skills || []).map(s => s.toLowerCase());
  const hasProfile = userSkills.length > 0 || user?.dept || user?.profession;

  // AI reco strip
  const strip = document.getElementById('ai-reco-strip');
  const recoText = document.getElementById('ai-reco-text');
  if (strip && recoText) {
    if (!hasProfile) {
      recoText.textContent = 'Complete your profile to unlock AI-powered recommendations!';
    } else {
      const matchCount = filtered.filter(i => getMatchScore(i, user) > 50).length;
      recoText.textContent = matchCount > 0
        ? `AI found ${matchCount} internship${matchCount > 1 ? 's' : ''} that match your profile!`
        : 'Update your skills to get better AI matches.';
    }
  }

  if (!filtered.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px 0;color:var(--text3)">
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="display:block;margin:0 auto 12px"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      No internships found. Try adjusting your filters.
    </div>`;
    return;
  }

  grid.innerHTML = filtered.map(intern => {
    const score = hasProfile ? getMatchScore(intern, user) : 0;
    const logoInitial = intern.company.charAt(0);
    const logoHTML = intern.logo
      ? `<img src="${intern.logo}" alt="${intern.company}" onerror="this.parentNode.textContent='${logoInitial}'">`
      : logoInitial;

    return `
    <div class="intern-card" onclick="viewInternDetail('${intern.id}')">
      ${intern.womenOnly ? '<span class="women-only-badge">Women Only</span>' : ''}
      <div class="ic-header">
        <div class="ic-logo">${logoHTML}</div>
        <div>
          <div class="ic-company">${intern.company}</div>
          <div class="ic-role">${intern.role}</div>
        </div>
      </div>
      <p class="ic-desc">${intern.description}</p>
      <div class="ic-tags">
        <span class="tag ${intern.locationType === 'remote' ? 'green' : intern.locationType === 'onsite' ? 'blue' : 'orange'}">${capitalize(intern.locationType)}</span>
        <span class="tag">${capitalize(intern.workType)}</span>
        ${intern.location ? `<span class="tag"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg> ${intern.location}</span>` : ''}
        ${score > 50 ? `<span class="ai-match-badge">AI Match ${score}%</span>` : ''}
      </div>
      <div class="ic-footer">
        <span class="ic-stipend">${intern.stipend}</span>
        ${intern.deadline ? `<span class="ic-deadline">Deadline: ${formatDate(intern.deadline)}</span>` : ''}
      </div>
    </div>`;
  }).join('');
}

function getMatchScore(intern, user) {
  if (!user) return 0;
  let score = 0;
  const userSkills = (user.skills || []).map(s => s.toLowerCase());
  const internSkills = (intern.skills || []).map(s => s.toLowerCase());
  const internText = (intern.role + ' ' + intern.description + ' ' + internSkills.join(' ')).toLowerCase();

  internSkills.forEach(s => { if (userSkills.includes(s)) score += 25; });
  userSkills.forEach(s => { if (internText.includes(s)) score += 10; });
  if (user.dept && internText.includes(user.dept.toLowerCase())) score += 15;
  if (user.profession && internText.includes(user.profession.toLowerCase())) score += 15;

  return Math.min(99, score);
}

function filterInternships() { loadInternships(); }

function setFilter(f, btn) {
  activeFilter = f;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  loadInternships();
}

// =================== INTERN DETAIL ===================
function viewInternDetail(id) {
  const internships = storage.get('internships') || [];
  const intern = internships.find(i => i.id === id);
  if (!intern) return;
  currentInternId = id;

  const user = storage.get('currentUser');
  const logoInitial = intern.company.charAt(0);
  const logoHTML = intern.logo
    ? `<img src="${intern.logo}" alt="${intern.company}" onerror="this.parentNode.textContent='${logoInitial}'">`
    : logoInitial;

  document.getElementById('intern-detail-content').innerHTML = `
    <div class="intern-detail-wrap">
      <div class="intern-detail-header">
        <div class="idh-logo">${logoHTML}</div>
        <div class="idh-info">
          <div class="idh-company">${intern.company}</div>
          <div class="idh-role">${intern.role}</div>
          <div class="idh-tags">
            <span class="tag ${intern.locationType === 'remote' ? 'green' : intern.locationType === 'onsite' ? 'blue' : 'orange'}">${capitalize(intern.locationType)}</span>
            <span class="tag">${capitalize(intern.workType)}</span>
            ${intern.location ? `<span class="tag">${intern.location}</span>` : ''}
            ${intern.womenOnly ? `<span class="tag pink">Women Only</span>` : ''}
            ${intern.duration ? `<span class="tag">${intern.duration}</span>` : ''}
          </div>
        </div>
      </div>
      <div class="intern-detail-grid">
        <div>
          <div class="id-desc-card" style="margin-bottom:20px">
            <h3>About this Role</h3>
            <p>${intern.description}</p>
          </div>
          ${intern.skills && intern.skills.length ? `
          <div class="id-desc-card">
            <h3>Required Skills</h3>
            <div class="skills-wrap" style="margin-top:8px">${intern.skills.map(s => `<span class="skill-tag">${s}</span>`).join('')}</div>
          </div>` : ''}
        </div>
        <div class="id-apply-card">
          <h3>Application Details</h3>
          <div class="apply-info-list">
            <div class="apply-info-row"><span>Stipend</span><span>${intern.stipend || 'Unpaid'}</span></div>
            <div class="apply-info-row"><span>Duration</span><span>${intern.duration || 'N/A'}</span></div>
            <div class="apply-info-row"><span>Work Type</span><span>${capitalize(intern.workType)}</span></div>
            <div class="apply-info-row"><span>Location Type</span><span>${capitalize(intern.locationType)}</span></div>
            ${intern.location ? `<div class="apply-info-row"><span>Location</span><span>${intern.location}</span></div>` : ''}
            ${intern.deadline ? `<div class="apply-info-row"><span>Deadline</span><span>${formatDate(intern.deadline)}</span></div>` : ''}
          </div>
          <button class="btn-primary full-width large" onclick="applyToInternship('${intern.id}')">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            Apply Now
          </button>
          <p class="apply-caption">Your profile details and resume will be auto-submitted. ${user?.resumeName ? `Resume: ${user.resumeName}` : 'Upload a resume to your profile for best results.'}</p>
        </div>
      </div>
    </div>`;

  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('intern-detail-page').classList.add('active');
}

function backToFindIntern() {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('user-portal').classList.add('active');
  showUserPage('find-intern', document.querySelector('[data-page=find-intern]'));
}

function applyToInternship(internId) {
  const user = storage.get('currentUser');
  if (!user) { showToast('Please log in first.', 'error'); return; }

  const applications = storage.get('applications') || [];
  const alreadyApplied = applications.find(a => a.internId === internId && a.userId === user.id);
  if (alreadyApplied) {
    showSuccessPopup('Already Applied', 'You have already submitted an application for this internship. We will update you on its status.');
    return;
  }

  const internships = storage.get('internships') || [];
  const intern = internships.find(i => i.id === internId);

  const app = {
    id: 'app_' + Date.now(),
    internId, userId: user.id,
    userName: user.name, userEmail: user.email,
    userMobile: user.mobile, userInstitute: user.institute,
    resumeName: user.resumeName || null,
    role: intern?.role, company: intern?.company,
    status: 'Under Review', appliedAt: new Date().toISOString(),
    updates: []
  };
  applications.push(app);
  storage.set('applications', applications);
  showSuccessPopup('Application Submitted!', `Your application for ${intern?.role} at ${intern?.company} has been submitted. We'll keep you updated.`);
}

// =================== AI MATCHES HOME ===================
function loadAIMatches() {
  const el = document.getElementById('ai-matches-home');
  if (!el) return;
  const user = storage.get('currentUser');
  const internships = storage.get('internships') || [];
  const isPink = currentTheme === 'pink';
  const available = isPink ? internships.filter(i => i.womenOnly) : internships;

  if (!user || !user.skills?.length) {
    el.innerHTML = '<p style="font-size:0.85rem;color:var(--text3);text-align:center;padding:16px 0">Complete your profile to see AI matches.</p>';
    return;
  }

  const scored = available
    .map(i => ({ ...i, score: getMatchScore(i, user) }))
    .filter(i => i.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  if (!scored.length) {
    el.innerHTML = '<p style="font-size:0.85rem;color:var(--text3);text-align:center;padding:16px 0">No matches yet. Add more skills to your profile!</p>';
    return;
  }

  el.innerHTML = scored.map(i => `
    <div class="ai-match-item" onclick="viewInternDetail('${i.id}')" style="cursor:pointer">
      <div class="ai-match-info">
        <p>${i.role}</p>
        <span>${i.company}</span>
      </div>
      <span class="ai-match-score">${i.score}%</span>
    </div>`).join('');
}

// =================== CONTACT ===================
function prefillContact() {
  const user = storage.get('currentUser');
  if (!user) return;
  if (!document.getElementById('query-name').value) document.getElementById('query-name').value = user.name || '';
  if (!document.getElementById('query-email').value) document.getElementById('query-email').value = user.email || '';
}

function submitQuery() {
  const name = document.getElementById('query-name').value.trim();
  const email = document.getElementById('query-email').value.trim();
  const subject = document.getElementById('query-subject').value.trim();
  const message = document.getElementById('query-message').value.trim();
  if (!name || !email || !subject || !message) { showToast('Please fill all fields.', 'error'); return; }

  const user = storage.get('currentUser');
  const queries = storage.get('queries') || [];
  queries.push({
    id: 'q_' + Date.now(),
    name, email, subject, message,
    userId: user?.id, status: 'open',
    submittedAt: new Date().toISOString(), response: null
  });
  storage.set('queries', queries);
  ['query-name','query-email','query-subject','query-message'].forEach(id => document.getElementById(id).value = '');
  showSuccessPopup('Query Submitted!', 'Your query has been submitted. Our team will get back to you within 24 hours.');
}

// =================== ADMIN ===================
function updateAdminStats() {
  const internships = storage.get('internships') || [];
  const users = (storage.get('users') || []).filter(u => u.role !== 'admin');
  const applications = storage.get('applications') || [];
  const queries = (storage.get('queries') || []).filter(q => q.status === 'open');

  const si = document.getElementById('stat-internships');
  const su = document.getElementById('stat-users');
  const sa = document.getElementById('stat-applications');
  const sq = document.getElementById('stat-queries');
  if (si) si.textContent = internships.length;
  if (su) su.textContent = users.length;
  if (sa) sa.textContent = applications.length;
  if (sq) sq.textContent = queries.length;

  // Recent
  const ral = document.getElementById('recent-app-list');
  const rql = document.getElementById('recent-qry-list');
  if (ral) {
    const recent = applications.slice(-4).reverse();
    ral.innerHTML = recent.length ? recent.map(a => `
      <div class="recent-item">
        <strong>${a.userName}</strong>
        <span>${a.role} at ${a.company} · ${timeAgo(a.appliedAt)}</span>
      </div>`).join('') : '<p class="muted-p">No applications yet.</p>';
  }
  if (rql) {
    const recent = (storage.get('queries') || []).slice(-4).reverse();
    rql.innerHTML = recent.length ? recent.map(q => `
      <div class="recent-item">
        <strong>${q.name}</strong>
        <span>${q.subject} · ${timeAgo(q.submittedAt)}</span>
      </div>`).join('') : '<p class="muted-p">No queries yet.</p>';
  }
}

function postInternship() {
  const company = document.getElementById('post-company').value.trim();
  const role = document.getElementById('post-role').value.trim();
  const description = document.getElementById('post-description').value.trim();
  if (!company || !role || !description) { showToast('Please fill required fields.', 'error'); return; }

  const intern = {
    id: 'int_' + Date.now(), company, role, description,
    stipend: document.getElementById('post-stipend').value.trim(),
    duration: document.getElementById('post-duration').value.trim(),
    workType: document.getElementById('post-worktype').value,
    locationType: document.getElementById('post-locationtype').value,
    location: document.getElementById('post-location').value.trim(),
    skills: document.getElementById('post-skills').value.split(',').map(s => s.trim()).filter(Boolean),
    deadline: document.getElementById('post-deadline').value,
    logo: document.getElementById('post-logo').value.trim(),
    womenOnly: document.getElementById('post-women-only').checked,
    postedAt: new Date().toISOString()
  };

  const internships = storage.get('internships') || [];
  internships.push(intern);
  storage.set('internships', internships);

  // Reset form
  ['post-company','post-role','post-description','post-stipend','post-duration','post-location','post-skills','post-deadline','post-logo'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('post-women-only').checked = false;
  updateAdminStats();
  showToast(`Internship "${role}" posted at ${company}!`, 'success');
}

function loadAdminApplications() {
  const el = document.getElementById('admin-app-list');
  if (!el) return;
  const apps = storage.get('applications') || [];
  if (!apps.length) { el.innerHTML = '<p class="muted-p">No applications received yet.</p>'; return; }
  el.innerHTML = apps.reverse().map(a => `
    <div class="application-card">
      <div class="app-info">
        <div class="app-name">${a.userName}</div>
        <div class="app-meta">${a.role} at ${a.company} · ${a.userEmail} · ${a.userMobile || 'N/A'} · ${timeAgo(a.appliedAt)}</div>
        ${a.resumeName ? `<div class="app-meta" style="color:var(--accent)"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg> ${a.resumeName}</div>` : ''}
        ${a.updates?.length ? `<div class="app-meta" style="margin-top:4px">Last update: ${a.updates[a.updates.length-1].status}</div>` : ''}
      </div>
      <span class="app-status ${getStatusClass(a.status)}">${a.status}</span>
      <button class="btn-outline small" onclick="openSendUpdate('${a.id}')">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
        Send Update
      </button>
    </div>`).join('');
}

function openSendUpdate(appId) {
  document.getElementById('update-app-id').value = appId;
  document.getElementById('update-message').value = '';
  openModal('send-update-modal');
}

function sendUpdate() {
  const appId = document.getElementById('update-app-id').value;
  const status = document.getElementById('update-status').value;
  const message = document.getElementById('update-message').value.trim();
  const apps = storage.get('applications') || [];
  const idx = apps.findIndex(a => a.id === appId);
  if (idx === -1) return;
  apps[idx].status = status;
  apps[idx].updates = [...(apps[idx].updates || []), { status, message, sentAt: new Date().toISOString() }];
  storage.set('applications', apps);
  closeAllModals();
  loadAdminApplications();
  showToast(`Update sent: ${status}`, 'success');
}

function loadAdminQueries() {
  const el = document.getElementById('admin-qry-list');
  if (!el) return;
  const queries = storage.get('queries') || [];
  if (!queries.length) { el.innerHTML = '<p class="muted-p">No queries received yet.</p>'; return; }
  el.innerHTML = queries.reverse().map(q => `
    <div class="query-card">
      <div class="query-card-header">
        <h4>${q.subject}</h4>
        <div style="display:flex;align-items:center;gap:8px">
          ${q.status === 'responded' ? '<span class="responded-tag">Responded</span>' : ''}
          <span class="query-card-meta">${timeAgo(q.submittedAt)}</span>
        </div>
      </div>
      <div class="query-card-meta" style="margin-bottom:8px">${q.name} · ${q.email}</div>
      <p>${q.message}</p>
      ${q.response ? `<div style="margin-top:12px;padding:12px;background:var(--accent-light);border-radius:8px;font-size:0.85rem;color:var(--text2)"><strong style="color:var(--accent);display:block;margin-bottom:4px">Your Response:</strong>${q.response}</div>` : ''}
      <div style="margin-top:12px">
        <button class="btn-outline small" onclick="openRespondQuery('${q.id}')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          ${q.response ? 'Update Response' : 'Respond'}
        </button>
      </div>
    </div>`).join('');
}

function openRespondQuery(qId) {
  const queries = storage.get('queries') || [];
  const q = queries.find(q => q.id === qId);
  if (!q) return;
  document.getElementById('respond-query-id').value = qId;
  document.getElementById('query-response').value = q.response || '';
  document.getElementById('query-detail-view').innerHTML = `
    <strong>From ${q.name} (${q.email}):</strong>
    <p>${q.message}</p>`;
  openModal('respond-query-modal');
}

function sendQueryResponse() {
  const qId = document.getElementById('respond-query-id').value;
  const response = document.getElementById('query-response').value.trim();
  if (!response) { showToast('Please enter a response.', 'error'); return; }
  const queries = storage.get('queries') || [];
  const idx = queries.findIndex(q => q.id === qId);
  if (idx === -1) return;
  queries[idx].response = response;
  queries[idx].status = 'responded';
  storage.set('queries', queries);
  closeAllModals();
  loadAdminQueries();
  updateAdminStats();
  showToast('Response sent!', 'success');
}

// =================== MODALS ===================
function openModal(id) {
  document.getElementById('modal-overlay').classList.add('active');
  document.getElementById(id).classList.add('active');
}

function closeAllModals() {
  document.getElementById('modal-overlay').classList.remove('active');
  document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
}

// =================== SUCCESS POPUP ===================
function showSuccessPopup(title, message) {
  document.getElementById('success-title').textContent = title;
  document.getElementById('success-message').textContent = message;
  document.getElementById('success-popup').style.display = 'flex';
}

function closeSuccessPopup() {
  document.getElementById('success-popup').style.display = 'none';
}

function goHomeAfterSuccess() {
  closeSuccessPopup();
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('user-portal').classList.add('active');
  showUserPage('home', document.querySelector('[data-page=home]'));
}

// =================== TOAST ===================
function showToast(msg, type = 'default') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = `toast ${type === 'success' ? 'success-toast' : type === 'error' ? 'error-toast' : ''}`;
  toast.textContent = msg;
  document.body.appendChild(toast);
  requestAnimationFrame(() => { requestAnimationFrame(() => { toast.classList.add('show'); }); });
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 3000);
}

// =================== UTILS ===================
function capitalize(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1).replace('-', ' ') : ''; }

function formatDate(d) {
  if (!d) return '';
  try { return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); }
  catch { return d; }
}

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function getStatusClass(status) {
  const map = { 'Under Review': 'status-review', 'Shortlisted': 'status-shortlisted', 'Interview Scheduled': 'status-interview', 'Selected': 'status-selected', 'Rejected': 'status-rejected' };
  return map[status] || 'status-pending';
}

// =================== INIT ===================
document.addEventListener('DOMContentLoaded', () => {
  seedData();
  const savedTheme = storage.get('theme');
  if (savedTheme) {
    currentTheme = savedTheme;
    document.body.className = savedTheme + '-theme';
    if (savedTheme === 'pink') document.getElementById('theme-toggle').classList.add('active');
  }
  // Auto-login if session exists
  const cu = storage.get('currentUser');
  if (cu) {
    if (cu.role === 'admin') launchAdmin();
    else launchUser(cu);
  }
});
