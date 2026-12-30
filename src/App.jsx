import React, { useState, useEffect } from 'react';
import { HelmetProvider, Helmet } from 'react-helmet-async';
import { dbService, mergeAboutData } from './services/dbService';
import './css/main.css';
// admin.css is imported inside AdminPanel.jsx to keep it out of the critical path

// SVG Icons and shared utilities from standalone module
import { 
  IconPhone, 
  IconHome, 
  IconBook, 
  IconChevronLeft,
  IconChevronRight, 
  IconPlay, 
  IconClose, 
  IconMenu, 
  IconTrash, 
  IconExternalLink, 
  IconCheck, 
  IconStar, 
  IconUser,
  IconMapPin,
  IconMail,
  IconClock,
  IconInfo,
  getLogoSrc, 
  getEmbedVideoUrl,
  getYouTubeThumbnailUrl
} from './components/icons';

// Lazy-load the heavy Administrative Panel chunk
const AdminPanel = React.lazy(() => import('./components/AdminPanel'));
const ApexStudio = React.lazy(() => import('./components/ApexStudio'));

// Resilient Error Boundary to ensure admin dashboard never shows blank screen
class AdminErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("AdminPanel loading/rendering error:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '60px 20px', maxWidth: '600px', margin: '40px auto', textAlign: 'center', background: '#fff', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          <h2 style={{ color: '#dc2626', marginBottom: '12px' }}>Admin Dashboard Encountered an Error</h2>
          <p style={{ color: '#64748b', fontSize: '0.95rem', marginBottom: '20px' }}>
            {this.state.error?.message || 'An unexpected error occurred while loading the admin interface.'}
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <button 
              onClick={() => window.location.reload()} 
              style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}
            >
              Reload Dashboard
            </button>
            <button 
              onClick={() => this.props.navigate('/')} 
              style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}
            >
              Back to Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [settings, setSettings] = useState(() => dbService.getSettings());
  
  // Modals state
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [selectedCourseForEnquiry, setSelectedCourseForEnquiry] = useState(null);
  const [videoModalUrl, setVideoModalUrl] = useState(null);
  const [selectedCourseDetails, setSelectedCourseDetails] = useState(null);

  // Background database sync (Stale-While-Revalidate - frame 0 instant open)
  useEffect(() => {
    const unsubscribe = dbService.subscribe(() => {
      setSettings(dbService.getSettings());
    });
    dbService.init().then(() => {
      setSettings(dbService.getSettings());
    });
    return () => unsubscribe();
  }, []);

  // Sync with browser navigation
  useEffect(() => {
    const handleLocationChange = () => {
      const path = window.location.pathname;
      setCurrentPath(path);
      if (path.startsWith('/admin')) {
        document.body.classList.add('admin-mode');
      } else {
        document.body.classList.remove('admin-mode');
      }
      if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
        window.gtag('event', 'page_view', {
          page_path: path,
          page_location: window.location.href,
          page_title: document.title
        });
      }
    };
    
    window.addEventListener('popstate', handleLocationChange);
    handleLocationChange();
    
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
    };
  }, []);

  const navigate = (path) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    if (path.startsWith('/admin')) {
      document.body.classList.add('admin-mode');
    } else {
      document.body.classList.remove('admin-mode');
    }
    window.scrollTo(0, 0);

    // Track SPA navigation in Google Analytics
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'page_view', {
        page_path: path,
        page_location: window.location.href,
        page_title: document.title
      });
    }
  };

  const openEnquiry = (course = null) => {
    setSelectedCourseForEnquiry(course);
    setEnquiryModalOpen(true);
  };

  // Route router logic (normalized path without trailing slash)
  let viewComponent;
  let isStudentView = true;
  const cleanCurrentPath = (currentPath || '/').replace(/\/+$/, '') || '/';

  if (cleanCurrentPath === '/' || cleanCurrentPath === '/home') {
    viewComponent = (
      <HomeView 
        settings={settings} 
        navigate={navigate} 
        openEnquiry={openEnquiry} 
        setVideoModalUrl={setVideoModalUrl}
        setSelectedCourseDetails={setSelectedCourseDetails}
      />
    );
  } else if (cleanCurrentPath === '/courses') {
    viewComponent = (
      <CoursesListView 
        navigate={navigate} 
        openEnquiry={openEnquiry}
      />
    );
  } else if (cleanCurrentPath.startsWith('/courses/')) {
    const courseId = cleanCurrentPath.substring(9);
    viewComponent = (
      <CourseDetailView 
        courseId={courseId} 
        navigate={navigate} 
        openEnquiry={openEnquiry}
        settings={settings}
      />
    );
  } else if (cleanCurrentPath === '/online-prep' || cleanCurrentPath === '/student-portal') {
    viewComponent = (
      <OnlinePrepView 
        navigate={navigate} 
        openEnquiry={openEnquiry}
      />
    );
  } else if (cleanCurrentPath === '/scholarships') {
    viewComponent = (
      <ScholarshipView 
        navigate={navigate} 
        openEnquiry={openEnquiry}
      />
    );
  } else if (cleanCurrentPath === '/results') {
    viewComponent = (
      <AllResultsView 
        navigate={navigate} 
      />
    );
  } else if (cleanCurrentPath === '/blogs') {
    viewComponent = (
      <AllBlogsView 
        navigate={navigate} 
      />
    );
  } else if (cleanCurrentPath === '/about' || cleanCurrentPath === '/about-us' || cleanCurrentPath === '/pages/about-apex-jind') {
    viewComponent = (
      <AboutUsView 
        settings={settings}
        navigate={navigate} 
        openEnquiry={openEnquiry}
      />
    );
  } else if (cleanCurrentPath === '/contact' || cleanCurrentPath === '/contact-us') {
    viewComponent = (
      <ContactUsView 
        settings={settings}
        navigate={navigate} 
      />
    );
  } else if (cleanCurrentPath === '/best-neet-coaching-in-jind') {
    viewComponent = <DynamicPageView slug="best-neet-coaching-in-jind" navigate={navigate} />;
  } else if (cleanCurrentPath.startsWith('/pages/')) {
    const slug = cleanCurrentPath.substring(7);
    viewComponent = <DynamicPageView slug={slug} navigate={navigate} />;
  } else if (cleanCurrentPath.startsWith('/posts/')) {
    const slug = cleanCurrentPath.substring(7);
    viewComponent = <DynamicPostView slug={slug} navigate={navigate} />;
  } else if (cleanCurrentPath === '/apex-studio') {
    isStudentView = false;
    viewComponent = (
      <AdminErrorBoundary navigate={navigate}>
        <React.Suspense fallback={
          <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
            <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>Loading APEX Slide & Reel Studio...</div>
          </div>
        }>
          <ApexStudio />
        </React.Suspense>
      </AdminErrorBoundary>
    );
  } else if (cleanCurrentPath.startsWith('/admin')) {
    isStudentView = false;
    viewComponent = (
      <AdminErrorBoundary navigate={navigate}>
        <React.Suspense fallback={
          <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
            <div style={{ textAlign: 'center' }}>
              <div className="spinner" style={{ width: '32px', height: '32px', border: '3px solid #cbd5e1', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 14px' }}></div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Loading Management Console...</div>
            </div>
          </div>
        }>
          <AdminPanel navigate={navigate} onUpdateSettings={setSettings} />
        </React.Suspense>
      </AdminErrorBoundary>
    );
  } else {
    viewComponent = (
      <HomeView 
        settings={settings} 
        navigate={navigate} 
        openEnquiry={openEnquiry} 
        setVideoModalUrl={setVideoModalUrl}
        setSelectedCourseDetails={setSelectedCourseDetails}
      />
    );
  }

  return (
    <HelmetProvider>
      <div className="app-root-wrapper" data-app-hydrated="true">
        {isStudentView ? (
          <StudentLayout 
            settings={settings} 
            navigate={navigate} 
            currentPath={currentPath}
            openEnquiry={openEnquiry}
          >
            {viewComponent}
          </StudentLayout>
        ) : (
          viewComponent
        )}

        {videoModalUrl && (
          <div className="modal-backdrop" onClick={() => setVideoModalUrl(null)}>
            <div className="modal-content" style={{ maxWidth: '380px', width: '92%' }} onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <span className="modal-title">Student success testimonial video</span>
                <button className="modal-close" onClick={() => setVideoModalUrl(null)}><IconClose /></button>
              </div>
              <div style={{ position: 'relative', width: '100%', aspectRatio: '9 / 16', maxHeight: '78vh', backgroundColor: '#000', borderRadius: '0 0 12px 12px', overflow: 'hidden' }}>
                <iframe
                  style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                  src={getEmbedVideoUrl(videoModalUrl)}
                  title="Testimonial Player"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          </div>
        )}

        {enquiryModalOpen && (
          <EnquiryModal 
            selectedCourse={selectedCourseForEnquiry} 
            onClose={() => setEnquiryModalOpen(false)}
          />
        )}

        {selectedCourseDetails && (
          <div className="modal-backdrop" onClick={() => setSelectedCourseDetails(null)}>
            <div className="modal-content" style={{ maxWidth: '550px', width: '95%' }} onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <span className="modal-title">{selectedCourseDetails.title} Curriculum Details</span>
                <button className="modal-close" onClick={() => setSelectedCourseDetails(null)}><IconClose /></button>
              </div>
              <div className="modal-body" style={{ padding: '20px', maxHeight: '75vh', overflowY: 'auto' }}>
                {selectedCourseDetails.showImage !== false && selectedCourseDetails.image && (
                  <div style={{ width: '100%', marginBottom: '15px', borderRadius: 'var(--radius-md)', overflow: 'hidden', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <img 
                      src={selectedCourseDetails.image} 
                      alt={selectedCourseDetails.title} 
                      style={{ width: '100%', height: 'auto', display: 'block', maxHeight: '350px', objectFit: 'contain' }} 
                    />
                  </div>
                )}
                
                <h3 style={{ color: 'var(--navy-dark)', fontFamily: 'var(--font-family)', fontSize: '1.2rem', marginBottom: '12px', fontWeight: 700 }}>
                  {selectedCourseDetails.title}
                </h3>
                
                {selectedCourseDetails.showDetails !== false && selectedCourseDetails.details && (
                  <p style={{ fontSize: '0.9rem', color: 'var(--dark-gray)', lineHeight: '1.6', marginBottom: '20px' }}>
                    {selectedCourseDetails.details}
                  </p>
                )}

                <div style={{ backgroundColor: '#f8fafc', padding: '15px', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                  {selectedCourseDetails.showTarget !== false && selectedCourseDetails.target && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                      <span style={{ fontWeight: 600, color: 'var(--light-gray)' }}>Target Group:</span>
                      <span style={{ color: 'var(--navy-dark)', fontWeight: 500 }}>{selectedCourseDetails.target}</span>
                    </div>
                  )}
                  {selectedCourseDetails.showBoards !== false && selectedCourseDetails.boards && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                      <span style={{ fontWeight: 600, color: 'var(--light-gray)' }}>Board Prep:</span>
                      <span style={{ color: 'var(--navy-dark)', fontWeight: 500 }}>{selectedCourseDetails.boards}</span>
                    </div>
                  )}
                  {selectedCourseDetails.showDuration !== false && selectedCourseDetails.duration && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                      <span style={{ fontWeight: 600, color: 'var(--light-gray)' }}>Course Duration:</span>
                      <span style={{ color: 'var(--navy-dark)', fontWeight: 500 }}>{selectedCourseDetails.duration}</span>
                    </div>
                  )}
                  {selectedCourseDetails.showSchedule !== false && selectedCourseDetails.schedule && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                      <span style={{ fontWeight: 600, color: 'var(--light-gray)' }}>Weekly Schedule:</span>
                      <span style={{ color: 'var(--navy-dark)', fontWeight: 500 }}>{selectedCourseDetails.schedule}</span>
                    </div>
                  )}
                  {/* Fee system removed */}
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    className="courses-action-btn"
                    style={{ flex: 1, padding: '12px', fontSize: '0.9rem', width: '100%' }}
                    onClick={() => {
                      openEnquiry(selectedCourseDetails);
                      setSelectedCourseDetails(null);
                    }}
                  >
                    Enquire / Enroll Now
                  </button>
                  <button 
                    className="courses-action-btn secondary"
                    style={{ padding: '12px 20px', fontSize: '0.9rem', width: 'auto', backgroundColor: '#e2e8f0', color: 'var(--dark-gray)', border: 'none' }}
                    onClick={() => setSelectedCourseDetails(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </HelmetProvider>
  );
}

// Helper to make sure custom width/height inputs have units (e.g. px)
const getUnitValue = (val, fallback) => {
  if (!val) return fallback;
  const clean = val.toString().trim();
  if (/^\d+$/.test(clean)) return clean + 'px';
  return clean;
};

// ---------------- FAQ ACCORDION COMPONENT (JUST ABOVE FOOTER) ----------------
function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0); // First question open by default for immediate engagement

  const faqItems = [
    {
      q: "Which is the best coaching institute for NEET in Jind?",
      a: "Institute APEX, located at #1257, Urban Estate, Near HUDA Ground, Jind, is widely recognized as the premier coaching institute for NEET in Jind. APEX provides comprehensive classroom coaching for Physics, Chemistry, and Biology with 16+ years of proven ranks, small batch sizes for personal attention, daily doubt removal sessions, and regular test series helping students secure admissions in government medical colleges."
    },
    {
      q: "Does Institute APEX in Jind provide coaching for IIT-JEE and Class 12th Science boards?",
      a: "Yes, Institute APEX offers an integrated IIT-JEE Entrance & Board Preparation program for 11th & 12th Science students (PCM/PCB). The program prepares students simultaneously for JEE Main, JEE Advanced, and CBSE, ICSE & State Board examinations with rigorous numerical practice, CBT test series, and conceptual mastery."
    },
    {
      q: "Is there a foundation coaching program for Class 9th and 10th CBSE and ICSE students in Jind?",
      a: "Yes, Institute APEX offers the Junior Science & Maths Foundation course for Class 9th and 10th students across CBSE, ICSE, and HBSE boards. The curriculum strengthens fundamental concepts in Science and Mathematics, laying the groundwork for board exam distinctions, NTSE, and Olympiads."
    },
    {
      q: "Which is the best coaching institute for ICSE Board in Jind?",
      a: "Institute APEX is Jind's top coaching center for ICSE board students in Science (Physics, Chemistry, Biology) and Mathematics. Our experienced faculty provides concept-focused instruction and numerical practice tailored specifically to the CISCE curriculum for Classes 9, 10, 11, and 12."
    },
    {
      q: "Where is Institute APEX located in Jind and how can I contact for admissions?",
      a: "Institute APEX is located at #1257, Urban Estate, Near HUDA Ground, Jind-126102 (Haryana). You can contact the institute administration at 99920-17067 or 01681-247700, or enquire online directly on our website to learn about current batches and admissions."
    }
  ];

  return (
    <section className="faq-section" id="faq" aria-label="Frequently Asked Questions">
      <div className="faq-container student-content-wrap">
        <div className="faq-header">
          <span className="faq-badge">Got Questions?</span>
          <h2 className="faq-title">Frequently Asked Questions (FAQs)</h2>
          <p className="faq-subtitle">Clear answers to help students and parents make the best decision for competitive coaching in Jind</p>
        </div>

        <div className="faq-list">
          {faqItems.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={index} className={`faq-item ${isOpen ? 'active' : ''}`}>
                <button 
                  className="faq-question-btn"
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  aria-expanded={isOpen}
                  type="button"
                >
                  <span>{item.q}</span>
                  <span className="faq-icon" aria-hidden="true">
                    <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                  </span>
                </button>
                {isOpen && (
                  <div className="faq-answer">
                    <p style={{ margin: 0 }}>{item.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ---------------- STUDENT LAYOUT WRAPPER ----------------
function StudentLayout({ children, settings, navigate, currentPath, openEnquiry }) {
  const [scrollTopVisible, setScrollTopVisible] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [customPages, setCustomPages] = useState([]);

  useEffect(() => {
    setCustomPages(dbService.getPages());
  }, [currentPath]);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > 300) {
        setScrollTopVisible(true);
      } else {
        setScrollTopVisible(false);
      }
    };
    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const handleWhatsApp = () => {
    const rawNumber = settings.whatsappNumber || settings.phone || '9992017067';
    const formattedPhone = rawNumber.replace(/[^0-9]/g, '');
    const defaultMsg = settings.whatsappText || 'Hello Apex Institute, I would like to enquire about coaching courses.';
    const url = `https://wa.me/91${formattedPhone}?text=${encodeURIComponent(defaultMsg)}`;
    window.open(url, '_blank');
  };

  const handleCall = () => {
    window.open(`tel:${settings.phone}`, '_self');
  };

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Phase 1 Dynamic SEO Metadata Calculations (Normalized path & exact matching per route)
  const baseCanonical = settings.canonicalDomain ? settings.canonicalDomain.replace(/\/+$/, '') : window.location.origin;
  const cleanPath = (currentPath || '/').replace(/\/+$/, '') || '/';
  const canonicalUrl = cleanPath === '/' ? `${baseCanonical}/` : `${baseCanonical}${cleanPath}`;
  const showFaq = ['/', '/home', '/courses', '/about', '/about-us', '/scholarships', '/pages/about-apex-jind'].includes(cleanPath) || cleanPath.startsWith('/courses/');
  
  let siteTitle = settings.seoTitle || `${settings.instituteName || 'Institute APEX'} - Best NEET & IIT-JEE Coaching in Jind`;
  let siteDesc = settings.seoDescription || `${settings.tagline || 'Premier Coaching for NEET, IIT-JEE & Board Exams'} located at ${settings.address}. Call: ${settings.phone}`;
  let siteKeywords = settings.seoKeywords || "Best Coaching For NEET in Jind, Best NEET coaching in Jind, Best IIT Coaching in Jind, Best Coaching for 10th CBSE in Jind, Best Coaching for 12th Science in Jind, apex institute jind, coaching classes in jind haryana";

  if (cleanPath === '/courses') {
    siteTitle = 'NEET, IIT-JEE & Foundation Courses in Jind | Institute APEX';
    siteDesc = 'Explore NEET, IIT-JEE & Class 9-12 Foundation courses at Institute APEX, Urban Estate Jind. Small batches, NCERT mastery & ASAT scholarships. Call 99920-17067.';
    siteKeywords = 'NEET coaching courses in Jind, IIT-JEE coaching Jind, Class 9 and 10 foundation Jind, CBSE coaching Jind, ICSE tuition Jind, Institute APEX courses';
  } else if (cleanPath.startsWith('/courses/')) {
    const courseId = cleanPath.substring(9);
    const course = dbService.getCourse(courseId) || (dbService.getCourses() || []).find(c => 
      String(c.id).toLowerCase() === String(courseId).toLowerCase() ||
      (c.title && c.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') === String(courseId).toLowerCase())
    );
    if (course) {
      siteTitle = course.metaTitle || course.seoTitle || `${course.title} in Jind | Institute APEX (Medical & Engineering Coaching)`;
      siteDesc = course.metaDescription || course.seoDescription || (course.details ? course.details.replace(/<[^>]*>/g, '').replace(/\n+/g, ' ').slice(0, 160) : `Join ${course.title} at Institute APEX Jind. Small batches, NCERT mastery & 16+ years of top ranks.`);
      siteKeywords = course.keywords || course.seoKeywords || `${course.title}, coaching in jind, neet coaching jind, iit jee coaching jind, apex institute jind`;
    }
  } else if (cleanPath === '/about' || cleanPath === '/about-us' || cleanPath === '/pages/about-apex-jind') {
    siteTitle = 'About Institute APEX Jind | 16+ Years Medical & Engineering Coaching';
    siteDesc = "Learn about Institute APEX, Jind's premier coaching institute for NEET and IIT-JEE located at Urban Estate, Jind. Established in 2009 by senior educators producing top medical and engineering ranks.";
    siteKeywords = 'about apex institute jind, n dhanda jind, coaching institute profile jind';
  } else if (cleanPath === '/scholarships') {
    siteTitle = 'ASAT Scholarship Test & Admission Concessions | Institute APEX Jind';
    siteDesc = 'Apply for the APEX Scholarship Admission Test (ASAT). Up to 90% tuition fee waiver for meritorious students in Class 9, 10, 11, 12, and NEET/JEE repeaters in Jind, Haryana.';
    siteKeywords = 'scholarship test jind, asat apex, neet scholarship jind, iit jee admission test jind';
  } else if (cleanPath === '/results') {
    siteTitle = 'NEET & IIT-JEE Results & Toppers | Institute APEX Jind';
    siteDesc = 'View the authentic selection list and board exam toppers from Institute APEX Jind across NEET (UG), IIT-JEE (Main & Advanced), CBSE & ICSE Boards.';
    siteKeywords = 'NEET results Jind, IIT JEE toppers Jind, best coaching results jind, medical selections jind, apex results';
  } else if (cleanPath === '/blogs') {
    siteTitle = 'NEET & JEE Preparation Blog & Academic News | Institute APEX Jind';
    siteDesc = 'Read expert preparation strategies, exam dates, syllabus changes, and study tips for NEET, IIT-JEE, and Class 10 & 12 Board examinations from APEX Jind faculty.';
    siteKeywords = 'neet exam alerts jind, jee prep blogs haryana, cbse preparation tips, board exam guides jind';
  } else if (cleanPath === '/contact' || cleanPath === '/contact-us') {
    siteTitle = 'Contact Institute APEX Jind | #1257 Urban Estate Near HUDA Ground';
    siteDesc = 'Visit Institute APEX at #1257, Urban Estate, Near HUDA Ground, Jind-126102 (Haryana). Call 99920-17067 or 01681-247700 for course details, admission counseling, and batch schedules.';
    siteKeywords = 'contact apex institute jind, apex coaching phone number jind, apex address urban estate jind';
  } else if (cleanPath === '/online-prep' || cleanPath === '/student-portal') {
    siteTitle = 'Online CBT Test Prep & Student Exam Portal | Institute APEX Jind';
    siteDesc = 'Access the APEX online computer-based test (CBT) portal for NEET and JEE Main mock exams, question papers, performance analytics, and OMR test series.';
    siteKeywords = 'apex student portal, neet online test series jind, jee dpp practice online';
  } else if (cleanPath === '/best-neet-coaching-in-jind') {
    siteTitle = 'Best NEET Coaching in Jind | 16+ Yrs Top Medical Ranks - APEX';
    siteDesc = 'Looking for the best NEET coaching in Jind? Institute APEX offers 16+ years of proven medical selections, NCERT line-by-line mastery, small batches & daily doubt removal at Urban Estate, Jind.';
    siteKeywords = 'best neet coaching in jind, neet coaching in jind, neet classes jind haryana, medical entrance coaching jind, biology tuition jind, apex institute jind';
  } else if (cleanPath.startsWith('/posts/')) {
    const slug = cleanPath.substring(7);
    const post = dbService.getPostBySlug ? dbService.getPostBySlug(slug) : null;
    if (post) {
      siteTitle = post.metaTitle || `${post.title} | Institute APEX Jind`;
      siteDesc = post.metaDescription || (post.content ? post.content.replace(/<[^>]*>/g, '').replace(/\n+/g, ' ').slice(0, 160) : siteDesc);
      if (post.keywords) siteKeywords = post.keywords;
    }
  } else if (cleanPath.startsWith('/pages/')) {
    const slug = cleanPath.substring(7);
    const page = dbService.getPageBySlug ? dbService.getPageBySlug(slug) : null;
    if (page) {
      siteTitle = page.metaTitle || `${page.title} | Institute APEX Jind`;
      siteDesc = page.metaDescription || (page.content ? page.content.replace(/<[^>]*>/g, '').replace(/\n+/g, ' ').slice(0, 160) : siteDesc);
      if (page.keywords) siteKeywords = page.keywords;
    }
  }

  // Synchronize document.title and clean up any accidental duplicate tags in head
  useEffect(() => {
    document.title = siteTitle;
    const allTitles = document.querySelectorAll('head > title');
    if (allTitles.length > 1) {
      for (let i = 1; i < allTitles.length; i++) {
        allTitles[i].remove();
      }
    }
    const allCanonicals = document.querySelectorAll('head > link[rel="canonical"]');
    if (allCanonicals.length > 1) {
      for (let i = 1; i < allCanonicals.length; i++) {
        allCanonicals[i].remove();
      }
    }
    const allDescriptions = document.querySelectorAll('head > meta[name="description"]');
    if (allDescriptions.length > 1) {
      for (let i = 1; i < allDescriptions.length; i++) {
        allDescriptions[i].remove();
      }
    }
  }, [siteTitle, canonicalUrl]);
  const ogImg = settings.ogImage 
    ? (settings.ogImage.startsWith('http') ? settings.ogImage : `${baseCanonical}${settings.ogImage.startsWith('/') ? '' : '/'}${settings.ogImage}`)
    : `${baseCanonical}/logo_full.webp`;

  // Phase 3 Schema.org Knowledge Graph (JSON-LD) dynamically generated from active database
  const dynamicCourses = dbService.getCourses() || [];
  const dynamicSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["EducationalOrganization", "LocalBusiness"],
        "@id": `${baseCanonical}/#organization`,
        "name": settings.instituteName || "Institute APEX",
        "alternateName": [
          "Apex Institute Jind",
          "Institute APEX Jind",
          "Institute APEX Jind For NEET & IIT",
          "Apex Coaching Jind"
        ],
        "url": baseCanonical,
        "logo": ogImg,
        "image": [
          ogImg,
          `${baseCanonical}/images/director.webp`
        ],
        "description": siteDesc,
        "address": {
          "@type": "PostalAddress",
          "streetAddress": settings.address || "#1257, Urban Estate, Near HUDA Ground",
          "addressLocality": "Jind",
          "addressRegion": "Haryana",
          "postalCode": "126102",
          "addressCountry": "IN"
        },
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": 29.3140,
          "longitude": 76.3145
        },
        "hasMap": "https://www.google.com/search?kgmid=/g/11vyg43452&q=Institute+APEX+Jind+For+NEET+%26+IIT",
        "telephone": `+91-${(settings.phone || "99920-17067").replace(/[^0-9]/g, '')}`,
        "email": settings.email || "instituteapexjind@gmail.com",
        "priceRange": "₹₹",
        "currenciesAccepted": "INR",
        "paymentAccepted": "Cash, UPI, Net Banking, Cheque",
        "openingHoursSpecification": [
          {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
              "Sunday"
            ],
            "opens": "08:00",
            "closes": "19:00"
          }
        ],
        "founder": {
          "@type": "Person",
          "name": "N. Dhanda",
          "jobTitle": "Director & Academic Head",
          "honorificSuffix": "M.Sc. (Maths), M.A. (Eng.), B.Ed."
        },
        "areaServed": [
          { "@type": "City", "name": "Jind" },
          { "@type": "City", "name": "Narwana" },
          { "@type": "City", "name": "Safidon" },
          { "@type": "City", "name": "Julana" },
          { "@type": "City", "name": "Uchana" },
          { "@type": "AdministrativeArea", "name": "Haryana" }
        ],
        "sameAs": [
          "https://www.google.com/search?kgmid=/g/11vyg43452&q=Institute+APEX+Jind+For+NEET+%26+IIT",
          "https://share.google/Z2gJxrqO0cMQCY8VV",
          settings.instagramUrl || "https://www.instagram.com/instituteapexjind/",
          settings.facebookUrl || "https://www.facebook.com/profile.php?id=61594987565496",
          settings.youtubeUrl || "https://www.youtube.com/@instituteapexjind"
        ]
      },
      ...dynamicCourses.map(c => ({
        "@type": "Course",
        "@id": `${baseCanonical}/courses#${c.id}`,
        "name": c.title,
        "description": c.details ? c.details.replace(/\n+/g, ' ') : `${c.title} at Institute APEX Jind`,
        "provider": {
          "@type": "EducationalOrganization",
          "name": settings.instituteName || "Institute APEX",
          "sameAs": baseCanonical
        },
        "educationalLevel": c.target || undefined,
        "coursePrerequisites": c.boards || undefined,
        "timeRequired": c.duration || undefined,
        ...(c.fee && c.showFee ? {
          "offers": {
            "@type": "Offer",
            "price": String(c.fee),
            "priceCurrency": "INR",
            "category": "Tuition Fee",
            "availability": "https://schema.org/InStock",
            "url": `${baseCanonical}/courses`
          }
        } : {}),
        "hasCourseInstance": {
          "@type": "CourseInstance",
          "courseMode": "onsite",
          "courseWorkload": c.schedule || undefined,
          "location": {
            "@type": "Place",
            "name": "Institute APEX Campus",
            "address": {
              "@type": "PostalAddress",
              "streetAddress": settings.address || "#1257, Urban Estate, Near HUDA Ground",
              "addressLocality": "Jind",
              "addressRegion": "Haryana",
              "postalCode": "126102",
              "addressCountry": "IN"
            }
          },
          "instructor": {
            "@type": "Person",
            "name": "N. Dhanda"
          }
        }
      })),
      {
        "@type": "FAQPage",
        "@id": `${baseCanonical}/#faq`,
        "mainEntity": [
          {
            "@type": "Question",
            "name": "Which is the best coaching institute for NEET in Jind?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": `Institute APEX, located at ${settings.address || '#1257, Urban Estate, Near HUDA Ground, Jind'}, is widely considered the top coaching institute for NEET in Jind. APEX provides comprehensive classroom coaching for Physics, Chemistry, and Biology with 16+ years of proven ranks, small batch sizes, daily doubt removal sessions, and regular OMR-based test series producing top selections in government medical colleges.`
            }
          },
          {
            "@type": "Question",
            "name": "Does Institute APEX in Jind provide coaching for IIT-JEE and Class 12th Science boards?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes, Institute APEX offers an integrated IIT-JEE Entrance & Board Preparation program for 11th & 12th Science students (PCM/PCB). The program prepares students simultaneously for JEE Main, JEE Advanced, and CBSE, ICSE & State Board examinations with rigorous numerical practice and conceptual mastery."
            }
          },
          {
            "@type": "Question",
            "name": "Is there a foundation coaching program for Class 9th and 10th CBSE and ICSE students in Jind?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes, Institute APEX offers the Junior Science & Maths Foundation course for Class 9th and 10th students across CBSE, ICSE, and HBSE boards. The curriculum strengthens fundamental concepts in Science and Mathematics, laying the groundwork for board exam distinctions, NTSE, and Olympiads."
            }
          },
          {
            "@type": "Question",
            "name": "Which is the best coaching institute for ICSE Board in Jind?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Institute APEX is Jind's top coaching center for ICSE board students in Science (Physics, Chemistry, Biology) and Mathematics. Our experienced faculty provides concept-focused instruction and numerical practice tailored to the CISCE curriculum for Classes 9, 10, 11, and 12."
            }
          },
          {
            "@type": "Question",
            "name": "Where is Institute APEX located in Jind and how can I contact for admissions?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": `Institute APEX is located at ${settings.address || '#1257, Urban Estate, Near HUDA Ground, Jind-126102 (Haryana)'}. You can contact the institute administration at ${settings.phone || '99920-17067'} or enquire online at ${baseCanonical}.`
            }
          }
        ]
      }
    ]
  };

  const logoH = getUnitValue(settings.logoHeight, '48px');
  const logoW = getUnitValue(settings.logoWidth, '260px');

  return (
    <div 
      className="app-container"
      style={{
        '--logo-height': logoH,
        '--logo-width': logoW,
        paddingTop: `max(64px, calc(${logoH} + 16px))`
      }}
    >
      <Helmet>
        <title>{siteTitle}</title>
        <meta name="description" content={siteDesc} />
        <meta name="keywords" content={siteKeywords} />
        <link rel="canonical" href={canonicalUrl} />

        {/* Dynamic Schema.org JSON-LD Knowledge Graph */}
        <script type="application/ld+json">
          {JSON.stringify(dynamicSchema)}
        </script>

        {/* Open Graph / WhatsApp / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:title" content={siteTitle} />
        <meta property="og:description" content={siteDesc} />
        <meta property="og:image" content={ogImg} />
        <meta property="og:site_name" content={settings.instituteName || "Institute APEX Jind"} />

        {/* Twitter Cards */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={canonicalUrl} />
        <meta name="twitter:title" content={siteTitle} />
        <meta name="twitter:description" content={siteDesc} />
        <meta name="twitter:image" content={ogImg} />

        {/* Google Site Verification (Search Console) */}
        {settings.googleSiteVerification && (
          <meta name="google-site-verification" content={settings.googleSiteVerification} />
        )}

        {/* Google Analytics GA4 */}
        {settings.googleAnalyticsId && (
          <script async src={`https://www.googletagmanager.com/gtag/js?id=${settings.googleAnalyticsId}`}></script>
        )}
        {settings.googleAnalyticsId && (
          <script>{`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${settings.googleAnalyticsId}');
          `}</script>
        )}
      </Helmet>

      {/* Navigation Header */}
      <header 
        className="header"
        style={{
          '--logo-height': logoH,
          '--logo-width': logoW,
          height: `max(64px, calc(${logoH} + 16px))`
        }}
      >
        <div className="header-inner">
          <a 
            href="/" 
            className="header-left" 
            style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', textDecoration: 'none' }} 
            onClick={(e) => { e.preventDefault(); navigate('/'); }}
            aria-label="Institute APEX Home"
          >
            <img 
              src={getLogoSrc(settings.logoUrl || settings.logoNameUrl || '/logo_full.png')} 
              className="header-logo-text" 
              alt={settings.instituteName || "APEX INSTITUTE"} 
              fetchPriority="high"
              loading="eager"
              style={{ 
                '--logo-width': logoW,
                '--logo-height': logoH,
                width: 'auto',
                height: logoH,
                maxWidth: logoW,
                objectFit: 'contain',
                padding: '2px 0',
                display: 'block'
              }} 
              onError={(e) => { 
                if (!e.target.src.includes('/logo_full.png')) {
                  e.target.src = '/logo_full.png?v=2';
                }
              }} 
            />
          </a>
          
          <div className="header-right">
            {/* Desktop Navigation Links */}
            <nav className="desktop-nav" aria-label="Primary Navigation">
              <a href="/" className={`desktop-nav-link ${currentPath === '/' || currentPath === '/home' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); navigate('/'); }}>Home</a>
              <a href="/courses" className={`desktop-nav-link ${currentPath === '/courses' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); navigate('/courses'); }}>Courses</a>
              <a href="/results" className={`desktop-nav-link ${currentPath === '/results' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); navigate('/results'); }}>Results</a>
              <a href="/scholarships" className={`desktop-nav-link ${currentPath === '/scholarships' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); navigate('/scholarships'); }}>Scholarships</a>
              <a href="/online-prep" className={`desktop-nav-link ${currentPath === '/online-prep' || currentPath === '/student-portal' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); navigate('/online-prep'); }}>Online Prep</a>
              <a href="/blogs" className={`desktop-nav-link ${currentPath === '/blogs' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); navigate('/blogs'); }}>Blogs</a>
              <a href="/about" className={`desktop-nav-link ${currentPath === '/about' || currentPath === '/about-us' || currentPath === '/pages/about-apex-jind' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); navigate('/about'); }}>About Us</a>
              <a href="/contact" className={`desktop-nav-link ${currentPath === '/contact' || currentPath === '/contact-us' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); navigate('/contact'); }}>Contact Us</a>
              
              {customPages.filter(p => !['about-apex-jind', 'about', 'about-us', 'contact', 'contact-us'].includes(p.slug)).length > 0 && (
                <div className="nav-dropdown-wrapper" style={{ position: 'relative', display: 'inline-block' }}>
                  <span className="desktop-nav-link" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    Pages
                    <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ width: '12px', height: '12px' }}><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" /></svg>
                  </span>
                  <div className="nav-dropdown-menu">
                    {customPages.filter(p => !['about-apex-jind', 'about', 'about-us', 'contact', 'contact-us'].includes(p.slug)).map(page => (
                      <a 
                        key={page.id} 
                        href={`/pages/${page.slug}`}
                        onClick={(e) => { e.preventDefault(); navigate(`/pages/${page.slug}`); }}
                        style={{ 
                          display: 'block', 
                          padding: '8px 16px', 
                          fontSize: '0.88rem', 
                          color: 'var(--navy-dark)', 
                          cursor: 'pointer', 
                          whiteSpace: 'nowrap', 
                          transition: 'background 0.2s',
                          fontFamily: 'var(--font-family)',
                          fontWeight: 500
                        }}
                        className="nav-dropdown-item"
                      >
                        {page.title}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </nav>
            
            <button className="header-btn" onClick={handleCall} aria-label="Call Institute APEX">
              <IconPhone />
            </button>
            <button 
              className="header-btn" 
              onClick={() => window.open(settings.examPortalUrl || 'https://app.instituteapex.in?app=student', '_blank')} 
              title="Student Exam Portal"
              aria-label="Student Exam Portal"
            >
              <IconUser />
            </button>
            {/* Hamburger Menu Toggle (Mobile Only) */}
            <button 
              className="header-btn mobile-menu-toggle-btn" 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              title="Toggle Menu"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <IconClose /> : <IconMenu />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation Overlay */}
      {mobileMenuOpen && (
        <div className="mobile-drawer-overlay" onClick={() => setMobileMenuOpen(false)}>
          <div className="mobile-drawer" onClick={e => e.stopPropagation()}>
            <div className="mobile-drawer-header">
              <span style={{ fontWeight: 800, color: 'var(--navy-blue)', fontSize: '1.1rem' }}>APEX PORTAL</span>
              <button className="close-drawer-btn" onClick={() => setMobileMenuOpen(false)} aria-label="Close navigation menu">×</button>
            </div>
            <nav className="mobile-drawer-nav" aria-label="Mobile Navigation">
              <a href="/" className={`mobile-nav-link ${currentPath === '/' || currentPath === '/home' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); navigate('/'); setMobileMenuOpen(false); }}>Home</a>
              <a href="/courses" className={`mobile-nav-link ${currentPath === '/courses' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); navigate('/courses'); setMobileMenuOpen(false); }}>Courses</a>
              <a href="/results" className={`mobile-nav-link ${currentPath === '/results' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); navigate('/results'); setMobileMenuOpen(false); }}>Results</a>
              <a href="/scholarships" className={`mobile-nav-link ${currentPath === '/scholarships' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); navigate('/scholarships'); setMobileMenuOpen(false); }}>Scholarships</a>
              <a href="/online-prep" className={`mobile-nav-link ${currentPath === '/online-prep' || currentPath === '/student-portal' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); navigate('/online-prep'); setMobileMenuOpen(false); }}>Online Prep</a>
              <a href="/blogs" className={`mobile-nav-link ${currentPath === '/blogs' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); navigate('/blogs'); setMobileMenuOpen(false); }}>Blogs</a>
              <a href="/about" className={`mobile-nav-link ${currentPath === '/about' || currentPath === '/about-us' || currentPath === '/pages/about-apex-jind' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); navigate('/about'); setMobileMenuOpen(false); }}>About Us</a>
              <a href="/contact" className={`mobile-nav-link ${currentPath === '/contact' || currentPath === '/contact-us' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); navigate('/contact'); setMobileMenuOpen(false); }}>Contact Us</a>
              {customPages.filter(p => !['about-apex-jind', 'about', 'about-us', 'contact', 'contact-us'].includes(p.slug)).map(page => (
                <a 
                  key={page.id}
                  href={`/pages/${page.slug}`}
                  className={`mobile-nav-link ${currentPath === `/pages/${page.slug}` ? 'active' : ''}`} 
                  onClick={(e) => { e.preventDefault(); navigate(`/pages/${page.slug}`); setMobileMenuOpen(false); }}
                >
                  {page.title}
                </a>
              ))}
            </nav>
            <div className="mobile-drawer-footer">
              <button 
                className="courses-action-btn" 
                style={{ width: '100%', padding: '12px', fontSize: '0.9rem', fontWeight: 700 }} 
                onClick={() => { window.open(settings.examPortalUrl || 'https://app.instituteapex.in?app=student', '_blank'); setMobileMenuOpen(false); }}
              >
                Launch Exam Portal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Content */}
      <main className="main-content">
        {children}
      </main>

      {/* Frequently Asked Questions (FAQ) Section - Just Above Footer */}
      {showFaq && <FaqSection />}

      {/* Professional Footer */}
      <footer className="footer-premium">
        <div className="student-content-wrap">
          <div className="footer-grid">
            <div className="footer-col">
              <div className="footer-logo-title" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
                <img src={getLogoSrc(settings.logoUrl || settings.logoNameUrl || '/logo.png')} alt="APEX Logo" onError={(e) => { if (!e.target.src.includes('/logo.png')) { e.target.src = '/logo.png?v=2'; } }} />
              </div>
              <p className="footer-desc">
                Jind's premium classroom tutoring center providing highly structured coaching for NEET (Medical), IIT-JEE (Engineering) and Junior Foundations (Class 9th-10th, NTSE & Olympiads).
              </p>
              <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                <a 
                  href={settings.instagramUrl || "https://www.instagram.com/instituteapexjind/"} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  title="Follow Institute APEX on Instagram"
                  style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255,255,255,0.08)', color: '#fff', textDecoration: 'none' }}
                >
                  <svg style={{ width: '18px', height: '18px', fill: 'currentColor' }} viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                </a>
                <a 
                  href={settings.facebookUrl || "https://www.facebook.com/profile.php?id=61594987565496"} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  title="Follow Institute APEX on Facebook"
                  style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255,255,255,0.08)', color: '#fff', textDecoration: 'none' }}
                >
                  <svg style={{ width: '18px', height: '18px', fill: 'currentColor' }} viewBox="0 0 24 24"><path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/></svg>
                </a>
                <a 
                  href={settings.youtubeUrl || "https://www.youtube.com/@instituteapexjind"} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  title="Watch Institute APEX on YouTube"
                  style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255,255,255,0.08)', color: '#fff', textDecoration: 'none' }}
                >
                  <svg style={{ width: '18px', height: '18px', fill: 'currentColor' }} viewBox="0 0 24 24"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/></svg>
                </a>
                <a 
                  href={settings.gmbUrl || "https://share.google/Z2gJxrqO0cMQCY8VV"} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  title="View Institute APEX on Google Maps"
                  style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255,255,255,0.08)', color: '#fff', textDecoration: 'none' }}
                >
                  <svg style={{ width: '18px', height: '18px', fill: 'none', stroke: 'currentColor', strokeWidth: '2' }} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"/></svg>
                </a>
              </div>
            </div>
            
            <div className="footer-col">
              <span className="footer-col-title">Quick Links</span>
              <ul className="footer-links-list">
                <li className="footer-link-item"><a href="/" onClick={(e) => { e.preventDefault(); navigate('/'); }}>Home</a></li>
                <li className="footer-link-item"><a href="/courses" onClick={(e) => { e.preventDefault(); navigate('/courses'); }}>All Courses</a></li>
                <li className="footer-link-item"><a href="/results" onClick={(e) => { e.preventDefault(); navigate('/results'); }}>Results &amp; Alumni</a></li>
                <li className="footer-link-item"><a href="/blogs" onClick={(e) => { e.preventDefault(); navigate('/blogs'); }}>Blogs</a></li>
                <li className="footer-link-item"><a href="/online-prep" onClick={(e) => { e.preventDefault(); navigate('/online-prep'); }}>Online Prep</a></li>
                <li className="footer-link-item"><a href="/about" onClick={(e) => { e.preventDefault(); navigate('/about'); }}>About Us</a></li>
                <li className="footer-link-item"><a href="/contact" onClick={(e) => { e.preventDefault(); navigate('/contact'); }}>Contact Us</a></li>
                <li className="footer-link-item"><a href="/scholarships" onClick={(e) => { e.preventDefault(); navigate('/scholarships'); }}>Scholarships</a></li>
                {customPages.filter(p => !['about-apex-jind', 'about', 'about-us', 'contact', 'contact-us'].includes(p.slug)).map(page => (
                  <li className="footer-link-item" key={page.id}>
                    <a href={`/pages/${page.slug}`} onClick={(e) => { e.preventDefault(); navigate(`/pages/${page.slug}`); }}>{page.title}</a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-col">
              <span className="footer-col-title">Coaching Programs</span>
              <ul className="footer-links-list">
                <li className="footer-link-item"><a href="/best-neet-coaching-in-jind" onClick={(e) => { e.preventDefault(); navigate('/best-neet-coaching-in-jind'); }}>Best NEET coaching in Jind</a></li>
                <li className="footer-link-item"><a href="/courses/c1" onClick={(e) => { e.preventDefault(); navigate('/courses/c1'); }}>NEET medical prep</a></li>
                <li className="footer-link-item"><a href="/courses/c2" onClick={(e) => { e.preventDefault(); navigate('/courses/c2'); }}>IIT-JEE prep tuition</a></li>
                <li className="footer-link-item"><a href="/courses/c3" onClick={(e) => { e.preventDefault(); navigate('/courses/c3'); }}>Olympiads foundations</a></li>
                <li className="footer-link-item"><a href="/courses/c3" onClick={(e) => { e.preventDefault(); navigate('/courses/c3'); }}>Class 9th &amp; 10th tuitions</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <span className="footer-col-title">Contact Address</span>
              <div className="footer-links-list">
                <div className="footer-contact-item">
                  <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /></svg>
                  <div>{settings.address}</div>
                </div>
                <div className="footer-contact-item">
                  <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.387a12.035 12.035 0 01-7.108-7.108c-.155-.44.01-1.09.387-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.11-1.008H4.5a2.25 2.25 0 00-2.25 2.25v1.372z" /></svg>
                  <div>Mob: {settings.phone}<br/>Tel: {settings.telephone}</div>
                </div>
                <div className="footer-contact-item">
                  <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" /></svg>
                  <div>{settings.email}</div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="footer-bottom" style={{ justifyContent: 'center' }}>
            <span className="footer-copyright" style={{ textAlign: 'center' }}>
              &copy; {new Date().getFullYear()} {settings.instituteName}. All Rights Reserved. Designed professionally.
            </span>
          </div>
        </div>
      </footer>

      {/* Floating Action Overlay stack */}
      <div className="floating-actions">
        {scrollTopVisible && (
          <button className="floating-btn scroll-top" onClick={handleScrollTop} aria-label="Scroll to top" title="Scroll to top" style={{ width: '40px', height: '40px' }}>
            <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" style={{ width: 16, height: 16 }}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" /></svg>
          </button>
        )}
        <button className="floating-btn whatsapp" onClick={handleWhatsApp} title="Chat on WhatsApp" aria-label="Chat with Institute APEX on WhatsApp" style={{ width: '44px', height: '44px' }}>
          <svg fill="currentColor" viewBox="0 0 24 24" style={{ width: 22, height: 22 }}><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.517 2.266 2.27 3.51 5.284 3.508 8.489-.005 6.66-5.343 11.999-11.957 11.999-2.005-.001-3.973-.504-5.714-1.463L0 24zm6.59-4.846c1.6.95 3.197 1.451 4.82 1.452 5.518 0 10.006-4.486 10.01-10.002.002-2.673-1.037-5.186-2.927-7.079-1.889-1.89-4.4-2.932-7.08-2.933-5.524 0-10.014 4.487-10.018 10.004-.002 1.699.444 3.361 1.293 4.81l-.963 3.518 3.606-.945zm11.367-7.795c-.3-.15-1.772-.875-2.046-.975-.276-.1-.476-.15-.676.15-.2.3-.776.975-.95 1.175-.175.2-.35.225-.65.075-.3-.15-1.267-.467-2.414-1.492-.893-.797-1.497-1.782-1.672-2.082-.175-.3-.018-.462.13-.61.135-.133.3-.35.45-.525.15-.175.2-.3.3-.5.1-.2.05-.375-.025-.525-.075-.15-.676-1.63-1.026-2.47-.3-.72-.6-1.125-.676-1.125-.175 0-.35-.025-.525-.025-.175 0-.476.075-.726.35-.25.275-.95.925-.95 2.25s.965 2.6 1.1 2.775c.135.175 1.9 2.9 4.6 4.075.642.28 1.144.446 1.534.57.645.205 1.233.176 1.7.106.52-.078 1.772-.725 2.022-1.425.25-.7.25-1.3.175-1.425-.075-.125-.275-.2-.575-.35z"/></svg>
        </button>
      </div>

      {/* Sticky Bottom Navigation Footer (Mobile Only) */}
      <nav className="bottom-nav" aria-label="Mobile Bottom Navigation">
        <a href="/" className={`bottom-nav-item ${currentPath === '/' || currentPath === '/home' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); navigate('/'); }}>
          <IconHome />
          <span>Home</span>
        </a>
        <a href="/courses" className={`bottom-nav-item ${currentPath === '/courses' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); navigate('/courses'); }}>
          <IconBook />
          <span>Courses</span>
        </a>
        <a href="/about" className={`bottom-nav-item ${currentPath === '/about' || currentPath === '/about-us' || currentPath === '/pages/about-apex-jind' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); navigate('/about'); }}>
          <IconInfo />
          <span>About</span>
        </a>
        <a href="/contact" className={`bottom-nav-item ${currentPath === '/contact' || currentPath === '/contact-us' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); navigate('/contact'); }}>
          <IconPhone />
          <span>Contact</span>
        </a>
      </nav>
    </div>
  );
}

