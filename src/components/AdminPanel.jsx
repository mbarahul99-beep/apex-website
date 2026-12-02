import React, { useState, useEffect, useRef } from 'react';
import '../css/admin.css';
import { dbService, mergeAboutData } from '../services/dbService';
import { isDefault } from '../services/firebase';
import { requestGeminiSpeech } from '../utils/geminiAudio';
import { 
  IconBook, 
  IconStar, 
  IconEdit, 
  IconPlus, 
  IconTrash, 
  IconExternalLink, 
  IconClose, 
  getLogoSrc,
  getUnitValue 
} from './icons';
function AdminPanel({ navigate, onUpdateSettings }) {
  const [isLogged, setIsLogged] = useState(dbService.isLoggedIn());
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(!isDefault);
  const [activeTab, setActiveTab] = useState('overview');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    let unsubscribe = () => {};
    if (!isDefault) {
      import('../services/firebase').then(({ getAuthInstance }) => {
        getAuthInstance().then(auth => {
          if (!auth) {
            setAuthChecking(false);
            return;
          }
          import('firebase/auth').then(({ onAuthStateChanged }) => {
            unsubscribe = onAuthStateChanged(auth, (user) => {
              setCurrentUser(user);
              if (user) {
                setIsLogged(true);
              }
              setAuthChecking(false);
            });
          });
        });
      }).catch(() => setAuthChecking(false));
    } else {
      setAuthChecking(false);
    }
    return () => unsubscribe();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const success = await dbService.login(username, password);
      if (success) {
        setIsLogged(true);
        setLoginError('');
      } else {
        setLoginError('Invalid Administrator credentials.');
      }
    } catch (err) {
      setLoginError(err.message || 'Login failed. Please check credentials or network.');
    }
  };

  const handleLogout = async () => {
    await dbService.logout();
    setIsLogged(false);
    navigate('/');
  };

  const handleGoogleLogin = async () => {
    try {
      const success = await dbService.loginWithGoogle();
      if (success) {
        setIsLogged(true);
        setLoginError('');
      }
    } catch (err) {
      setLoginError(err.message || 'Google Sign-In failed.');
    }
  };

  if (!isLogged) {
    return (
      <div className="admin-login-container">
        <div className="admin-login-card">
          <div className="admin-login-header">
            <span className="admin-login-title">APEX ADMIN SYSTEM</span>
          </div>
          {loginError && <div className="admin-login-error">{loginError}</div>}
          
          {!isDefault && (
            <>
              <button 
                type="button"
                className="admin-btn secondary"
                style={{ 
                  width: '100%', 
                  padding: '12px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  gap: '10px', 
                  backgroundColor: '#fff', 
                  color: '#1f2937', 
                  border: '1px solid #d1d5db',
                  fontWeight: '600',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  marginBottom: '15px'
                }}
                onClick={handleGoogleLogin}
              >
                <svg style={{ width: '18px', height: '18px' }} viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.9h6.6c-.3 1.55-1.18 2.87-2.5 3.75v3.1h4c2.33-2.15 3.65-5.32 3.65-8.68z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.97-1.07 7.96-2.92l-4-3.1c-1.12.75-2.55 1.2-3.96 1.2-3.05 0-5.63-2.06-6.55-4.83H1.3l-4 3.1A11.96 11.96 0 0012 24z" />
                  <path fill="#FBBC05" d="M5.45 14.35A7.16 7.16 0 015 12c0-.82.15-1.62.4-2.38V6.52H1.3A11.94 11.94 0 000 12c0 2.12.55 4.12 1.5 5.85l3.95-3.5z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.6 4.6 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A11.96 11.96 0 001.3 6.52l4.15 3.23c.92-2.77 3.5-4.83 6.55-4.83z" />
                </svg>
                Sign in with Google
              </button>
              <div style={{ display: 'flex', alignItems: 'center', margin: '15px 0', color: '#9ca3af' }}>
                <hr style={{ flex: 1, borderColor: '#e5e7eb', borderStyle: 'solid', borderWidth: '1px 0 0 0' }} />
                <span style={{ padding: '0 10px', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>or use password</span>
                <hr style={{ flex: 1, borderColor: '#e5e7eb', borderStyle: 'solid', borderWidth: '1px 0 0 0' }} />
              </div>
            </>
          )}
          
          <form onSubmit={handleLogin}>
            <div className="admin-input-group">
              <label>{isDefault ? "Admin Username" : "Admin Email"}</label>
              <input 
                type={isDefault ? "text" : "email"} 
                value={username} 
                onChange={e => setUsername(e.target.value)}
                placeholder={isDefault ? "Enter username (admin)" : "Enter admin email address"}
                required 
              />
            </div>
            <div className="admin-input-group">
              <label>Admin Password</label>
              <input 
                type="password" 
                value={password} 
                onChange={e => setPassword(e.target.value)}
                placeholder={isDefault ? "Enter password (apex2026)" : "Enter account password"}
                required 
              />
            </div>
            <button type="submit" className="form-submit-btn" style={{ padding: '12px' }}>Access Dashboard</button>
          </form>
          <button 
            className="admin-btn secondary" 
            style={{ width: '100%', marginTop: '12px', padding: '10px' }}
            onClick={() => navigate('/')}
          >
            Return to Site
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      {/* Sidebar Navigation */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <span className="admin-sidebar-title">APEX ADMISSIONS</span>
        </div>
        <nav className="admin-sidebar-nav">
          <div className={`admin-nav-item ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
            <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z" /><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z" /></svg>
            Overview
          </div>
          <div className={`admin-nav-item ${activeTab === 'sliders' ? 'active' : ''}`} onClick={() => setActiveTab('sliders')}>
            <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>
            Banner Sliders (10)
          </div>
          {/* Kalam tab removed */}
          <div className={`admin-nav-item ${activeTab === 'courses' ? 'active' : ''}`} onClick={() => setActiveTab('courses')}>
            <IconBook />
            Courses Manager
          </div>
          <div className={`admin-nav-item ${activeTab === 'results' ? 'active' : ''}`} onClick={() => setActiveTab('results')}>
            <IconStar />
            Results Manager
          </div>
          <div className={`admin-nav-item ${activeTab === 'alumni' ? 'active' : ''}`} onClick={() => setActiveTab('alumni')}>
            <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.62 48.62 0 0112 20.904a48.62 48.62 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0112 13.489a50.702 50.702 0 017.74-3.342M12 2.25V9.75m0-7.25c.01-.2.03-.4.07-.6M12 9.75c.01.2.03.4.07.6" /></svg>
            Alumni Network
          </div>
          <div className={`admin-nav-item ${activeTab === 'pages' ? 'active' : ''}`} onClick={() => setActiveTab('pages')}>
            <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>
            Custom Pages
          </div>
          <div className={`admin-nav-item ${activeTab === 'posts' ? 'active' : ''}`} onClick={() => setActiveTab('posts')}>
            <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 01-2.25 2.25M16.5 7.5V18a2.25 2.25 0 002.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 002.25 2.25h13.5M6 7.5h3v3H6v-3z" /></svg>
            Blogs & News
          </div>
          <div className={`admin-nav-item ${activeTab === 'resources' ? 'active' : ''}`} onClick={() => setActiveTab('resources')}>
            <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" /></svg>
            Quick Links
          </div>
          <div className={`admin-nav-item ${activeTab === 'enquiries' ? 'active' : ''}`} onClick={() => setActiveTab('enquiries')}>
            <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.109A11.386 11.386 0 0110.089 20c-2.302 0-4.474-.685-6.3-1.857v-.11c0-2.277 3.09-4.133 6.9-4.133 1.87 0 3.585.441 4.823 1.158v.006c.866.498 1.488 1.343 1.488 2.328v.11z" /></svg>
            Leads / Enquiries
          </div>
          <div className={`admin-nav-item ${activeTab === 'scholarships' ? 'active' : ''}`} onClick={() => setActiveTab('scholarships')}>
            <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" /></svg>
            Scholarships CRUD
          </div>
          <div className={`admin-nav-item ${activeTab === 'testimonials' ? 'active' : ''}`} onClick={() => setActiveTab('testimonials')}>
            <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L6 12zm0 0h7.5" /></svg>
            Video Testimonials
          </div>
        </nav>
        <div className="admin-sidebar-footer">
          <button className="admin-logout-btn" onClick={handleLogout}>Logout Panel</button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="admin-main">
        <header className="admin-header">
          <span className="admin-header-title">
            {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Dashboard
          </span>
          <div className="admin-header-user" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {currentUser ? (
              <span style={{ fontSize: '0.78rem', color: '#166534', backgroundColor: '#dcfce7', padding: '4px 10px', borderRadius: '4px', fontWeight: 600 }}>
                ✓ {currentUser.email}
              </span>
            ) : !isDefault ? (
              <button 
                onClick={handleGoogleLogin} 
                className="admin-btn"
                style={{ fontSize: '0.75rem', padding: '4px 10px', backgroundColor: '#4285F4', color: '#fff', border: 'none', cursor: 'pointer' }}
                title="Sign in with Google to authorize database writes"
              >
                🔑 Sign in with Google
              </button>
            ) : (
              <span>Logged as Administrator</span>
            )}
          </div>
        </header>

        <div className="admin-content">
          {!isDefault && !currentUser && (
            <div style={{ backgroundColor: '#fffbeb', border: '1px solid #fde68a', padding: '12px 18px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.25rem' }}>⚠️</span>
                <div style={{ fontSize: '0.85rem', color: '#92400e', lineHeight: '1.4' }}>
                  <strong>Firebase Session Inactive:</strong> Your database security rules require an authenticated Google administrator session. Please click the button to authorize your browser and enable saving changes.
                </div>
              </div>
              <button 
                onClick={handleGoogleLogin} 
                className="admin-btn" 
                style={{ padding: '6px 14px', fontSize: '0.8rem', whiteSpace: 'nowrap', backgroundColor: '#4285F4', color: '#fff', border: 'none', cursor: 'pointer' }}
              >
                Sign In With Google
              </button>
            </div>
          )}
          {isDefault ? (
            <div style={{ backgroundColor: '#fffbeb', border: '1px solid #fef3c7', padding: '12px 18px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <span style={{ fontSize: '1.25rem' }}>⚠️</span>
              <div style={{ fontSize: '0.85rem', color: '#92400e', lineHeight: '1.4' }}>
                <strong>Database is disconnected (using local browser storage).</strong> To save your updates permanently and sync across all devices, paste your Firebase config in <code>src/services/firebaseConfig.js</code> in your code repository.
              </div>
            </div>
          ) : (
            <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #dcfce7', padding: '12px 18px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <span style={{ fontSize: '1.25rem' }}>🔥</span>
              <div style={{ fontSize: '0.85rem', color: '#166534', lineHeight: '1.4' }}>
                <strong>Connected to Firebase Firestore.</strong> Your data is synchronized in real-time and saved permanently in your Google Cloud account.
              </div>
            </div>
          )}
          {activeTab === 'overview' && <AdminOverview setActiveTab={setActiveTab} onUpdateSettings={onUpdateSettings} />}
          {activeTab === 'sliders' && <AdminSliders currentUser={currentUser} onGoogleLogin={handleGoogleLogin} />}
          {/* Kalam tab removed */}
          {activeTab === 'courses' && <AdminCourses />}
          {activeTab === 'results' && <AdminResults />}
          {activeTab === 'alumni' && <AdminAlumni />}
          {activeTab === 'pages' && <AdminPages />}
          {activeTab === 'posts' && <AdminPosts />}
          {activeTab === 'resources' && <AdminResources />}
          {activeTab === 'enquiries' && <AdminEnquiries />}
          {activeTab === 'scholarships' && <AdminScholarships />}
          {activeTab === 'testimonials' && <AdminTestimonials />}
        </div>
      </main>
    </div>
  );
}

// ---------------- ADMIN OVERVIEW SUB-VIEW ----------------
function AdminOverview({ setActiveTab, onUpdateSettings }) {
  const [stats, setStats] = useState({ courses: 0, enquiries: 0, pages: 0, posts: 0, alumni: 0 });

  useEffect(() => {
    const updateStats = async () => {
      if (dbService.fetchEnquiries) {
        await dbService.fetchEnquiries();
      }
      setStats({
        courses: dbService.getCourses().length,
        enquiries: dbService.getEnquiries().length,
        pages: dbService.getPages().length,
        posts: dbService.getPosts().length,
        alumni: dbService.getAlumni().length
      });
    };
    updateStats();
  }, []);

  return (
    <div className="fade-in">
      <div className="admin-grid-stats">
        <div className="admin-stat-card">
          <div className="admin-stat-icon-wrap"><IconBook /></div>
          <div className="admin-stat-info">
            <span className="admin-stat-val">{stats.courses}</span>
            <span className="admin-stat-lbl">Active Courses</span>
          </div>
        </div>
        <div className="admin-stat-card" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('enquiries')}>
          <div className="admin-stat-icon-wrap blue">
            <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ width: 24, height: 24 }}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-9-3.75h.008v.008H6V6.75zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM6 10.5h.008v.008H6V10.5zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM6 14.25h.008v.008H6v-.008zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM4.125 18h11.75A1.875 1.875 0 0017.75 16.125V6.75A1.875 1.875 0 0015.875 4.875H4.125A1.875 1.875 0 002.25 6.75v9.375C2.25 17.125 3.088 18 4.125 18z" /></svg>
          </div>
          <div className="admin-stat-info">
            <span className="admin-stat-val">{stats.enquiries}</span>
            <span className="admin-stat-lbl">Leads Collected</span>
          </div>
        </div>
        <div className="admin-stat-card" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('alumni')}>
          <div className="admin-stat-icon-wrap" style={{ backgroundColor: '#f0fdf4', color: '#16a34a' }}>
            <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ width: 24, height: 24 }}><path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.62 48.62 0 0112 20.904a48.62 48.62 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0112 13.489a50.702 50.702 0 017.74-3.342M12 2.25V9.75m0-7.25c.01-.2.03-.4.07-.6M12 9.75c.01.2.03.4.07.6" /></svg>
          </div>
          <div className="admin-stat-info">
            <span className="admin-stat-val">{stats.alumni}</span>
            <span className="admin-stat-lbl">Alumni Network</span>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon-wrap purple"><IconEdit /></div>
          <div className="admin-stat-info">
            <span className="admin-stat-val">{stats.pages + stats.posts}</span>
            <span className="admin-stat-lbl">Custom Pages & Blogs</span>
          </div>
        </div>
      </div>

      <div className="admin-card">
        <h3 className="admin-card-title" style={{ marginBottom: '14px' }}>Brochure Configuration Settings</h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--light-gray)', marginBottom: '20px' }}>These settings reflect in headers, contact boxes, and WhatsApp dynamic redirections.</p>
        
        <SettingsForm onUpdateSettings={onUpdateSettings} />
      </div>
    </div>
  );
}

// ---------------- ADMIN SETTINGS FORM ----------------
function SettingsForm({ onUpdateSettings }) {
  const [settings, setSettings] = useState(dbService.getSettings());
  const [success, setSuccess] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isTestingVoice, setIsTestingVoice] = useState(false);
  const [testVoiceStatus, setTestVoiceStatus] = useState(null);

  const handleTestAiVoice = async (lang = 'en') => {
    if (!settings.geminiApiKey) {
      setTestVoiceStatus({ type: 'error', message: 'Please paste your Gemini API key above first.' });
      return;
    }
    setIsTestingVoice(true);
    setTestVoiceStatus({ 
      type: 'info', 
      message: `Connecting to Google Gemini (${lang === 'hi' ? 'Hindi' : 'English'}) and generating natural studio voice...` 
    });

    try {
      const testPrompt = lang === 'hi'
        ? `Say strictly in clear, natural, polite Hindi: "नमस्ते! मैं इंस्टीट्यूट एपेक्स जींद की सीनियर एकेडमिक काउंसलर हूँ। नीट, जेईई और छात्रवृत्ति एडमिशन में मैं आपकी कैसे सहायता कर सकती हूँ?"`
        : `Say strictly in natural, professional English: "Hello! This is the Senior Academic Counselor at Institute APEX, Jind. I am ready to guide students for NEET, IIT-JEE, and scholarship admissions."`;

      const result = await requestGeminiSpeech({
        apiKey: settings.geminiApiKey,
        prompt: testPrompt,
        voiceName: settings.aiVoiceName || 'Aoede'
      });

      if (result && result.audioBlobUrl) {
        const audio = new Audio(result.audioBlobUrl);
        await audio.play().catch(e => console.warn('Audio play error:', e));
        setTestVoiceStatus({
          type: 'success',
          message: `✓ Natural Studio Voice (${settings.aiVoiceName || 'Aoede'} • ${lang === 'hi' ? 'Hindi' : 'English'}) via ${result.modelUsed || 'Gemini'} Playing Successfully!`,
          text: result.text || 'Audio playback active.'
        });
      } else {
        setTestVoiceStatus({
          type: 'info',
          message: '✓ Gemini responded with text, but no audio stream was returned.',
          text: result?.text
        });
      }
    } catch (err) {
      console.error('Test voice error:', err);
      setTestVoiceStatus({
        type: 'error',
        message: `Gemini Voice Error: ${err.message || 'Check your Gemini API Key.'}`
      });
    } finally {
      setIsTestingVoice(false);
    }
  };

  const handleResetSeoDefaults = () => {
    setSettings(prev => ({
      ...prev,
      seoTitle: "Best NEET & IIT-JEE Coaching in Jind | Institute APEX (CBSE & ICSE)",
      seoDescription: "Looking for the best coaching for NEET, IIT-JEE, CBSE & ICSE in Jind? Institute APEX offers 16+ years of proven ranks, expert faculty & small batches for Class 9th-12th at Urban Estate, Jind. Call 99920-17067.",
      seoKeywords: "Best Coaching For NEET in Jind, Best NEET coaching in Jind, Best IIT Coaching in Jind, Best Coaching for 10th CBSE in Jind, Best ICSE Coaching in Jind, Best Coaching for 12th Science in Jind, ICSE tuition Jind, apex institute jind, coaching institute in jind haryana, cbse tuition jind",
      canonicalDomain: "https://instituteapex.in",
      ogImage: "/logo_full.webp"
    }));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const updated = { 
      ...settings, 
      [name]: type === 'checkbox' ? checked : value 
    };
    setSettings(updated);
    if (name === 'logoHeight' || name === 'logoWidth') {
      dbService.saveSettings(updated).catch(err => console.warn("Slider save error:", err));
      if (onUpdateSettings) onUpdateSettings(updated);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveError(null);
    try {
      const payload = {
        ...settings,
        logoUrl: settings.logoUrl || settings.logoNameUrl || '/logo_full.png',
        logoNameUrl: settings.logoUrl || settings.logoNameUrl || '/logo_full.png'
      };
      const saved = await dbService.saveSettings(payload);
      if (onUpdateSettings) onUpdateSettings(saved);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
      }, 3500);
    } catch (err) {
      console.error("Save settings error:", err);
      setSaveError(err.message || 'Failed to save settings. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {success && (
        <div style={{ backgroundColor: '#f0fdf4', color: 'var(--accent-green)', padding: '12px', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', marginBottom: '15px', fontWeight: 600, border: '1px solid #bbf7d0' }}>
          ✓ System Settings & Header Logo Saved Successfully!
        </div>
      )}
      {saveError && (
        <div style={{ backgroundColor: '#fef2f2', color: '#dc2626', padding: '12px', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', marginBottom: '15px', fontWeight: 600, border: '1px solid #fecaca' }}>
          ⚠️ {saveError}
        </div>
      )}
      <div className="admin-form-row">
        <div className="admin-input-group">
          <label>Institute Name</label>
          <input type="text" name="instituteName" value={settings.instituteName} onChange={handleChange} required />
        </div>
        <div className="admin-input-group">
          <label>Tagline / Subjects</label>
          <input type="text" name="tagline" value={settings.tagline} onChange={handleChange} required />
        </div>
      </div>
      
      {/* SINGLE BRANDING LOGO & SCROLLABLE ADJUSTMENTS */}
      <h4 style={{ margin: '20px 0 10px 0', borderBottom: '1px solid var(--border-light)', paddingBottom: '8px', color: 'var(--navy-blue)', fontSize: '0.95rem', fontWeight: 700 }}>Header Logo & Size Adjustments</h4>
      <p style={{ fontSize: '0.82rem', color: 'var(--light-gray)', marginBottom: '15px' }}>
        Upload your main institutional logo and use the scrollable sliders below to fine-tune logo width and height for crisp, pixel-perfect display.
      </p>

      <div className="admin-card" style={{ padding: '18px', backgroundColor: '#ffffff', borderRadius: 'var(--radius-lg)', border: '1px solid #e2e8f0', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div>
            <h5 style={{ margin: 0, color: 'var(--navy-blue)', fontSize: '0.9rem', fontWeight: 700 }}>Direct Logo File Upload</h5>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Upload new logo image directly from your computer or enter custom URL</span>
          </div>
          <button 
            type="button" 
            className="admin-btn secondary"
            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
            onClick={async () => {
              const resetObj = { ...settings, logoUrl: '/logo_full.png', logoNameUrl: '/logo_full.png' };
              setSettings(resetObj);
              if (onUpdateSettings) onUpdateSettings(resetObj);
              await dbService.saveSettings(resetObj).catch(() => {});
              setSuccess(true);
              setTimeout(() => setSuccess(false), 3000);
            }}
            title="Reset to default high-res logo"
          >
            ↺ Reset Default Logo
          </button>
        </div>

        <LogoUploadCompress 
          value={settings.logoUrl} 
          onChange={async (val) => {
            const updated = { ...settings, logoUrl: val, logoNameUrl: val };
            setSettings(updated);
            if (onUpdateSettings) onUpdateSettings(updated);
            try {
              await dbService.saveSettings(updated);
              setSuccess(true);
              setTimeout(() => setSuccess(false), 3500);
            } catch (err) {
              console.error("Auto-save logo error:", err);
              setSaveError("Failed to save logo to database: " + (err.message || err));
            }
          }} 
          label="Click to Choose & Upload New Logo Image" 
        />

        <div style={{ marginTop: '12px' }}>
          <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Or Custom Logo URL Path:</label>
          <input 
            type="text" 
            name="logoUrl" 
            value={settings.logoUrl || ''} 
            onChange={(e) => {
              const val = e.target.value;
              setSettings(prev => ({ ...prev, logoUrl: val, logoNameUrl: val }));
            }} 
            placeholder="e.g. /logo_full.png" 
            style={{ fontSize: '0.82rem', padding: '6px 10px', marginTop: '4px' }}
          />
        </div>
      </div>

      <div className="admin-card" style={{ padding: '16px', backgroundColor: '#f8fafc', borderRadius: 'var(--radius-lg)', border: '1px solid #e2e8f0', margin: '15px 0 20px 0' }}>
        <h5 style={{ margin: '0 0 12px 0', color: 'var(--navy-blue)', fontSize: '0.88rem', fontWeight: 700 }}>Scrollable Size Adjustments</h5>
        <div className="admin-form-row" style={{ gap: '20px' }}>
          {/* Height Range Slider */}
          <div className="admin-input-group" style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label style={{ margin: 0 }}>Logo Display Height</label>
              <span className="status-badge new" style={{ fontFamily: 'monospace', fontWeight: 700 }}>
                {parseInt(settings.logoHeight || '48', 10) || 48}px
              </span>
            </div>
            <input 
              type="range" 
              min="15" 
              max="120" 
              step="1"
              value={parseInt(settings.logoHeight || '48', 10) || 48} 
              onChange={(e) => {
                const val = e.target.value + 'px';
                setSettings(prev => {
                  const updated = { ...prev, logoHeight: val };
                  dbService.saveSettings(updated);
                  if (onUpdateSettings) onUpdateSettings(updated);
                  return updated;
                });
              }}
              style={{ width: '100%', cursor: 'pointer', accentColor: 'var(--accent-red)' }}
            />
            <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '4px' }}>
              Scroll / drag slider to adjust logo height (15px to 120px)
            </span>
          </div>

          {/* Width Range Slider */}
          <div className="admin-input-group" style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label style={{ margin: 0 }}>Logo Max Display Width</label>
              <span className="status-badge new" style={{ fontFamily: 'monospace', fontWeight: 700 }}>
                {parseInt(settings.logoWidth || '260', 10) || 260}px
              </span>
            </div>
            <input 
              type="range" 
              min="80" 
              max="600" 
              step="5"
              value={parseInt(settings.logoWidth || '260', 10) || 260} 
              onChange={(e) => {
                const val = e.target.value + 'px';
                setSettings(prev => {
                  const updated = { ...prev, logoWidth: val };
                  dbService.saveSettings(updated);
                  if (onUpdateSettings) onUpdateSettings(updated);
                  return updated;
                });
              }}
              style={{ width: '100%', cursor: 'pointer', accentColor: 'var(--navy-blue)' }}
            />
            <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '4px' }}>
              Scroll / drag slider to adjust logo max-width (80px to 600px)
            </span>
          </div>
        </div>

        {/* Live Realtime Header Preview (Desktop & Mobile) */}
        <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid #e2e8f0' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, display: 'block', marginBottom: '10px', color: 'var(--navy-blue)' }}>
            Live Realtime Header Logo Previews (Desktop & Mobile):
          </span>
          
          <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
            {/* Desktop Preview */}
            <div style={{ flex: 2, minWidth: '260px' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '4px' }}>
                Desktop Header Preview ({getUnitValue(settings.logoHeight, '48px')})
              </span>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                backgroundColor: '#ffffff', 
                padding: '12px 20px', 
                border: '1px solid #cbd5e1', 
                borderRadius: 'var(--radius-md)',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                overflowX: 'auto'
              }}>
                <img 
                  src={getLogoSrc(settings.logoUrl || settings.logoNameUrl || '/logo_full.png')} 
                  alt="Desktop Logo Preview" 
                  style={{ 
                    height: getUnitValue(settings.logoHeight, '48px'), 
                    maxWidth: getUnitValue(settings.logoWidth, '260px'), 
                    width: 'auto', 
                    objectFit: 'contain',
                    imageRendering: '-webkit-optimize-contrast',
                    display: 'block'
                  }} 
                />
              </div>
            </div>

            {/* Mobile Preview */}
            <div style={{ flex: 1, minWidth: '220px' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '4px' }}>
                Mobile Screen Preview (~{Math.round((parseInt(settings.logoHeight || '48', 10) || 48) * 0.85)}px)
              </span>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                backgroundColor: '#ffffff', 
                padding: '8px 12px', 
                border: '1px solid #cbd5e1', 
                borderRadius: 'var(--radius-md)',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                overflowX: 'auto'
              }}>
                <img 
                  src={getLogoSrc(settings.logoUrl || settings.logoNameUrl || '/logo_full.png')} 
                  alt="Mobile Logo Preview" 
                  style={{ 
                    height: `calc(${getUnitValue(settings.logoHeight, '48px')} * 0.85)`, 
                    maxWidth: `min(calc(100vw - 125px), ${getUnitValue(settings.logoWidth, '260px')})`, 
                    width: 'auto', 
                    objectFit: 'contain',
                    imageRendering: '-webkit-optimize-contrast',
                    display: 'block'
                  }} 
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="admin-input-group">
        <label>Full Physical Address (from Brochure)</label>
        <textarea name="address" value={settings.address} onChange={handleChange} rows="2" required></textarea>
      </div>
      <div className="admin-form-row">
        <div className="admin-input-group">
          <label>Mobile Number (for Direct Calls)</label>
          <input type="text" name="phone" value={settings.phone} onChange={handleChange} placeholder="e.g. 99920-17067" required />
          <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '2px' }}>
            Primary calling number shown in header, contact page & call buttons.
          </span>
        </div>
        <div className="admin-input-group">
          <label>Dedicated WhatsApp Number (Optional)</label>
          <input 
            type="text" 
            name="whatsappNumber" 
            value={settings.whatsappNumber || ''} 
            onChange={handleChange} 
            placeholder="e.g. 9992017067 (Leave empty to use Mobile Number)" 
          />
          <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '2px' }}>
            Controls the WhatsApp floating button & quick chat links.
          </span>
        </div>
      </div>
      <div className="admin-form-row">
        <div className="admin-input-group">
          <label>Landline Phone</label>
          <input type="text" name="telephone" value={settings.telephone || ''} onChange={handleChange} placeholder="e.g. 01681-247700" />
        </div>
        <div className="admin-input-group">
          <label>Official Email</label>
          <input type="email" name="email" value={settings.email} onChange={handleChange} required />
        </div>
      </div>
      <div className="admin-input-group" style={{ marginBottom: '14px' }}>
        <label>WhatsApp Default Chat Message</label>
        <input 
          type="text" 
          name="whatsappText" 
          value={settings.whatsappText || ''} 
          onChange={handleChange} 
          placeholder="e.g. Hello Apex Institute, I would like to enquire about your coaching courses."
        />
        <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '2px' }}>
          Pre-filled introductory message when students click the WhatsApp button.
        </span>
      </div>
      <div className="admin-input-group">
        <label>Student Exam Portal Live Link</label>
        <input type="text" name="examPortalUrl" value={settings.examPortalUrl || ''} onChange={handleChange} placeholder="e.g. https://app.instituteapex.in?app=student" />
        <span style={{ fontSize: '0.72rem', color: '#666', marginTop: '4px', display: 'block' }}>
          This links the student header icon directly to your live registered exam portal.
        </span>
      </div>
      <div className="admin-input-group">
        <label>Authorized Google Sign-in Admin Emails (Comma separated)</label>
        <input 
          type="text" 
          name="allowedAdminEmails" 
          value={settings.allowedAdminEmails || ''} 
          onChange={handleChange} 
          placeholder="e.g. instituteapex12@gmail.com, mbarahul99@gmail.com" 
        />
        <span style={{ fontSize: '0.72rem', color: '#666', marginTop: '4px', display: 'block' }}>
          When signing in via Google, only these emails will be authorized to access the dashboard.
        </span>
      </div>

      <div style={{ marginTop: '20px', marginBottom: '15px', borderTop: '1px solid #e2e8f0', paddingTop: '15px' }}>
        <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f2b48', margin: '0 0 10px 0' }}>
          Official Social Media & Google Business Profile (Local SEO)
        </h4>
        <div className="admin-form-row">
          <div className="admin-input-group">
            <label>Instagram Profile URL</label>
            <input 
              type="text" 
              name="instagramUrl" 
              value={settings.instagramUrl || ''} 
              onChange={handleChange} 
              placeholder="e.g. https://www.instagram.com/instituteapexjind/" 
            />
          </div>
          <div className="admin-input-group">
            <label>Facebook Page URL</label>
            <input 
              type="text" 
              name="facebookUrl" 
              value={settings.facebookUrl || ''} 
              onChange={handleChange} 
              placeholder="e.g. https://www.facebook.com/profile.php?id=61594987565496" 
            />
          </div>
        </div>
        <div className="admin-form-row">
          <div className="admin-input-group">
            <label>YouTube Channel URL</label>
            <input 
              type="text" 
              name="youtubeUrl" 
              value={settings.youtubeUrl || ''} 
              onChange={handleChange} 
              placeholder="e.g. https://www.youtube.com/@instituteapexjind" 
            />
          </div>
          <div className="admin-input-group">
            <label>Google Maps / Business Profile Link</label>
            <input 
              type="text" 
              name="gmbUrl" 
              value={settings.gmbUrl || ''} 
              onChange={handleChange} 
              placeholder="e.g. https://share.google/Z2gJxrqO0cMQCY8VV" 
            />
          </div>
        </div>
      </div>
      <div className="admin-input-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '10px', marginTop: '10px', marginBottom: '20px' }}>
        <input 
          type="checkbox" 
          name="showBlogImagesOnHome" 
          id="showBlogImagesOnHome" 
          checked={!!settings.showBlogImagesOnHome} 
          onChange={handleChange} 
          style={{ width: '18px', height: '18px', cursor: 'pointer' }}
        />
        <label htmlFor="showBlogImagesOnHome" style={{ cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem', margin: 0 }}>
          Show Blog Cover Images on Homepage
        </label>
      </div>

      {/* HOMEPAGE SECTIONS CONFIGURATION */}
      <h4 style={{ margin: '20px 0 10px 0', borderBottom: '1px solid var(--border-light)', paddingBottom: '8px', color: 'var(--navy-blue)', fontSize: '0.95rem', fontWeight: 700 }}>Homepage Sections Display Control</h4>
      <p style={{ fontSize: '0.8rem', color: 'var(--light-gray)', marginBottom: '15px' }}>Enable or disable visibility of individual sections on your home page.</p>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '15px', margin: '15px 0 25px 0', backgroundColor: '#f8fafc', padding: '15px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input type="checkbox" name="showSliders" id="showSliders" checked={!!settings.showSliders} onChange={handleChange} style={{ width: '16px', height: '16px', cursor: 'pointer' }} />
          <label htmlFor="showSliders" style={{ fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>Banner Image Slider</label>
        </div>
        {/* Kalam Mentor Banner toggle removed */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input type="checkbox" name="showInfoCard" id="showInfoCard" checked={!!settings.showInfoCard} onChange={handleChange} style={{ width: '16px', height: '16px', cursor: 'pointer' }} />
          <label htmlFor="showInfoCard" style={{ fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>24/7 Study Partner Info Card</label>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input type="checkbox" name="showFeaturedCourses" id="showFeaturedCourses" checked={!!settings.showFeaturedCourses} onChange={handleChange} style={{ width: '16px', height: '16px', cursor: 'pointer' }} />
          <label htmlFor="showFeaturedCourses" style={{ fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>Featured Programs Courses</label>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input type="checkbox" name="showToppers" id="showToppers" checked={!!settings.showToppers} onChange={handleChange} style={{ width: '16px', height: '16px', cursor: 'pointer' }} />
          <label htmlFor="showToppers" style={{ fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>Toppers Excellent Results</label>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input type="checkbox" name="showAlumni" id="showAlumni" checked={!!settings.showAlumni} onChange={handleChange} style={{ width: '16px', height: '16px', cursor: 'pointer' }} />
          <label htmlFor="showAlumni" style={{ fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>Alumni Network Section</label>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input type="checkbox" name="showQuickLinks" id="showQuickLinks" checked={!!settings.showQuickLinks} onChange={handleChange} style={{ width: '16px', height: '16px', cursor: 'pointer' }} />
          <label htmlFor="showQuickLinks" style={{ fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>Quick Links (Do More)</label>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input type="checkbox" name="showBlogs" id="showBlogs" checked={!!settings.showBlogs} onChange={handleChange} style={{ width: '16px', height: '16px', cursor: 'pointer' }} />
          <label htmlFor="showBlogs" style={{ fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>Blogs & News Announcements</label>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input type="checkbox" name="showTestimonials" id="showTestimonials" checked={!!settings.showTestimonials} onChange={handleChange} style={{ width: '16px', height: '16px', cursor: 'pointer' }} />
          <label htmlFor="showTestimonials" style={{ fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>Video Testimonials Reviews</label>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input type="checkbox" name="showEnquiryInline" id="showEnquiryInline" checked={!!settings.showEnquiryInline} onChange={handleChange} style={{ width: '16px', height: '16px', cursor: 'pointer' }} />
          <label htmlFor="showEnquiryInline" style={{ fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>Contact Enquiry Inline Form</label>
        </div>
      </div>
      {/* GOOGLE GEMINI AI COUNSELOR TRAINING & VOICE CONFIGURATION */}
      <div style={{ 
        backgroundColor: '#ffffff', 
        border: '1px solid #e2e8f0', 
        borderRadius: 'var(--radius-lg)', 
        padding: '24px', 
        margin: '30px 0',
        boxShadow: '0 4px 16px rgba(0,0,0,0.04)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '14px', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ 
              background: 'linear-gradient(135deg, #be185d, #ec4899)', 
              color: '#fff', 
              padding: '4px 12px', 
              borderRadius: '9999px', 
              fontSize: '0.75rem', 
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>
              AI Counselor Center
            </span>
            <h4 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--navy-blue)', fontWeight: 800 }}>
              AI Counselor Training, Knowledge & Voice Settings
            </h4>
          </div>
          {settings.geminiApiKey ? (
            <span style={{ fontSize: '0.78rem', background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', padding: '4px 10px', borderRadius: '9999px', fontWeight: 700 }}>
              ● Gemini Key Active
            </span>
          ) : (
            <span style={{ fontSize: '0.78rem', background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca', padding: '4px 10px', borderRadius: '9999px', fontWeight: 700 }}>
              ○ No Key Provided (Using Built-in Knowledge Base)
            </span>
          )}
        </div>

        <p style={{ fontSize: '0.84rem', color: '#64748b', lineHeight: 1.5, margin: '0 0 18px 0' }}>
          Configure your AI Counselor's institutional training and human studio voice. Powered by <strong>Google Gemini 2.0 Flash</strong> for real-time natural human speech and expert admissions counseling.
        </p>

        {/* 1. API KEY & VOICE SELECTION */}
        <div className="admin-form-row" style={{ gap: '20px', marginBottom: '18px' }}>
          <div className="admin-input-group" style={{ flex: 1.3 }}>
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700 }}>Google Gemini API Key</span>
              <a 
                href="https://aistudio.google.com/app/apikey" 
                target="_blank" 
                rel="noreferrer" 
                style={{ color: '#be185d', fontSize: '0.75rem', fontWeight: 600, textDecoration: 'underline' }}
              >
                Get Free Gemini Key ↗
              </a>
            </label>
            <input 
              type="password" 
              name="geminiApiKey" 
              value={settings.geminiApiKey || ''} 
              onChange={handleChange} 
              placeholder="AIzaSy... (Paste your free Gemini key here)" 
              style={{ fontFamily: 'monospace' }}
            />
          </div>

          <div className="admin-input-group" style={{ flex: 1 }}>
            <label style={{ fontWeight: 700 }}>AI Counselor Voice (Hindi & English Studio)</label>
            <select 
              name="aiVoiceName" 
              value={settings.aiVoiceName || 'Aoede'} 
              onChange={handleChange}
              style={{ height: '42px', borderRadius: '6px', border: '1px solid #cbd5e1', padding: '0 12px', fontSize: '0.85rem' }}
            >
              <option value="Aoede">Aoede — Natural Female (Hindi & English, Warm & Melodious - Recommended)</option>
              <option value="Kore">Kore — Dignified Female (Hindi & English, Clear & Formal)</option>
              <option value="Puck">Puck — Friendly Male (Hindi & English, Energetic)</option>
              <option value="Charon">Charon — Deep Male (Hindi & English, Calm & Authoritative)</option>
              <option value="Fenrir">Fenrir — Crisp Male (Hindi & English, Studio)</option>
            </select>
          </div>
        </div>

        {/* 2. SYSTEM TRAINING PROMPT */}
        <div className="admin-input-group" style={{ marginBottom: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <label style={{ margin: 0, fontWeight: 700 }}>
              AI Counselor Training & Knowledge Prompt (System Instructions)
            </label>
            <button 
              type="button" 
              className="admin-btn secondary" 
              style={{ padding: '3px 10px', fontSize: '0.72rem' }}
              onClick={() => {
                const defaultPrompt = "You are the Senior Academic Counselor at Institute APEX, Jind (#1257, Urban Estate, Near HUDA Ground, Jind-126102, Haryana. Phone: 99920-17067, Landline: 01681-247700).\nWe offer premier coaching for: NEET (UG) for Class 11, 12, and Droppers; IIT-JEE (Main & Advanced) for Class 11 and 12; Foundation for Class 9th and 10th (Olympiads, NTSE, School Boards); and ASAT Scholarship Test with up to 90% fee waiver.\nLanguage Policy: If the student speaks or asks in Hindi or Hinglish, answer warmly in polite, clear Hindi. If the student speaks in English, answer in clear, professional English. Keep responses concise in 2 to 3 sentences.";
                setSettings(prev => ({ ...prev, aiCounselorPrompt: defaultPrompt }));
              }}
            >
              ↺ Reset to APEX Knowledge
            </button>
          </div>
          <p style={{ fontSize: '0.76rem', color: '#64748b', margin: '0 0 8px 0' }}>
            Train your AI counselor here. You can add courses, batch timings, fee structures, scholarship rules, phone numbers, or admission deadlines. The counselor speaks both Hindi & English fluently.
          </p>
          <textarea 
            name="aiCounselorPrompt" 
            value={settings.aiCounselorPrompt !== undefined ? settings.aiCounselorPrompt : "You are the Senior Academic Counselor at Institute APEX, Jind (#1257, Urban Estate, Near HUDA Ground, Jind-126102, Haryana. Phone: 99920-17067, Landline: 01681-247700).\nWe offer premier coaching for: NEET (UG) for Class 11, 12, and Droppers; IIT-JEE (Main & Advanced) for Class 11 and 12; Foundation for Class 9th and 10th (Olympiads, NTSE, School Boards); and ASAT Scholarship Test with up to 90% fee waiver.\nLanguage Policy: If the student speaks or asks in Hindi or Hinglish, answer warmly in polite, clear Hindi. If the student speaks in English, answer in clear, professional English. Keep responses concise in 2 to 3 sentences."} 
            onChange={handleChange} 
            rows="6"
            style={{ width: '100%', fontSize: '0.85rem', lineHeight: 1.5, fontFamily: 'inherit', borderRadius: '6px', border: '1px solid #cbd5e1', padding: '10px' }}
            placeholder="Enter institutional training details and counseling guidelines here..."
          />
        </div>

        {/* 3. LIVE VOICE & INTELLIGENCE TESTER */}
        <div style={{ 
          backgroundColor: '#f8fafc', 
          border: '1px solid #e2e8f0', 
          borderRadius: 'var(--radius-md)', 
          padding: '16px',
          marginTop: '15px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h5 style={{ margin: 0, color: 'var(--navy-blue)', fontSize: '0.9rem', fontWeight: 700 }}>
                Live AI Voice & Response Tester (Hindi & English)
              </h5>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.78rem', color: '#64748b' }}>
                Test your Gemini API Key and hear the natural studio voice in Hindi or English before saving.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button 
                type="button" 
                className="admin-btn"
                disabled={isTestingVoice || !settings.geminiApiKey}
                onClick={() => handleTestAiVoice('en')}
                style={{ 
                  background: settings.geminiApiKey ? 'linear-gradient(135deg, #4f46e5, #7c3aed)' : '#94a3b8', 
                  color: '#fff',
                  padding: '8px 16px',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: settings.geminiApiKey ? 'pointer' : 'not-allowed'
                }}
              >
                {isTestingVoice ? 'Testing...' : '▶ Test English Voice'}
              </button>
              <button 
                type="button" 
                className="admin-btn"
                disabled={isTestingVoice || !settings.geminiApiKey}
                onClick={() => handleTestAiVoice('hi')}
                style={{ 
                  background: settings.geminiApiKey ? 'linear-gradient(135deg, #be185d, #ec4899)' : '#94a3b8', 
                  color: '#fff',
                  padding: '8px 16px',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: settings.geminiApiKey ? 'pointer' : 'not-allowed'
                }}
              >
                {isTestingVoice ? 'Testing...' : '▶ Test Hindi Voice (हिंदी आवाज)'}
              </button>
            </div>
          </div>

          {testVoiceStatus && (
            <div style={{ 
              marginTop: '12px', 
              padding: '10px 14px', 
              borderRadius: '6px', 
              fontSize: '0.82rem',
              backgroundColor: testVoiceStatus.type === 'error' ? '#fef2f2' : '#f0fdf4',
              color: testVoiceStatus.type === 'error' ? '#991b1b' : '#166534',
              border: `1px solid ${testVoiceStatus.type === 'error' ? '#fecaca' : '#bbf7d0'}`,
              display: 'flex',
              flexDirection: 'column',
              gap: '6px'
            }}>
              <div style={{ fontWeight: 700 }}>{testVoiceStatus.message}</div>
              {testVoiceStatus.text && (
                <div style={{ fontSize: '0.8rem', color: '#334155', fontStyle: 'italic', background: '#fff', padding: '8px', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                  "{testVoiceStatus.text}"
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* SEARCH ENGINE OPTIMIZATION (SEO & LOCAL JIND RANKING) */}
      <div style={{
        backgroundColor: '#ffffff',
        border: '1.5px solid #cbd5e1',
        borderRadius: 'var(--radius-lg)',
        padding: '24px',
        margin: '25px 0',
        boxShadow: '0 4px 16px rgba(15, 23, 42, 0.05)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '16px', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'linear-gradient(135deg, #0284c7, #0369a1)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ width: '20px', height: '20px' }}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></svg>
            </div>
            <div>
              <h4 style={{ margin: 0, color: 'var(--navy-blue)', fontSize: '1rem', fontWeight: 800 }}>
                Search Engine Optimization (SEO & Local Google Ranking)
              </h4>
              <p style={{ margin: '2px 0 0 0', fontSize: '0.8rem', color: '#64748b' }}>
                Control Google search titles, meta descriptions, focus keywords, and verification tags
              </p>
            </div>
          </div>
          <button
            type="button"
            className="admin-btn secondary"
            onClick={handleResetSeoDefaults}
            style={{ padding: '6px 14px', fontSize: '0.78rem', fontWeight: 700 }}
            title="Reset SEO fields to high-ranking defaults for Jind"
          >
            ↺ Reset to Winning Jind Keywords
          </button>
        </div>

        {/* SEO Meta Title */}
        <div className="admin-input-group" style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <label style={{ margin: 0 }}>Homepage SEO Meta Title (Google Search Headline) *</label>
            <span style={{ fontSize: '0.72rem', color: (settings.seoTitle || '').length > 65 ? '#dc2626' : '#64748b', fontWeight: 600 }}>
              {(settings.seoTitle || '').length} / 60 characters (Optimal: 50–60)
            </span>
          </div>
          <input
            type="text"
            name="seoTitle"
            value={settings.seoTitle !== undefined ? settings.seoTitle : 'Best NEET & IIT-JEE Coaching in Jind | Institute APEX (CBSE & ICSE)'}
            onChange={handleChange}
            placeholder="e.g. Best NEET & IIT-JEE Coaching in Jind | Institute APEX (CBSE & ICSE)"
            required
          />
        </div>

        {/* SEO Meta Description */}
        <div className="admin-input-group" style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <label style={{ margin: 0 }}>Homepage Meta Description (Google Search Snippet) *</label>
            <span style={{ fontSize: '0.72rem', color: (settings.seoDescription || '').length > 165 ? '#dc2626' : '#64748b', fontWeight: 600 }}>
              {(settings.seoDescription || '').length} / 160 characters (Optimal: 150–160)
            </span>
          </div>
          <textarea
            name="seoDescription"
            rows={3}
            value={settings.seoDescription !== undefined ? settings.seoDescription : 'Looking for the best coaching for NEET, IIT-JEE, CBSE & ICSE in Jind? Institute APEX offers 16+ years of proven ranks, expert faculty & small batches for Class 9th-12th at Urban Estate, Jind. Call 99920-17067.'}
            onChange={handleChange}
            placeholder="Looking for the best coaching for NEET, IIT-JEE, CBSE & ICSE in Jind? Institute APEX offers 16+ years of proven ranks, expert faculty & small batches..."
            required
          />
        </div>

        {/* Focus Keywords */}
        <div className="admin-input-group" style={{ marginBottom: '16px' }}>
          <label>Primary Focus Keywords (Comma separated)</label>
          <textarea
            name="seoKeywords"
            rows={2}
            value={settings.seoKeywords !== undefined ? settings.seoKeywords : 'Best Coaching For NEET in Jind, Best NEET coaching in Jind, Best IIT Coaching in Jind, Best Coaching for 10th CBSE in Jind, Best ICSE Coaching in Jind, Best Coaching for 12th Science in Jind, ICSE tuition Jind, apex institute jind, coaching institute in jind haryana, cbse tuition jind'}
            onChange={handleChange}
            placeholder="Best Coaching For NEET in Jind, Best NEET coaching in Jind, Best IIT Coaching in Jind, Best Coaching for 10th CBSE in Jind, Best ICSE Coaching in Jind, Best Coaching for 12th Science in Jind"
          />
          <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '3px' }}>
            Injected into site meta tags and used to guide search engine topical authority.
          </span>
        </div>

        <div className="admin-form-row">
          {/* Canonical Domain */}
          <div className="admin-input-group">
            <label>Canonical Live Website Domain</label>
            <input
              type="text"
              name="canonicalDomain"
              value={settings.canonicalDomain !== undefined ? settings.canonicalDomain : 'https://instituteapex.in'}
              onChange={handleChange}
              placeholder="https://instituteapex.in"
            />
            <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '3px' }}>
              Used for canonical tags and XML sitemaps to prevent duplicate content penalties.
            </span>
          </div>

          {/* Social Sharing Image */}
          <div className="admin-input-group">
            <label>Social Share Preview Image (OG Image)</label>
            <input
              type="text"
              name="ogImage"
              value={settings.ogImage !== undefined ? settings.ogImage : '/logo_full.webp'}
              onChange={handleChange}
              placeholder="/logo_full.webp"
            />
            <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '3px' }}>
              Preview thumbnail displayed when someone shares your website link on WhatsApp or Facebook.
            </span>
          </div>
        </div>

        <div className="admin-form-row" style={{ marginTop: '10px' }}>
          {/* Google Search Console Verification Meta */}
          <div className="admin-input-group">
            <label>Google Search Console Verification Code</label>
            <input
              type="text"
              name="googleSiteVerification"
              value={settings.googleSiteVerification || ''}
              onChange={handleChange}
              placeholder="e.g. 4z7... (Paste the verification token or meta content string)"
            />
            <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '3px' }}>
              Paste your Google Search Console verification meta token to verify site ownership.
            </span>
          </div>

          {/* Google Analytics GA4 ID */}
          <div className="admin-input-group">
            <label>Google Analytics (GA4) Measurement ID</label>
            <input
              type="text"
              name="googleAnalyticsId"
              value={settings.googleAnalyticsId || ''}
              onChange={handleChange}
              placeholder="e.g. G-XXXXXXXXXX"
            />
            <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '3px' }}>
              Paste your GA4 ID to automatically track visitors, page views, and search rankings.
            </span>
          </div>
        </div>
      </div>

      <button type="submit" className="admin-btn" style={{ padding: '10px 24px' }} disabled={isSaving}>
        {isSaving ? 'Saving to Database...' : 'Save Settings'}
      </button>
    </form>
  );
}

// ---------------- ADMIN SLIDERS SUB-VIEW ----------------
function AdminSliders({ currentUser, onGoogleLogin }) {
  const [sliders, setSliders] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editUrl, setEditUrl] = useState('');
  const [editMobileUrl, setEditMobileUrl] = useState('');
  const [editActive, setEditActive] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setSliders(dbService.getSliders());
  }, []);

  const handleEdit = (slide) => {
    setEditingId(slide.id);
    setEditUrl(slide.imageUrl || '');
    setEditMobileUrl(slide.mobileImageUrl || '');
    setEditActive(slide.active !== false);
  };

  const handleSave = async (id) => {
    const desktopImg = (editUrl || '').trim();
    const mobileImg = (editMobileUrl || '').trim();

    if (!desktopImg && !mobileImg) {
      alert("Please provide or upload at least one image (Desktop or Mobile) for this banner slide.");
      return;
    }

    const finalDesktop = desktopImg || mobileImg;
    const finalMobile = mobileImg || desktopImg;

    const updated = sliders.map(s => {
      if (s.id === id) {
        return { ...s, imageUrl: finalDesktop, mobileImageUrl: finalMobile, active: editActive };
      }
      return s;
    });

    // Optimistic UI update: instantly update view and close edit box
    setSliders(updated);
    setEditingId(null);

    try {
      setIsSaving(true);
      await dbService.saveSliders(updated);
      alert("✓ Banner slide updated and saved successfully!");
    } catch (err) {
      console.error("Failed to save banner slide:", err);
      const isPermErr = err?.message?.toLowerCase().includes("permission") || err?.code?.includes("permission");
      if (isPermErr && onGoogleLogin) {
        if (window.confirm("⚠️ Database Sync Warning: " + (err.message || err) + "\n\nFirestore Security Rules require an active Google Admin login to save changes.\nWould you like to sign in with Google now?")) {
          onGoogleLogin();
        }
      } else {
        alert("⚠️ Note: Banner saved locally, but database sync returned: " + (err.message || err) + "\n\nIf permissions failed, please click 'Sign in with Google' in the top right header.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleMoveSlide = async (currentIndex, targetIndex) => {
    if (targetIndex < 0 || targetIndex >= sliders.length || currentIndex === targetIndex) return;
    const updated = [...sliders];
    const [movedSlide] = updated.splice(currentIndex, 1);
    updated.splice(targetIndex, 0, movedSlide);
    
    // Re-index orderIndex
    const reindexed = updated.map((slide, idx) => ({
      ...slide,
      orderIndex: idx
    }));
    
    // Optimistic UI update: instantly move the slide card on screen
    setSliders(reindexed);

    try {
      await dbService.saveSliders(reindexed);
    } catch (err) {
      console.error("Failed to save slide order:", err);
      alert("⚠️ Note: Order updated locally, but database sync returned: " + (err.message || err) + "\n\nIf permissions failed, please click 'Sign in with Google' in the top right header.");
    }
  };

  const handleAddSlide = async () => {
    if (sliders.length >= 10) {
      alert("Maximum limit of 10 sliders reached!");
      return;
    }
    const newId = 's_' + Date.now();
    const newSlide = {
      id: newId,
      imageUrl: '',
      mobileImageUrl: '',
      orderIndex: sliders.length,
      active: true
    };
    try {
      const updated = [...sliders, newSlide];
      await dbService.saveSliders(updated);
      setSliders(updated);
      handleEdit(newSlide);
    } catch (err) {
      alert("Failed to create slide: " + (err.message || err));
    }
  };

  const handleDeleteSlide = async (id) => {
    if (window.confirm("Are you sure you want to delete this banner slide?")) {
      try {
        await dbService.deleteSlider(id);
        setSliders(prev => prev.filter(s => s.id !== id));
      } catch (err) {
        alert("Failed to delete slide: " + (err.message || err));
      }
    }
  };

  return (
    <div className="admin-card fade-in">
      {!isDefault && !currentUser && (
        <div style={{ backgroundColor: '#fffbeb', border: '1px solid #fde68a', padding: '10px 16px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '18px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.1rem' }}>⚠️</span>
            <span style={{ fontSize: '0.82rem', color: '#92400e' }}>
              <strong>Google Sign-in Required:</strong> To save banner changes to live Firebase, please sign in with your administrator Google account.
            </span>
          </div>
          <button 
            type="button"
            onClick={onGoogleLogin} 
            className="admin-btn" 
            style={{ padding: '6px 14px', fontSize: '0.78rem', backgroundColor: '#4285F4', color: '#fff', border: 'none', cursor: 'pointer', borderRadius: '4px' }}
          >
            Sign In With Google
          </button>
        </div>
      )}
      <div className="admin-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="admin-card-title">Homepage Banner Carousel (Max 10 Images)</span>
        <button className="admin-btn" style={{ padding: '8px 16px', fontSize: '0.8rem' }} onClick={handleAddSlide}>+ Add New Slide</button>
      </div>
      <p style={{ fontSize: '0.82rem', color: 'var(--light-gray)', marginBottom: '20px' }}>Manage separate desktop and mobile banners to fit different screens cleanly. Change position using position selector or Up/Down buttons.</p>
      
      <div className="admin-sliders-grid">
        {sliders.map((slide, idx) => (
          <div className="admin-slider-card" key={slide.id}>
            <div className="admin-slider-card-thumb" style={{ display: 'flex', gap: '5px', height: '100px', backgroundColor: '#f3f4f6', padding: '5px', borderRadius: 'var(--radius-md)' }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: 600, color: 'var(--light-gray)' }}>Desktop</span>
                <img src={slide.imageUrl} alt={`Slide ${idx + 1}`} style={{ height: '70px', width: '100%', objectFit: 'cover', borderRadius: '4px' }} />
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: 600, color: 'var(--light-gray)' }}>Mobile</span>
                <img src={slide.mobileImageUrl || slide.imageUrl} alt={`Slide ${idx + 1}`} style={{ height: '70px', width: '100%', objectFit: 'cover', borderRadius: '4px' }} />
              </div>
              <span className="admin-slider-card-badge" style={{ zIndex: 5 }}>Slot {idx + 1}</span>
            </div>
            <div className="admin-slider-card-content">
              {editingId === slide.id ? (
                <>
                  <div className="admin-input-group" style={{ marginBottom: '8px' }}>
                    <label style={{ fontSize: '0.75rem', fontWeight: 700 }}>Desktop Image (Widescreen 1920x540)</label>
                    <input 
                      type="text" 
                      value={editUrl} 
                      onChange={e => setEditUrl(e.target.value)} 
                      style={{ padding: '6px', fontSize: '0.78rem' }}
                    />
                    <ImageUploadCompress 
                      value={editUrl} 
                      onChange={setEditUrl} 
                      label="Upload Desktop Banner (High Quality)" 
                      maxWidth={2048}
                      maxHeight={800}
                      quality={0.92}
                      preserveOriginal={true}
                    />
                  </div>
                  <div className="admin-input-group" style={{ marginBottom: '8px' }}>
                    <label style={{ fontSize: '0.75rem', fontWeight: 700 }}>Mobile Image (Tall 1080x950 / Square)</label>
                    <input 
                      type="text" 
                      value={editMobileUrl} 
                      onChange={e => setEditMobileUrl(e.target.value)} 
                      style={{ padding: '6px', fontSize: '0.78rem' }}
                    />
                    <ImageUploadCompress 
                      value={editMobileUrl} 
                      onChange={setEditMobileUrl} 
                      label="Upload Mobile Banner (High Quality)" 
                      maxWidth={1200}
                      maxHeight={1200}
                      quality={0.90}
                      preserveOriginal={true}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', margin: '8px 0' }}>
                    <input 
                      type="checkbox" 
                      id={`chk-${slide.id}`} 
                      checked={editActive} 
                      onChange={e => setEditActive(e.target.checked)} 
                    />
                    <label htmlFor={`chk-${slide.id}`}>Show banner slide</label>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button 
                      className="admin-btn" 
                      style={{ padding: '6px 12px', fontSize: '0.75rem', fontWeight: 600 }} 
                      onClick={() => handleSave(slide.id)}
                      disabled={isSaving}
                    >
                      {isSaving ? '⌛ Saving...' : '💾 Save Banner'}
                    </button>
                    <button 
                      className="admin-btn secondary" 
                      style={{ padding: '6px 12px', fontSize: '0.75rem' }} 
                      onClick={() => setEditingId(null)}
                      disabled={isSaving}
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.78rem', color: slide.active ? 'var(--accent-green)' : '#ef4444', fontWeight: 600 }}>
                      {slide.active ? '● Showing' : '○ Hidden'}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ fontSize: '0.72rem', color: 'var(--navy-dark)', fontWeight: 600 }}>Slot:</span>
                      <select 
                        value={idx} 
                        onChange={e => handleMoveSlide(idx, parseInt(e.target.value))}
                        style={{ padding: '2px 4px', fontSize: '0.72rem', borderRadius: '4px', border: '1px solid #cbd5e1', fontWeight: 700, backgroundColor: '#fff', cursor: 'pointer' }}
                      >
                        {sliders.map((_, i) => (
                          <option key={i} value={i}>Slot {i + 1}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '4px', marginTop: '6px' }}>
                    <button 
                      className="admin-btn secondary" 
                      style={{ padding: '4px 8px', fontSize: '0.72rem' }} 
                      disabled={idx === 0} 
                      onClick={() => handleMoveSlide(idx, idx - 1)}
                      title="Move Up"
                    >
                      ▲ Up
                    </button>
                    <button 
                      className="admin-btn secondary" 
                      style={{ padding: '4px 8px', fontSize: '0.72rem' }} 
                      disabled={idx === sliders.length - 1} 
                      onClick={() => handleMoveSlide(idx, idx + 1)}
                      title="Move Down"
                    >
                      ▼ Down
                    </button>
                    <button className="admin-btn secondary" style={{ flex: 1, padding: '4px 6px', fontSize: '0.72rem' }} onClick={() => handleEdit(slide)}>
                      Edit
                    </button>
                    <button className="admin-btn secondary" style={{ padding: '4px 6px', fontSize: '0.72rem', color: '#ef4444', borderColor: '#ef4444' }} onClick={() => handleDeleteSlide(slide.id)}>
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------- REUSABLE CONTENT EDITOR WITH HEADING TOOLBAR ----------------
function ContentEditorWithToolbar({ value = '', onChange, label = 'Content Body', rows = 8, placeholder = 'Write your content here...' }) {
  const textareaRef = useRef(null);
  const [activeTab, setActiveTab] = useState('edit'); // 'edit' | 'preview'

  const insertTag = (startTag, endTag = '', defaultText = '') => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selectedText = el.value.substring(start, end);
    const replacement = selectedText ? `${startTag}${selectedText}${endTag}` : `${startTag}${defaultText}${endTag}`;
    const newValue = el.value.substring(0, start) + replacement + el.value.substring(end);
    onChange(newValue);
    setTimeout(() => {
      el.focus();
      const cursorTarget = selectedText ? start + replacement.length : start + startTag.length + defaultText.length;
      el.setSelectionRange(cursorTarget, cursorTarget);
    }, 10);
  };

  const wordCount = value ? (value.replace(/<[^>]*>/g, ' ').match(/\b\w+\b/g) || []).length : 0;
  const charCount = value ? value.length : 0;

  return (
    <div className="content-editor-wrap" style={{ border: '1px solid #cbd5e1', borderRadius: '8px', overflow: 'hidden', background: '#ffffff', marginBottom: '16px' }}>
      {/* Top Header / Switch Tabs */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f1f5f9', padding: '6px 12px', borderBottom: '1px solid #e2e8f0', flexWrap: 'wrap', gap: '6px' }}>
        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>{label}</span>
        <div style={{ display: 'flex', gap: '4px' }}>
          <button
            type="button"
            onClick={() => setActiveTab('edit')}
            style={{
              padding: '4px 10px',
              fontSize: '0.74rem',
              fontWeight: 600,
              borderRadius: '4px',
              border: 'none',
              background: activeTab === 'edit' ? '#0284c7' : 'transparent',
              color: activeTab === 'edit' ? '#ffffff' : '#64748b',
              cursor: 'pointer'
            }}
          >
            ✏️ Write & Headings
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('preview')}
            style={{
              padding: '4px 10px',
              fontSize: '0.74rem',
              fontWeight: 600,
              borderRadius: '4px',
              border: 'none',
              background: activeTab === 'preview' ? '#0284c7' : 'transparent',
              color: activeTab === 'preview' ? '#ffffff' : '#64748b',
              cursor: 'pointer'
            }}
          >
            👁️ Live Preview
          </button>
        </div>
      </div>

      {activeTab === 'edit' ? (
        <div>
          {/* Visual Formatting Toolbar */}
          <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', padding: '8px 10px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', alignItems: 'center' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', marginRight: '2px' }}>Headings:</span>
            <button
              type="button"
              onClick={() => insertTag('<h2>', '</h2>', 'Section Heading')}
              title="Add Major Heading (H2)"
              style={{ padding: '3px 8px', fontSize: '0.76rem', fontWeight: 800, background: '#e0f2fe', color: '#0369a1', border: '1px solid #bae6fd', borderRadius: '4px', cursor: 'pointer' }}
            >
              H2 Heading
            </button>
            <button
              type="button"
              onClick={() => insertTag('<h3>', '</h3>', 'Subsection Heading')}
              title="Add Subheading (H3)"
              style={{ padding: '3px 8px', fontSize: '0.76rem', fontWeight: 700, background: '#e0f2fe', color: '#0369a1', border: '1px solid #bae6fd', borderRadius: '4px', cursor: 'pointer' }}
            >
              H3 Subheading
            </button>
            <button
              type="button"
              onClick={() => insertTag('<h4>', '</h4>', 'Topic Title')}
              title="Add Topic Heading (H4)"
              style={{ padding: '3px 8px', fontSize: '0.76rem', fontWeight: 700, background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '4px', cursor: 'pointer' }}
            >
              H4 Small
            </button>

            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', margin: '0 2px 0 6px' }}>Format:</span>
            <button
              type="button"
              onClick={() => insertTag('<p>', '</p>', 'Paragraph text...')}
              style={{ padding: '3px 8px', fontSize: '0.76rem', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', cursor: 'pointer' }}
            >
              &lt;p&gt; Para
            </button>
            <button
              type="button"
              onClick={() => insertTag('<strong>', '</strong>', 'bold text')}
              style={{ padding: '3px 8px', fontSize: '0.76rem', fontWeight: 700, background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', cursor: 'pointer' }}
            >
              B Bold
            </button>
            <button
              type="button"
              onClick={() => insertTag('<ul>\n  <li>', '</li>\n  <li>Second key point</li>\n</ul>', 'First key point')}
              style={{ padding: '3px 8px', fontSize: '0.76rem', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', cursor: 'pointer' }}
            >
              • Bullet List
            </button>
            <button
              type="button"
              onClick={() => insertTag('<ol>\n  <li>', '</li>\n  <li>Step 2</li>\n</ol>', 'Step 1')}
              style={{ padding: '3px 8px', fontSize: '0.76rem', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', cursor: 'pointer' }}
            >
              1. Numbered List
            </button>
            <button
              type="button"
              onClick={() => insertTag('<div style="background:#f8fafc;border-left:4px solid #0284c7;padding:12px;margin:16px 0;border-radius:4px;">\n  <p><strong>Note:</strong> ', '</p>\n</div>', 'Enter important highlights here...')}
              style={{ padding: '3px 8px', fontSize: '0.76rem', background: '#fef3c7', color: '#92400e', border: '1px solid #fde68a', borderRadius: '4px', cursor: 'pointer' }}
            >
              💡 Callout Box
            </button>
          </div>

          <textarea
            ref={textareaRef}
            value={value}
            onChange={e => onChange(e.target.value)}
            rows={rows}
            placeholder={placeholder}
            style={{ width: '100%', border: 'none', padding: '12px', fontSize: '0.9rem', lineHeight: 1.6, fontFamily: 'monospace', outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 12px', background: '#f8fafc', borderTop: '1px solid #f1f5f9', fontSize: '0.74rem', color: '#64748b', flexWrap: 'wrap', gap: '4px' }}>
            <span><strong>{wordCount}</strong> words • <strong>{charCount}</strong> characters</span>
            <span>Tip: Use <code>&lt;h2&gt;</code> and <code>&lt;h3&gt;</code> headings to structure syllabus &amp; topics for Google ranking</span>
          </div>
        </div>
      ) : (
        <div style={{ padding: '20px', minHeight: '180px', maxHeight: '450px', overflowY: 'auto', background: '#ffffff' }}>
          {value ? (
            <div 
              className="dynamic-page-body"
              dangerouslySetInnerHTML={{ __html: value }}
              style={{ fontSize: '0.95rem', lineHeight: 1.7, color: '#1e293b' }}
            />
          ) : (
            <p style={{ color: '#94a3b8', fontStyle: 'italic', margin: 0 }}>Content preview is empty. Switch to Write &amp; Headings tab to enter content.</p>
          )}
        </div>
      )}
    </div>
  );
}

// ---------------- REUSABLE SEO CHECKLIST ASSISTANT ----------------
function SeoChecklistAssistant({
  title = '',
  metaTitle = '',
  metaDescription = '',
  slug = '',
  content = '',
  coverImage = '',
  focusKeyword = '',
  setFocusKeyword,
  basePath = '/posts/'
}) {
  const effectiveTitle = (metaTitle || title || '').trim();
  const effectiveDesc = (metaDescription || '').trim();
  const rawContent = (content || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const wordCount = rawContent ? (rawContent.match(/\b\w+\b/g) || []).length : 0;
  const kw = (focusKeyword || '').toLowerCase().trim();
  const kwSlug = kw.replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const hasKeyword = kw.length > 2;
  const kwInTitle = hasKeyword && effectiveTitle.toLowerCase().includes(kw);
  const titleLen = effectiveTitle.length;
  const titleLenOk = titleLen >= 45 && titleLen <= 60;

  const kwInDesc = hasKeyword && effectiveDesc.toLowerCase().includes(kw);
  const descLen = effectiveDesc.length;
  const descLenOk = descLen >= 135 && descLen <= 160;

  const slugClean = slug && /^[a-z0-9-]+$/.test(slug) && !slug.startsWith('-') && !slug.endsWith('-');
  const kwInSlug = hasKeyword && kwSlug && (slug || '').toLowerCase().includes(kwSlug);
  const introText = rawContent.slice(0, Math.max(150, Math.floor(rawContent.length * 0.15))).toLowerCase();
  const kwInIntro = hasKeyword && introText.includes(kw);
  const hasHeadings = /<h[2-4][^>]*>/i.test(content || '');
  const hasInternalLinks = /href=["']\/[^"']+["']/i.test(content || '');

  const contentDepthOk = wordCount >= 600;
  const contentDepthFair = wordCount >= 300;
  const hasMedia = Boolean(coverImage) || /<img[^>]+alt=["'][^"']+["']/i.test(content || '');

  let score = 0;
  if (hasKeyword) score += 8;
  if (kwInTitle) score += 12;
  if (titleLenOk) score += 12; else if (titleLen >= 30 && titleLen <= 65) score += 6;
  if (kwInDesc) score += 10;
  if (descLenOk) score += 12; else if (descLen >= 100 && descLen <= 170) score += 6;
  if (slugClean) score += 6;
  if (kwInSlug) score += 8;
  if (kwInIntro) score += 8;
  if (hasHeadings) score += 8;
  if (hasInternalLinks) score += 6;
  if (contentDepthOk) score += 10; else if (contentDepthFair) score += 6; else if (wordCount >= 150) score += 2;
  if (hasMedia) score += 6;
  score = Math.min(100, score);

  const scoreColor = score >= 80 ? '#16a34a' : score >= 55 ? '#d97706' : '#dc2626';
  const scoreLabel = score >= 80 ? 'RankMath Green (Ready to Rank)' : score >= 55 ? 'Good Start - Needs Tuning' : 'Needs Optimization';

  return (
    <div className="admin-card" style={{ padding: '16px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '10px', marginTop: '16px', marginBottom: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <span style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--navy-blue)', display: 'block' }}>
            🔍 RankMath-Style Google SEO &amp; Indexing Assistant
          </span>
          <span style={{ fontSize: '0.74rem', color: '#64748b' }}>
            Real-time RankMath &amp; Google indexing checks (aim for 80+/100 before publishing).
          </span>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '1.15rem', fontWeight: 800, color: scoreColor }}>{score}/100</span>
          <span style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: scoreColor }}>{scoreLabel}</span>
        </div>
      </div>

      {setFocusKeyword && (
        <div style={{ marginBottom: '14px', background: '#ffffff', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '4px' }}>
            Target Focus Keyword (e.g. &ldquo;neet coaching in jind&rdquo; or &ldquo;iit jee foundation jind&rdquo;)
          </label>
          <input
            type="text"
            value={focusKeyword}
            onChange={e => setFocusKeyword(e.target.value)}
            placeholder="Type the main phrase you want this page to rank for on Google..."
            style={{ width: '100%', fontSize: '0.85rem', padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box' }}
          />
        </div>
      )}

      {/* Google Search Listing Preview */}
      <div style={{ background: '#ffffff', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '14px' }}>
        <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 800, color: '#64748b', display: 'block', marginBottom: '8px' }}>
          Google Mobile Search Preview
        </span>
        <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: '580px' }}>
          <div style={{ fontSize: '0.78rem', color: '#202124', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
            <span style={{ color: '#1a0dab', fontWeight: 500 }}>instituteapex.in</span>
            <span style={{ color: '#5f6368' }}>&rsaquo; {basePath.replace(/^\/|\/$/g, '')} &rsaquo; {slug || 'slug'}</span>
          </div>
          <div style={{ fontSize: '1.05rem', color: '#1a0dab', fontWeight: 500, lineHeight: 1.3, marginBottom: '3px' }}>
            {effectiveTitle || 'Page Title will appear here...'}
          </div>
          <div style={{ fontSize: '0.82rem', color: '#4d5156', lineHeight: 1.45 }}>
            {effectiveDesc || 'Meta description snippet will appear here on Google. Write an informative summary to attract student clicks.'}
          </div>
        </div>
      </div>

      {/* Checklist Items Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '8px' }}>
        <div style={{ background: '#fff', padding: '8px 10px', borderRadius: '6px', border: `1px solid ${titleLenOk ? '#bbf7d0' : '#fecaca'}`, display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
          <span style={{ fontSize: '0.95rem' }}>{titleLenOk ? '✅' : '⚠️'}</span>
          <div style={{ fontSize: '0.76rem', color: '#334155' }}>
            <strong>Title Length:</strong> {titleLen} / 60 chars {titleLenOk ? '(Optimal 45–60)' : titleLen < 45 ? '(Too short, aim for 45–60)' : '(Over 60 — will truncate)'}
          </div>
        </div>

        <div style={{ background: '#fff', padding: '8px 10px', borderRadius: '6px', border: `1px solid ${descLenOk ? '#bbf7d0' : '#fecaca'}`, display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
          <span style={{ fontSize: '0.95rem' }}>{descLenOk ? '✅' : '⚠️'}</span>
          <div style={{ fontSize: '0.76rem', color: '#334155' }}>
            <strong>Meta Description:</strong> {descLen} / 160 chars {descLenOk ? '(Optimal 135–160)' : descLen < 135 ? '(Too short, aim for 135–160)' : '(Over 160 — will truncate)'}
          </div>
        </div>

        {hasKeyword && (
          <div style={{ background: '#fff', padding: '8px 10px', borderRadius: '6px', border: `1px solid ${kwInTitle ? '#bbf7d0' : '#fed7aa'}`, display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
            <span style={{ fontSize: '0.95rem' }}>{kwInTitle ? '✅' : '💡'}</span>
            <div style={{ fontSize: '0.76rem', color: '#334155' }}>
              <strong>Keyword in Title:</strong> {kwInTitle ? 'Found in title' : 'Include focus keyword in title'}
            </div>
          </div>
        )}

        {hasKeyword && (
          <div style={{ background: '#fff', padding: '8px 10px', borderRadius: '6px', border: `1px solid ${kwInDesc ? '#bbf7d0' : '#fed7aa'}`, display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
            <span style={{ fontSize: '0.95rem' }}>{kwInDesc ? '✅' : '💡'}</span>
            <div style={{ fontSize: '0.76rem', color: '#334155' }}>
              <strong>Keyword in Description:</strong> {kwInDesc ? 'Found in meta description' : 'Include focus keyword in snippet'}
            </div>
          </div>
        )}

        {hasKeyword && (
          <div style={{ background: '#fff', padding: '8px 10px', borderRadius: '6px', border: `1px solid ${kwInIntro ? '#bbf7d0' : '#fed7aa'}`, display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
            <span style={{ fontSize: '0.95rem' }}>{kwInIntro ? '✅' : '💡'}</span>
            <div style={{ fontSize: '0.76rem', color: '#334155' }}>
              <strong>Keyword in Intro:</strong> {kwInIntro ? 'Appears in opening paragraph' : 'Mention focus keyword in first 10%'}
            </div>
          </div>
        )}

        {hasKeyword && (
          <div style={{ background: '#fff', padding: '8px 10px', borderRadius: '6px', border: `1px solid ${kwInSlug ? '#bbf7d0' : '#fed7aa'}`, display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
            <span style={{ fontSize: '0.95rem' }}>{kwInSlug ? '✅' : '💡'}</span>
            <div style={{ fontSize: '0.76rem', color: '#334155' }}>
              <strong>Keyword in URL Slug:</strong> {kwInSlug ? 'Found in URL slug' : 'Include focus keyword words in slug'}
            </div>
          </div>
        )}

        <div style={{ background: '#fff', padding: '8px 10px', borderRadius: '6px', border: `1px solid ${hasHeadings ? '#bbf7d0' : '#fed7aa'}`, display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
          <span style={{ fontSize: '0.95rem' }}>{hasHeadings ? '✅' : '💡'}</span>
          <div style={{ fontSize: '0.76rem', color: '#334155' }}>
            <strong>Headings Structure:</strong> {hasHeadings ? 'H2/H3 headings found' : 'Use H2/H3 subheadings'}
          </div>
        </div>

        <div style={{ background: '#fff', padding: '8px 10px', borderRadius: '6px', border: `1px solid ${hasInternalLinks ? '#bbf7d0' : '#fed7aa'}`, display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
          <span style={{ fontSize: '0.95rem' }}>{hasInternalLinks ? '✅' : '🔗'}</span>
          <div style={{ fontSize: '0.76rem', color: '#334155' }}>
            <strong>Internal Links:</strong> {hasInternalLinks ? 'Links to site pages found' : 'Link to /courses, /results, or /contact'}
          </div>
        </div>

        <div style={{ background: '#fff', padding: '8px 10px', borderRadius: '6px', border: `1px solid ${contentDepthOk ? '#bbf7d0' : contentDepthFair ? '#fde68a' : '#fecaca'}`, display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
          <span style={{ fontSize: '0.95rem' }}>{contentDepthOk ? '✅' : contentDepthFair ? '⚠️' : '❌'}</span>
          <div style={{ fontSize: '0.76rem', color: '#334155' }}>
            <strong>Content Depth:</strong> {wordCount} words {contentDepthOk ? '(RankMath Optimal: 600+)' : contentDepthFair ? '(Fair: aim for 600+ words)' : '(Thin content: under 300 words)'}
          </div>
        </div>

        <div style={{ background: '#fff', padding: '8px 10px', borderRadius: '6px', border: `1px solid ${slugClean ? '#bbf7d0' : '#fed7aa'}`, display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
          <span style={{ fontSize: '0.95rem' }}>{slugClean ? '✅' : '⚠️'}</span>
          <div style={{ fontSize: '0.76rem', color: '#334155' }}>
            <strong>Clean URL Slug:</strong> {slugClean ? 'SEO-friendly slug' : 'Use lowercase letters and hyphens'}
          </div>
        </div>

        <div style={{ background: '#fff', padding: '8px 10px', borderRadius: '6px', border: `1px solid ${hasMedia ? '#bbf7d0' : '#f1f5f9'}`, display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
          <span style={{ fontSize: '0.95rem' }}>{hasMedia ? '✅' : '📷'}</span>
          <div style={{ fontSize: '0.76rem', color: '#334155' }}>
            <strong>Featured Image / Alt:</strong> {hasMedia ? 'Image attached' : 'Add cover image or image with alt text'}
          </div>
        </div>
      </div>
    </div>
  );
}

const DEFAULT_COURSE_HIGHLIGHTS = [
  { title: 'Small Batch Sizes', desc: "Small batches so teachers can give personal attention and resolve doubts directly for every student." },
  { title: 'Thorough Concept Coverage', desc: "Step-by-step NCERT coverage combined with focused practice on competitive exam problem patterns." },
  { title: 'Weekly Tests & Feedback', desc: "Regular practice tests modeled on actual exam patterns to track progress and identify areas for improvement." },
  { title: 'Daily Doubt Clearing', desc: "Direct access to subject teachers after class to ask questions and clear doubts immediately." },
  { title: 'Printed Study Material & DPPs', desc: "Structured topic booklets, previous year question banks, and daily practice problem sheets." }
];

// ---------------- ADMIN COURSES SUB-VIEW ----------------
function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState('class-11-12');
  const [target, setTarget] = useState('');
  const [boards, setBoards] = useState('');
  const [duration, setDuration] = useState('');
  const [schedule, setSchedule] = useState('');
  const [studyMode, setStudyMode] = useState('Classroom (Offline) @ Jind Campus');
  const [fee, setFee] = useState('');
  const [image, setImage] = useState('');
  const [details, setDetails] = useState('');
  const [highlights, setHighlights] = useState(DEFAULT_COURSE_HIGHLIGHTS);

  // SEO Attributes
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [seoKeywords, setSeoKeywords] = useState('');
  const [focusKeyword, setFocusKeyword] = useState('');

  // Individual visibility toggles
  const [showTarget, setShowTarget] = useState(true);
  const [showBoards, setShowBoards] = useState(true);
  const [showDuration, setShowDuration] = useState(true);
  const [showSchedule, setShowSchedule] = useState(true);
  const [showStudyMode, setShowStudyMode] = useState(true);
  const [showFee, setShowFee] = useState(true);
  const [showImage, setShowImage] = useState(true);
  const [showDetails, setShowDetails] = useState(true);

  const loadCoursesList = () => {
    setCourses(dbService.getCourses());
  };

  useEffect(() => {
    loadCoursesList();
  }, []);

  const handleEdit = (course) => {
    setEditingCourse(course);
    setTitle(course.title || '');
    setSubtitle(course.subtitle || '');
    setCategory(course.category || 'class-11-12');
    setTarget(course.target || '');
    setBoards(course.boards || '');
    setDuration(course.duration || '');
    setSchedule(course.schedule || '');
    setStudyMode(course.studyMode || 'Classroom (Offline) @ Jind Campus');
    setFee(course.fee || '');
    setImage(course.image || '');
    setDetails(course.details || '');
    
    // Highlights
    if (Array.isArray(course.highlights) && course.highlights.length > 0) {
      setHighlights(course.highlights.map(h => typeof h === 'string' ? { title: 'Feature', desc: h } : h));
    } else {
      setHighlights(DEFAULT_COURSE_HIGHLIGHTS);
    }

    // SEO
    setSeoTitle(course.seoTitle || course.metaTitle || '');
    setSeoDescription(course.seoDescription || course.metaDescription || '');
    setSeoKeywords(course.seoKeywords || course.keywords || '');
    setFocusKeyword(course.focusKeyword || '');

    // Default to true if property is undefined
    setShowTarget(course.showTarget !== false);
    setShowBoards(course.showBoards !== false);
    setShowDuration(course.showDuration !== false);
    setShowSchedule(course.showSchedule !== false);
    setShowStudyMode(course.showStudyMode !== false);
    setShowFee(course.showFee !== false);
    setShowImage(course.showImage !== false);
    setShowDetails(course.showDetails !== false);
    setFormOpen(true);
  };

  const handleCreateNew = () => {
    setEditingCourse(null);
    setTitle('');
    setSubtitle('Classroom coaching program in Jind designed to help students master syllabus concepts, build problem-solving speed, and prepare thoroughly for competitive and school board exams.');
    setCategory('class-11-12');
    setTarget('');
    setBoards('');
    setDuration('');
    setSchedule('');
    setStudyMode('Classroom (Offline) @ Jind Campus');
    setFee('');
    setImage('');
    setDetails('');
    setHighlights(DEFAULT_COURSE_HIGHLIGHTS);

    setSeoTitle('');
    setSeoDescription('');
    setSeoKeywords('');
    setFocusKeyword('');
    
    setShowTarget(true);
    setShowBoards(true);
    setShowDuration(true);
    setShowSchedule(true);
    setShowStudyMode(true);
    setShowFee(true);
    setShowImage(true);
    setShowDetails(true);
    setFormOpen(true);
  };

  const updateHighlight = (idx, field, val) => {
    setHighlights(prev => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: val };
      return copy;
    });
  };

  const addHighlight = () => {
    setHighlights(prev => [...prev, { title: 'New Feature', desc: 'Detailed description of this academic feature...' }]);
  };

  const removeHighlight = (idx) => {
    setHighlights(prev => prev.filter((_, i) => i !== idx));
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this course from catalog?')) {
      try {
        await dbService.deleteCourse(id);
        loadCoursesList();
      } catch (err) {
        alert('Failed to delete course: ' + (err.message || err));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await dbService.saveCourse({
        id: editingCourse ? editingCourse.id : undefined,
        title,
        subtitle,
        category,
        target,
        boards,
        duration,
        schedule,
        studyMode,
        fee: parseInt(fee) || 0,
        image,
        details,
        highlights,
        seoTitle,
        seoDescription,
        seoKeywords,
        focusKeyword,
        showTarget,
        showBoards,
        showDuration,
        showSchedule,
        showStudyMode,
        showFee: showFee !== false,
        showImage: showImage !== false,
        showDetails
      });
      setFormOpen(false);
      loadCoursesList();
    } catch (err) {
      alert('Failed to save course: ' + (err.message || err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="admin-card fade-in">
      <div className="admin-card-header">
        <span className="admin-card-title">Manage Institute Courses</span>
        {!formOpen && (
          <button className="admin-btn" onClick={handleCreateNew}>
            <IconPlus /> Add Course
          </button>
        )}
      </div>

      {formOpen ? (
        <form onSubmit={handleSubmit} style={{ border: '1px solid #e2e8f0', padding: '20px', borderRadius: 'var(--radius-lg)' }}>
          <h4 style={{ marginBottom: '15px', color: 'var(--navy-dark)', fontFamily: 'var(--font-family)' }}>
            {editingCourse ? `Edit Course: ${editingCourse.title}` : 'Create New Course Offering'}
          </h4>

          <div className="admin-form-row">
            <div className="admin-input-group" style={{ flex: 2 }}>
              <label>Course Title *</label>
              <input type="text" value={title} onChange={e => setTitle(e.target.value)} required />
            </div>
            <div className="admin-input-group" style={{ flex: 1 }}>
              <label>Academic Tab Category *</label>
              <select value={category} onChange={e => setCategory(e.target.value)}>
                <option value="class-9-10">Class 9th &amp; 10th (Foundations)</option>
                <option value="class-11-12">Class 11th &amp; 12th (NEET/JEE)</option>
              </select>
            </div>
          </div>

          <div className="admin-input-group">
            <label>Course Hero Subtitle / Tagline (Appears directly below H1 title)</label>
            <input 
              type="text" 
              value={subtitle} 
              onChange={e => setSubtitle(e.target.value)} 
              placeholder="e.g. Classroom coaching program in Jind designed to help students master syllabus concepts..." 
            />
          </div>

          <div className="admin-form-row">
            <div className="admin-input-group">
              <label>Target Audience Label (e.g. 11th studying) *</label>
              <input type="text" value={target} onChange={e => setTarget(e.target.value)} placeholder="For Class 11th Studying" required />
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                <input type="checkbox" id="chk-show-target" checked={showTarget} onChange={e => setShowTarget(e.target.checked)} />
                <label htmlFor="chk-show-target" style={{ fontSize: '0.75rem', fontWeight: 600, color: '#666', cursor: 'pointer', display: 'inline', margin: 0 }}>Show target on website</label>
              </div>
            </div>
            <div className="admin-input-group">
              <label>Board Coverage (e.g. CBSE &amp; ICSE) *</label>
              <input type="text" value={boards} onChange={e => setBoards(e.target.value)} placeholder="CBSE, ICSE &amp; State Board Students" required />
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                <input type="checkbox" id="chk-show-boards" checked={showBoards} onChange={e => setShowBoards(e.target.checked)} />
                <label htmlFor="chk-show-boards" style={{ fontSize: '0.75rem', fontWeight: 600, color: '#666', cursor: 'pointer', display: 'inline', margin: 0 }}>Show boards on website</label>
              </div>
            </div>
          </div>

          <div className="admin-form-row">
            <div className="admin-input-group">
              <label>Course Duration *</label>
              <input type="text" value={duration} onChange={e => setDuration(e.target.value)} placeholder="1 Year / 2 Year Course" required />
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                <input type="checkbox" id="chk-show-duration" checked={showDuration} onChange={e => setShowDuration(e.target.checked)} />
                <label htmlFor="chk-show-duration" style={{ fontSize: '0.75rem', fontWeight: 600, color: '#666', cursor: 'pointer', display: 'inline', margin: 0 }}>Show duration on website</label>
              </div>
            </div>
            <div className="admin-input-group">
              <label>Class Weekly Schedule *</label>
              <input type="text" value={schedule} onChange={e => setSchedule(e.target.value)} placeholder="Mon - Sat (3 hrs) • Sun - Test (3 hrs)" required />
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                <input type="checkbox" id="chk-show-schedule" checked={showSchedule} onChange={e => setShowSchedule(e.target.checked)} />
                <label htmlFor="chk-show-schedule" style={{ fontSize: '0.75rem', fontWeight: 600, color: '#666', cursor: 'pointer', display: 'inline', margin: 0 }}>Show schedule on website</label>
              </div>
            </div>
          </div>

          <div className="admin-form-row">
            <div className="admin-input-group" style={{ flex: 1 }}>
              <label>Study Mode / Campus Location</label>
              <input type="text" value={studyMode} onChange={e => setStudyMode(e.target.value)} placeholder="Classroom (Offline) @ Jind Campus" />
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                <input type="checkbox" id="chk-show-studymode" checked={showStudyMode} onChange={e => setShowStudyMode(e.target.checked)} />
                <label htmlFor="chk-show-studymode" style={{ fontSize: '0.75rem', fontWeight: 600, color: '#666', cursor: 'pointer', display: 'inline', margin: 0 }}>Show study mode on website</label>
              </div>
            </div>
            <div className="admin-input-group" style={{ flex: 1 }}>
              <label>Tuition Fee (Optional INR)</label>
              <input type="number" value={fee} onChange={e => setFee(e.target.value)} placeholder="e.g. 45000" />
            </div>
          </div>

          <div className="admin-form-row">
            <div className="admin-input-group" style={{ flex: 1 }}>
              <label>Course Banner Graphic URL / Upload</label>
              <input 
                type="text" 
                value={image} 
                onChange={e => {
                  setImage(e.target.value);
                  if (e.target.value) setShowImage(true);
                }} 
                placeholder="Paste image URL or click below to upload image file"
              />
              <ImageUploadCompress 
                value={image} 
                onChange={(val) => {
                  setImage(val);
                  setShowImage(true);
                }} 
                label="Click or Drag File to Upload Course Cover Image" 
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px' }}>
                <input type="checkbox" id="chk-show-image" checked={showImage} onChange={e => setShowImage(e.target.checked)} />
                <label htmlFor="chk-show-image" style={{ fontSize: '0.78rem', fontWeight: 600, color: '#475569', cursor: 'pointer', display: 'inline', margin: 0 }}>
                  Show cover image banner on course screen
                </label>
              </div>

              {image && (
                <div style={{ marginTop: '12px', padding: '12px', backgroundColor: '#f8fafc', borderRadius: 'var(--radius-md)', border: '1px solid #cbd5e1' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--navy-blue)' }}>Live Course Banner Preview (Uncropped):</span>
                    <button 
                      type="button" 
                      className="admin-btn secondary"
                      style={{ padding: '2px 8px', fontSize: '0.72rem', color: '#ef4444', borderColor: '#ef4444' }}
                      onClick={() => setImage('')}
                    >
                      Clear Image
                    </button>
                  </div>
                  <img 
                    src={image} 
                    alt="Course Card Cover Preview" 
                    style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }} 
                  />
                </div>
              )}
            </div>
          </div>

          {/* Curriculum & Detailed Overview Editor with Heading Options */}
          <ContentEditorWithToolbar
            label="Curriculum &amp; Course Syllabus Overview (Use Heading buttons to structure topics)"
            value={details}
            onChange={setDetails}
            rows={8}
            placeholder="Outline syllabus units, concept modules, weekly test structures, and board topics..."
          />

          {/* Key Academic Features / Highlights */}
          <div className="admin-card" style={{ padding: '16px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <span style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--navy-dark)', display: 'block' }}>
                  Key Academic Features (Course Bullet Points)
                </span>
                <span style={{ fontSize: '0.74rem', color: '#64748b' }}>
                  Displayed in the &ldquo;What Students Get in This Course&rdquo; section.
                </span>
              </div>
              <button
                type="button"
                className="admin-btn secondary"
                style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                onClick={addHighlight}
              >
                + Add Feature
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {highlights.map((hl, hIdx) => (
                <div key={hIdx} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', background: '#ffffff', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div style={{ flex: 1 }}>
                    <input 
                      type="text" 
                      value={hl.title || ''} 
                      onChange={e => updateHighlight(hIdx, 'title', e.target.value)} 
                      placeholder="Feature Title (e.g. Small Batch Sizes)"
                      style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px', width: '100%' }}
                    />
                    <textarea 
                      rows="2" 
                      value={hl.desc || ''} 
                      onChange={e => updateHighlight(hIdx, 'desc', e.target.value)} 
                      placeholder="Feature Description (e.g. Small batches so teachers can give personal attention...)"
                      style={{ fontSize: '0.82rem', width: '100%' }}
                    />
                  </div>
                  <button
                    type="button"
                    className="table-action-btn delete"
                    title="Remove Feature"
                    onClick={() => removeHighlight(hIdx)}
                    style={{ marginTop: '4px' }}
                  >
                    <IconTrash />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Google SEO Ranking Attributes & Live Checklist */}
          <div className="admin-card" style={{ padding: '15px', backgroundColor: '#f8fafc', marginBottom: '15px' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--navy-dark)', display: 'block', marginBottom: '10px' }}>
              Google SEO Ranking &amp; Meta Settings
            </span>
            <div className="admin-form-row">
              <div className="admin-input-group">
                <label>Meta Search Title</label>
                <input 
                  type="text" 
                  value={seoTitle} 
                  onChange={e => setSeoTitle(e.target.value)} 
                  placeholder={title ? `${title} in Jind | Institute APEX` : 'Course Title in Jind | Institute APEX'} 
                />
              </div>
              <div className="admin-input-group">
                <label>Meta Search Keywords (comma-separated)</label>
                <input 
                  type="text" 
                  value={seoKeywords} 
                  onChange={e => setSeoKeywords(e.target.value)} 
                  placeholder="neet coaching jind, iit jee prep, foundation classes jind" 
                />
              </div>
            </div>
            <div className="admin-input-group" style={{ marginBottom: 0 }}>
              <label>Meta Search Description (Google Snippet Description)</label>
              <input 
                type="text" 
                value={seoDescription} 
                onChange={e => setSeoDescription(e.target.value)} 
                placeholder="Comprehensive classroom coaching in Jind for NEET &amp; JEE..." 
              />
            </div>
          </div>

          <SeoChecklistAssistant
            title={title}
            metaTitle={seoTitle}
            metaDescription={seoDescription}
            slug={editingCourse ? editingCourse.id : 'course-id'}
            content={details}
            coverImage={image}
            focusKeyword={focusKeyword}
            setFocusKeyword={setFocusKeyword}
            basePath="/courses/"
          />
          
          <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
            <button type="submit" className="admin-btn" disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Course Offering'}</button>
            <button type="button" className="admin-btn secondary" onClick={() => setFormOpen(false)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Cover Image</th>
                <th>Title</th>
                <th>Category</th>
                <th>Schedule</th>
                <th>Target Boards</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map(course => (
                <tr key={course.id}>
                  <td>
                    {course.image ? (
                      <img 
                        src={course.image} 
                        alt={course.title} 
                        style={{ width: '55px', height: '40px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #cbd5e1' }} 
                      />
                    ) : (
                      <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>No Image</span>
                    )}
                  </td>
                  <td style={{ fontWeight: 600 }}>{course.title}</td>
                  <td>
                    <span className="status-badge new">
                      {course.category === 'class-11-12' ? 'Class 11-12' : 'Class 9-10'}
                    </span>
                  </td>
                  <td>{course.schedule}</td>
                  <td>{course.boards}</td>
                  <td>
                    <div className="table-actions">
                      <button className="table-action-btn" onClick={() => handleEdit(course)}><IconEdit /></button>
                      <button className="table-action-btn delete" onClick={() => handleDelete(course.id)}><IconTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ---------------- ADMIN RESULTS / TOPPERS SUB-VIEW ----------------
function AdminResults() {
  const [results, setResults] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingResult, setEditingResult] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [studentName, setStudentName] = useState('');
  const [examTypeSelect, setExamTypeSelect] = useState('JEE Main');
  const [customExamType, setCustomExamType] = useState('');
  const [achievement, setAchievement] = useState('');
  const [location, setLocation] = useState('');
  const [photo, setPhoto] = useState('');
  const [photoFit, setPhotoFit] = useState('contain');
  const [year, setYear] = useState('2025');

  const loadResultsList = () => setResults(dbService.getResults());

  useEffect(() => {
    loadResultsList();
  }, []);

  const handleEdit = (res) => {
    setEditingResult(res);
    setStudentName(res.studentName);
    
    const PREDEFINED = ['JEE Main', 'NEET', 'Olympiads', 'GUJ-CET'];
    if (PREDEFINED.includes(res.examType)) {
      setExamTypeSelect(res.examType);
      setCustomExamType('');
    } else {
      setExamTypeSelect('Custom');
      setCustomExamType(res.examType || '');
    }
    
    setAchievement(res.achievement);
    setLocation(res.location);
    setPhoto(res.photo);
    setPhotoFit(res.photoFit || 'contain');
    setYear(res.year || '2025');
    setFormOpen(true);
  };

  const handleCreateNew = () => {
    setEditingResult(null);
    setStudentName('');
    setExamTypeSelect('JEE Main');
    setCustomExamType('');
    setAchievement('');
    setLocation('State Haryana');
    setPhoto('');
    setPhotoFit('contain');
    setYear('2025');
    setFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete student results record?')) {
      try {
        await dbService.deleteResult(id);
        loadResultsList();
      } catch (err) {
        alert('Failed to delete result: ' + (err.message || err));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await dbService.saveResult({
        id: editingResult ? editingResult.id : undefined,
        studentName,
        examType: examTypeSelect === 'Custom' ? customExamType : examTypeSelect,
        achievement,
        location,
        photo,
        photoFit,
        year
      });
      setFormOpen(false);
      loadResultsList();
    } catch (err) {
      alert('Failed to save result: ' + (err.message || err));
    } finally {
      setIsSaving(false);
    }
  };

  const defaultPresets = ['JEE Main', 'NEET', 'Olympiads', 'GUJ-CET'];
  const savedCategories = Array.from(new Set(results.map(r => r.examType).filter(Boolean)));
  const allCategories = Array.from(new Set([...defaultPresets, ...savedCategories]));

  return (
    <div className="admin-card fade-in">
      <div className="admin-card-header">
        <span className="admin-card-title">Manage Student Results / Toppers</span>
        {!formOpen && (
          <button className="admin-btn" onClick={handleCreateNew}>
            <IconPlus /> Add Record
          </button>
        )}
      </div>

      {formOpen ? (
        <form onSubmit={handleSubmit} style={{ border: '1px solid #e2e8f0', padding: '20px', borderRadius: 'var(--radius-lg)' }}>
          <h4 style={{ marginBottom: '15px' }}>{editingResult ? 'Edit Record' : 'Add Topper Achievement'}</h4>
          <div className="admin-form-row">
            <div className="admin-input-group">
              <label>Student Name *</label>
              <input type="text" value={studentName} onChange={e => setStudentName(e.target.value)} required />
            </div>
            <div className="admin-input-group">
              <label>Exam Category *</label>
              <select value={examTypeSelect} onChange={e => setExamTypeSelect(e.target.value)}>
                {allCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
                <option value="Custom">Custom...</option>
              </select>
              {examTypeSelect === 'Custom' && (
                <input 
                  type="text" 
                  value={customExamType} 
                  onChange={e => setCustomExamType(e.target.value)} 
                  placeholder="Type custom exam category (e.g. Board Exams, NTSE)..." 
                  style={{ marginTop: '10px' }}
                  required 
                />
              )}
            </div>
          </div>
          <div className="admin-form-row">
            <div className="admin-input-group">
              <label>Achievement (e.g. Percentile 99.99%ile, AIR 45) *</label>
              <input type="text" value={achievement} onChange={e => setAchievement(e.target.value)} required />
            </div>
            <div className="admin-input-group">
              <label>Subtext Details (e.g. State Haryana, Marks 715/720) *</label>
              <input type="text" value={location} onChange={e => setLocation(e.target.value)} required />
            </div>
          </div>
          <div className="admin-form-row">
            <div className="admin-input-group">
              <label>Student Photo URL</label>
              <input type="text" value={photo} onChange={e => setPhoto(e.target.value)} />
              <ImageUploadCompress 
                value={photo} 
                onChange={setPhoto} 
                label="Or Upload and Compress File" 
              />
            </div>
            <div className="admin-input-group">
              <label>Photo Display Mode</label>
              <select value={photoFit} onChange={e => setPhotoFit(e.target.value)}>
                <option value="contain">Full Image (Fit / No Upper Cropping) - Recommended</option>
                <option value="cover-top">Top Focus (Show Full Head / Hair)</option>
                <option value="cover">Fill Circle (Crop to fill)</option>
              </select>
              <small style={{ color: '#64748b', fontSize: '0.78rem', marginTop: '4px', display: 'block' }}>
                "Full Image" guarantees the student's head and hair are never cropped at the top.
              </small>
            </div>
            <div className="admin-input-group" style={{ maxWidth: '140px' }}>
              <label>Academic Year *</label>
              <input type="text" value={year} onChange={e => setYear(e.target.value)} required />
            </div>
          </div>

          {photo && (
            <div style={{ margin: '15px 0', display: 'flex', alignItems: 'center', gap: '15px', background: '#fff5f8', padding: '12px 18px', borderRadius: '12px', border: '1px solid #fbcfe8' }}>
              <div className="result-photo-wrap" style={{ width: '90px', height: '90px', margin: 0, flexShrink: 0 }}>
                <img 
                  src={photo} 
                  className={`result-photo fit-${photoFit}`} 
                  alt="Live Preview" 
                />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#9d174d' }}>
                  Live Preview (Pink Circle)
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                  Verify that the student's full head, hair, and face are completely visible before saving.
                </div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="submit" className="admin-btn" disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Record'}</button>
            <button type="button" className="admin-btn secondary" onClick={() => setFormOpen(false)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Photo</th>
                <th>Student Name</th>
                <th>Exam Category</th>
                <th>Year</th>
                <th>Rank / Score</th>
                <th>Details</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {results.map(res => (
                <tr key={res.id}>
                  <td>
                    <div className="result-photo-wrap" style={{ width: '44px', height: '44px', margin: 0, borderWidth: '2px', padding: '2px' }}>
                      <img 
                        src={res.photo} 
                        className={`result-photo ${res.photoFit ? `fit-${res.photoFit}` : 'fit-contain'}`} 
                        alt={res.studentName} 
                      />
                    </div>
                  </td>
                  <td style={{ fontWeight: 600 }}>{res.studentName}</td>
                  <td><span className="status-badge new">{res.examType}</span></td>
                  <td><strong>{res.year || '2025'}</strong></td>
                  <td style={{ color: 'var(--selection-blue)', fontWeight: 700 }}>{res.achievement}</td>
                  <td>{res.location}</td>
                  <td>
                    <div className="table-actions">
                      <button className="table-action-btn" onClick={() => handleEdit(res)} title="Edit Record"><IconEdit /></button>
                      <button className="table-action-btn delete" onClick={() => handleDelete(res.id)} title="Delete Record"><IconTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ---------------- ADMIN ALUMNI SUB-VIEW ----------------
function AdminAlumni() {
  const [alumni, setAlumni] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingAlumni, setEditingAlumni] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [name, setName] = useState('');
  const [college, setCollege] = useState('');
  const [currentRole, setCurrentRole] = useState('');
  const [batch, setBatch] = useState('');
  const [photo, setPhoto] = useState('');
  const [photoFit, setPhotoFit] = useState('contain');

  const loadAlumniList = () => setAlumni(dbService.getAlumni());

  useEffect(() => {
    loadAlumniList();
  }, []);

  const handleEdit = (alm) => {
    setEditingAlumni(alm);
    setName(alm.name || '');
    setCollege(alm.college || '');
    setCurrentRole(alm.currentRole || alm.course || '');
    setBatch(alm.batch || '');
    setPhoto(alm.photo || '');
    setPhotoFit(alm.photoFit || 'contain');
    setFormOpen(true);
  };

  const handleCreateNew = () => {
    setEditingAlumni(null);
    setName('');
    setCollege('');
    setCurrentRole('');
    setBatch('');
    setPhoto('');
    setPhotoFit('contain');
    setFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this alumni record?')) {
      try {
        await dbService.deleteAlumni(id);
        loadAlumniList();
      } catch (err) {
        alert('Failed to delete alumni: ' + (err.message || err));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await dbService.saveAlumni({
        id: editingAlumni ? editingAlumni.id : undefined,
        name,
        currentRole,
        course: currentRole,
        college,
        batch,
        photo,
        photoFit
      });
      setFormOpen(false);
      loadAlumniList();
    } catch (err) {
      alert('Failed to save alumni: ' + (err.message || err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="admin-card fade-in">
      <div className="admin-card-header">
        <span className="admin-card-title">Manage Alumni Network</span>
        {!formOpen && (
          <button className="admin-btn" onClick={handleCreateNew}>
            <IconPlus /> Add Alumni Profile
          </button>
        )}
      </div>

      {formOpen ? (
        <form onSubmit={handleSubmit} style={{ border: '1px solid #e2e8f0', padding: '20px', borderRadius: 'var(--radius-lg)' }}>
          <h4 style={{ marginBottom: '15px' }}>{editingAlumni ? `Edit Profile: ${editingAlumni.name || 'Alumni'}` : 'Add New Alumni Profile'}</h4>
          
          <div className="admin-form-row">
            <div className="admin-input-group">
              <label>Alumni Full Name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Dr. Aman Sharma" />
            </div>
            <div className="admin-input-group">
              <label>Degree / Current Role</label>
              <input type="text" value={currentRole} onChange={e => setCurrentRole(e.target.value)} placeholder="e.g. MBBS, Resident Doctor / Software Engineer" />
            </div>
          </div>

          <div className="admin-form-row">
            <div className="admin-input-group">
              <label>College / University</label>
              <input type="text" value={college} onChange={e => setCollege(e.target.value)} placeholder="e.g. AIIMS New Delhi / IIT Bombay" />
            </div>
            <div className="admin-input-group">
              <label>Batch Year</label>
              <input type="text" value={batch} onChange={e => setBatch(e.target.value)} placeholder="e.g. 2021-2022" />
            </div>
          </div>

          <div className="admin-form-row">
            <div className="admin-input-group" style={{ flex: 1 }}>
              <label>Alumni Photo URL / Upload</label>
              <input type="text" value={photo} onChange={e => setPhoto(e.target.value)} placeholder="Paste image link or upload below" />
              <ImageUploadCompress 
                value={photo} 
                onChange={setPhoto} 
                label="Click or Drag File to Upload & Compress Alumni Photo" 
              />
            </div>
            <div className="admin-input-group" style={{ minWidth: '220px' }}>
              <label>Photo Display Mode</label>
              <select value={photoFit} onChange={e => setPhotoFit(e.target.value)}>
                <option value="contain">Full Image (Fit / No Upper Cropping) - Recommended</option>
                <option value="cover-top">Top Focus (Show Full Head / Hair)</option>
                <option value="cover">Fill Circle (Crop to fill)</option>
              </select>
              <small style={{ color: '#64748b', fontSize: '0.78rem', marginTop: '4px', display: 'block' }}>
                "Full Image" guarantees the alumni's head and hair are never cropped at the top.
              </small>
            </div>
          </div>

          {photo && (
            <div style={{ marginTop: '15px', display: 'flex', alignItems: 'center', gap: '15px', background: '#eff6ff', padding: '12px 18px', borderRadius: '12px', border: '1px solid #bfdbfe' }}>
              <div className="alumni-photo-wrap" style={{ width: '80px', height: '80px', margin: 0, flexShrink: 0 }}>
                <img src={photo} alt="Preview" className={`alumni-photo fit-${photoFit}`} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#1d4ed8' }}>
                  Live Preview (Blue Circle Frame)
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                  Verify that the alumni's full head, hair, and face are completely visible before saving.
                </div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            <button type="submit" className="admin-btn" disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Alumni Profile'}</button>
            <button type="button" className="admin-btn secondary" onClick={() => setFormOpen(false)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Photo</th>
                <th>Name</th>
                <th>Degree / Current Role</th>
                <th>College / University</th>
                <th>Batch Year</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {alumni.map(alm => (
                <tr key={alm.id}>
                  <td>
                    {alm.photo ? (
                      <div className="alumni-photo-wrap" style={{ width: '45px', height: '45px', margin: 0, borderWidth: '2.5px', padding: '1px' }}>
                        <img 
                          src={alm.photo} 
                          alt={alm.name || 'Alumni'} 
                          className={`alumni-photo ${alm.photoFit ? `fit-${alm.photoFit}` : 'fit-contain'}`}
                        />
                      </div>
                    ) : (
                      <div style={{ width: '45px', height: '45px', borderRadius: '50%', backgroundColor: '#eff6ff', border: '2px solid #2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', color: '#2563eb' }}>
                        👤
                      </div>
                    )}
                  </td>
                  <td style={{ fontWeight: 600 }}>{alm.name || '-'}</td>
                  <td>{alm.currentRole || alm.course || '-'}</td>
                  <td>{alm.college || '-'}</td>
                  <td>{alm.batch ? (alm.batch.toString().startsWith('Batch') ? alm.batch : `Batch ${alm.batch}`) : '-'}</td>
                  <td>
                    <div className="table-actions">
                      <button className="table-action-btn" onClick={() => handleEdit(alm)} title="Edit"><IconEdit /></button>
                      <button className="table-action-btn delete" onClick={() => handleDelete(alm.id)} title="Delete"><IconTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ---------------- ADMIN PAGES SUB-VIEW ----------------
function AdminPages() {
  const [pages, setPages] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingPage, setEditingPage] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [content, setContent] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [keywords, setKeywords] = useState('');
  const [focusKeyword, setFocusKeyword] = useState('');
  const [aboutData, setAboutData] = useState(null);

  const isAboutPage = slug === 'about-apex-jind' || editingPage?.id === 'p1';

  const loadPagesList = () => setPages(dbService.getPages());

  useEffect(() => {
    loadPagesList();
  }, []);

  const handleTitleChange = (val) => {
    setTitle(val);
    if (!editingPage) {
      setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
    }
  };

  const handleEdit = (page) => {
    setEditingPage(page);
    setTitle(page.title || '');
    setSlug(page.slug || '');
    setContent(page.content || '');
    setMetaTitle(page.metaTitle || '');
    setMetaDescription(page.metaDescription || '');
    setKeywords(page.keywords || '');
    setFocusKeyword(page.focusKeyword || '');
    if (page.slug === 'about-apex-jind' || page.id === 'p1' || page.aboutData) {
      setAboutData(mergeAboutData(page.aboutData));
    } else {
      setAboutData(null);
    }
    setFormOpen(true);
  };

  const handleCreateNew = () => {
    setEditingPage(null);
    setTitle('');
    setSlug('');
    setContent('');
    setMetaTitle('');
    setMetaDescription('');
    setKeywords('');
    setFocusKeyword('');
    setAboutData(null);
    setFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this custom page? It will stop ranking on google.')) {
      try {
        await dbService.deletePage(id);
        loadPagesList();
      } catch (err) {
        alert('Failed to delete page: ' + (err.message || err));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload = {
        id: editingPage ? editingPage.id : undefined,
        title,
        slug,
        content,
        metaTitle,
        metaDescription,
        keywords,
        focusKeyword
      };
      if (isAboutPage && aboutData) {
        payload.aboutData = aboutData;
      }
      await dbService.savePage(payload);
      setFormOpen(false);
      loadPagesList();
    } catch (err) {
      alert('Failed to save page: ' + (err.message || err));
    } finally {
      setIsSaving(false);
    }
  };

  const updateStat = (idx, field, val) => {
    setAboutData(prev => {
      const stats = [...(prev.stats || [])];
      stats[idx] = { ...stats[idx], [field]: val };
      return { ...prev, stats };
    });
  };

  const updateDirectorPara = (idx, val) => {
    setAboutData(prev => {
      const directorParagraphs = [...(prev.directorParagraphs || [])];
      directorParagraphs[idx] = val;
      return { ...prev, directorParagraphs };
    });
  };

  const updatePattern = (patIdx, field, val) => {
    setAboutData(prev => {
      const patterns = [...(prev.patterns || [])];
      patterns[patIdx] = { ...patterns[patIdx], [field]: val };
      return { ...prev, patterns };
    });
  };

  const updatePatternTest = (patIdx, tIdx, val) => {
    setAboutData(prev => {
      const patterns = [...(prev.patterns || [])];
      const tests = [...(patterns[patIdx].tests || [])];
      tests[tIdx] = val;
      patterns[patIdx] = { ...patterns[patIdx], tests };
      return { ...prev, patterns };
    });
  };

  const handleDirectorPhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setAboutData(prev => ({ ...prev, directorPhoto: ev.target.result }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="admin-card fade-in">
      <div className="admin-card-header">
        <span className="admin-card-title">Manage Dynamic Custom Pages</span>
        {!formOpen && (
          <button className="admin-btn" onClick={handleCreateNew}>
            <IconPlus /> Add Custom Page
          </button>
        )}
      </div>

      {formOpen ? (
        <form onSubmit={handleSubmit} style={{ border: '1px solid #e2e8f0', padding: '20px', borderRadius: 'var(--radius-lg)' }}>
          <h4 style={{ marginBottom: '15px', color: 'var(--navy-dark)', fontFamily: 'var(--font-family)' }}>
            {editingPage ? `Edit Page: ${editingPage.title}` : 'Create Dynamic Institutional Page'}
          </h4>
          <div className="admin-form-row">
            <div className="admin-input-group">
              <label>Page Header Title *</label>
              <input type="text" value={title} onChange={e => handleTitleChange(e.target.value)} required />
            </div>
            <div className="admin-input-group">
              <label>Custom URL Slug (Edit separately for short SEO URL) *</label>
              <input 
                type="text" 
                value={slug} 
                onChange={e => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, ''))} 
                placeholder="e.g. chemistry-syllabus-update" 
                required 
              />
            </div>
          </div>

          <div className="admin-card" style={{ padding: '15px', backgroundColor: '#f8fafc', marginBottom: '15px' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--navy-dark)', display: 'block', marginBottom: '10px' }}>Google SEO Ranking Attributes</span>
            <div className="admin-form-row">
              <div className="admin-input-group">
                <label>Meta Search Title</label>
                <input type="text" value={metaTitle} onChange={e => setMetaTitle(e.target.value)} placeholder="Apex Jind - custom page keywords" />
              </div>
              <div className="admin-input-group">
                <label>Meta Search Keywords (comma-separated)</label>
                <input type="text" value={keywords} onChange={e => setKeywords(e.target.value)} placeholder="neet coaching jind, physics tuition, apex" />
              </div>
            </div>
            <div className="admin-input-group" style={{ marginBottom: 0 }}>
              <label>Meta Search Description (Google Snippet Description)</label>
              <input type="text" value={metaDescription} onChange={e => setMetaDescription(e.target.value)} placeholder="Brief summaries of this page displaying in google search listings." />
            </div>
          </div>

          {isAboutPage && aboutData ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '18px' }}>
              {/* 1. Hero Banner & Stats */}
              <div className="admin-card" style={{ padding: '16px', backgroundColor: '#fdf2f8', border: '1px solid #fbcfe8', marginBottom: 0 }}>
                <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#9f1239', display: 'block', marginBottom: '12px' }}>
                  1. About Us Hero Banner & Highlight Stats
                </span>
                <div className="admin-form-row">
                  <div className="admin-input-group">
                    <label>Top Badge</label>
                    <input type="text" value={aboutData.heroBadge || ''} onChange={e => setAboutData({ ...aboutData, heroBadge: e.target.value })} />
                  </div>
                  <div className="admin-input-group">
                    <label>Main Hero Heading (H1)</label>
                    <input type="text" value={aboutData.heroTitle || ''} onChange={e => setAboutData({ ...aboutData, heroTitle: e.target.value })} />
                  </div>
                </div>
                <div className="admin-input-group">
                  <label>Hero Subtitle</label>
                  <textarea rows="2" value={aboutData.heroSubtitle || ''} onChange={e => setAboutData({ ...aboutData, heroSubtitle: e.target.value })} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
                  {(aboutData.stats || []).map((st, idx) => (
                    <div key={idx} style={{ background: '#fff', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569' }}>Stat #{idx + 1}</label>
                      <input type="text" placeholder="Value (e.g. 15+)" value={st.num || ''} onChange={e => updateStat(idx, 'num', e.target.value)} style={{ marginBottom: '6px' }} />
                      <input type="text" placeholder="Label" value={st.label || ''} onChange={e => updateStat(idx, 'label', e.target.value)} />
                    </div>
                  ))}
                </div>
              </div>

              {/* 2. Director's Message */}
              <div className="admin-card" style={{ padding: '16px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', marginBottom: 0 }}>
                <span style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--navy-dark)', display: 'block', marginBottom: '12px' }}>
                  2. Director&apos;s Message Section
                </span>
                <div className="admin-form-row">
                  <div className="admin-input-group">
                    <label>Section Tag</label>
                    <input type="text" value={aboutData.directorSectionTag || ''} onChange={e => setAboutData({ ...aboutData, directorSectionTag: e.target.value })} />
                  </div>
                  <div className="admin-input-group">
                    <label>Section Title</label>
                    <input type="text" value={aboutData.directorSectionTitle || ''} onChange={e => setAboutData({ ...aboutData, directorSectionTitle: e.target.value })} />
                  </div>
                </div>
                <div className="admin-form-row">
                  <div className="admin-input-group">
                    <label>Director Role Label</label>
                    <input type="text" value={aboutData.directorRoleLabel || ''} onChange={e => setAboutData({ ...aboutData, directorRoleLabel: e.target.value })} />
                  </div>
                  <div className="admin-input-group">
                    <label>Director Name</label>
                    <input type="text" value={aboutData.directorName || ''} onChange={e => setAboutData({ ...aboutData, directorName: e.target.value })} />
                  </div>
                  <div className="admin-input-group">
                    <label>Director Qualifications</label>
                    <input type="text" value={aboutData.directorDegrees || ''} onChange={e => setAboutData({ ...aboutData, directorDegrees: e.target.value })} />
                  </div>
                </div>
                <div className="admin-input-group">
                  <label>Director Photo (URL or Upload New Image)</label>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <input type="text" value={aboutData.directorPhoto || ''} onChange={e => setAboutData({ ...aboutData, directorPhoto: e.target.value })} style={{ flex: 1, minWidth: '200px' }} />
                    <input type="file" accept="image/*" onChange={handleDirectorPhotoUpload} style={{ maxWidth: '230px' }} />
                  </div>
                </div>
                <div className="admin-input-group">
                  <label>Greeting</label>
                  <input type="text" value={aboutData.directorGreeting || ''} onChange={e => setAboutData({ ...aboutData, directorGreeting: e.target.value })} />
                </div>
                <div className="admin-input-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label style={{ marginBottom: 0 }}>Message Paragraphs</label>
                    <button
                      type="button"
                      className="admin-btn secondary"
                      style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                      onClick={() => setAboutData({ ...aboutData, directorParagraphs: [...(aboutData.directorParagraphs || []), ''] })}
                    >
                      + Add Paragraph
                    </button>
                  </div>
                  {(aboutData.directorParagraphs || []).map((para, pIdx) => (
                    <div key={pIdx} style={{ display: 'flex', gap: '8px', marginBottom: '8px', alignItems: 'flex-start' }}>
                      <textarea rows="3" value={para} onChange={e => updateDirectorPara(pIdx, e.target.value)} style={{ flex: 1 }} />
                      <button
                        type="button"
                        className="table-action-btn delete"
                        title="Remove Paragraph"
                        onClick={() => setAboutData({ ...aboutData, directorParagraphs: aboutData.directorParagraphs.filter((_, i) => i !== pIdx) })}
                      >
                        <IconTrash />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="admin-form-row">
                  <div className="admin-input-group" style={{ marginBottom: 0 }}>
                    <label>Signoff Name</label>
                    <input type="text" value={aboutData.directorSignoffName || ''} onChange={e => setAboutData({ ...aboutData, directorSignoffName: e.target.value })} />
                  </div>
                  <div className="admin-input-group" style={{ marginBottom: 0 }}>
                    <label>Signoff Subtitle</label>
                    <input type="text" value={aboutData.directorSignoffSub || ''} onChange={e => setAboutData({ ...aboutData, directorSignoffSub: e.target.value })} />
                  </div>
                </div>
              </div>

              {/* 3. Academic Pattern & Test Series */}
              <div className="admin-card" style={{ padding: '16px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', marginBottom: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--navy-dark)' }}>
                    3. Academic Pattern & Test Series Cards
                  </span>
                  <button
                    type="button"
                    className="admin-btn secondary"
                    style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                    onClick={() => setAboutData({
                      ...aboutData,
                      patterns: [...(aboutData.patterns || []), { title: 'New Class Pattern', desc: '', testSeriesTitle: 'Test Series :-', tests: [''] }]
                    })}
                  >
                    + Add Pattern Card
                  </button>
                </div>
                <div className="admin-form-row">
                  <div className="admin-input-group">
                    <label>Section Tag</label>
                    <input type="text" value={aboutData.patternSectionTag || ''} onChange={e => setAboutData({ ...aboutData, patternSectionTag: e.target.value })} />
                  </div>
                  <div className="admin-input-group">
                    <label>Section Title</label>
                    <input type="text" value={aboutData.patternSectionTitle || ''} onChange={e => setAboutData({ ...aboutData, patternSectionTitle: e.target.value })} />
                  </div>
                </div>
                <div className="admin-input-group">
                  <label>Section Description</label>
                  <input type="text" value={aboutData.patternSectionDesc || ''} onChange={e => setAboutData({ ...aboutData, patternSectionDesc: e.target.value })} />
                </div>

                {(aboutData.patterns || []).map((pat, patIdx) => (
                  <div key={patIdx} style={{ background: '#fff', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <strong style={{ color: '#9f1239', fontSize: '0.85rem' }}>Pattern Card #{patIdx + 1}</strong>
                      {(aboutData.patterns || []).length > 1 && (
                        <button
                          type="button"
                          className="table-action-btn delete"
                          onClick={() => setAboutData({ ...aboutData, patterns: aboutData.patterns.filter((_, i) => i !== patIdx) })}
                        >
                          <IconTrash />
                        </button>
                      )}
                    </div>
                    <div className="admin-form-row">
                      <div className="admin-input-group">
                        <label>Card Heading</label>
                        <input type="text" value={pat.title || ''} onChange={e => updatePattern(patIdx, 'title', e.target.value)} />
                      </div>
                      <div className="admin-input-group">
                        <label>Test Series Box Heading</label>
                        <input type="text" value={pat.testSeriesTitle || ''} onChange={e => updatePattern(patIdx, 'testSeriesTitle', e.target.value)} />
                      </div>
                    </div>
                    <div className="admin-input-group">
                      <label>Card Description</label>
                      <textarea rows="2" value={pat.desc || ''} onChange={e => updatePattern(patIdx, 'desc', e.target.value)} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <label style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: 0 }}>Test Series Bullet Points</label>
                        <button
                          type="button"
                          className="admin-btn secondary"
                          style={{ padding: '3px 8px', fontSize: '0.75rem' }}
                          onClick={() => updatePattern(patIdx, 'tests', [...(pat.tests || []), ''])}
                        >
                          + Add Bullet
                        </button>
                      </div>
                      {(pat.tests || []).map((tItem, tIdx) => (
                        <div key={tIdx} style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}>
                          <input type="text" value={tItem} onChange={e => updatePatternTest(patIdx, tIdx, e.target.value)} style={{ flex: 1 }} />
                          <button
                            type="button"
                            className="table-action-btn delete"
                            onClick={() => updatePattern(patIdx, 'tests', (pat.tests || []).filter((_, i) => i !== tIdx))}
                          >
                            <IconTrash />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* 4. Weekend Advantage & CTA */}
              <div className="admin-card" style={{ padding: '16px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', marginBottom: 0 }}>
                <span style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--navy-dark)', display: 'block', marginBottom: '12px' }}>
                  4. Weekend Advantage & Bottom Call-to-Action
                </span>
                <div className="admin-form-row">
                  <div className="admin-input-group">
                    <label>Weekend Badge</label>
                    <input type="text" value={aboutData.weekendTag || ''} onChange={e => setAboutData({ ...aboutData, weekendTag: e.target.value })} />
                  </div>
                  <div className="admin-input-group">
                    <label>CTA Heading</label>
                    <input type="text" value={aboutData.ctaTitle || ''} onChange={e => setAboutData({ ...aboutData, ctaTitle: e.target.value })} />
                  </div>
                </div>
                <div className="admin-input-group">
                  <label>Weekend Session Text</label>
                  <textarea rows="2" value={aboutData.weekendText || ''} onChange={e => setAboutData({ ...aboutData, weekendText: e.target.value })} />
                </div>
                <div className="admin-input-group" style={{ marginBottom: 0 }}>
                  <label>CTA Description</label>
                  <textarea rows="2" value={aboutData.ctaDesc || ''} onChange={e => setAboutData({ ...aboutData, ctaDesc: e.target.value })} />
                </div>
              </div>
            </div>
          ) : (
            <ContentEditorWithToolbar
              label="Page HTML Content Body (Use Heading buttons to structure your page content)"
              value={content}
              onChange={setContent}
              rows={10}
              placeholder="Write your custom institutional page content with headings, lists, and paragraphs..."
            />
          )}

          <SeoChecklistAssistant
            title={title}
            metaTitle={metaTitle}
            metaDescription={metaDescription}
            slug={slug}
            content={isAboutPage ? (aboutData?.heroSubtitle || '') + ' ' + (aboutData?.weekendText || '') : content}
            coverImage=""
            focusKeyword={focusKeyword}
            setFocusKeyword={setFocusKeyword}
            basePath={slug === 'about-apex-jind' ? '/' : '/pages/'}
          />

          <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
            <button type="submit" className="admin-btn" disabled={isSaving}>{isSaving ? 'Saving...' : (isAboutPage ? 'Save About Us Page' : 'Save Custom Page')}</button>
            <button type="button" className="admin-btn secondary" onClick={() => setFormOpen(false)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Page Title</th>
                <th>URL Slug Path</th>
                <th>SEO Keywords</th>
                <th>Last Updated</th>
                <th>Link</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pages.map(page => (
                <tr key={page.id}>
                  <td style={{ fontWeight: 600 }}>{page.title}</td>
                  <td><code>{page.slug === 'about-apex-jind' ? '/about' : `/pages/${page.slug}`}</code></td>
                  <td>{page.keywords || 'None'}</td>
                  <td>{new Date(page.lastUpdated).toLocaleDateString()}</td>
                  <td>
                    <a href={page.slug === 'about-apex-jind' ? '/about' : `/pages/${page.slug}`} target="_blank" rel="noreferrer" style={{ color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                      Open <IconExternalLink />
                    </a>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button className="table-action-btn" onClick={() => handleEdit(page)}><IconEdit /></button>
                      <button className="table-action-btn delete" onClick={() => handleDelete(page.id)}><IconTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ---------------- ADMIN BLOG POSTS SUB-VIEW ----------------
function AdminPosts() {
  const [posts, setPosts] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [content, setContent] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [keywords, setKeywords] = useState('');
  const [focusKeyword, setFocusKeyword] = useState('');
  const [categorySelect, setCategorySelect] = useState('JEE');
  const [customCategory, setCustomCategory] = useState('');

  const loadPostsList = () => setPosts(dbService.getPosts());

  useEffect(() => {
    loadPostsList();
  }, []);

  const handleTitleChange = (val) => {
    setTitle(val);
    if (!editingPost) {
      setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
    }
  };

  const handleEdit = (post) => {
    setEditingPost(post);
    setTitle(post.title);
    setSlug(post.slug);
    setContent(post.content);
    setCoverImage(post.coverImage);
    setMetaTitle(post.metaTitle);
    setMetaDescription(post.metaDescription);
    setKeywords(post.keywords);
    setFocusKeyword(post.focusKeyword || '');
    
    const PREDEFINED = ['JEE', 'NEET', 'Olympiads', 'Announcements', 'Academic Guides', 'Admission Alerts'];
    if (PREDEFINED.includes(post.category)) {
      setCategorySelect(post.category);
      setCustomCategory('');
    } else {
      setCategorySelect('Custom');
      setCustomCategory(post.category || '');
    }
    
    setFormOpen(true);
  };

  const handleCreateNew = () => {
    setEditingPost(null);
    setTitle('');
    setSlug('');
    setContent('');
    setCoverImage('');
    setMetaTitle('');
    setMetaDescription('');
    setKeywords('');
    setFocusKeyword('');
    setCategorySelect('JEE');
    setCustomCategory('');
    setFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this blog post/announcement?')) {
      try {
        await dbService.deletePost(id);
        loadPostsList();
      } catch (err) {
        alert('Failed to delete post: ' + (err.message || err));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await dbService.savePost({
        id: editingPost ? editingPost.id : undefined,
        title,
        slug,
        content,
        coverImage,
        metaTitle,
        metaDescription,
        keywords,
        focusKeyword,
        category: categorySelect === 'Custom' ? customCategory : categorySelect
      });
      setFormOpen(false);
      loadPostsList();
    } catch (err) {
      alert('Failed to save post: ' + (err.message || err));
    } finally {
      setIsSaving(false);
    }
  };

  const defaultBlogPresets = ['JEE', 'NEET', 'Olympiads', 'Announcements', 'Academic Guides', 'Admission Alerts'];
  const savedBlogCategories = Array.from(new Set(posts.map(p => p.category).filter(Boolean)));
  const allBlogCategories = Array.from(new Set([...defaultBlogPresets, ...savedBlogCategories]));

  return (
    <div className="admin-card fade-in">
      <div className="admin-card-header">
        <span className="admin-card-title">Manage News Blogs & Announcements</span>
        {!formOpen && (
          <button className="admin-btn" onClick={handleCreateNew}>
            <IconPlus /> Add Announcement
          </button>
        )}
      </div>

      {formOpen ? (
        <form onSubmit={handleSubmit} style={{ border: '1px solid #e2e8f0', padding: '20px', borderRadius: 'var(--radius-lg)' }}>
          <h4 style={{ marginBottom: '15px', color: 'var(--navy-dark)', fontFamily: 'var(--font-family)' }}>
            {editingPost ? `Edit Post: ${editingPost.title}` : 'Write Dynamic Blog Post/Update'}
          </h4>
          <div className="admin-form-row">
            <div className="admin-input-group">
              <label>Article Title *</label>
              <input type="text" value={title} onChange={e => handleTitleChange(e.target.value)} required />
            </div>
            <div className="admin-input-group">
              <label>URL Slug Path *</label>
              <input 
                type="text" 
                value={slug} 
                onChange={e => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, ''))} 
                required 
              />
            </div>
          </div>
          <div className="admin-form-row">
            <div className="admin-input-group">
              <label>Category Label *</label>
              <select value={categorySelect} onChange={e => setCategorySelect(e.target.value)}>
                {allBlogCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
                <option value="Custom">Custom...</option>
              </select>
              {categorySelect === 'Custom' && (
                <input 
                  type="text" 
                  value={customCategory} 
                  onChange={e => setCustomCategory(e.target.value)} 
                  placeholder="Type custom category name..." 
                  style={{ marginTop: '10px' }}
                  required 
                />
              )}
            </div>
            <div className="admin-input-group">
              <label>Cover Image Source URL</label>
              <input type="text" value={coverImage} onChange={e => setCoverImage(e.target.value)} />
              <ImageUploadCompress 
                value={coverImage} 
                onChange={setCoverImage} 
                label="Or Upload and Compress File" 
              />
            </div>
          </div>

          <div className="admin-card" style={{ padding: '15px', backgroundColor: '#f8fafc', marginBottom: '15px' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--navy-dark)', display: 'block', marginBottom: '10px' }}>Google SEO Ranking Attributes</span>
            <div className="admin-form-row">
              <div className="admin-input-group">
                <label>Meta Search Title</label>
                <input type="text" value={metaTitle} onChange={e => setMetaTitle(e.target.value)} placeholder="Write custom title keywords" />
              </div>
              <div className="admin-input-group">
                <label>Meta Search Keywords (comma-separated)</label>
                <input type="text" value={keywords} onChange={e => setKeywords(e.target.value)} placeholder="boards prep, jee main exam" />
              </div>
            </div>
            <div className="admin-input-group" style={{ marginBottom: 0 }}>
              <label>Meta Search Description (Google Snippet Description)</label>
              <input type="text" value={metaDescription} onChange={e => setMetaDescription(e.target.value)} />
            </div>
          </div>

          <ContentEditorWithToolbar
            label="Article Content Body (Use Heading buttons to structure your article for SEO)"
            value={content}
            onChange={setContent}
            rows={12}
            placeholder="Write your article with <h2> section headings, <h3> subtopics, bullet lists, and bold highlights..."
          />

          <SeoChecklistAssistant
            title={title}
            metaTitle={metaTitle}
            metaDescription={metaDescription}
            slug={slug}
            content={content}
            coverImage={coverImage}
            focusKeyword={focusKeyword}
            setFocusKeyword={setFocusKeyword}
            basePath="/posts/"
          />

          <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
            <button type="submit" className="admin-btn" disabled={isSaving}>{isSaving ? 'Publishing...' : 'Publish Update'}</button>
            <button type="button" className="admin-btn secondary" onClick={() => setFormOpen(false)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Slug Path</th>
                <th>Category</th>
                <th>Publish Date</th>
                <th>Link</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map(post => (
                <tr key={post.id}>
                  <td style={{ fontWeight: 600 }}>{post.title}</td>
                  <td><code>/posts/{post.slug}</code></td>
                  <td>
                    <span className="status-badge new">{post.category}</span>
                  </td>
                  <td>{post.publishDate}</td>
                  <td>
                    <a href={`/posts/${post.slug}`} target="_blank" rel="noreferrer" style={{ color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                      Open <IconExternalLink />
                    </a>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button className="table-action-btn" onClick={() => handleEdit(post)}><IconEdit /></button>
                      <button className="table-action-btn delete" onClick={() => handleDelete(post.id)}><IconTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ---------------- ADMIN QUICK LINKS SUB-VIEW ----------------
function AdminResources() {
  const [resources, setResources] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState('answer-key');
  const [linkUrl, setLinkUrl] = useState('');

  const loadResources = () => setResources(dbService.getResources());

  useEffect(() => {
    loadResources();
  }, []);

  const handleEdit = (res) => {
    setEditingId(res.id);
    setTitle(res.title);
    setType(res.type);
    setLinkUrl(res.linkUrl);
  };

  const handleCreateNew = () => {
    setEditingId('new');
    setTitle('');
    setType('answer-key');
    setLinkUrl('#');
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this download link?')) {
      try {
        await dbService.deleteResource(id);
        loadResources();
      } catch (err) {
        alert('Failed to delete resource: ' + (err.message || err));
      }
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title || !linkUrl) return;
    setIsSaving(true);
    try {
      await dbService.saveResource({
        id: editingId === 'new' ? undefined : editingId,
        title,
        type,
        linkUrl
      });
      setEditingId(null);
      loadResources();
    } catch (err) {
      alert('Failed to save resource: ' + (err.message || err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="admin-card fade-in">
      <div className="admin-card-header">
        <span className="admin-card-title">Manage Quick Download Links</span>
        {!editingId && (
          <button className="admin-btn" onClick={handleCreateNew}>
            <IconPlus /> Add Link
          </button>
        )}
      </div>

      {editingId ? (
        <form onSubmit={handleSave} style={{ border: '1px solid #e2e8f0', padding: '15px', borderRadius: 'var(--radius-lg)', marginBottom: '20px' }}>
          <h4 style={{ marginBottom: '12px' }}>{editingId === 'new' ? 'Add Quick Resource' : 'Edit Link Details'}</h4>
          <div className="admin-form-row">
            <div className="admin-input-group">
              <label>Resource / File Title</label>
              <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. JEE Main 2026 Paper Key" required />
            </div>
            <div className="admin-input-group">
              <label>Link Type</label>
              <select value={type} onChange={e => setType(e.target.value)}>
                <option value="answer-key">Answer Key & Solution</option>
                <option value="admit-card">Admit Card Alerts</option>
                <option value="news">News & Events</option>
              </select>
            </div>
          </div>
          <div className="admin-input-group">
            <label>Link Target URL</label>
            <input type="text" value={linkUrl} onChange={e => setLinkUrl(e.target.value)} required />
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="submit" className="admin-btn" disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Resource Link'}</button>
            <button type="button" className="admin-btn secondary" onClick={() => setEditingId(null)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Resource Category</th>
                <th>Target Action URL</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {resources.map(res => (
                <tr key={res.id}>
                  <td style={{ fontWeight: 600 }}>{res.title}</td>
                  <td>
                    <span className="status-badge new" style={{ textTransform: 'capitalize' }}>
                      {res.type.replace('-', ' ')}
                    </span>
                  </td>
                  <td><code>{res.linkUrl}</code></td>
                  <td>
                    <div className="table-actions">
                      <button className="table-action-btn" onClick={() => handleEdit(res)}><IconEdit /></button>
                      <button className="table-action-btn delete" onClick={() => handleDelete(res.id)}><IconTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ---------------- ADMIN LEAD ENQUIRIES SUB-VIEW ----------------
function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [courses, setCourses] = useState([]);

  const loadEnquiriesList = async () => {
    if (dbService.fetchEnquiries) {
      const list = await dbService.fetchEnquiries();
      setEnquiries(list || []);
    } else {
      setEnquiries(dbService.getEnquiries());
    }
  };

  useEffect(() => {
    loadEnquiriesList();
    setCourses(dbService.getCourses());
  }, []);

  const handleToggleStatus = (id, currentStatus) => {
    const nextStatus = currentStatus === 'New' ? 'Contacted' : 'New';
    dbService.updateEnquiryStatus(id, nextStatus);
    loadEnquiriesList();
  };

  const handleDelete = (id) => {
    if (confirm('Remove this lead from records?')) {
      dbService.deleteEnquiry(id);
      loadEnquiriesList();
    }
  };

  const getCourseTitle = (cid) => {
    const course = courses.find(c => c.id === cid);
    return course ? course.title : 'General Enquiry';
  };

  return (
    <div className="admin-card fade-in">
      <div className="admin-card-header">
        <span className="admin-card-title">Student Admissions Leads Tracking</span>
      </div>
      <p style={{ fontSize: '0.82rem', color: 'var(--light-gray)', marginBottom: '20px' }}>These leads are generated from the student callback forms, OMR enquiry forms, and inline quick contact boxes.</p>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Mobile</th>
              <th>Parent Mobile</th>
              <th>Target Course</th>
              <th>Timestamp</th>
              <th>Admissions Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {enquiries.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: 'var(--light-gray)' }}>
                  No lead enquiries submitted yet.
                </td>
              </tr>
            ) : (
              enquiries.map(enq => (
                <tr key={enq.id}>
                  <td style={{ fontWeight: 600 }}>{enq.studentName}</td>
                  <td><a href={`tel:${enq.phone}`} style={{ color: 'var(--primary-blue)', fontWeight: 600 }}>{enq.phone}</a></td>
                  <td>{enq.parentPhone || 'Not provided'}</td>
                  <td><span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--navy-dark)' }}>{getCourseTitle(enq.courseId)}</span></td>
                  <td>{new Date(enq.timestamp).toLocaleString()}</td>
                  <td>
                    <button 
                      className={`status-badge ${enq.status === 'New' ? 'new' : 'contacted'}`}
                      style={{ border: 'none', cursor: 'pointer' }}
                      onClick={() => handleToggleStatus(enq.id, enq.status)}
                      title="Click to toggle status"
                    >
                      {enq.status} (Toggle)
                    </button>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button className="table-action-btn delete" onClick={() => handleDelete(enq.id)}><IconTrash /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------------- ADMIN SCHOLARSHIPS SUB-VIEW ----------------
function AdminScholarships() {
  const [scholarships, setScholarships] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingSlab, setEditingSlab] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [criteria, setCriteria] = useState('');
  const [discount, setDiscount] = useState('');
  const [description, setDescription] = useState('');
  const [orderIndex, setOrderIndex] = useState(0);

  const loadList = () => {
    setScholarships(dbService.getScholarships());
  };

  useEffect(() => {
    loadList();
  }, []);

  const handleEdit = (slab) => {
    setEditingSlab(slab);
    setTitle(slab.title);
    setCriteria(slab.criteria);
    setDiscount(slab.discount);
    setDescription(slab.description);
    setOrderIndex(slab.orderIndex || 0);
    setFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this scholarship slab?")) {
      try {
        await dbService.deleteScholarship(id);
        loadList();
      } catch (err) {
        alert('Failed to delete scholarship: ' + (err.message || err));
      }
    }
  };

  const handleOpenNew = () => {
    setEditingSlab(null);
    setTitle('');
    setCriteria('');
    setDiscount('');
    setDescription('');
    setOrderIndex(scholarships.length);
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload = {
        id: editingSlab ? editingSlab.id : undefined,
        title,
        criteria,
        discount,
        description,
        orderIndex: parseInt(orderIndex) || 0
      };
      await dbService.saveScholarship(payload);
      setFormOpen(false);
      loadList();
    } catch (err) {
      alert('Failed to save scholarship: ' + (err.message || err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fade-in">
      <div className="admin-section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', color: 'var(--navy-blue)', margin: '0 0 4px 0', fontWeight: 800 }}>Scholarships Manager</h2>
          <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--light-gray)' }}>Configure tuition fee waiver tiers based on student achievements and board marks</p>
        </div>
        <button className="admin-btn" style={{ padding: '8px 16px' }} onClick={handleOpenNew}>
          Add New Slab +
        </button>
      </div>

      {formOpen && (
        <div className="admin-card" style={{ marginBottom: '30px', border: '2px solid var(--primary-blue)' }}>
          <div className="admin-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="admin-card-title">{editingSlab ? 'Edit Scholarship Slab' : 'Add New Scholarship Slab'}</span>
            <button className="admin-btn secondary" style={{ padding: '4px 10px', fontSize: '0.75rem' }} onClick={() => setFormOpen(false)}>Cancel</button>
          </div>
          <form onSubmit={handleSubmit} style={{ marginTop: '15px' }}>
            <div className="admin-form-row">
              <div className="admin-input-group">
                <label>Scholarship Name / Title</label>
                <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Board Examination Excellence" required />
              </div>
              <div className="admin-input-group">
                <label>Waiver Discount (e.g. 50% Tuition Waiver)</label>
                <input type="text" value={discount} onChange={e => setDiscount(e.target.value)} placeholder="e.g. 50% Tuition Fee Waiver" required />
              </div>
            </div>
            <div className="admin-form-row">
              <div className="admin-input-group">
                <label>Merit Criteria</label>
                <input type="text" value={criteria} onChange={e => setCriteria(e.target.value)} placeholder="e.g. >= 95% in CBSE/HBSE Class 10th or 12th" required />
              </div>
              <div className="admin-input-group" style={{ maxWidth: '150px' }}>
                <label>Sort Order Index</label>
                <input type="number" value={orderIndex} onChange={e => setOrderIndex(e.target.value)} required />
              </div>
            </div>
            <div className="admin-input-group">
              <label>Slab Description / Terms</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} rows="3" placeholder="Provide detailed guidelines about required documents or eligibility criteria..." required></textarea>
            </div>

            <button type="submit" className="admin-btn" style={{ padding: '10px 24px' }} disabled={isSaving}>
              {isSaving ? 'Saving...' : (editingSlab ? 'Update Scholarship' : 'Create Scholarship')}
            </button>
          </form>
        </div>
      )}

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Scholarship Title</th>
              <th>Waiver Discount</th>
              <th>Criteria Details</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {scholarships.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '20px', color: 'var(--light-gray)' }}>
                  No scholarship slabs configured. Click "Add New Slab" to create one.
                </td>
              </tr>
            ) : (
              scholarships.map(slab => (
                <tr key={slab.id}>
                  <td style={{ fontWeight: 600 }}>{slab.orderIndex}</td>
                  <td style={{ fontWeight: 700, color: 'var(--navy-blue)' }}>{slab.title}</td>
                  <td><span className="status-badge contacted" style={{ fontSize: '0.8rem', fontWeight: 700 }}>{slab.discount}</span></td>
                  <td style={{ fontSize: '0.82rem' }}>{slab.criteria}</td>
                  <td>
                    <div className="table-actions">
                      <button className="table-action-btn edit" onClick={() => handleEdit(slab)}><IconEdit /></button>
                      <button className="table-action-btn delete" onClick={() => handleDelete(slab.id)}><IconTrash /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------------- DEDICATED LOGO UPLOAD COMPONENT ----------------
function LogoUploadCompress({ value, onChange, label = "Upload & Apply New Logo File" }) {
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState(null);
  const [imageInfo, setImageInfo] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Selected file is not a valid image.');
      return;
    }

    setCompressing(true);
    setError(null);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        // Optimal crisp resolution for header logos across Retina/High-DPI displays (3x device-pixel-ratio)
        const TARGET_MAX_WIDTH = 800;
        const TARGET_MAX_HEIGHT = 240;

        let curCanvas = document.createElement('canvas');
        curCanvas.width = img.width;
        curCanvas.height = img.height;
        let curCtx = curCanvas.getContext('2d');
        curCtx.imageSmoothingEnabled = true;
        curCtx.imageSmoothingQuality = 'high';
        curCtx.drawImage(img, 0, 0);

        let curWidth = img.width;
        let curHeight = img.height;

        while (curWidth * 0.5 >= TARGET_MAX_WIDTH || curHeight * 0.5 >= TARGET_MAX_HEIGHT) {
          const stepCanvas = document.createElement('canvas');
          const stepWidth = Math.floor(curWidth * 0.5);
          const stepHeight = Math.floor(curHeight * 0.5);
          stepCanvas.width = stepWidth;
          stepCanvas.height = stepHeight;
          const stepCtx = stepCanvas.getContext('2d');
          stepCtx.imageSmoothingEnabled = true;
          stepCtx.imageSmoothingQuality = 'high';
          stepCtx.drawImage(curCanvas, 0, 0, stepWidth, stepHeight);

          curCanvas = stepCanvas;
          curWidth = stepWidth;
          curHeight = stepHeight;
        }

        // Calculate final constrained dimensions while preserving aspect ratio
        let finalWidth = curWidth;
        let finalHeight = curHeight;
        const widthRatio = TARGET_MAX_WIDTH / curWidth;
        const heightRatio = TARGET_MAX_HEIGHT / curHeight;
        const scale = Math.min(1, widthRatio, heightRatio);

        finalWidth = Math.max(1, Math.round(curWidth * scale));
        finalHeight = Math.max(1, Math.round(curHeight * scale));

        const finalCanvas = document.createElement('canvas');
        finalCanvas.width = finalWidth;
        finalCanvas.height = finalHeight;
        const finalCtx = finalCanvas.getContext('2d');
        finalCtx.imageSmoothingEnabled = true;
        finalCtx.imageSmoothingQuality = 'high';
        finalCtx.drawImage(curCanvas, 0, 0, finalWidth, finalHeight);

        // High quality WebP output with alpha transparency support
        let compressedDataUrl = finalCanvas.toDataURL('image/webp', 0.90);
        if (!compressedDataUrl.startsWith('data:image/webp')) {
          compressedDataUrl = file.type === 'image/png' 
            ? finalCanvas.toDataURL('image/png') 
            : finalCanvas.toDataURL('image/jpeg', 0.90);
        }

        // Safeguard for Firestore 1MB document limit: if string is still over 300KB
        if (compressedDataUrl.length > 300000) {
          compressedDataUrl = finalCanvas.toDataURL('image/webp', 0.82);
        }
        
        const isWebPOut = compressedDataUrl.startsWith('data:image/webp');
        setImageInfo({
          origWidth: img.width,
          origHeight: img.height,
          finalWidth,
          finalHeight,
          format: isWebPOut ? 'WebP (Lossless Alpha)' : (file.type === 'image/png' ? 'PNG' : 'JPEG'),
          sizeKb: Math.round(compressedDataUrl.length * 0.75 / 1024)
        });

        onChange(compressedDataUrl);
        setCompressing(false);
      };
      img.onerror = () => {
        setError('Failed to process logo image file.');
        setCompressing(false);
      };
    };
    reader.onerror = () => {
      setError('Failed to read logo image file.');
      setCompressing(false);
    };
  };

  return (
    <div style={{ marginTop: '10px' }}>
      <label 
        htmlFor="admin-logo-file-input"
        style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center', 
          padding: '24px 16px', 
          border: '2px dashed var(--navy-blue)', 
          borderRadius: 'var(--radius-lg)', 
          backgroundColor: '#f8fafc', 
          cursor: 'pointer',
          transition: 'all 0.2s ease-in-out',
          textAlign: 'center'
        }}
        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f0f4f8'; }}
        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#f8fafc'; }}
      >
        <div style={{ 
          width: '46px', 
          height: '46px', 
          borderRadius: '50%', 
          backgroundColor: 'rgba(225, 29, 72, 0.1)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          marginBottom: '10px',
          color: 'var(--accent-red)'
        }}>
          <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ width: '24px', height: '24px' }}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
          </svg>
        </div>
        <span style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--navy-dark)' }}>
          {compressing ? 'Processing & Downsampling Logo...' : label}
        </span>
        <span style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '4px' }}>
          Click or drop your logo file directly from your computer (PNG, JPG, WebP)
        </span>
        <input 
          id="admin-logo-file-input"
          type="file" 
          accept="image/*" 
          onChange={handleFileChange} 
          style={{ display: 'none' }}
        />
      </label>

      {compressing && (
        <div style={{ fontSize: '0.78rem', color: 'var(--navy-blue)', marginTop: '8px', fontWeight: 600 }}>
          ⏳ Resampling logo image with multi-step anti-aliasing...
        </div>
      )}

      {error && (
        <div style={{ fontSize: '0.78rem', color: '#ef4444', marginTop: '6px', fontWeight: 600 }}>
          ⚠️ {error}
        </div>
      )}

      {imageInfo && (
        <div style={{ 
          fontSize: '0.78rem', 
          backgroundColor: '#f0fdf4', 
          color: 'var(--accent-green)', 
          padding: '10px 14px', 
          borderRadius: 'var(--radius-md)', 
          marginTop: '10px', 
          fontWeight: 600,
          border: '1px solid #bbf7d0'
        }}>
          ✓ New Logo Applied: Original {imageInfo.origWidth}x{imageInfo.origHeight}px → Optimized {imageInfo.finalWidth}x{imageInfo.finalHeight}px ({imageInfo.format})
        </div>
      )}
    </div>
  );
}

// ---------------- IMAGE UPLOAD & FRONTEND CANVAS COMPRESSION COMPONENT ----------------
// Auto-converts ALL uploaded images to WebP for 30-50% smaller file sizes
function ImageUploadCompress({ value, onChange, label='Upload Image', maxWidth=800, maxHeight=600, quality=0.85, preserveOriginal=false }) {
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Selected file is not an image.'); return; }
    setCompressing(true); setError(null); setInfo(null);
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (ev) => {
      const img = new Image();
      img.src = ev.target.result;
      img.onload = () => {
        // Helper: encode canvas to WebP, fall back to JPEG if browser doesn't support WebP encode
        const encodeWebP = (canvas, q) => {
          const u = canvas.toDataURL('image/webp', q);
          return u.startsWith('data:image/webp') ? u : canvas.toDataURL('image/jpeg', q);
        };
        // Small images with preserveOriginal: still convert format to WebP
        if (preserveOriginal && img.width <= maxWidth && img.height <= maxHeight && file.size < 300000) {
          const qc = document.createElement('canvas');
          qc.width = img.width; qc.height = img.height;
          qc.getContext('2d').drawImage(img, 0, 0);
          const u = encodeWebP(qc, quality);
          onChange(u);
          setInfo({ finalWidth: img.width, finalHeight: img.height, sizeKb: Math.round(u.length * 0.75 / 1024), format: u.startsWith('data:image/webp') ? 'WebP' : 'JPEG', original: true });
          setCompressing(false);
          return;
        }
        // Multi-step downsampling to prevent aliasing on large images
        let cur = document.createElement('canvas');
        cur.width = img.width; cur.height = img.height;
        let cx = cur.getContext('2d');
        cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high';
        cx.drawImage(img, 0, 0);
        let cw = img.width, ch = img.height;
        while (cw * 0.5 >= maxWidth || ch * 0.5 >= maxHeight) {
          const sc = document.createElement('canvas');
          const sw = Math.floor(cw * 0.5), sh = Math.floor(ch * 0.5);
          sc.width = sw; sc.height = sh;
          const sctx = sc.getContext('2d');
          sctx.imageSmoothingEnabled = true; sctx.imageSmoothingQuality = 'high';
          sctx.drawImage(cur, 0, 0, sw, sh);
          cur = sc; cw = sw; ch = sh;
        }
        const scale = Math.min(1, maxWidth / cw, maxHeight / ch);
        const fw = Math.max(1, Math.round(cw * scale)), fh = Math.max(1, Math.round(ch * scale));
        const fc = document.createElement('canvas');
        fc.width = fw; fc.height = fh;
        const fctx = fc.getContext('2d');
        fctx.imageSmoothingEnabled = true; fctx.imageSmoothingQuality = 'high';
        fctx.drawImage(cur, 0, 0, fw, fh);
        // Output WebP — 30-50% smaller than JPEG at same visual quality
        let out = encodeWebP(fc, quality);
        if (out.length > 400000) out = encodeWebP(fc, 0.75);
        const isWebP = out.startsWith('data:image/webp');
        setInfo({ finalWidth: fw, finalHeight: fh, sizeKb: Math.round(out.length * 0.75 / 1024), format: isWebP ? 'WebP' : 'JPEG', original: false });
        onChange(out);
        setCompressing(false);
      };
      img.onerror = () => { setError('Failed to process image.'); setCompressing(false); };
    };
    reader.onerror = () => { setError('Failed to read file.'); setCompressing(false); };
  };

  const compId = React.useMemo(() => 'upl_' + Math.random().toString(36).substring(2, 9), []);
  const uid = compId + '-' + label.replace(/[^a-z0-9]/gi, '-').toLowerCase();
  return (
    <div style={{ marginTop: '6px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <input type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} id={uid} />
        <label htmlFor={uid} className="admin-btn secondary" style={{ cursor: 'pointer', padding: '6px 12px', fontSize: '0.76rem', display: 'inline-flex', alignItems: 'center', margin: 0 }}>
          {compressing ? '⌛ Converting to WebP...' : '🖼️ ' + label}
        </label>
        {info && (
          <span style={{ fontSize: '0.74rem', color: 'var(--accent-green)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
            ✓ {info.format} • {info.finalWidth}×{info.finalHeight}px • {info.sizeKb} KB
          </span>
        )}
        {!info && value && value.startsWith('data:image') && (
          <span style={{ fontSize: '0.74rem', color: 'var(--accent-green)', fontWeight: 600 }}>✓ Ready</span>
        )}
      </div>
      {error && <span style={{ fontSize: '0.72rem', color: '#ef4444', fontWeight: 500 }}>{error}</span>}
    </div>
  );
}

// ---------------- ADMIN TESTIMONIALS (STUDENT VIDEO REVIEWS) SUB-VIEW ----------------
function AdminTestimonials() {
  const [testimonials, setTestimonials] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [studentName, setStudentName] = useState('');
  const [examType, setExamType] = useState('JEE');
  const [rankBadge, setRankBadge] = useState('');
  const [photo, setPhoto] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [textReview, setTextReview] = useState('');

  const loadList = () => setTestimonials(dbService.getTestimonials());

  useEffect(() => {
    loadList();
  }, []);

  const handleEdit = (item) => {
    setEditingTestimonial(item);
    setStudentName(item.studentName || '');
    setExamType(item.examType || 'JEE');
    setRankBadge(item.rankBadge || '');
    setPhoto(item.photo || '');
    setVideoUrl(item.videoUrl || '');
    setTextReview(item.textReview || '');
    setFormOpen(true);
  };

  const handleCreateNew = () => {
    setEditingTestimonial(null);
    setStudentName('');
    setExamType('JEE');
    setRankBadge('');
    setPhoto('');
    setVideoUrl('');
    setTextReview('');
    setFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this student review?')) {
      try {
        await dbService.deleteTestimonial(id);
        loadList();
      } catch (err) {
        alert('Failed to delete testimonial: ' + (err.message || err));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await dbService.saveTestimonial({
        id: editingTestimonial ? editingTestimonial.id : undefined,
        studentName,
        examType,
        rankBadge,
        photo,
        videoUrl,
        textReview
      });
      setFormOpen(false);
      loadList();
    } catch (err) {
      alert('Failed to save testimonial: ' + (err.message || err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="admin-card fade-in">
      <div className="admin-card-header">
        <span className="admin-card-title">Manage Toppers Student Video Reviews & Textimonials</span>
        {!formOpen && (
          <button className="admin-btn" onClick={handleCreateNew}>
            <IconPlus /> Add Review / Testimonial
          </button>
        )}
      </div>

      {formOpen ? (
        <form onSubmit={handleSubmit} style={{ border: '1px solid #e2e8f0', padding: '20px', borderRadius: 'var(--radius-lg)' }}>
          <h4 style={{ marginBottom: '15px' }}>{editingTestimonial ? 'Edit Student Review' : 'Create Student Review'}</h4>
          
          <div className="admin-form-row">
            <div className="admin-input-group">
              <label>Student Name *</label>
              <input type="text" value={studentName} onChange={e => setStudentName(e.target.value)} required />
            </div>
            <div className="admin-input-group">
              <label>Exam / Stream Type *</label>
              <input type="text" value={examType} onChange={e => setExamType(e.target.value)} placeholder="e.g. JEE Main, NEET Topper" required />
            </div>
          </div>

          <div className="admin-form-row">
            <div className="admin-input-group">
              <label>Rank / Achievement Badge (e.g. AIR 128, CBSE 98%) *</label>
              <input type="text" value={rankBadge} onChange={e => setRankBadge(e.target.value)} required />
            </div>
            <div className="admin-input-group">
              <label>YouTube Video URL (Standard, Shorts, or Embed link) *</label>
              <input type="text" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} placeholder="e.g. https://youtu.be/XXXXXX or https://youtube.com/shorts/XXXXXX" required />
              <span style={{ fontSize: '0.72rem', color: '#b45309', marginTop: '4px', display: 'block', fontWeight: 500 }}>
                Important: On YouTube Studio, set visibility to <b>Unlisted</b> or <b>Public</b> (YouTube blocks <b>Private</b> videos from playing on websites).
              </span>
            </div>
          </div>

          <div className="admin-form-row">
            <div className="admin-input-group">
              <label>Student Profile Image URL</label>
              <input type="text" value={photo} onChange={e => setPhoto(e.target.value)} />
              <ImageUploadCompress 
                value={photo} 
                onChange={setPhoto} 
                label="Or Upload and Compress Student Photo File" 
              />
            </div>
            <div className="admin-input-group">
              {photo && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  <label>Photo Preview:</label>
                  <img src={photo} alt="Student Preview" style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }} />
                </div>
              )}
            </div>
          </div>

          <div className="admin-input-group">
            <label>Short Note / Summary (Optional - hidden on video cards)</label>
            <textarea value={textReview} onChange={e => setTextReview(e.target.value)} rows={3} placeholder="Optional internal note..." />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="submit" className="admin-btn" disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Review'}</button>
            <button type="button" className="admin-btn secondary" onClick={() => setFormOpen(false)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Photo</th>
                <th>Student Name</th>
                <th>Exam Category</th>
                <th>Rank Badge</th>
                <th>Video</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {testimonials.map(item => (
                <tr key={item.id}>
                  <td>
                    <img src={item.photo} alt={item.studentName} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--navy-dark)' }}>{item.studentName}</td>
                  <td>{item.examType}</td>
                  <td>
                    <span className="status-badge new">{item.rankBadge}</span>
                  </td>
                  <td>{item.videoUrl ? '🎥 Yes (YouTube)' : '✍️ Text Only'}</td>
                  <td>
                    <div className="table-actions">
                      <button className="table-action-btn" onClick={() => handleEdit(item)} title="Edit Record">
                        <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg>
                      </button>
                      <button className="table-action-btn delete" onClick={() => handleDelete(item.id)} title="Delete Record">
                        <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {testimonials.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '20px', color: 'var(--light-gray)' }}>
                    No student reviews found. Click "Add Review" to create your first topper success story!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
export default AdminPanel;