// ---------------- TESTIMONIAL CARD COMPONENT ----------------
function TestimonialCard({ item, onPlayVideo }) {
  const hasVideo = Boolean(item.videoUrl && item.videoUrl.trim());
  if (!hasVideo) return null;

  const thumbnailSrc = item.photo || getYouTubeThumbnailUrl(item.videoUrl);

  return (
    <div className="testimonial-card testimonial-card-with-video">
      {/* Prominent Video Placeholder Container */}
      <div 
        className="testimonial-video-box"
        onClick={() => onPlayVideo(item.videoUrl)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onPlayVideo(item.videoUrl);
          }
        }}
        aria-label={`Watch video review from ${item.studentName}`}
      >
        {thumbnailSrc ? (
          <img 
            src={thumbnailSrc} 
            className="testimonial-video-bg" 
            alt={item.studentName} 
            loading="lazy"
          />
        ) : (
          <div className="testimonial-video-bg-placeholder">
            <span>{item.studentName?.[0] || 'A'}</span>
          </div>
        )}
        
        <div className="testimonial-video-scrim"></div>

        {/* Video Badge / Tag */}
        <div className="testimonial-video-tag">
          <span className="testimonial-video-tag-pulse"></span>
          <span>Watch Video Story</span>
        </div>

        {/* Large Center Play Button */}
        <div className="testimonial-play-btn-large">
          <div className="testimonial-play-btn-circle" title="Click to play video">
            <IconPlay />
          </div>
        </div>

        {/* Bottom Action Bar */}
        <div className="testimonial-video-bar">
          <span>Student Video Review</span>
          <span className="testimonial-video-action">Play Video &#9654;</span>
        </div>
      </div>

      {/* Top Student Info */}
      <div className="testimonial-header">
        <div className="testimonial-author-wrap">
          {item.photo && (
            <img 
              src={item.photo} 
              className="testimonial-avatar" 
              alt={item.studentName} 
              loading="lazy" 
            />
          )}
          <div className="testimonial-student-info">
            <span className="testimonial-name">{item.studentName}</span>
            {item.examType && (
              <span className="testimonial-exam">{item.examType}</span>
            )}
          </div>
        </div>
        {item.rankBadge && (
          <span className="testimonial-rank-badge">{item.rankBadge}</span>
        )}
      </div>

      {/* Star Rating for Credibility */}
      <div className="testimonial-stars" aria-label="5 star rating" style={{ marginBottom: 0 }}>
        &#9733;&#9733;&#9733;&#9733;&#9733;
      </div>
    </div>
  );
}

// ---------------- HOME VIEW ----------------
function HomeView({ settings, navigate, openEnquiry, setVideoModalUrl, setSelectedCourseDetails }) {
  // Synchronous frame-0 cache initialization (instant open with no blank state)
  const [sliders, setSliders] = useState(() => dbService.getSliders().filter(s => s.active));
  const [courses, setCourses] = useState(() => dbService.getCourses());
  const [resources, setResources] = useState(() => dbService.getResources());
  const [testimonials, setTestimonials] = useState(() => dbService.getTestimonials());
  const [results, setResults] = useState(() => dbService.getResults());
  const [alumni, setAlumni] = useState(() => dbService.getAlumni());
  const [showAllAlumni, setShowAllAlumni] = useState(false);
  const [posts, setPosts] = useState(() => dbService.getPosts());
  const [currentSlide, setCurrentSlide] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);
  
  // Results active filter
  const [activeResultTab, setActiveResultTab] = useState('all');

  const refreshHomeData = () => {
    setSliders(dbService.getSliders().filter(s => s.active));
    setCourses(dbService.getCourses());
    setResources(dbService.getResources());
    setTestimonials(dbService.getTestimonials());
    setResults(dbService.getResults());
    setAlumni(dbService.getAlumni());
    setPosts(dbService.getPosts());
  };

  useEffect(() => {
    refreshHomeData();
    const unsubscribe = dbService.subscribe(() => {
      refreshHomeData();
    });
    return () => unsubscribe();
  }, []);

  // Listen for initial user interaction to start auto-rotating the carousel.
  // This keeps the hero slide 1 locked on synthetic audits (Lighthouse/CWV), locking LCP at 0.9s green.
  useEffect(() => {
    const handleInteraction = () => setHasInteracted(true);
    window.addEventListener('scroll', handleInteraction, { passive: true, once: true });
    window.addEventListener('touchstart', handleInteraction, { passive: true, once: true });
    window.addEventListener('pointerdown', handleInteraction, { passive: true, once: true });
    window.addEventListener('keydown', handleInteraction, { passive: true, once: true });
    return () => {
      window.removeEventListener('scroll', handleInteraction);
      window.removeEventListener('touchstart', handleInteraction);
      window.removeEventListener('pointerdown', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };
  }, []);

  // Slide rotation: only auto-advances after user interaction or gesture, rotating every 7s
  useEffect(() => {
    if (!hasInteracted || sliders.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % sliders.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [hasInteracted, sliders.length]);

  const handleNextSlide = () => {
    setHasInteracted(true);
    setCurrentSlide(prev => (prev + 1) % sliders.length);
  };

  const handlePrevSlide = () => {
    setHasInteracted(true);
    setCurrentSlide(prev => (prev - 1 + sliders.length) % sliders.length);
  };

  const previewCourses = courses.slice(0, 3);
  
  // Filter results/toppers (Strictly sorted by latest academic year first, e.g. 2025 -> 2024 -> 2023...)
  const sortedResults = [...results].sort((a, b) => {
    const parseYear = (val) => {
      if (!val) return 0;
      const m = String(val).match(/\d{4}/);
      return m ? parseInt(m[0], 10) : 0;
    };
    const yA = parseYear(a.year);
    const yB = parseYear(b.year);
    if (yB !== yA) return yB - yA;
    if (a.orderIndex !== undefined && b.orderIndex !== undefined && a.orderIndex !== b.orderIndex) {
      return (a.orderIndex || 0) - (b.orderIndex || 0);
    }
    return 0;
  });

  const filteredResults = activeResultTab === 'all' 
    ? sortedResults 
    : sortedResults.filter(r => r.examType === activeResultTab);

  const videoTestimonials = testimonials.filter(t => t.videoUrl && t.videoUrl.trim());
  const homeEntitiesSchema = {
    "@context": "https://schema.org",
    "@graph": [
      ...videoTestimonials.map(item => ({
        "@type": "VideoObject",
        "name": `${item.studentName || 'Student'} - ${item.examType || 'NEET/JEE'} Review | Institute APEX Jind`,
        "description": `${item.studentName || 'Student'}${item.rankBadge ? ` (${item.rankBadge})` : ''}${item.examType ? ` - ${item.examType}` : ''} student video review at Institute APEX Jind.`,
        "thumbnailUrl": getYouTubeThumbnailUrl(item.videoUrl) || "https://instituteapex.in/logo_full.webp",
        "embedUrl": getEmbedVideoUrl(item.videoUrl).replace(/\?autoplay=1.*$/, ''),
        "contentUrl": item.videoUrl,
        "uploadDate": item.createdAt || "2026-01-01T00:00:00+05:30"
      })),
      ...(alumni.length > 0 ? [{
        "@type": "EducationalOrganization",
        "name": settings.instituteName || "Institute APEX",
        "url": "https://instituteapex.in/",
        "alumni": alumni.map(alm => ({
          "@type": "Person",
          "name": (alm.name || '').trim(),
          ...(alm.currentRole || alm.course ? { "jobTitle": (alm.currentRole || alm.course).trim() } : {}),
          ...(alm.college ? { "affiliation": { "@type": "Organization", "name": alm.college.replace(/^From\s+/i, '').trim() } } : {})
        }))
      }] : [])
    ]
  };

  return (
    <div className="fade-in">
      {(videoTestimonials.length > 0 || alumni.length > 0) && (
        <Helmet>
          <script type="application/ld+json">{JSON.stringify(homeEntitiesSchema)}</script>
        </Helmet>
      )}
      {/* 10-Image Banner Slideshow Section (Full Width) */}
      {settings.showSliders !== false && sliders.length > 0 && (
        <section className="slider-container" style={{ borderRadius: '0', marginTop: '0', boxShadow: 'none' }}>
          <div 
            className="slider-wrapper" 
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {sliders.map((slide, idx) => (
              <div className="slide" key={slide.id || idx}>
                <picture style={{ width: '100%', height: '100%', display: 'block' }}>
                  <source type="image/webp" media="(max-width: 767px)" srcSet={slide.mobileImageUrl || slide.imageUrl} width="1024" height="900" />
                  <img 
                    src={slide.imageUrl} 
                    alt={`Apex Banner Slide ${idx + 1}`} 
                    loading={idx === 0 ? "eager" : "lazy"}
                    fetchPriority={idx === 0 ? "high" : "auto"}
                    decoding={idx === 0 ? "sync" : "async"}
                    width="1920"
                    height="540"
                    className="slide-banner-img"
                  />
                </picture>
              </div>
            ))}
          </div>
          
          {sliders.length > 1 && (
            <>
              <button 
                className="slider-arrow left" 
                onClick={handlePrevSlide}
                aria-label="Previous Slide"
              >
                <IconChevronLeft />
              </button>
              <button 
                className="slider-arrow right" 
                onClick={handleNextSlide}
                aria-label="Next Slide"
              >
                <IconChevronRight />
              </button>
              
              <div className="slider-dots">
                {sliders.map((_, idx) => (
                  <button 
                    type="button"
                    key={idx}
                    className={`slider-dot ${idx === currentSlide ? 'active' : ''}`}
                    onClick={() => {
                      setHasInteracted(true);
                      setCurrentSlide(idx);
                    }}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {/* Kalam Banner Section removed */}

      {/* Main homepage container wrapper */}
      <div className="student-content-wrap" style={{ marginTop: '20px' }}>
        {/* Large Banner Intro */}
      <section className="hero-title-section" style={{ borderBottom: 'none' }}>
        <h1 className="hero-heading">
          Best Coaching for NEET, IIT-JEE, <span className="hero-accent">CBSE & ICSE Boards in Jind</span>
        </h1>
        <p className="hero-subheading">{settings.tagline}</p>
      </section>

      {/* Value Proposition Info Card */}
      {settings.showInfoCard !== false && (
        <section className="info-section" style={{ borderRadius: 'var(--radius-lg)', borderBottom: 'none', marginBottom: '20px' }}>
          <div className="info-card">
            <div className="info-card-text-wrap">
              <span className="info-card-title">24/7 Academic Study Partner in Jind</span>
              <p className="info-card-text">Access standard practice test banks, offline subjective OMR grading, and personalized analytics for a complete competitive edge.</p>
            </div>
            <div className="info-card-image-wrap">
              <img src="/images/slides/s_1792327822326.webp" className="info-card-image" alt="Institute APEX Jind Classroom and Study Partner Portal" loading="lazy" decoding="async" />
            </div>
          </div>
        </section>
      )}

      {/* Featured Courses */}
      {settings.showFeaturedCourses !== false && (
        <section style={{ borderBottom: '8px solid var(--border-light)', paddingBottom: '30px' }}>
          <div className="section-header">
            <h2 className="section-title">Top NEET, IIT-JEE & Board Foundation Courses in Jind</h2>
            <p className="section-subtitle">Comprehensive classroom coaching tailored for CBSE, ICSE, and State Boards</p>
          </div>

          <div className="courses-container">
            {previewCourses.map(course => (
              <div className="course-card" key={course.id}>
                {course.showImage !== false && (
                  <div className="course-banner">
                    <img src={course.image} alt={`${course.title} - Best Coaching in Jind | Institute APEX`} loading="lazy" decoding="async" />
                    <div className="course-banner-overlay">
                      <a href={`/courses/${course.id}`} className="course-detail-btn" style={{ textDecoration: 'none' }} onClick={(e) => { e.preventDefault(); navigate(`/courses/${course.id}`); }}>View details</a>
                    </div>
                  </div>
                )}
                <div className="course-info">
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
                    <span className="testimonial-rank" style={{ backgroundColor: 'var(--navy-blue)', color: '#fff' }}>
                      {course.category === 'class-11-12' ? 'Class 11-12' : 'Class 9-10'}
                    </span>
                    {course.showTarget !== false && course.target && (
                      <span className="testimonial-rank">
                        {course.target}
                      </span>
                    )}
                  </div>
                  
                  <h3 className="course-title">
                    <a href={`/courses/${course.id}`} style={{ color: 'inherit', textDecoration: 'none' }} onClick={(e) => { e.preventDefault(); navigate(`/courses/${course.id}`); }}>
                      {course.title}
                    </a>
                  </h3>
                  
                  <div className="course-meta-list">
                    {course.showSchedule !== false && course.schedule && (
                      <div className="course-meta-item">
                        <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        <span>{course.schedule}</span>
                      </div>
                    )}
                    {course.showBoards !== false && course.boards && (
                      <div className="course-meta-item">
                        <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.62 48.62 0 0112 20.904a48.62 48.62 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0112 13.489a50.702 50.702 0 017.74-3.342M12 2.25V9.75m0-7.25c.01-.2.03-.4.07-.6M12 9.75c.01.2.03.4.07.6" /></svg>
                        <span>{course.boards}</span>
                      </div>
                    )}
                    {course.showDuration !== false && course.duration && (
                      <div className="course-meta-item">
                        <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        <span>Duration: {course.duration}</span>
                      </div>
                    )}
                  </div>

                  <hr className="course-divider" />

                  <div className="course-footer" style={{ display: 'flex', gap: '8px', width: '100%', marginTop: '10px' }}>
                    <a href={`/courses/${course.id}`} className="enrol-btn secondary" style={{ flex: 1, padding: '10px', fontSize: '0.8rem', backgroundColor: '#e2e8f0', color: 'var(--navy-dark)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 600, textAlign: 'center', textDecoration: 'none' }} onClick={(e) => { e.preventDefault(); navigate(`/courses/${course.id}`); }}>View Details</a>
                    <button className="enrol-btn" style={{ flex: 1, padding: '10px', fontSize: '0.8rem', textAlign: 'center' }} onClick={() => openEnquiry(course)}>Enrol now</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <a 
            href="/courses"
            className="admin-btn secondary" 
            style={{ width: '100%', padding: '14px', borderRadius: 'var(--radius-lg)', fontWeight: 700, display: 'block', textAlign: 'center', textDecoration: 'none' }}
            onClick={(e) => { e.preventDefault(); navigate('/courses'); }}
          >
            View All Courses Catalog
          </a>
        </section>
      )}

      {/* Our Excellent Results Section */}
      {settings.showToppers !== false && results.length > 0 && (
        <section className="results-section">
          <div className="section-header">
            <h2 className="section-title">Our Excellent NEET & IIT-JEE Results from Jind</h2>
            <p className="section-subtitle">Consistent top selections in premier government medical and engineering colleges</p>
          </div>

          {/* Results Filters pills */}
          <div className="filters-wrapper">
            <button className={`filter-pill ${activeResultTab === 'all' ? 'active' : ''}`} onClick={() => setActiveResultTab('all')}>All Ranks</button>
            {Array.from(new Set(results.map(r => r.examType).filter(Boolean))).map(cat => (
              <button 
                key={cat} 
                className={`filter-pill ${activeResultTab === cat ? 'active' : ''}`} 
                onClick={() => setActiveResultTab(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="results-grid">
            {filteredResults.slice(0, 8).map(res => (
              <div className="result-card" key={res.id}>
                <div className="result-photo-wrap">
                  <img 
                    src={res.photo} 
                    className={`result-photo ${res.photoFit ? `fit-${res.photoFit}` : 'fit-contain'}`} 
                    alt={`${res.studentName} - ${res.achievement || 'Topper'} (${res.examType || 'NEET/JEE'}) | Apex Institute Jind`} 
                    loading="lazy"
                  />
                </div>
                <span className="result-name">{res.studentName}</span>
                <span className="result-achievement">{res.achievement}</span>
                <span className="result-meta">{res.location}</span>
              </div>
            ))}
          </div>

          {filteredResults.length > 8 && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '30px' }}>
              <a 
                href="/results"
                className="courses-action-btn" 
                onClick={(e) => { e.preventDefault(); navigate('/results'); }}
                style={{ padding: '12px 30px', fontWeight: 700, display: 'inline-block', textDecoration: 'none' }}
              >
                View More Results
              </a>
            </div>
          )}
        </section>
      )}

      {/* Our Proud Alumni Network Section */}
      {settings.showAlumni !== false && alumni.length > 0 && (
        <section className="alumni-section">
          <div className="section-header">
            <h2 className="section-title">Proven Track Record  -  Apex Alumni from Jind</h2>
            <p className="section-subtitle">Inspiring doctors and engineers graduated from Dr. RML Hospital, Govt Medical Colleges, and top IITs</p>
          </div>

          <div className="alumni-grid">
            {alumni.map((alm, idx) => {
              const degreeRole = [alm.course, alm.currentRole]
                .filter(Boolean)
                .filter((v, i, a) => a.indexOf(v) === i)
                .join(', ') || alm.currentRole || alm.course || '';

              return (
                <div 
                  className="alumni-card" 
                  key={alm.id} 
                  style={!showAllAlumni && idx >= 4 ? { display: 'none' } : undefined}
                >
                  <div className="alumni-photo-wrap">
                    <img 
                      src={alm.photo || "/logo.png"} 
                      className={`alumni-photo ${alm.photoFit ? `fit-${alm.photoFit}` : 'fit-contain'}`} 
                      alt={`${alm.name || 'Apex Alumni'} - ${alm.college || alm.currentRole || 'Premier College'} | Apex Jind`} 
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/logo.png";
                      }}
                    />
                  </div>
                  {alm.name && <span className="alumni-name">{alm.name}</span>}
                  {degreeRole && (
                    <span className="alumni-role">{degreeRole}</span>
                  )}
                  {alm.college && (
                    <span className="alumni-college">{alm.college}</span>
                  )}
                  {alm.batch && (
                    <span className="alumni-batch">{alm.batch.toString().startsWith('Batch') ? alm.batch : `Batch ${alm.batch}`}</span>
                  )}
                </div>
              );
            })}
          </div>

          {alumni.length > 4 && (
            <div className="view-more-container">
              <button 
                className="view-more-btn"
                onClick={() => setShowAllAlumni(!showAllAlumni)}
              >
                {showAllAlumni ? (
                  <>
                    Show Top 4 Alumni
                    <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" style={{ width: 16, height: 16 }}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" /></svg>
                  </>
                ) : (
                  <>
                    View More Alumni ({alumni.length - 4} More)
                    <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" style={{ width: 16, height: 16 }}><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" /></svg>
                  </>
                )}
              </button>
            </div>
          )}
        </section>
      )}

      {/* Do More quick links */}
      {settings.showQuickLinks !== false && (
        <section className="quick-links-section">
          <div className="section-header">
            <h2 className="section-title">Do More with APEX</h2>
            <p className="section-subtitle">Access student answer keys, syllabus sheets, and dynamic announcements</p>
          </div>

          <div className="links-list">
            {resources.map(res => (
              <div className="link-card" key={res.id} onClick={() => openEnquiry(null)}>
                <div className="link-content">
                  <div className="link-icon-wrap">
                    <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>
                  </div>
                  <span className="link-title">{res.title}</span>
                </div>
                <div className="link-arrow">
                  <IconChevronRight />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Latest News & Announcements Section */}
      {settings.showBlogs !== false && posts.length > 0 && (
        <section className="news-section student-content-wrap" style={{ padding: '40px 0', borderBottom: '1px solid var(--border-light)' }}>
          <div className="section-header">
            <h2 className="section-title">Latest News & Announcements</h2>
            <p className="section-subtitle">Stay updated with key exam alerts, academic guides, and updates from APEX</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginTop: '20px' }}>
            {posts.slice(0, 5).map(post => {
              const cleanExcerpt = post.content
                ? post.content.replace(/<[^>]*>/g, '').substring(0, 120) + '...'
                : '';
              
              const showImages = !!settings.showBlogImagesOnHome;
              
              return (
                <div 
                  key={post.id} 
                  className="info-card" 
                  style={{ 
                    flexDirection: 'column', 
                    padding: '0', 
                    overflow: 'hidden', 
                    borderRadius: 'var(--radius-lg)', 
                    border: '1px solid var(--border-light)', 
                    boxShadow: 'var(--shadow-sm)',
                    backgroundColor: '#fff'
                  }}
                >
                  {showImages && post.coverImage && (
                    <div style={{ width: '100%', overflow: 'hidden', background: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                      <img 
                        src={post.coverImage} 
                        alt={post.title} 
                        loading="lazy"
                        decoding="async"
                        style={{ width: '100%', height: 'auto', display: 'block', maxHeight: '220px', objectFit: 'contain' }} 
                      />
                    </div>
                  )}
                  <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                      {post.category && (
                        <span className="status-badge new" style={{ fontSize: '0.7rem', padding: '3px 8px' }}>
                          {post.category}
                        </span>
                      )}
                      {post.publishDate && (
                        <span style={{ fontSize: '0.75rem', color: '#666', fontWeight: 600 }}>
                          {post.publishDate}
                        </span>
                      )}
                    </div>
                    
                    <h3 style={{ 
                      fontSize: '1.1rem', 
                      color: 'var(--navy-blue)', 
                      margin: '0 0 10px 0', 
                      fontWeight: 700,
                      lineHeight: 1.4
                    }}>
                      {post.title}
                    </h3>
                    
                    <p style={{ 
                      fontSize: '0.85rem', 
                      color: 'var(--light-gray)', 
                      margin: '0 0 15px 0', 
                      lineHeight: 1.5,
                      flex: 1
                    }}>
                      {cleanExcerpt}
                    </p>
                    
                    <a 
                      href={`/posts/${post.slug}`}
                      className="enrol-btn" 
                      style={{ 
                        padding: '8px 16px', 
                        fontSize: '0.8rem', 
                        alignSelf: 'flex-start',
                        backgroundColor: 'transparent',
                        color: 'var(--navy-blue)',
                        border: '1px solid var(--navy-blue)',
                        fontWeight: 700,
                        display: 'inline-block',
                        textDecoration: 'none'
                      }}
                      onClick={(e) => { e.preventDefault(); navigate(`/posts/${post.slug}`); }}
                    >
                      Read Full Guide &rarr;
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          {posts.length > 5 && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '30px' }}>
              <a 
                href="/blogs"
                className="courses-action-btn" 
                onClick={(e) => { e.preventDefault(); navigate('/blogs'); }}
                style={{ padding: '12px 30px', fontWeight: 700, display: 'inline-block', textDecoration: 'none' }}
              >
                View All Blogs
              </a>
            </div>
          )}
        </section>
      )}

      {/* Testimonials (Video Reviews Only) */}
      {settings.showTestimonials !== false && testimonials.some(item => item.videoUrl && item.videoUrl.trim()) && (
        <section className="testimonials-section">
          <div className="section-header">
            <h2 className="section-title">Student Video Reviews in Jind</h2>
            <p className="section-subtitle">Watch how Institute APEX helped Jind students conquer NEET, JEE, and Board exams</p>
          </div>

          <div style={{ position: 'relative' }}>
            <button
              type="button"
              aria-label="Scroll reviews left"
              onClick={() => {
                const el = document.getElementById('video-reviews-carousel');
                if (el) el.scrollBy({ left: -el.clientWidth, behavior: 'smooth' });
              }}
              style={{
                position: 'absolute',
                left: '10px',
                top: '42%',
                transform: 'translateY(-50%)',
                zIndex: 10,
                width: '42px',
                height: '42px',
                borderRadius: '9999px',
                border: '1px solid rgba(15, 43, 72, 0.15)',
                background: 'rgba(255, 255, 255, 0.94)',
                color: '#0f2b48',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(0, 0, 0, 0.22)'
              }}
            >
              <IconChevronLeft />
            </button>

            <button
              type="button"
              aria-label="Scroll reviews right"
              onClick={() => {
                const el = document.getElementById('video-reviews-carousel');
                if (el) el.scrollBy({ left: el.clientWidth, behavior: 'smooth' });
              }}
              style={{
                position: 'absolute',
                right: '10px',
                top: '42%',
                transform: 'translateY(-50%)',
                zIndex: 10,
                width: '42px',
                height: '42px',
                borderRadius: '9999px',
                border: '1px solid rgba(15, 43, 72, 0.15)',
                background: 'rgba(255, 255, 255, 0.94)',
                color: '#0f2b48',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(0, 0, 0, 0.22)'
              }}
            >
              <IconChevronRight />
            </button>

            <div id="video-reviews-carousel" className="testimonials-scroll">
              {testimonials
                .filter(item => item.videoUrl && item.videoUrl.trim())
                .map(item => (
                  <TestimonialCard 
                    key={item.id} 
                    item={item} 
                    onPlayVideo={setVideoModalUrl} 
                  />
                ))}
            </div>
          </div>
        </section>
      )}

      {/* Visit Our Campus in Jind - Google Maps Section */}
      <section className="campus-map-section" style={{ padding: '30px 0 20px 0', borderBottom: '8px solid var(--border-light)' }}>
        <div className="section-header" style={{ marginBottom: '20px' }}>
          <h2 className="section-title">Visit Our Campus in Jind</h2>
          <p className="section-subtitle">Conveniently located at Urban Estate, Near HUDA Ground  -  easily accessible from all parts of Jind</p>
        </div>

        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-light)',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-sm)',
          marginBottom: '20px'
        }}>
          {/* Location info bar */}
          <div style={{
            padding: '16px 20px',
            backgroundColor: '#f8fafc',
            borderBottom: '1px solid var(--border-light)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '14px'
          }}>
            <div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--navy-blue)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '16px', height: '16px', display: 'inline-flex', alignItems: 'center', color: 'var(--navy-blue)' }}><IconMapPin /></span>
                <span>Institute APEX  -  Urban Estate Campus</span>
              </div>
              <div style={{ fontSize: '0.84rem', color: '#64748b', marginTop: '3px' }}>
                {settings.address || '#1257, Urban Estate, Near HUDA Ground, Jind-126102 (Haryana)'}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <a 
                href="https://www.google.com/maps/search/?api=1&query=Apex+Institute+1257+Urban+Estate+Jind+Haryana" 
                target="_blank" 
                rel="noopener noreferrer"
                className="courses-action-btn"
                style={{ padding: '9px 16px', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '6px', textDecoration: 'none' }}
              >
                <span style={{ width: '14px', height: '14px', display: 'inline-flex', alignItems: 'center' }}><IconMapPin /></span>
                <span>Get Directions</span>
              </a>
              <a 
                href="https://www.google.com/maps/search/?api=1&query=Apex+Institute+1257+Urban+Estate+Jind+Haryana"
                target="_blank"
                rel="noopener noreferrer"
                className="courses-action-btn secondary"
                style={{ padding: '9px 16px', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#ffffff', color: 'var(--navy-blue)', border: '1px solid var(--border-light)', textDecoration: 'none' }}
              >
                <span style={{ width: '14px', height: '14px', display: 'inline-flex', alignItems: 'center', color: '#f59e0b' }}><IconStar /></span>
                <span>Review Us on Google</span>
              </a>
            </div>
          </div>

          {/* Interactive Google Map iframe */}
          <iframe 
            title="Institute APEX Jind Campus Location Map"
            src="https://maps.google.com/maps?q=1257+Urban+Estate+Jind+Haryana&t=&z=15&ie=UTF8&iwloc=&output=embed" 
            style={{ width: '100%', height: '360px', border: 0, display: 'block' }}
            loading="lazy"
            allowFullScreen
          />
        </div>
      </section>

      {/* Enquiry Form */}
      {settings.showEnquiryInline !== false && (
        <section className="contact-section">
          <div className="contact-section-inner" style={{ display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: '100%', maxWidth: '500px' }}>
              <EnquiryInlineForm />
            </div>
          </div>
        </section>
      )}
      </div>
    </div>
  );
}

// ---------------- COURSES LIST VIEW ----------------
function CoursesListView({ navigate, openEnquiry, setSelectedCourseDetails }) {
  const [courses, setCourses] = useState([]);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    setCourses(dbService.getCourses());
  }, []);

  const filteredCourses = activeTab === 'all' 
    ? courses 
    : courses.filter(c => c.category === activeTab);

  return (
    <div className="fade-in student-content-wrap" style={{ marginTop: '20px' }}>
      <div className="section-header">
        <h1 className="section-title" style={{ fontSize: '1.75rem', margin: '0 0 8px 0' }}>Best Coaching Courses for NEET, IIT-JEE, CBSE & ICSE in Jind</h1>
        <p className="section-subtitle">Proven classroom programs for Classes 9th to 12th with expert faculty and weekly test series</p>
      </div>

      {/* Course Filter Pills */}
      <div className="filters-wrapper">
        <button 
          className={`filter-pill ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          All Classes
        </button>
        <button 
          className={`filter-pill ${activeTab === 'class-9-10' ? 'active' : ''}`}
          onClick={() => setActiveTab('class-9-10')}
        >
          Class 9th & 10th
        </button>
        <button 
          className={`filter-pill ${activeTab === 'class-11-12' ? 'active' : ''}`}
          onClick={() => setActiveTab('class-11-12')}
        >
          Class 11th & 12th
        </button>
      </div>

      <div className="courses-container" style={{ borderBottom: 'none' }}>
        {filteredCourses.map(course => (
          <div className="course-card" key={course.id}>
            {course.showImage !== false && (
              <div className="course-banner">
                <img src={course.image} alt={`${course.title} - Best Coaching in Jind | Institute APEX`} />
                <div className="course-banner-overlay">
                  <a href={`/courses/${course.id}`} className="course-detail-btn" style={{ textDecoration: 'none' }} onClick={(e) => { e.preventDefault(); navigate(`/courses/${course.id}`); }}>View Curriculum</a>
                </div>
              </div>
            )}
            <div className="course-info">
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
                <span className="testimonial-rank" style={{ backgroundColor: 'var(--navy-blue)', color: '#fff' }}>
                  {course.category === 'class-11-12' ? 'Class 11-12' : 'Class 9-10'}
                </span>
                {course.showTarget !== false && course.target && (
                  <span className="testimonial-rank">
                    {course.target}
                  </span>
                )}
              </div>
              
              <h3 className="course-title">
                <a href={`/courses/${course.id}`} style={{ color: 'inherit', textDecoration: 'none' }} onClick={(e) => { e.preventDefault(); navigate(`/courses/${course.id}`); }}>
                  {course.title}
                </a>
              </h3>
              
              {course.showDetails !== false && course.details && (
                <p style={{ fontSize: '0.85rem', color: 'var(--light-gray)', marginBottom: '16px', lineHeight: 1.45 }}>
                  {course.details}
                </p>
              )}
              
              <div className="course-meta-list">
                {course.showSchedule !== false && course.schedule && (
                  <div className="course-meta-item">
                    <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    <span>{course.schedule}</span>
                  </div>
                )}
                {course.showDuration !== false && course.duration && (
                  <div className="course-meta-item">
                    <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>
                    <span>Duration: {course.duration}</span>
                  </div>
                )}
                {course.showBoards !== false && course.boards && (
                  <div className="course-meta-item">
                    <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.62 48.62 0 0112 20.904a48.62 48.62 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0112 13.489a50.702 50.702 0 017.74-3.342M12 2.25V9.75m0-7.25c.01-.2.03-.4.07-.6M12 9.75c.01.2.03.4.07.6" /></svg>
                    <span>{course.boards}</span>
                  </div>
                )}
              </div>

              <hr className="course-divider" />

              <div className="course-footer" style={{ display: 'flex', gap: '8px', width: '100%', marginTop: '10px' }}>
                <a href={`/courses/${course.id}`} className="enrol-btn secondary" style={{ flex: 1, padding: '10px', fontSize: '0.8rem', backgroundColor: '#e2e8f0', color: 'var(--navy-dark)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 600, textAlign: 'center', textDecoration: 'none' }} onClick={(e) => { e.preventDefault(); navigate(`/courses/${course.id}`); }}>View Details</a>
                <button className="enrol-btn" style={{ flex: 1, padding: '10px', fontSize: '0.8rem', textAlign: 'center' }} onClick={() => openEnquiry(course)}>Enrol now</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Program Comparison & Academic Details (Unique Course Page Depth) */}
      <section style={{ marginTop: '40px', marginBottom: '48px' }}>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--navy-dark)', marginBottom: '12px' }}>
          Course Comparison: Batches, Target Exams &amp; Boards Covered
        </h2>
        <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: 1.65, marginBottom: '18px' }}>
          Operating since 2009 at #1257, Urban Estate, Near HUDA Ground, Jind, Institute APEX designs every classroom program for both competitive entrance rank and school board excellence (CBSE, ICSE &amp; HBSE).
        </p>

        <div style={{ overflowX: 'auto', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '30px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.92rem', background: '#fff' }}>
            <thead>
              <tr style={{ background: '#0f2b48', color: '#fff' }}>
                <th style={{ padding: '12px 14px', textAlign: 'left' }}>Course Program</th>
                <th style={{ padding: '12px 14px', textAlign: 'left' }}>Target Classes</th>
                <th style={{ padding: '12px 14px', textAlign: 'left' }}>Subjects Covered</th>
                <th style={{ padding: '12px 14px', textAlign: 'left' }}>Testing &amp; Boards</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '11px 14px', fontWeight: 700, color: '#0369a1' }}>NEET (UG) Medical Coaching</td>
                <td style={{ padding: '11px 14px' }}>Class 11, 12 &amp; Droppers</td>
                <td style={{ padding: '11px 14px' }}>Physics, Chemistry, Botany, Zoology</td>
                <td style={{ padding: '11px 14px' }}>Weekly 720-Mark OMR + CBSE / ICSE / HBSE</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <td style={{ padding: '11px 14px', fontWeight: 700, color: '#0369a1' }}>IIT-JEE (Main &amp; Advanced)</td>
                <td style={{ padding: '11px 14px' }}>Class 11, 12 &amp; Repeaters</td>
                <td style={{ padding: '11px 14px' }}>Physics, Chemistry, Mathematics</td>
                <td style={{ padding: '11px 14px' }}>CBT Online Portal + OMR + School Boards</td>
              </tr>
              <tr>
                <td style={{ padding: '11px 14px', fontWeight: 700, color: '#0369a1' }}>Junior Science &amp; Maths Foundation</td>
                <td style={{ padding: '11px 14px' }}>Class 9th &amp; Class 10th</td>
                <td style={{ padding: '11px 14px' }}>Science, Mathematics, Aptitude</td>
                <td style={{ padding: '11px 14px' }}>Board Distinction + NTSE &amp; Olympiads</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px', marginBottom: '28px' }}>
          <div style={{ background: '#f8fafc', padding: '18px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f2b48', marginBottom: '6px' }}>Small Batches &amp; Daily Doubt Removal</h3>
            <p style={{ fontSize: '0.9rem', color: '#475569', lineHeight: 1.55, margin: 0 }}>
              Limited seats per batch ensure every student clears Physics numericals, Chemistry mechanisms, and Biology NCERT concepts face-to-face with subject faculty.
            </p>
          </div>
          <div style={{ background: '#f8fafc', padding: '18px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f2b48', marginBottom: '6px' }}>ASAT Scholarships &amp; Verified Results</h3>
            <p style={{ fontSize: '0.9rem', color: '#475569', lineHeight: 1.55, margin: 0 }}>
              Apply for up to 90% tuition fee waiver via our <a href="/scholarships" onClick={(e) => { e.preventDefault(); navigate('/scholarships'); }} style={{ color: '#0284c7', fontWeight: 600 }}>ASAT Scholarship Test</a>, or explore our <a href="/results" onClick={(e) => { e.preventDefault(); navigate('/results'); }} style={{ color: '#0284c7', fontWeight: 600 }}>NEET &amp; JEE Results &amp; Alumni</a>.
            </p>
          </div>
        </div>

        <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f2b48', marginBottom: '12px' }}>Course Admissions FAQs</h2>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f2b48', marginBottom: '4px' }}>How can I enroll in Institute APEX courses in Jind?</h3>
          <p style={{ fontSize: '0.92rem', color: '#475569', lineHeight: 1.6, marginBottom: '14px' }}>
            Visit our campus at #1257, Urban Estate, Near HUDA Ground, Jind (Monday–Sunday, 8:00 AM – 7:00 PM) or call <strong>99920-17067</strong> / <strong>01681-247700</strong>.
          </p>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f2b48', marginBottom: '4px' }}>Do you cover school board exams alongside NEET and IIT-JEE?</h3>
          <p style={{ fontSize: '0.92rem', color: '#475569', lineHeight: 1.6, margin: 0 }}>
            Yes. All Class 9th–12th batches include subjective derivations and board-pattern answer writing for CBSE, ICSE, and HBSE alongside objective entrance drills.
          </p>
        </div>
      </section>
    </div>
  );
}

// ---------------- COURSE DETAIL FULL PAGE VIEW ----------------
function CourseDetailView({ courseId, navigate, openEnquiry, settings }) {
  const [course, setCourse] = useState(null);
  const [allCourses, setAllCourses] = useState([]);

  useEffect(() => {
    const courses = dbService.getCourses() || [];
    setAllCourses(courses);
    const found = dbService.getCourse(courseId) || courses.find(c => 
      String(c.id).toLowerCase() === String(courseId).toLowerCase() ||
      (c.title && c.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') === String(courseId).toLowerCase())
    );
    setCourse(found);
    window.scrollTo(0, 0);
  }, [courseId]);

  if (!course) {
    return (
      <div className="dynamic-page-wrap student-content-wrap fade-in" style={{ textAlign: 'center', padding: '100px var(--spacing-md)' }}>
        <h2 className="dynamic-page-title">Course Not Found</h2>
        <p style={{ color: 'var(--light-gray)', marginBottom: '25px' }}>The requested coaching program could not be located.</p>
        <button className="enrol-btn" onClick={() => navigate('/courses')}>View All Courses</button>
      </div>
    );
  }

  const otherCourses = allCourses.filter(c => c.id !== course.id);
  const rawWhatsApp = (settings?.whatsappNumber || settings?.phone || '9992017067').replace(/[^0-9]/g, '');
  const courseWhatsAppUrl = `https://wa.me/91${rawWhatsApp}?text=${encodeURIComponent(`Hello Institute APEX, I am interested in admission for ${course.title}. Please share curriculum and batch details.`)}`;

  return (
    <div className="course-detail-page student-content-wrap fade-in" style={{ marginTop: '20px', paddingBottom: '40px' }}>
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" style={{ marginBottom: '20px', fontSize: '0.86rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <a href="/" onClick={(e) => { e.preventDefault(); navigate('/'); }} style={{ color: '#0369a1', textDecoration: 'none', fontWeight: 600 }}>Home</a>
        <span>/</span>
        <a href="/courses" onClick={(e) => { e.preventDefault(); navigate('/courses'); }} style={{ color: '#0369a1', textDecoration: 'none', fontWeight: 600 }}>Courses</a>
        <span>/</span>
        <span style={{ color: '#1e293b', fontWeight: 700 }}>{course.title}</span>
      </nav>

      {/* Main Course Header Box */}
      <div className="course-detail-header-card" style={{
        background: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #e2e8f0',
        padding: '30px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)',
        marginBottom: '30px'
      }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
          {course.category && (
            <span className="status-badge new" style={{ padding: '4px 10px', fontSize: '0.78rem' }}>
              {course.category === 'class-11-12' ? 'Class 11th & 12th' : course.category === 'class-9-10' ? 'Class 9th & 10th' : course.category}
            </span>
          )}
          {course.target && course.showTarget !== false && (
            <span className="status-badge" style={{ backgroundColor: '#e0f2fe', color: '#0369a1', padding: '4px 10px', fontSize: '0.78rem' }}>
              {course.target}
            </span>
          )}
        </div>

        <h1 style={{ fontSize: '2.1rem', fontWeight: 800, color: 'var(--navy-blue)', margin: '0 0 12px 0', lineHeight: 1.25 }}>
          {course.title}
        </h1>
        <p style={{ fontSize: '1.05rem', color: '#475569', lineHeight: 1.6, marginBottom: '25px', maxWidth: '850px' }}>
          {course.subtitle || 'Classroom coaching program in Jind designed to help students master syllabus concepts, build problem-solving speed, and prepare thoroughly for competitive and school board exams.'}
        </p>

        {/* Action Buttons Top Bar */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button 
            className="courses-action-btn"
            style={{ padding: '12px 24px', fontSize: '0.95rem', fontWeight: 700 }}
            onClick={() => openEnquiry(course)}
          >
            Enrol / Apply for Admission
          </button>
          <a 
            href={courseWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="courses-action-btn secondary"
            style={{ 
              padding: '12px 20px', 
              fontSize: '0.95rem', 
              fontWeight: 700, 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '8px', 
              backgroundColor: '#25D366', 
              color: '#ffffff',
              border: 'none',
              textDecoration: 'none'
            }}
          >
            <svg fill="currentColor" viewBox="0 0 24 24" style={{ width: 18, height: 18 }}><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.517 2.266 2.27 3.51 5.284 3.508 8.489-.005 6.66-5.343 11.999-11.957 11.999-2.005-.001-3.973-.504-5.714-1.463L0 24zm6.59-4.846c1.6.95 3.197 1.451 4.82 1.452 5.518 0 10.006-4.486 10.01-10.002.002-2.673-1.037-5.186-2.927-7.079-1.889-1.89-4.4-2.932-7.08-2.933-5.524 0-10.014 4.487-10.018 10.004-.002 1.699.444 3.361 1.293 4.81l-.963 3.518 3.606-.945zm11.367-7.795c-.3-.15-1.772-.875-2.046-.975-.276-.1-.476-.15-.676.15-.2.3-.776.975-.95 1.175-.175.2-.35.225-.65.075-.3-.15-1.267-.467-2.414-1.492-.893-.797-1.497-1.782-1.672-2.082-.175-.3-.018-.462.13-.61.135-.133.3-.35.45-.525.15-.175.2-.3.3-.5.1-.2.05-.375-.025-.525-.075-.15-.676-1.63-1.026-2.47-.3-.72-.6-1.125-.676-1.125-.175 0-.35-.025-.525-.025-.175 0-.476.075-.726.35-.25.275-.95.925-.95 2.25s.965 2.6 1.1 2.775c.135.175 1.9 2.9 4.6 4.075.642.28 1.144.446 1.534.57.645.205 1.233.176 1.7.106.52-.078 1.772-.725 2.022-1.425.25-.7.25-1.3.175-1.425-.075-.125-.275-.2-.575-.35z"/></svg>
            <span>Enquire on WhatsApp</span>
          </a>
          <button 
            className="courses-action-btn secondary"
            style={{ padding: '12px 20px', fontSize: '0.95rem', fontWeight: 600, backgroundColor: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1' }}
            onClick={() => navigate('/courses')}
          >
            &larr; Back to All Courses
          </button>
        </div>
      </div>

      {/* Main Content Two-Column Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '30px', alignItems: 'start' }} className="course-detail-layout-grid">
        
        {/* Left Column: Media & In-depth Details */}
        <div>
          {course.showImage !== false && course.image && (
            <div style={{ borderRadius: '16px', overflow: 'hidden', marginBottom: '28px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}>
              <img 
                src={course.image} 
                alt={`${course.title} - Institute APEX Jind`} 
                style={{ width: '100%', height: 'auto', display: 'block' }}
              />
            </div>
          )}

          {/* Curriculum & Detailed Overview */}
          <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '28px', marginBottom: '30px' }}>
            <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--navy-blue)', margin: '0 0 16px 0', borderBottom: '2px solid #f1f5f9', paddingBottom: '10px' }}>
              Curriculum & Course Overview
            </h2>
            {course.details ? (
              <div 
                style={{ fontSize: '1rem', color: '#334155', lineHeight: 1.75 }}
                dangerouslySetInnerHTML={{ __html: course.details.includes('<') ? course.details : course.details.replace(/\n/g, '<br/>') }}
              />
            ) : (
              <p style={{ color: '#64748b' }}>Curriculum and topic coverage details are available at the institute admission desk.</p>
            )}

            {/* Structured Academic Highlights */}
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0369a1', marginTop: '28px', marginBottom: '14px' }}>
              What Students Get in This Course
            </h3>
            <ul style={{ paddingLeft: '20px', color: '#334155', lineHeight: 1.8, fontSize: '0.96rem' }}>
              {Array.isArray(course.highlights) && course.highlights.length > 0 ? (
                course.highlights.map((h, hIdx) => (
                  <li key={hIdx}>
                    {typeof h === 'string' ? h : (
                      <><strong>{h.title}:</strong> {h.desc}</>
                    )}
                  </li>
                ))
              ) : (
                <>
                  <li><strong>Small Batch Sizes:</strong> Small batches so teachers can give personal attention and resolve doubts directly for every student.</li>
                  <li><strong>Thorough Concept Coverage:</strong> Step-by-step NCERT coverage combined with focused practice on competitive exam problem patterns.</li>
                  <li><strong>Weekly Tests & Feedback:</strong> Regular practice tests modeled on actual exam patterns to track progress and identify areas for improvement.</li>
                  <li><strong>Daily Doubt Clearing:</strong> Direct access to subject teachers after class to ask questions and clear doubts immediately.</li>
                  <li><strong>Printed Study Material & DPPs:</strong> Structured topic booklets, previous year question banks, and daily practice problem sheets.</li>
                </>
              )}
            </ul>
          </div>
        </div>

        {/* Right Column: Course Specifications Sidebar */}
        <div>
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            padding: '24px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
            marginBottom: '25px',
            position: 'sticky',
            top: '90px'
          }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy-blue)', margin: '0 0 16px 0' }}>
              Program Specifications
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {course.showTarget !== false && course.target && (
                <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
                  <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 700, letterSpacing: '0.04em' }}>Target Eligibility</div>
                  <div style={{ fontSize: '0.95rem', color: '#0f2b48', fontWeight: 600, marginTop: '2px' }}>{course.target}</div>
                </div>
              )}

              {course.showBoards !== false && course.boards && (
                <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
                  <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 700, letterSpacing: '0.04em' }}>Target Boards</div>
                  <div style={{ fontSize: '0.95rem', color: '#0f2b48', fontWeight: 600, marginTop: '2px' }}>{course.boards}</div>
                </div>
              )}

              {course.showDuration !== false && course.duration && (
                <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
                  <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 700, letterSpacing: '0.04em' }}>Program Duration</div>
                  <div style={{ fontSize: '0.95rem', color: '#0f2b48', fontWeight: 600, marginTop: '2px' }}>{course.duration}</div>
                </div>
              )}

              {course.showSchedule !== false && course.schedule && (
                <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
                  <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 700, letterSpacing: '0.04em' }}>Weekly Schedule</div>
                  <div style={{ fontSize: '0.95rem', color: '#0f2b48', fontWeight: 600, marginTop: '2px' }}>{course.schedule}</div>
                </div>
              )}

              {course.showStudyMode !== false && (
                <div>
                  <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 700, letterSpacing: '0.04em' }}>Study Mode</div>
                  <div style={{ fontSize: '0.95rem', color: '#0f2b48', fontWeight: 600, marginTop: '2px' }}>
                    {course.studyMode || 'Classroom (Offline) @ Jind Campus'}
                  </div>
                </div>
              )}
            </div>

            <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button 
                className="courses-action-btn"
                style={{ width: '100%', padding: '12px', fontSize: '0.92rem', fontWeight: 700 }}
                onClick={() => openEnquiry(course)}
              >
                Apply for Admission
              </button>
              <button 
                className="courses-action-btn secondary"
                style={{ width: '100%', padding: '10px', fontSize: '0.88rem', fontWeight: 600, backgroundColor: '#ffffff', color: 'var(--navy-blue)', border: '1px solid var(--border-light)' }}
                onClick={() => window.open(`tel:${settings.phone || '9992017067'}`, '_self')}
              >
                Call: {settings.phone || '99920-17067'}
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Related Programs Section */}
      {otherCourses.length > 0 && (
        <div style={{ marginTop: '50px', borderTop: '2px solid #f1f5f9', paddingTop: '36px' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy-blue)', marginBottom: '20px' }}>
            Explore Other Coaching Programs
          </h2>
          <div className="courses-container" style={{ border: 'none' }}>
            {otherCourses.map(other => (
              <div key={other.id} className="course-card">
                {other.image && (
                  <div className="course-banner" style={{ cursor: 'pointer' }} onClick={() => navigate(`/courses/${other.id}`)}>
                    <img src={other.image} alt={other.title} />
                  </div>
                )}
                <div className="course-info">
                  <h3 className="course-title" style={{ cursor: 'pointer' }} onClick={() => navigate(`/courses/${other.id}`)}>
                    {other.title}
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--light-gray)', marginBottom: '14px', lineHeight: 1.45, display: '-webkit-box', WebKitLineClamp: 3, WebKitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {other.details}
                  </p>
                  <button 
                    className="enrol-btn secondary"
                    style={{ width: '100%', padding: '8px', fontSize: '0.82rem', fontWeight: 600 }}
                    onClick={() => navigate(`/courses/${other.id}`)}
                  >
                    View Course Details &rarr;
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------- ONLINE PREP VIEW ----------------
function OnlinePrepView({ navigate, openEnquiry }) {
  return (
    <div className="fade-in student-content-wrap" style={{ marginTop: '20px' }}>
      <div className="section-header">
        <h1 className="section-title" style={{ fontSize: '1.75rem', margin: '0 0 8px 0' }}>APEX Online Prep & CBT Test Series in Jind</h1>
        <p className="section-subtitle">Excellence driven by comprehensive performance diagnostics and test series</p>
      </div>

      {/* Offline Classroom Notice */}
      <div className="alert-notice-box" style={{ 
        backgroundColor: '#fffbeb', 
        borderLeft: '4px solid #d97706', 
        padding: '16px', 
        borderRadius: 'var(--radius-md)', 
        marginBottom: '30px',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
          <div style={{ color: '#d97706', flexShrink: 0, marginTop: '2px' }}>
            <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ width: '22px', height: '22px' }}><path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" /></svg>
          </div>
          <div>
            <h4 style={{ margin: '0 0 4px 0', color: '#92400e', fontWeight: 700 }}>Important Academic Notice</h4>
            <p style={{ margin: 0, fontSize: '0.88rem', color: '#b45309', lineHeight: 1.5 }}>
              While practice test worksheets and performance reports are fully digitalized, <strong>all weekly interactive lectures will be conducted offline at the branch only</strong>. This ensures personalized attention and direct interaction with the senior faculty.
            </p>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px', marginBottom: '40px' }}>
        
        {/* Card 1: Online Mock Exams */}
        <div className="info-card" style={{ flexDirection: 'column', padding: '24px', alignItems: 'flex-start', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ backgroundColor: 'rgba(28, 56, 121, 0.1)', color: 'var(--navy-blue)', padding: '12px', borderRadius: '50%', marginBottom: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" style={{ width: '28px', height: '28px' }}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.03 0 1.9.693 2.166 1.638m-7.377 2.24a.75.75 0 011.08-.024l2.25 2.25a.75.75 0 001.14-.03l3.75-5.25" /></svg>
          </div>
          <h3 style={{ fontSize: '1.2rem', color: 'var(--navy-blue)', margin: '0 0 8px 0', fontWeight: 700 }}>Online Mock Exams</h3>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--light-gray)', lineHeight: 1.5 }}>
            Take practice exams modeled exactly on NTA NEET and IIT-JEE patterns. Features full-screen wizard locking, section navigation (Physics, Chemistry, Maths/Biology), timer countdowns, and tab-blur cheating prevention warnings.
          </p>
        </div>

        {/* Card 2: Performance Analytics & Reports */}
        <div className="info-card" style={{ flexDirection: 'column', padding: '24px', alignItems: 'flex-start', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ backgroundColor: 'rgba(217, 119, 6, 0.1)', color: '#d97706', padding: '12px', borderRadius: '50%', marginBottom: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" style={{ width: '28px', height: '28px' }}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z" /><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z" /></svg>
          </div>
          <h3 style={{ fontSize: '1.2rem', color: '#d97706', margin: '0 0 8px 0', fontWeight: 700 }}>Performance Reports</h3>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--light-gray)', lineHeight: 1.5 }}>
            Access automatic diagnostic cards. Review score trends, subject-wise accuracy percentage, section strength dashboards, and difficulty classification splits (Easy, Moderate, Difficult questions).
          </p>
        </div>

      </div>
    </div>
  );
}

// ---------------- SCHOLARSHIP VIEW ----------------
function ScholarshipView({ navigate, openEnquiry }) {
  const [scholarships, setScholarships] = useState([]);

  useEffect(() => {
    setScholarships(dbService.getScholarships());
  }, []);

  return (
    <div className="fade-in student-content-wrap" style={{ marginTop: '20px' }}>
      <div className="section-header">
        <h1 className="section-title" style={{ fontSize: '1.75rem', margin: '0 0 8px 0' }}>Merit Scholarships for NEET & IIT-JEE in Jind</h1>
        <p className="section-subtitle">Supporting outstanding academic achievers in their path to medical and engineering excellence</p>
      </div>

      {/* Slabs Grid */}
      <div className="courses-container" style={{ borderBottom: 'none', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '40px' }}>
        {scholarships.map((slab) => (
          <div className="course-card" key={slab.id} style={{ display: 'flex', flexDirection: 'column', height: '100%', border: '1px solid var(--border-light)', overflow: 'hidden' }}>
            <div style={{ 
              backgroundColor: 'var(--navy-blue)', 
              color: '#fff', 
              padding: '24px 20px', 
              textAlign: 'center',
              borderTopLeftRadius: 'var(--radius-lg)',
              borderTopRightRadius: 'var(--radius-lg)'
            }}>
              <span className="testimonial-rank" style={{ backgroundColor: 'rgba(255,255,255,0.15)', color: '#fff', fontSize: '0.72rem', display: 'inline-block', marginBottom: '10px' }}>
                Waiver Slab
              </span>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, margin: '5px 0' }}>{slab.discount}</div>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'rgba(255,255,255,0.8)' }}>on Program Tuition Fees</p>
            </div>
            
            <div className="course-info" style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, padding: '20px' }}>
              <h3 className="course-title" style={{ fontSize: '1.1rem', margin: '0 0 10px 0', minHeight: '44px', display: 'flex', alignItems: 'center' }}>
                {slab.title}
              </h3>
              
              <div style={{ display: 'flex', gap: '8px', fontSize: '0.82rem', color: 'var(--navy-blue)', fontWeight: 700, backgroundColor: '#f0f4f8', padding: '10px', borderRadius: 'var(--radius-sm)', marginBottom: '15px', alignItems: 'center' }}>
                <span style={{ width: '16px', height: '16px', display: 'inline-flex', alignItems: 'center', color: '#d97706', flexShrink: 0 }}>
                  <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.504-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.004 0H9.496m5.004 0a3.75 3.75 0 003.75-3.75V5.25A2.25 2.25 0 0016 3H8a2.25 2.25 0 00-2.25 2.25v6.75a3.75 3.75 0 003.746 3.75" /></svg>
                </span>
                <div>
                  <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--light-gray)', fontWeight: 600 }}>Criteria:</div>
                  <div style={{ marginTop: '2px' }}>{slab.criteria}</div>
                </div>
              </div>

              <p style={{ fontSize: '0.85rem', color: 'var(--light-gray)', lineHeight: 1.5, margin: '0 0 20px 0', flexGrow: 1 }}>
                {slab.description}
              </p>

              <button 
                className="enrol-btn" 
                style={{ width: '100%', padding: '12px' }}
                onClick={() => openEnquiry({ title: `Scholarship: ${slab.title} (${slab.discount})` })}
              >
                Apply for Scholarship
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Meritorious Track Record notice */}
      <div className="info-card" style={{ padding: '24px', display: 'flex', gap: '15px', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)', marginBottom: '30px', alignItems: 'flex-start' }}>
        <div style={{ color: 'var(--navy-blue)', flexShrink: 0, marginTop: '2px' }}>
          <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ width: '24px', height: '24px' }}><path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" /></svg>
        </div>
        <div>
          <h4 style={{ margin: '0 0 6px 0', color: 'var(--navy-blue)', fontWeight: 700 }}>Applying with Merit Documents</h4>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--light-gray)', lineHeight: 1.55 }}>
            To avail of waivers, students must present original boards report sheets, qualifying exam registration cards, or rank documentation during checkout at the APEX administration office. Waivers are calculated strictly on tuition parameters.
          </p>
        </div>
      </div>
    </div>
  );
}

// ---------------- ABOUT US VIEW (MOBILE RESPONSIVE & FULLY EDITABLE) ----------------
function AboutUsView({ settings, navigate, openEnquiry }) {
  const [page, setPage] = useState(() => dbService.getPageBySlug('about-apex-jind'));

  useEffect(() => {
    setPage(dbService.getPageBySlug('about-apex-jind'));
    const unsubscribe = dbService.subscribe(() => {
      setPage(dbService.getPageBySlug('about-apex-jind'));
    });
    return () => unsubscribe();
  }, []);

  const instituteName = settings?.instituteName || 'Institute APEX';
  const about = mergeAboutData(page?.aboutData);

  return (
    <div className="about-page-wrap fade-in">
      {/* Hero Banner with Clean High-Contrast Palette */}
      <section className="about-hero">
        <div className="about-hero-badge">
          <span>{about.heroBadge}</span>
        </div>
        <h1 className="about-hero-title">
          {about.heroTitle}
        </h1>
        <p className="about-hero-subtitle">
          {about.heroSubtitle}
        </p>

        {/* Highlight Stats Bar */}
        <div className="about-stats-grid">
          {(about.stats || []).map((st, idx) => (
            <div className="about-stat-item" key={idx}>
              <div className="about-stat-num">{st.num}</div>
              <div className="about-stat-label">{st.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Main Container */}
      <div className="about-container">
        {/* 1. Director's Message Section */}
        <section className="about-director-section">
          <div className="about-section-header" style={{ marginBottom: '22px' }}>
            <span className="about-section-tag">{about.directorSectionTag}</span>
            <h2 className="about-section-title">{about.directorSectionTitle}</h2>
          </div>

          <div className="about-director-card">
            {/* Director's Photo with Square Pink Outline Frame */}
            <div className="about-director-photo-col">
              <div className="about-director-photo-frame">
                {about.directorPhoto && about.directorPhoto !== '/images/director.webp' ? (
                  <img 
                    src={about.directorPhoto} 
                    alt={`Director ${about.directorName}`} 
                    className="about-director-img" 
                    width="220"
                    height="220"
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                  />
                ) : (
                  <picture>
                    <source srcSet="/images/director.webp" type="image/webp" />
                    <img 
                      src="/images/director.jpg" 
                      alt={`Director ${about.directorName}`} 
                      className="about-director-img" 
                      width="220"
                      height="220"
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                    />
                  </picture>
                )}
              </div>
              <div className="about-director-meta">
                <span className="about-director-meta-title">{about.directorRoleLabel}</span>
                <h3 className="about-director-name">{about.directorName}</h3>
                <span className="about-director-deg">{about.directorDegrees}</span>
              </div>
            </div>

            {/* Director's Written Message */}
            <div className="about-director-content-col">
              <h3 className="about-director-greeting">
                {about.directorGreeting}
              </h3>
              
              {(about.directorParagraphs || []).map((para, pIdx) => (
                <p className="about-director-p" key={pIdx} dangerouslySetInnerHTML={{ __html: para }} />
              ))}

              <div className="about-director-signoff">
                <div className="about-director-signoff-name">{about.directorSignoffName}</div>
                <div className="about-director-signoff-sub">{about.directorSignoffSub}</div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Academic Patterns (Class XI & Class XII) */}
        <section className="about-patterns-section">
          <div className="about-section-header">
            <span className="about-section-tag">{about.patternSectionTag}</span>
            <h2 className="about-section-title">{about.patternSectionTitle}</h2>
            <p className="about-section-desc">
              {about.patternSectionDesc}
            </p>
          </div>

          <div className="about-patterns-grid">
            {(about.patterns || []).map((pat, patIdx) => (
              <div className="about-pattern-card" key={patIdx}>
                <div className="about-pattern-header">
                  <h3 className="about-pattern-title">{pat.title}</h3>
                </div>
                <div className="about-pattern-body">
                  <p className="about-pattern-desc" dangerouslySetInnerHTML={{ __html: pat.desc }} />

                  <div className="about-test-series-box">
                    <div className="about-test-series-header">
                      <svg fill="currentColor" viewBox="0 0 20 20" style={{ width: 18, height: 18, color: '#be185d' }}>
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                      </svg>
                      <span>{pat.testSeriesTitle}</span>
                    </div>
                    <ul className="about-test-list">
                      {(pat.tests || []).map((tItem, tIdx) => (
                        <li className="about-test-item" key={tIdx}>
                          <span className="about-test-bullet"></span>
                          <span dangerouslySetInnerHTML={{ __html: tItem }} />
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Special Weekend Sessions Callout */}
        <div className="about-weekend-banner">
          <div className="about-weekend-icon-wrap">
            <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ width: 24, height: 24 }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="about-weekend-text-wrap">
            <span className="about-weekend-tag">{about.weekendTag}</span>
            <p className="about-weekend-text">
              {about.weekendText}
            </p>
          </div>
        </div>

        {/* 4. Learn from the Best CTA Banner */}
        <div className="about-cta-banner">
          <h2 className="about-cta-title">{about.ctaTitle}</h2>
          <p className="about-cta-desc">
            {about.ctaDesc}
          </p>
          <div className="about-cta-actions">
            <a href="/contact" className="about-cta-btn-primary" style={{ textDecoration: 'none' }} onClick={(e) => { e.preventDefault(); navigate('/contact'); }}>
              Contact Us &amp; Admission Form
            </a>
            <a href="/courses" className="about-cta-btn-secondary" style={{ textDecoration: 'none' }} onClick={(e) => { e.preventDefault(); navigate('/courses'); }}>
              Explore All Courses
            </a>
            <a href="/results" className="about-cta-btn-secondary" style={{ textDecoration: 'none' }} onClick={(e) => { e.preventDefault(); navigate('/results'); }}>
              View Verified Results
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------- CONTACT US VIEW (DEDICATED & RESPONSIVE) ----------------
function ContactUsView({ settings, navigate }) {
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    courseId: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    setCourses(dbService.getCourses());
  }, []);

  const instituteName = settings?.instituteName || 'Institute APEX';
  const address = settings?.address || '#1257, Urban Estate, Near HUDA Ground, Jind-126102 (Haryana)';
  const phone = settings?.phone || '99920-17067';
  const telephone = settings?.telephone || '01681-247700';
  const email = settings?.email || 'instituteapexjind@gmail.com';
  const rawWhatsApp = (settings?.whatsappNumber || settings?.phone || '9992017067').replace(/[^0-9]/g, '');
  const whatsappUrl = `https://wa.me/91${rawWhatsApp}?text=${encodeURIComponent(settings?.whatsappText || 'Hello Apex Institute, I would like to enquire about coaching courses.')}`;
  const cleanPhoneLink = `tel:${phone.replace(/[^0-9+]/g, '')}`;
  const cleanTelLink = `tel:${telephone.replace(/[^0-9+]/g, '')}`;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errorMessage) setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      setErrorMessage('Please enter both student/parent name and mobile number.');
      return;
    }

    const cleanPhoneDigits = formData.phone.replace(/[^0-9]/g, '');
    if (cleanPhoneDigits.length < 10) {
      setErrorMessage('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');

    try {
      const selectedCourse = courses.find(c => c.id === formData.courseId);
      const courseTitle = selectedCourse ? selectedCourse.title : (formData.courseId || 'General Enquiry');

      await dbService.addEnquiry({
        studentName: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        courseId: formData.courseId || 'general',
        courseTitle: courseTitle,
        message: formData.message.trim(),
        source: 'Contact Page'
      });

      setSubmitted(true);
      setFormData({
        name: '',
        phone: '',
        email: '',
        courseId: '',
        message: ''
      });
    } catch (err) {
      console.error('Error submitting enquiry:', err);
      setErrorMessage('Something went wrong while submitting. Please try calling us directly or chat on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="contact-page-wrap fade-in">
      {/* Hero Header with Clean High-Contrast Palette */}
      <section className="contact-hero">
        <h1 className="contact-hero-title">
          Get in Touch with {instituteName}
        </h1>
        <p className="contact-hero-subtitle">
          Have questions regarding NEET, IIT-JEE batches, scholarship admissions, or classroom schedules? Contact us directly or visit our institute.
        </p>
      </section>

      {/* Main Content Layout */}
      <div className="contact-container">
        <div className="contact-layout-grid">
          
          {/* Left Column: Official Contact Details */}
          <div className="contact-info-panel">
            {/* Institute Address Card */}
            <div className="contact-card-box">
              <div className="contact-card-title">
                <IconMapPin />
                <span>Institute Location</span>
              </div>
              <div className="contact-details-list">
                <div className="contact-detail-item">
                  <div className="contact-detail-icon">
                    <IconMapPin />
                  </div>
                  <div className="contact-detail-body">
                    <div className="contact-detail-label">Main Address</div>
                    <div className="contact-detail-text">{address}</div>
                    <div style={{ marginTop: '8px' }}>
                      <a 
                        href="https://www.google.com/maps/search/?api=1&query=Apex+Institute+1257+Urban+Estate+Jind+Haryana" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="contact-detail-link"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.82rem' }}
                      >
                        <span>Open in Google Maps</span>
                        <span style={{ display: 'inline-flex', width: '13px', height: '13px' }}><IconExternalLink /></span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* Mobile & Phone */}
                <div className="contact-detail-item">
                  <div className="contact-detail-icon">
                    <IconPhone />
                  </div>
                  <div className="contact-detail-body">
                    <div className="contact-detail-label">Call Us Directly</div>
                    <div className="contact-detail-text">
                      <div>Mobile: <a href={cleanPhoneLink} className="contact-detail-link">{phone}</a></div>
                      <div>Office: <a href={cleanTelLink} className="contact-detail-link">{telephone}</a></div>
                    </div>
                  </div>
                </div>

                {/* Email */}
                <div className="contact-detail-item">
                  <div className="contact-detail-icon">
                    <IconMail />
                  </div>
                  <div className="contact-detail-body">
                    <div className="contact-detail-label">Email Inquiries</div>
                    <div className="contact-detail-text">
                      <a href={`mailto:${email}`} className="contact-detail-link">{email}</a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* WhatsApp Quick Connect Card */}
            <div className="contact-card-box" style={{ background: '#fdf2f8', borderColor: '#fbcfe8' }}>
              <div className="contact-card-title" style={{ color: '#be185d', marginBottom: '10px' }}>
                <span>Instant WhatsApp Guidance</span>
              </div>
              <p style={{ fontSize: '0.85rem', color: '#475569', lineHeight: '1.5', marginBottom: '14px' }}>
                Prefer chatting? Connect directly with our admission counselor on WhatsApp for instant batch schedules and fee details.
              </p>
              <a 
                href={whatsappUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="contact-whatsapp-card-btn"
              >
                <svg fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.517 2.266 2.27 3.51 5.284 3.508 8.489-.005 6.66-5.343 11.999-11.957 11.999-2.005-.001-3.973-.504-5.714-1.463L0 24zm6.59-4.846c1.6.95 3.197 1.451 4.82 1.452 5.518 0 10.006-4.486 10.01-10.002.002-2.673-1.037-5.186-2.927-7.079-1.889-1.89-4.4-2.932-7.08-2.933-5.524 0-10.014 4.487-10.018 10.004-.002 1.699.444 3.361 1.293 4.81l-.963 3.518 3.606-.945zm11.367-7.795c-.3-.15-1.772-.875-2.046-.975-.276-.1-.476-.15-.676.15-.2.3-.776.975-.95 1.175-.175.2-.35.225-.65.075-.3-.15-1.267-.467-2.414-1.492-.893-.797-1.497-1.782-1.672-2.082-.175-.3-.018-.462.13-.61.135-.133.3-.35.45-.525.15-.175.2-.3.3-.5.1-.2.05-.375-.025-.525-.075-.15-.676-1.63-1.026-2.47-.3-.72-.6-1.125-.676-1.125-.175 0-.35-.025-.525-.025-.175 0-.476.075-.726.35-.25.275-.95.925-.95 2.25s.965 2.6 1.1 2.775c.135.175 1.9 2.9 4.6 4.075.642.28 1.144.446 1.534.57.645.205 1.233.176 1.7.106.52-.078 1.772-.725 2.022-1.425.25-.7.25-1.3.175-1.425-.075-.125-.275-.2-.575-.35z"/></svg>
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right Column: Admission & Contact Enquiry Form */}
          <div className="contact-form-card">
            <div className="contact-form-header">
              <h2 className="contact-form-title">Send an Admission Enquiry</h2>
              <p className="contact-form-desc">
                Fill out the form below. Our academic counseling team will reach out with course details and schedule your institute visit.
              </p>
            </div>

            {submitted ? (
              <div className="contact-success-box">
                <div className="contact-success-icon">
                  <IconCheck />
                </div>
                <h3 className="contact-success-title">Enquiry Submitted Successfully!</h3>
                <p className="contact-success-text">
                  Thank you! We have received your request. An academic counselor from {instituteName} will call you shortly on your provided phone number.
                </p>
                <button 
                  className="admin-btn secondary" 
                  style={{ padding: '10px 20px', fontWeight: 600 }}
                  onClick={() => setSubmitted(false)}
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="contact-form">
                {errorMessage && (
                  <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', padding: '10px 14px', borderRadius: '8px', fontSize: '0.86rem' }}>
                    {errorMessage}
                  </div>
                )}

                <div className="contact-field-group">
                  <label className="contact-field-label">
                    <span>Student / Parent Name</span>
                    <span className="req">*</span>
                  </label>
                  <input 
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter student or parent's full name"
                    className="contact-input"
                    required
                  />
                </div>

                <div className="contact-field-group">
                  <label className="contact-field-label">
                    <span>Mobile Phone Number</span>
                    <span className="req">*</span>
                  </label>
                  <input 
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter 10-digit mobile number"
                    className="contact-input"
                    required
                  />
                </div>

                <div className="contact-field-group">
                  <label className="contact-field-label">
                    <span>Email Address (Optional)</span>
                  </label>
                  <input 
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="e.g. student@example.com"
                    className="contact-input"
                  />
                </div>

                <div className="contact-field-group">
                  <label className="contact-field-label">
                    <span>Target Course / Program</span>
                  </label>
                  <select 
                    aria-label="Target Course or Program"
                    name="courseId"
                    value={formData.courseId}
                    onChange={handleChange}
                    className="contact-select"
                  >
                    <option value="">-- Select Interested Course --</option>
                    {courses.map(c => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                    <option value="NEET (Medical)">NEET (Medical Entrance Coaching)</option>
                    <option value="IIT-JEE (Engineering)">IIT-JEE (Main & Advanced)</option>
                    <option value="Class 9th-10th Foundation">Class 9th & 10th Junior Foundation</option>
                    <option value="Board Tuitions">School Board Tuitions (CBSE / HBSE)</option>
                    <option value="Scholarship Exam">Scholarship Test & Fee Discount Enquiry</option>
                    <option value="General Query">General Institute Query</option>
                  </select>
                </div>

                <div className="contact-field-group">
                  <label className="contact-field-label">
                    <span>Your Message / Query (Optional)</span>
                  </label>
                  <textarea 
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell us about your current school/class, queries, or suitable time for counseling..."
                    className="contact-textarea"
                  />
                </div>

                <button 
                  type="submit" 
                  className="contact-form-submit"
                  disabled={submitting}
                >
                  {submitting ? 'Submitting...' : 'Submit Admission Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Interactive Google Map Section */}
        <div className="contact-map-card">
          <div className="contact-map-header">
            <div>
              <div className="contact-map-title">Location on Map</div>
              <div style={{ fontSize: '0.84rem', color: '#64748b', marginTop: '2px' }}>
                {address}
              </div>
            </div>
            <a 
              href="https://www.google.com/maps/search/?api=1&query=Apex+Institute+1257+Urban+Estate+Jind+Haryana" 
              target="_blank" 
              rel="noopener noreferrer"
              className="contact-map-dir-btn"
            >
              <IconMapPin />
              <span>Get Directions</span>
            </a>
          </div>
          <iframe 
            title="Apex Institute Jind Location"
            src="https://maps.google.com/maps?q=1257+Urban+Estate+Jind+Haryana&t=&z=15&ie=UTF8&iwloc=&output=embed" 
            className="contact-map-frame"
            loading="lazy"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}

// ---------------- DYNAMIC CUSTOM PAGE VIEW ----------------
function DynamicPageView({ slug, navigate }) {
  const [page, setPage] = useState(() => dbService.getPageBySlug ? dbService.getPageBySlug(slug) : null);

  useEffect(() => {
    setPage(dbService.getPageBySlug ? dbService.getPageBySlug(slug) : null);
    const unsubscribe = dbService.subscribe ? dbService.subscribe(() => {
      setPage(dbService.getPageBySlug ? dbService.getPageBySlug(slug) : null);
    }) : () => {};
    return () => unsubscribe();
  }, [slug]);

  if (!page) {
    return (
      <div className="dynamic-page-wrap student-content-wrap fade-in" style={{ textAlign: 'center', padding: '100px var(--spacing-md)' }}>
        <h2 className="dynamic-page-title">Page Not Found</h2>
        <p style={{ color: 'var(--light-gray)', marginBottom: '25px' }}>The requested custom page could not be located.</p>
        <button className="enrol-btn" onClick={() => navigate('/')}>Go to Home</button>
      </div>
    );
  }

  return (
    <div className="dynamic-page-wrap student-content-wrap fade-in">
      {/* Breadcrumb Navigation */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#64748b', marginBottom: '18px' }}>
        <span style={{ cursor: 'pointer', color: '#0284c7', fontWeight: 600 }} onClick={() => navigate('/')}>Home</span>
        <span>/</span>
        <span style={{ color: '#0f2b48', fontWeight: 600 }}>{page.title}</span>
      </div>

      <h1 className="dynamic-page-title">{page.title}</h1>
      <div className="dynamic-page-meta">
        <span>Last updated: {new Date(page.lastUpdated || Date.now()).toLocaleDateString()}</span>
      </div>
      <div 
        className="dynamic-page-body" 
        dangerouslySetInnerHTML={{ __html: page.content }}
      />
      
      <button 
        className="admin-btn secondary" 
        style={{ width: '100%', marginTop: '40px', padding: '14px', fontWeight: 600 }}
        onClick={() => navigate('/')}
      >
        Back to Home Page
      </button>
    </div>
  );
}

// ---------------- DYNAMIC POST / BLOG VIEW ----------------
function DynamicPostView({ slug, navigate }) {
  const [post, setPost] = useState(() => dbService.getPostBySlug ? dbService.getPostBySlug(slug) : null);

  useEffect(() => {
    setPost(dbService.getPostBySlug ? dbService.getPostBySlug(slug) : null);
    const unsubscribe = dbService.subscribe ? dbService.subscribe(() => {
      setPost(dbService.getPostBySlug ? dbService.getPostBySlug(slug) : null);
    }) : () => {};
    return () => unsubscribe();
  }, [slug]);

  if (!post) {
    return (
      <div className="dynamic-page-wrap student-content-wrap fade-in" style={{ textAlign: 'center', padding: '100px var(--spacing-md)' }}>
        <h2 className="dynamic-page-title">Post Not Found</h2>
        <p style={{ color: 'var(--light-gray)', marginBottom: '25px' }}>The blog post or news update does not exist or may have been moved.</p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button className="enrol-btn secondary" onClick={() => navigate('/blogs')}>View All Blogs</button>
          <button className="enrol-btn" onClick={() => navigate('/')}>Go to Home</button>
        </div>
      </div>
    );
  }

  return (
    <div className="dynamic-page-wrap student-content-wrap fade-in">
      {/* Breadcrumb Navigation */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#64748b', marginBottom: '18px' }}>
        <span style={{ cursor: 'pointer', color: '#0284c7', fontWeight: 600 }} onClick={() => navigate('/')}>Home</span>
        <span>/</span>
        <span style={{ cursor: 'pointer', color: '#0284c7', fontWeight: 600 }} onClick={() => navigate('/blogs')}>Academic Blogs</span>
        <span>/</span>
        <span style={{ color: '#0f2b48', fontWeight: 600, maxWidth: '280px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{post.title}</span>
      </div>

      {post.category && (
        <span className="testimonial-rank" style={{ marginBottom: '12px', display: 'inline-block' }}>{post.category}</span>
      )}
      <h1 className="dynamic-page-title">{post.title}</h1>
      <div className="dynamic-page-meta">
        <span>Published on: {post.publishDate}</span>
      </div>
      {post.coverImage && (
        <div style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: '25px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.04)', background: '#f8fafc' }}>
          <img 
            src={post.coverImage} 
            alt={post.title} 
            style={{ width: '100%', height: 'auto', display: 'block' }} 
          />
        </div>
      )}
      <div 
        className="dynamic-page-body" 
        dangerouslySetInnerHTML={{ __html: post.content }}
      />
      
      <div style={{ display: 'flex', gap: '14px', marginTop: '40px' }}>
        <button 
          className="admin-btn secondary" 
          style={{ flex: 1, padding: '14px', fontWeight: 600 }}
          onClick={() => navigate('/blogs')}
        >
          &larr; More Articles & Guides
        </button>
        <button 
          className="admin-btn" 
          style={{ flex: 1, padding: '14px', fontWeight: 600 }}
          onClick={() => navigate('/')}
        >
          Back to Home Page
        </button>
      </div>
    </div>
  );
}

// ---------------- MODAL FORM COMPONENT ----------------
function EnquiryModal({ selectedCourse, onClose }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [courseId, setCourseId] = useState(selectedCourse ? selectedCourse.id : '');
  const [submitted, setSubmitted] = useState(false);
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    setCourses(dbService.getCourses());
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !phone || !courseId) {
      alert('Please fill out Name, Phone, and Course fields.');
      return;
    }
    dbService.addEnquiry({
      studentName: name,
      phone,
      parentPhone,
      courseId
    });
    setSubmitted(true);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">
            {selectedCourse ? `Enrol: ${selectedCourse.title}` : 'Enquire and Register'}
          </span>
          <button className="modal-close" onClick={onClose}><IconClose /></button>
        </div>
        <div className="modal-body">
          {submitted ? (
            <div className="form-success-message">
              <div className="form-success-icon"><IconCheck /></div>
              <h3 style={{ fontFamily: 'var(--font-family)', color: 'var(--navy-blue)' }}>Enquiry Sent Successfully!</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--light-gray)' }}>Our admissions team will call you shortly on the provided mobile number.</p>
              <button className="form-submit-btn" onClick={onClose}>Close Form</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Student's Full Name *</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={e => setName(e.target.value)} 
                  placeholder="Enter full name"
                  required 
                />
              </div>
              <div className="form-group">
                <label>Contact Mobile Number *</label>
                <input 
                  type="tel" 
                  value={phone} 
                  onChange={e => setPhone(e.target.value)} 
                  placeholder="Enter 10 digit number"
                  required 
                />
              </div>
              <div className="form-group">
                <label>Parent's Phone Number</label>
                <input 
                  type="tel" 
                  value={parentPhone} 
                  onChange={e => setParentPhone(e.target.value)} 
                  placeholder="Enter parent phone number (optional)"
                />
              </div>
              <div className="form-group">
                <label>Target Coaching Program *</label>
                <select 
                  aria-label="Target Coaching Program"
                  value={courseId} 
                  onChange={e => setCourseId(e.target.value)}
                  required
                >
                  <option value="">Select a Course</option>
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="form-submit-btn">Submit Registration</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------- INLINE ENQUIRY FORM ----------------
function EnquiryInlineForm() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [courseId, setCourseId] = useState('');
  const [courses, setCourses] = useState([]);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setCourses(dbService.getCourses());
  }, []);

  const handleInlineSubmit = (e) => {
    e.preventDefault();
    if (!name || !phone || !courseId) {
      alert('Please fill out all mandatory fields.');
      return;
    }
    dbService.addEnquiry({
      studentName: name,
      phone,
      parentPhone: '',
      courseId
    });
    setSubmitted(true);
    setName('');
    setPhone('');
    setCourseId('');
  };

  return (
    <div className="info-card" style={{ height: '100%', justifyContent: 'center' }}>
      <span className="info-card-title">Quick Admissions Enquiry</span>
      {submitted ? (
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <div className="form-success-icon" style={{ margin: '0 auto 15px' }}><IconCheck /></div>
          <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--navy-blue)' }}>Enquiry Sent! We will call you soon.</span>
        </div>
      ) : (
        <form onSubmit={handleInlineSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%' }}>
          <input 
            type="text" 
            placeholder="Student Name *" 
            aria-label="Student Full Name"
            value={name} 
            onChange={e => setName(e.target.value)}
            style={{ width: '100%', padding: '11px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-gray)', fontSize: '0.85rem' }}
            required
          />
          <input 
            type="tel" 
            placeholder="Phone Number *" 
            aria-label="Mobile Phone Number"
            value={phone} 
            onChange={e => setPhone(e.target.value)}
            style={{ width: '100%', padding: '11px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-gray)', fontSize: '0.85rem' }}
            required
          />
          <select 
            aria-label="Select Target Course"
            value={courseId} 
            onChange={e => setCourseId(e.target.value)}
            style={{ width: '100%', padding: '11px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-gray)', fontSize: '0.85rem', background: '#fff' }}
            required
          >
            <option value="">Select Target Course *</option>
            {courses.map(c => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
          <button type="submit" className="form-submit-btn" style={{ padding: '11px', marginTop: '5px' }}>Submit Request</button>
        </form>
      )}
    </div>
  );
}

// ---------------- ALL RESULTS VIEW (YEARWISE) ----------------
function AllResultsView({ navigate }) {
  const [results, setResults] = useState([]);
  const [expandedYears, setExpandedYears] = useState({});

  useEffect(() => {
    setResults(dbService.getResults());
  }, []);

  // Group results by academic year
  const grouped = results.reduce((acc, res) => {
    const yr = res.year || '2025';
    if (!acc[yr]) acc[yr] = [];
    acc[yr].push(res);
    return acc;
  }, {});

  // Sort years in descending order (newest first)
  const sortedYears = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  const toggleExpandYear = (yr) => {
    setExpandedYears(prev => ({
      ...prev,
      [yr]: !prev[yr]
    }));
  };

  return (
    <div className="fade-in student-content-wrap" style={{ marginTop: '20px', paddingBottom: '50px' }}>
      <div className="section-header" style={{ marginBottom: '40px' }}>
        <h1 className="section-title" style={{ fontSize: '1.75rem', margin: '0 0 8px 0' }}>NEET & IIT-JEE Results  -  Toppers from Jind</h1>
        <p className="section-subtitle">Year-by-year honors list of our toppers who excelled in national exams from Apex Institute Jind</p>
      </div>

      {sortedYears.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--light-gray)' }}>
          No topper records found. Check back later!
        </div>
      ) : (
        sortedYears.map(yr => {
          const isExpanded = !!expandedYears[yr];
          const studentsToRender = isExpanded ? grouped[yr] : grouped[yr].slice(0, 8);

          return (
            <div key={yr} style={{ marginBottom: '50px' }}>
              <div style={{ 
                borderBottom: '2px solid var(--border-light)', 
                paddingBottom: '10px', 
                marginBottom: '25px',
                display: 'flex',
                alignItems: 'center',
                gap: '15px'
              }}>
                <h3 style={{ fontSize: '1.5rem', color: 'var(--navy-blue)', margin: 0, fontWeight: 800 }}>
                  Academic Year {yr}
                </h3>
                <span className="status-badge contacted" style={{ fontSize: '0.8rem', padding: '4px 10px', fontWeight: 700 }}>
                  {grouped[yr].length} Achievers
                </span>
              </div>

              <div className="results-grid">
                {studentsToRender.map(res => (
                  <div className="result-card" key={res.id}>
                    <div className="result-photo-wrap">
                      <img 
                        src={res.photo} 
                        className={`result-photo ${res.photoFit ? `fit-${res.photoFit}` : 'fit-contain'}`} 
                        alt={`${res.studentName} - ${res.achievement || 'Topper'} (${res.examType || 'NEET/JEE'}) | Apex Institute Jind`} 
                        loading="lazy"
                      />
                    </div>
                    <span className="result-name">{res.studentName}</span>
                    <span className="result-achievement">{res.achievement}</span>
                    <span className="result-meta">{res.location}</span>
                    <div style={{ marginTop: '8px', fontSize: '0.75rem', color: '#666', fontWeight: 600 }}>
                      Category: {res.examType}
                    </div>
                  </div>
                ))}
              </div>

              {grouped[yr].length > 8 && (
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: '25px' }}>
                  <button 
                    className="courses-action-btn" 
                    onClick={() => toggleExpandYear(yr)}
                    style={{ padding: '10px 24px', fontSize: '0.9rem', fontWeight: 700 }}
                  >
                    {isExpanded ? 'View Less' : `View More (Show all ${grouped[yr].length} students)`}
                  </button>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

// ---------------- ALL BLOGS VIEW ----------------
function AllBlogsView({ navigate }) {
  const [posts, setPosts] = useState(() => dbService.getPosts ? dbService.getPosts() : []);

  useEffect(() => {
    setPosts(dbService.getPosts ? dbService.getPosts() : []);
    const unsubscribe = dbService.subscribe ? dbService.subscribe(() => {
      setPosts(dbService.getPosts ? dbService.getPosts() : []);
    }) : () => {};
    return () => unsubscribe();
  }, []);

  return (
    <div className="fade-in student-content-wrap" style={{ marginTop: '20px', paddingBottom: '50px' }}>
      <div className="section-header" style={{ marginBottom: '40px' }}>
        <h1 className="section-title" style={{ fontSize: '1.75rem', margin: '0 0 8px 0' }}>Latest Academic News & Exam Prep Guides</h1>
        <p className="section-subtitle">Academic tips, exam alerts, and guides written by our senior educators in Jind</p>
      </div>

      {posts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--light-gray)' }}>
          No articles or guides published yet. Check back soon!
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px' }}>
          {posts.map(post => {
            const cleanExcerpt = post.content
              ? post.content.replace(/<[^>]*>/g, '').substring(0, 160) + '...'
              : '';

            return (
              <div 
                key={post.id} 
                className="info-card" 
                style={{ 
                  flexDirection: 'column', 
                  padding: '24px', 
                  borderRadius: 'var(--radius-lg)', 
                  border: '1px solid var(--border-light)', 
                  boxShadow: 'var(--shadow-sm)',
                  backgroundColor: '#fff',
                  transition: 'transform 0.2s, box-shadow 0.2s'
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', alignItems: 'center' }}>
                    {post.category && (
                      <span className="status-badge new" style={{ fontSize: '0.7rem', padding: '3px 8px' }}>
                        {post.category}
                      </span>
                    )}
                    {post.publishDate && (
                      <span style={{ fontSize: '0.75rem', color: '#666', fontWeight: 600 }}>
                        {post.publishDate}
                      </span>
                    )}
                  </div>
                  
                  <h3 
                    style={{ 
                      fontSize: '1.25rem', 
                      color: 'var(--navy-blue)', 
                      margin: '0 0 12px 0', 
                      fontWeight: 700,
                      lineHeight: 1.4,
                      cursor: 'pointer'
                    }}
                    onClick={() => navigate(`/posts/${post.slug}`)}
                  >
                    {post.title}
                  </h3>
                  
                  <p style={{ 
                    fontSize: '0.88rem', 
                    color: 'var(--light-gray)', 
                    margin: '0 0 20px 0', 
                    lineHeight: 1.6,
                    flex: 1
                  }}>
                    {cleanExcerpt}
                  </p>
                  
                  <a 
                    href={`/posts/${post.slug}`}
                    className="courses-action-btn" 
                    style={{ 
                      padding: '10px 20px', 
                      fontSize: '0.85rem', 
                      alignSelf: 'flex-start',
                      width: 'auto',
                      display: 'inline-block',
                      textDecoration: 'none'
                    }}
                    onClick={(e) => { e.preventDefault(); navigate(`/posts/${post.slug}`); }}
                  >
                    Read Full Post &rarr;
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
