const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, '..', 'dist');
const baseHtmlPath = path.join(distDir, 'index.html');

if (!fs.existsSync(baseHtmlPath)) {
  console.error('dist/index.html not found! Run vite build first.');
  process.exit(1);
}

const baseHtml = fs.readFileSync(baseHtmlPath, 'utf8');

const routes = [
  {
    path: 'courses',
    title: 'NEET, IIT-JEE & Foundation Courses in Jind | Institute APEX',
    description: 'Explore NEET, IIT-JEE & Class 9-12 Foundation courses at Institute APEX, Urban Estate Jind. Small batches, NCERT mastery & ASAT scholarships. Call 99920-17067.',
    canonical: 'https://instituteapex.in/courses',
    heading: 'Coaching Courses & Academic Programs at Institute APEX Jind',
    contentHtml: `
      <section style="max-width:1200px;margin:30px auto;padding:0 20px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#0f2b48;">
        <h1 style="font-size:2rem;font-weight:800;color:#0f2b48;margin-bottom:12px;">NEET, IIT-JEE &amp; Foundation Courses in Jind</h1>
        <p style="font-size:1.05rem;line-height:1.65;color:#334155;margin-bottom:24px;">
          Institute APEX (#1257, Urban Estate, Near HUDA Ground, Jind-126102) offers focused offline classroom coaching courses for <strong>NEET (UG)</strong>, <strong>IIT-JEE (Main &amp; Advanced)</strong>, and <strong>CBSE, ICSE &amp; HBSE Board Examinations</strong> for Classes 9th to 12th and Droppers. Operating since 2009 under the guidance of Director N. Dhanda, our programs combine NCERT line-by-line mastery, small batch sizes, daily face-to-face doubt clearance, and regular OMR/CBT test series.
        </p>

        <div style="margin-bottom:28px;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;background:#f8fafc;">
          <img src="/course_neet.webp" alt="NEET, IIT-JEE and Foundation Coaching Courses at Institute APEX Jind" style="width:100%;height:auto;display:block;max-height:420px;object-fit:contain;" />
        </div>

        <h2 style="font-size:1.45rem;font-weight:700;color:#0f2b48;margin:28px 0 14px;">Classroom Coaching Programs Available at Institute APEX</h2>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(300px, 1fr));gap:24px;margin-bottom:32px;">
          <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:24px;box-shadow:0 2px 8px rgba(0,0,0,0.05);">
            <h3 style="font-size:1.25rem;font-weight:700;color:#0369a1;margin-bottom:8px;"><a href="/courses/c1" style="color:#0369a1;text-decoration:none;">NEET (UG) Integrated &amp; Repeater Course</a></h3>
            <p style="font-size:0.95rem;color:#475569;line-height:1.6;">1-Year, 2-Year, and Dropper classroom batches covering Physics, Chemistry, Botany, and Zoology for medical aspirants in Jind.</p>
            <ul style="padding-left:20px;font-size:0.92rem;color:#334155;line-height:1.7;">
              <li>100% NCERT line-by-line conceptual coverage and Exemplar practice</li>
              <li>Weekly 720-mark Sunday OMR mock tests matching NTA NEET pattern</li>
              <li>Printed chapter-wise DPPs with 36 years NEET &amp; AIPMT PYQs</li>
              <li><a href="/courses/c1" style="color:#0284c7;font-weight:600;">View NEET Course Curriculum &rarr;</a></li>
            </ul>
          </div>

          <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:24px;box-shadow:0 2px 8px rgba(0,0,0,0.05);">
            <h3 style="font-size:1.25rem;font-weight:700;color:#0369a1;margin-bottom:8px;"><a href="/courses/c2" style="color:#0369a1;text-decoration:none;">IIT-JEE (Main &amp; Advanced) Program</a></h3>
            <p style="font-size:0.95rem;color:#475569;line-height:1.6;">Structured classroom preparation in Physics, Chemistry, and Mathematics for Class 11th, 12th, and repeater engineering aspirants.</p>
            <ul style="padding-left:20px;font-size:0.92rem;color:#334155;line-height:1.7;">
              <li>Step-by-step progression from board fundamentals to JEE Advanced numericals</li>
              <li>Computer-Based Test (CBT) practice on our <a href="/online-prep" style="color:#0284c7;">Online Prep Portal</a></li>
              <li>Board exam synchronization for CBSE, ICSE &amp; HBSE Class 11–12</li>
              <li><a href="/courses/c2" style="color:#0284c7;font-weight:600;">View IIT-JEE Course Curriculum &rarr;</a></li>
            </ul>
          </div>

          <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:24px;box-shadow:0 2px 8px rgba(0,0,0,0.05);">
            <h3 style="font-size:1.25rem;font-weight:700;color:#0369a1;margin-bottom:8px;"><a href="/courses/c3" style="color:#0369a1;text-decoration:none;">Foundation Program (Classes 9th &amp; 10th)</a></h3>
            <p style="font-size:0.95rem;color:#475569;line-height:1.6;">Early Science and Mathematics mastery for CBSE, ICSE, and State Board students aiming for 95%+ board scores and Olympiads.</p>
            <ul style="padding-left:20px;font-size:0.92rem;color:#334155;line-height:1.7;">
              <li>Complete NCERT and reference book preparation for school board distinctions</li>
              <li>NTSE, Science Olympiad, and Maths Olympiad logical reasoning drills</li>
              <li>Strong analytical base before entering Class 11 NEET or JEE tracks</li>
              <li><a href="/courses/c3" style="color:#0284c7;font-weight:600;">View Class 9–10 Foundation Details &rarr;</a></li>
            </ul>
          </div>
        </div>

        <h2 style="font-size:1.45rem;font-weight:700;color:#0f2b48;margin:28px 0 14px;">Course Comparison: Batches, Target Exams &amp; Boards Covered</h2>
        <div style="overflow-x:auto;margin-bottom:32px;">
          <table style="width:100%;border-collapse:collapse;font-size:0.94rem;background:#fff;">
            <thead>
              <tr style="background:#0f2b48;color:#fff;">
                <th style="padding:12px;border:1px solid #cbd5e1;text-align:left;">Course Name</th>
                <th style="padding:12px;border:1px solid #cbd5e1;text-align:left;">Target Students</th>
                <th style="padding:12px;border:1px solid #cbd5e1;text-align:left;">Subjects Taught</th>
                <th style="padding:12px;border:1px solid #cbd5e1;text-align:left;">Boards &amp; Testing</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="padding:10px;border:1px solid #cbd5e1;"><strong>NEET Integrated &amp; Repeater</strong></td>
                <td style="padding:10px;border:1px solid #cbd5e1;">Class 11, Class 12 &amp; Droppers</td>
                <td style="padding:10px;border:1px solid #cbd5e1;">Physics, Chemistry, Botany, Zoology</td>
                <td style="padding:10px;border:1px solid #cbd5e1;">CBSE / ICSE / HBSE + Weekly OMR</td>
              </tr>
              <tr style="background:#f8fafc;">
                <td style="padding:10px;border:1px solid #cbd5e1;"><strong>IIT-JEE Main &amp; Advanced</strong></td>
                <td style="padding:10px;border:1px solid #cbd5e1;">Class 11, Class 12 &amp; Repeaters</td>
                <td style="padding:10px;border:1px solid #cbd5e1;">Physics, Chemistry, Mathematics</td>
                <td style="padding:10px;border:1px solid #cbd5e1;">CBSE / ICSE / HBSE + CBT &amp; OMR</td>
              </tr>
              <tr>
                <td style="padding:10px;border:1px solid #cbd5e1;"><strong>Junior Foundation Batch</strong></td>
                <td style="padding:10px;border:1px solid #cbd5e1;">Class 9th &amp; Class 10th</td>
                <td style="padding:10px;border:1px solid #cbd5e1;">Science, Mathematics, Aptitude</td>
                <td style="padding:10px;border:1px solid #cbd5e1;">School Boards + Olympiads &amp; NTSE</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 style="font-size:1.45rem;font-weight:700;color:#0f2b48;margin:28px 0 12px;">How Institute APEX Classroom Coaching Works</h2>
        <ul style="padding-left:20px;font-size:0.96rem;color:#334155;line-height:1.75;margin-bottom:28px;">
          <li><strong>Small Batch Sizes:</strong> Limited students per classroom so teachers personally monitor attendance, homework, and test performance.</li>
          <li><strong>Daily 1-on-1 Doubt Resolution:</strong> Students clear difficult numericals and concepts directly with subject faculty after every lecture.</li>
          <li><strong>Proven Local Selections:</strong> View our verified <a href="/results" style="color:#0284c7;font-weight:600;">NEET &amp; IIT-JEE Results and Alumni Network</a> across AIIMS, MAMC, VMMC, PGIMS Rohtak, and IITs.</li>
          <li><strong>Dedicated NEET Guide:</strong> Read our full <a href="/best-neet-coaching-in-jind" style="color:#0284c7;font-weight:600;">Best NEET Coaching in Jind</a> curriculum guide.</li>
        </ul>

        <h2 style="font-size:1.4rem;font-weight:700;margin-bottom:16px;">Frequently Asked Questions (FAQs)</h2>
        <div style="background:#f8fafc;padding:20px;border-radius:12px;margin-bottom:30px;border:1px solid #e2e8f0;">
          <h3 style="font-size:1.08rem;font-weight:700;margin-bottom:6px;">How can I enroll in Institute APEX courses in Jind?</h3>
          <p style="font-size:0.95rem;color:#475569;line-height:1.6;margin-bottom:16px;">Visit our campus at <a href="https://share.google/Z2gJxrqO0cMQCY8VV" target="_blank" rel="noopener noreferrer" style="color:#0284c7;">#1257, Urban Estate, Near HUDA Ground, Jind</a> (Monday–Sunday, 8:00 AM – 7:00 PM), call <strong>99920-17067</strong> / <strong>01681-247700</strong>, or reach us on our <a href="/contact" style="color:#0284c7;">Contact Page</a>.</p>
          <h3 style="font-size:1.08rem;font-weight:700;margin-bottom:6px;">Are scholarships available for coaching fees?</h3>
          <p style="font-size:0.95rem;color:#475569;line-height:1.6;margin-bottom:16px;">Yes. Our <a href="/scholarships" style="color:#0284c7;">ASAT (APEX Scholarship Admission Test)</a> offers up to 90% tuition fee concessions based on test rank or Class 10/12 board merit.</p>
          <h3 style="font-size:1.08rem;font-weight:700;margin-bottom:6px;">Do you prepare students for school board exams alongside NEET and JEE?</h3>
          <p style="font-size:0.95rem;color:#475569;line-height:1.6;">Yes. All Class 9th–12th batches include subjective answer-writing practice and derivations aligned with CBSE, ICSE, and HBSE board syllabi.</p>
        </div>
      </section>
    `,
    schema: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://instituteapex.in/" },
            { "@type": "ListItem", "position": 2, "name": "Courses", "item": "https://instituteapex.in/courses" }
          ]
        },
        {
          "@type": "ItemList",
          "name": "Institute APEX Coaching Courses in Jind",
          "itemListElement": [
            {
              "@type": "Course",
              "name": "NEET (UG) Medical Classroom Coaching",
              "description": "Comprehensive 1-year and 2-year classroom coaching for NEET medical entrance at Jind.",
              "provider": { "@type": "EducationalOrganization", "name": "Institute APEX", "url": "https://instituteapex.in" }
            },
            {
              "@type": "Course",
              "name": "IIT-JEE (Main & Advanced) Entrance Coaching",
              "description": "Intensive Physics, Chemistry, and Mathematics engineering preparation in Jind.",
              "provider": { "@type": "EducationalOrganization", "name": "Institute APEX", "url": "https://instituteapex.in" }
            },
            {
              "@type": "Course",
              "name": "Class 9th & 10th Junior Science & Maths Foundation",
              "description": "Board exam distinction and Olympiad foundation program for Classes 9 and 10.",
              "provider": { "@type": "EducationalOrganization", "name": "Institute APEX", "url": "https://instituteapex.in" }
            }
          ]
        },
        {
          "@type": "FAQPage",
          "mainEntity": [
            {
              "@type": "Question",
              "name": "How can I enroll in Institute APEX courses in Jind?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Visit our campus at #1257, Urban Estate, Near HUDA Ground, Jind (Monday-Sunday, 8:00 AM - 7:00 PM) or call 99920-17067 / 01681-247700."
              }
            },
            {
              "@type": "Question",
              "name": "Are scholarships available for coaching fees?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Yes. The ASAT (APEX Scholarship Admission Test) offers up to 90% tuition fee concessions based on test rank or Class 10/12 board merit."
              }
            },
            {
              "@type": "Question",
              "name": "Do you prepare students for school board exams alongside NEET and JEE?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Yes. All Class 9th-12th batches include subjective answer-writing practice and derivations aligned with CBSE, ICSE, and HBSE board syllabi."
              }
            }
          ]
        }
      ]
    }
  },
  {
    path: 'courses/c1',
    title: 'NEET Integrated Classroom Program in Jind | Institute APEX',
    description: 'Integrated classroom coaching in Jind for Class 11th & 12th medical students preparing for NEET entrance and CBSE/ICSE board examinations at Institute APEX.',
    canonical: 'https://instituteapex.in/courses/c1',
    heading: 'NEET Integrated Classroom Program at Institute APEX Jind',
    contentHtml: `
      <article style="max-width:1000px;margin:30px auto;padding:0 20px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#0f2b48;">
        <h1 style="font-size:2.2rem;font-weight:800;color:#0f2b48;margin-bottom:14px;">NEET Integrated Classroom Program in Jind</h1>
        <p style="font-size:1.1rem;line-height:1.6;color:#334155;margin-bottom:24px;">
          Comprehensive 1-Year and 2-Year classroom coaching programs for Class 11th & 12th medical aspirants in Jind. Covering Physics, Chemistry, and Biology for NEET alongside complete school board syllabus (CBSE, ICSE, and State Boards).
        </p>
        <div style="background:#f8fafc;padding:24px;border-radius:12px;margin-bottom:28px;border:1px solid #e2e8f0;">
          <h2 style="font-size:1.3rem;font-weight:700;color:#0369a1;margin-bottom:12px;">Course Highlights</h2>
          <ul style="padding-left:20px;line-height:1.8;color:#334155;">
            <li>Daily concept classes with NCERT line-by-line coverage</li>
            <li>Weekly OMR-based NEET mock test series</li>
            <li>Small batch sizes for focused personal care</li>
            <li>Daily 1-on-1 doubt clearing sessions with senior faculty</li>
          </ul>
        </div>
      </article>
    `,
    schema: {
      "@context": "https://schema.org",
      "@type": "Course",
      "name": "NEET Integrated Classroom Program",
      "description": "Integrated classroom coaching for Class 11th and 12th medical aspirants preparing for NEET entrance examination.",
      "provider": { "@type": "EducationalOrganization", "name": "Institute APEX", "url": "https://instituteapex.in" }
    }
  },
  {
    path: 'courses/c2',
    title: 'IIT-JEE Entrance & Board Preparation in Jind | Institute APEX',
    description: 'Targeted classroom coaching in Jind for Class 11th & 12th engineering aspirants preparing for JEE Main & JEE Advanced alongside CBSE/ICSE boards.',
    canonical: 'https://instituteapex.in/courses/c2',
    heading: 'IIT-JEE Entrance & Board Preparation at Institute APEX Jind',
    contentHtml: `
      <article style="max-width:1000px;margin:30px auto;padding:0 20px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#0f2b48;">
        <h1 style="font-size:2.2rem;font-weight:800;color:#0f2b48;margin-bottom:14px;">IIT-JEE Entrance & Board Preparation in Jind</h1>
        <p style="font-size:1.1rem;line-height:1.6;color:#334155;margin-bottom:24px;">
          Targeted classroom coaching for Class 11th and 12th engineering aspirants. The curriculum covers Physics, Chemistry, and Mathematics for JEE Main and JEE Advanced alongside board syllabus requirements.
        </p>
        <div style="background:#f8fafc;padding:24px;border-radius:12px;margin-bottom:28px;border:1px solid #e2e8f0;">
          <h2 style="font-size:1.3rem;font-weight:700;color:#0369a1;margin-bottom:12px;">Course Highlights</h2>
          <ul style="padding-left:20px;line-height:1.8;color:#334155;">
            <li>Conceptual problem solving from fundamentals to JEE Advanced level</li>
            <li>Computer-Based Test (CBT) portal simulation practice</li>
            <li>Daily Practice Problem (DPP) sets with dedicated solution hours</li>
            <li>Synchronized board examination subjective answer writing</li>
          </ul>
        </div>
      </article>
    `,
    schema: {
      "@context": "https://schema.org",
      "@type": "Course",
      "name": "IIT-JEE Entrance & Board Preparation",
      "description": "Classroom coaching in Jind for Class 11th and 12th engineering aspirants preparing for JEE Main & JEE Advanced.",
      "provider": { "@type": "EducationalOrganization", "name": "Institute APEX", "url": "https://instituteapex.in" }
    }
  },
  {
    path: 'courses/c3',
    title: 'Junior Science & Maths Foundation Course in Jind | Institute APEX',
    description: 'Foundation coaching in Jind for Class 9th and 10th students in Science and Mathematics for CBSE, ICSE, NTSE and Olympiad preparations.',
    canonical: 'https://instituteapex.in/courses/c3',
    heading: 'Junior Science & Maths Foundation at Institute APEX Jind',
    contentHtml: `
      <article style="max-width:1000px;margin:30px auto;padding:0 20px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#0f2b48;">
        <h1 style="font-size:2.2rem;font-weight:800;color:#0f2b48;margin-bottom:14px;">Junior Science & Maths Foundation in Jind</h1>
        <p style="font-size:1.1rem;line-height:1.6;color:#334155;margin-bottom:24px;">
          Foundation coaching for Class 9th and 10th students in Science and Mathematics. Designed to build strong fundamentals for school board examinations (CBSE, ICSE, and HBSE) while laying the groundwork for NTSE, Olympiads, and future competitive exams.
        </p>
        <div style="background:#f8fafc;padding:24px;border-radius:12px;margin-bottom:28px;border:1px solid #e2e8f0;">
          <h2 style="font-size:1.3rem;font-weight:700;color:#0369a1;margin-bottom:12px;">Course Highlights</h2>
          <ul style="padding-left:20px;line-height:1.8;color:#334155;">
            <li>Early conceptual mastery in Physics, Chemistry, Biology & Mathematics</li>
            <li>Complete distinction preparation for CBSE, ICSE & HBSE boards</li>
            <li>Analytical aptitude training for NTSE and Olympiads</li>
            <li>Small batch sizes for personalized care</li>
          </ul>
        </div>
      </article>
    `,
    schema: {
      "@context": "https://schema.org",
      "@type": "Course",
      "name": "Junior Science & Maths Foundation",
      "description": "Foundation coaching for Class 9th and 10th students in Science and Mathematics in Jind.",
      "provider": { "@type": "EducationalOrganization", "name": "Institute APEX", "url": "https://instituteapex.in" }
    }
  },
  {
    path: 'about',
    title: 'About Institute APEX Jind | 16+ Years Medical & Engineering Coaching',
    description: "Learn about Institute APEX, Jind's premier coaching institute for NEET and IIT-JEE located at Urban Estate, Jind. Established in 2009 by senior educators producing top medical and engineering ranks.",
    canonical: 'https://instituteapex.in/about',
    heading: 'About Institute APEX - 16+ Years of Proven Ranks in Jind',
    contentHtml: `
      <section style="max-width:1200px;margin:30px auto;padding:0 20px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#0f2b48;">
        <h1 style="font-size:2rem;font-weight:800;color:#0f2b48;margin-bottom:12px;">About Institute APEX Jind</h1>
        <p style="font-size:1.05rem;line-height:1.6;color:#334155;margin-bottom:20px;">
          Established in 2009, Institute APEX has stood as Jind's most dependable and result-oriented coaching center for medical (NEET) and engineering (IIT-JEE) entrance examinations, as well as secondary school board distinctions (CBSE, ICSE, HBSE).
        </p>
        <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:24px;margin-bottom:24px;">
          <h2 style="font-size:1.35rem;font-weight:700;color:#0369a1;margin-bottom:10px;">Our Core Philosophy</h2>
          <p style="font-size:0.95rem;color:#475569;line-height:1.6;">
            We believe that every student has latent potential that blossoms with individual mentorship, structured study material, and timely feedback. Unlike large crowded coaching classes, APEX maintains small batch sizes where every student's doubts are answered directly by teachers.
          </p>
        </div>
        <div style="background:#f8fafc;border-radius:12px;padding:24px;">
          <h2 style="font-size:1.35rem;font-weight:700;color:#0369a1;margin-bottom:10px;">Campus &amp; Explore Programs</h2>
          <p style="font-size:0.95rem;color:#475569;line-height:1.6;">
            <strong>Location:</strong> #1257, Urban Estate, Near HUDA Ground, Jind-126102 (Haryana)<br/>
            <strong>Helpline:</strong> 99920-17067 | Landline: 01681-247700<br/>
            <strong>Email:</strong> instituteapexjind@gmail.com
          </p>
          <p style="font-size:0.95rem;color:#334155;margin-top:12px;">
            Explore our <a href="/courses" style="color:#0284c7;font-weight:600;">NEET, IIT-JEE &amp; Foundation Courses</a>, check <a href="/results" style="color:#0284c7;font-weight:600;">Verified Student Results &amp; Alumni</a>, or read our <a href="/best-neet-coaching-in-jind" style="color:#0284c7;font-weight:600;">NEET Coaching Guide in Jind</a>.
          </p>
        </div>
      </section>
    `,
    schema: {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      "name": "About Institute APEX Jind",
      "url": "https://instituteapex.in/about",
      "mainEntity": {
        "@type": "EducationalOrganization",
        "name": "Institute APEX",
        "foundingDate": "2009",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "#1257, Urban Estate, Near HUDA Ground",
          "addressLocality": "Jind",
          "addressRegion": "Haryana",
          "postalCode": "126102",
          "addressCountry": "IN"
        }
      }
    }
  },
  {
    path: 'scholarships',
    title: 'ASAT Scholarship Test & Admission Concessions | Institute APEX Jind',
    description: 'Apply for the APEX Scholarship Admission Test (ASAT). Up to 90% tuition fee waiver for meritorious students in Class 9, 10, 11, 12, and NEET/JEE repeaters in Jind, Haryana.',
    canonical: 'https://instituteapex.in/scholarships',
    heading: 'APEX Scholarship Admission Test (ASAT) - Up to 90% Fee Waiver',
    contentHtml: `
      <section style="max-width:1200px;margin:30px auto;padding:0 20px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#0f2b48;">
        <h1 style="font-size:2rem;font-weight:800;color:#0f2b48;margin-bottom:12px;">ASAT Scholarship Admission Test at Institute APEX</h1>
        <p style="font-size:1.05rem;line-height:1.6;color:#334155;margin-bottom:24px;">
          Institute APEX recognizes and rewards academic merit. Through our annual ASAT exam and board merit waivers, talented students from economically modest backgrounds receive up to 90% fee concessions on classroom tuition.
        </p>
        <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:24px;margin-bottom:24px;">
          <h2 style="font-size:1.35rem;font-weight:700;color:#0369a1;margin-bottom:12px;">Scholarship Tiers</h2>
          <ul style="padding-left:20px;font-size:0.95rem;color:#334155;line-height:1.7;">
            <li><strong>Rank 1 to 5:</strong> Up to 90% Tuition Fee Concession</li>
            <li><strong>Rank 6 to 15:</strong> Up to 60% Tuition Fee Concession</li>
            <li><strong>Rank 16 to 30:</strong> Up to 40% Tuition Fee Concession</li>
            <li><strong>Board Distinction Waiver:</strong> Direct fee concessions for students scoring 90%+ in Class 10/12 board exams</li>
          </ul>
          <p style="font-size:0.95rem;color:#334155;margin-top:16px;">
            Applicable across <a href="/courses/c1" style="color:#0284c7;font-weight:600;">NEET Integrated Batches</a>, <a href="/courses/c2" style="color:#0284c7;font-weight:600;">IIT-JEE Coaching</a>, and <a href="/courses/c3" style="color:#0284c7;font-weight:600;">Class 9–10 Foundation</a>. Visit our <a href="/contact" style="color:#0284c7;font-weight:600;">Jind Campus</a> or call <strong>99920-17067</strong> to register.
          </p>
        </div>
      </section>
    `,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "ASAT Scholarship Admission Test",
      "url": "https://instituteapex.in/scholarships"
    }
  },
  {
    path: 'results',
    title: 'NEET & IIT-JEE Results & Toppers | Institute APEX Jind',
    description: 'View the authentic selection list and board exam toppers from Institute APEX Jind across NEET (UG), IIT-JEE (Main & Advanced), CBSE & ICSE Boards.',
    canonical: 'https://instituteapex.in/results',
    heading: 'Outstanding Results & Achievers - Institute APEX Jind',
    contentHtml: `
      <section style="max-width:1200px;margin:30px auto;padding:0 20px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#0f2b48;">
        <h1 style="font-size:2rem;font-weight:800;color:#0f2b48;margin-bottom:12px;">Our Proud Achievers & Toppers</h1>
        <p style="font-size:1.05rem;line-height:1.6;color:#334155;margin-bottom:24px;">
          Year after year, students from Institute APEX earn admissions to prestigious government medical colleges (AIIMS, PGIMS, GMC) and top engineering institutions (IITs, NITs, BITS).
        </p>
      </section>
    `,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Results & Achievers",
      "url": "https://instituteapex.in/results"
    }
  },
  {
    path: 'contact',
    title: 'Contact Institute APEX Jind | #1257 Urban Estate Near HUDA Ground',
    description: 'Visit Institute APEX at #1257, Urban Estate, Near HUDA Ground, Jind-126102 (Haryana). Call 99920-17067 or 01681-247700 for course details, admission counseling, and batch schedules.',
    canonical: 'https://instituteapex.in/contact',
    heading: 'Contact Us - Institute APEX Jind Admissions Office',
    contentHtml: `
      <section style="max-width:1200px;margin:30px auto;padding:0 20px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#0f2b48;">
        <h1 style="font-size:2rem;font-weight:800;color:#0f2b48;margin-bottom:12px;">Contact Institute APEX Jind</h1>
        <p style="font-size:1.05rem;line-height:1.6;color:#334155;margin-bottom:24px;">
          Have questions regarding courses, admission criteria, or scholarship exams? Reach out to our academic counseling team or visit our Jind campus.
        </p>
        <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:24px;line-height:1.8;">
          <p><strong>Campus Address:</strong> #1257, Urban Estate, Near HUDA Ground, Jind-126102 (Haryana)</p>
          <p><strong>Direct Helpline:</strong> <a href="tel:9992017067" style="color:#0284c7;text-decoration:none;">99920-17067</a></p>
          <p><strong>Landline:</strong> <a href="tel:01681247700" style="color:#0284c7;text-decoration:none;">01681-247700</a></p>
          <p><strong>WhatsApp Support:</strong> <a href="https://wa.me/919992017067" style="color:#16a34a;text-decoration:none;">Chat on WhatsApp</a></p>
          <p><strong>Email:</strong> instituteapexjind@gmail.com</p>
          <p><strong>Counseling Hours:</strong> Monday - Sunday: 8:00 AM - 7:00 PM</p>
        </div>
      </section>
    `,
    schema: {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      "name": "Contact Institute APEX Jind",
      "url": "https://instituteapex.in/contact"
    }
  },
  {
    path: 'blogs',
    title: 'NEET & JEE Preparation Blog & Academic News | Institute APEX Jind',
    description: 'Read expert preparation strategies, exam dates, syllabus changes, and study tips for NEET, IIT-JEE, and Class 10 & 12 Board examinations from APEX Jind faculty.',
    canonical: 'https://instituteapex.in/blogs',
    heading: 'NEET & JEE Entrance Preparation Insights & Articles',
    contentHtml: `
      <section style="max-width:1200px;margin:30px auto;padding:0 20px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#0f2b48;">
        <h1 style="font-size:2rem;font-weight:800;color:#0f2b48;margin-bottom:12px;">Educational Articles & Exam Guides</h1>
        <p style="font-size:1.05rem;line-height:1.6;color:#334155;margin-bottom:24px;">
          Expert academic articles, revision roadmaps, and guidelines curated by senior faculty at Institute APEX.
        </p>
      </section>
    `,
    schema: {
      "@context": "https://schema.org",
      "@type": "Blog",
      "name": "Institute APEX Education Blog",
      "url": "https://instituteapex.in/blogs"
    }
  },
  {
    path: 'online-prep',
    title: 'Online CBT Test Prep & Student Exam Portal | Institute APEX Jind',
    description: 'Access the APEX online computer-based test (CBT) portal for NEET and JEE Main mock exams, question papers, performance analytics, and OMR test series.',
    canonical: 'https://instituteapex.in/online-prep',
    heading: 'Online CBT Mock Tests & Assessment System',
    contentHtml: `
      <section style="max-width:1200px;margin:30px auto;padding:0 20px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#0f2b48;">
        <h1 style="font-size:2rem;font-weight:800;color:#0f2b48;margin-bottom:12px;">Online Test Prep & Exam Portal</h1>
        <p style="font-size:1.05rem;line-height:1.6;color:#334155;margin-bottom:24px;">
          Practice on real NTA-standard Computer Based Test (CBT) interfaces to build speed, accuracy, and exam temperament.
        </p>
      </section>
    `,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Online CBT Test Prep Portal",
      "url": "https://instituteapex.in/online-prep"
    }
  },
  {
    path: 'posts/balance-boards-with-jee',
    title: 'How to Balance Board Exam Preparations with JEE Main | APEX Jind',
    description: 'Struggling to balance JEE Main coaching with CBSE or HBSE Board Exam preparations? Read expert guidelines from Apex Institute teachers on topic alignment and time management.',
    canonical: 'https://instituteapex.in/posts/balance-boards-with-jee',
    heading: 'Balancing Board Exams with JEE Preparation - Expert Strategy',
    contentHtml: `
      <article style="max-width:850px;margin:30px auto;padding:0 20px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#0f2b48;line-height:1.7;">
        <h1 style="font-size:2.1rem;font-weight:800;color:#0f2b48;margin-bottom:16px;">How to Balance Board Exam Preparations with JEE Main Coaching</h1>
        <p style="color:#64748b;font-size:0.9rem;margin-bottom:24px;">Published by Academic Faculty, Institute APEX Jind</p>
        <p style="font-size:1.05rem;color:#334155;margin-bottom:18px;">
          Balancing board exams (CBSE/HBSE) alongside rigorous JEE preparation is a frequent dilemma for Class 12 aspirants. However, with synchronized study schedules and strategic focus, students can easily excel in both examinations.
        </p>
        <h2 style="font-size:1.4rem;font-weight:700;color:#0369a1;margin-top:24px;margin-bottom:12px;">1. Synchronize Common Syllabi</h2>
        <p style="color:#334155;margin-bottom:16px;">
          Over 80% of Physics and Chemistry syllabus overlaps directly between CBSE Class 12 boards and JEE Main. When studying Electrostatics, Thermodynamics, or Organic Chemistry mechanisms, master the conceptual derivations required for subjective board answers while simultaneously solving objective numericals for JEE.
        </p>
        <h2 style="font-size:1.4rem;font-weight:700;color:#0369a1;margin-top:24px;margin-bottom:12px;">2. Allocate Weekend Slots for Subjective Writing Practice</h2>
        <p style="color:#334155;margin-bottom:16px;">
          Many students lose board marks not due to lack of knowledge, but due to poor answer presentation. Dedicate 2 hours every Sunday to write step-by-step solutions with labeled diagrams, standard SI units, and structured derivations.
        </p>
        <h2 style="font-size:1.4rem;font-weight:700;color:#0369a1;margin-top:24px;margin-bottom:12px;">3. Timed Mock Tests & Error Log Analysis</h2>
        <p style="color:#334155;margin-bottom:16px;">
          Take regular mock tests at APEX to refine your speed and accuracy. Review every mistake in an error notebook so you avoid repeating the same conceptual gaps on exam day.
        </p>
        <h2 style="font-size:1.4rem;font-weight:700;color:#0369a1;margin-top:24px;margin-bottom:12px;">4. Daily Doubt Resolution</h2>
        <p style="color:#334155;margin-bottom:16px;">
          Never let doubts accumulate. Clarify challenging concepts with your teachers immediately after class to keep your preparation smooth and confident.
        </p>
      </article>
    `,
    schema: {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "headline": "How to Balance Board Exam Preparations with JEE Main Coaching",
      "datePublished": "2026-08-01",
      "author": { "@type": "Organization", "name": "Institute APEX" },
      "publisher": { "@type": "Organization", "name": "Institute APEX", "url": "https://instituteapex.in" }
    }
  },
  {
    path: 'pages/about-apex-jind',
    title: 'About Apex Institute Jind - Premier NEET & IIT-JEE Coaching',
    description: "Learn more about Apex Institute Jind, Haryana's premium educational center for IIT-JEE, NEET entrance coaching and secondary board tuitions.",
    canonical: 'https://instituteapex.in/pages/about-apex-jind',
    heading: 'About Institute APEX Jind',
    contentHtml: `
      <section style="max-width:1200px;margin:30px auto;padding:0 20px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#0f2b48;">
        <h1 style="font-size:2rem;font-weight:800;color:#0f2b48;margin-bottom:12px;">About Apex Institute Jind</h1>
        <p style="font-size:1.05rem;line-height:1.6;color:#334155;margin-bottom:20px;">
          Apex Institute is Jind's leading educational setup catering to students aiming to excel in NEET, IIT-JEE, NTSE, and Olympiads. Located in Urban Estate, Jind, we provide unmatched guidance for Class 9th to 12th across CBSE, HBSE, and ICSE boards.
        </p>
      </section>
    `,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "About Apex Institute Jind",
      "url": "https://instituteapex.in/pages/about-apex-jind"
    }
  },
  {
    path: 'best-neet-coaching-in-jind',
    title: 'Best NEET Coaching in Jind | 16+ Yrs Top Medical Ranks - APEX',
    description: 'Looking for the best NEET coaching in Jind? Institute APEX offers 16+ years of proven medical selections, NCERT line-by-line mastery, small batches & daily doubt removal at Urban Estate, Jind.',
    canonical: 'https://instituteapex.in/best-neet-coaching-in-jind',
    heading: 'Best NEET Coaching Institute in Jind (Urban Estate)',
    contentHtml: `
      <section style="max-width:1100px;margin:30px auto;padding:0 20px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#0f2b48;">
        <h1 style="font-size:2.2rem;font-weight:800;color:#0f2b48;margin-bottom:14px;">Best NEET Coaching Institute in Jind | Institute APEX</h1>
        <p style="font-size:1.1rem;line-height:1.7;color:#334155;margin-bottom:24px;">
          Institute APEX is Jind's premier classroom coaching institution for medical entrance examinations (NEET-UG). Mentoring aspirants since 2009 at Urban Estate, Jind, APEX provides 1-Year and 2-Year integrated classroom programs for Class 11th, Class 12th, and Droppers targeting AIIMS, MAMC, and PGIMS Rohtak.
        </p>

        <div style="background:#f8fafc;border-left:4px solid #0369a1;padding:20px;border-radius:8px;margin-bottom:30px;">
          <h2 style="font-size:1.25rem;font-weight:700;color:#0369a1;margin-bottom:8px;">Direct Campus Classroom Advantage at Urban Estate, Jind</h2>
          <p style="color:#475569;margin-bottom:0;line-height:1.6;">
            Unlike remote online portals operating from Kolkata or Delhi that lack a physical center in Jind, Institute APEX provides daily face-to-face instruction, daily 1-on-1 teacher doubt removal, and timed weekly Sunday OMR test series at our physical campus (#1257, Urban Estate, Near HUDA Ground).
          </p>
        </div>

        <h2 style="font-size:1.4rem;font-weight:700;color:#0f2b48;margin-bottom:12px;">Core Academic Methodology for NEET Aspirants</h2>
        <ul style="padding-left:20px;line-height:1.8;color:#334155;font-size:1rem;margin-bottom:30px;">
          <li><b>100% NCERT Line-by-Line Mastery:</b> In-depth conceptual coverage of Physics, Chemistry, Botany, and Zoology textbooks and Exemplar problems.</li>
          <li><b>Small Focused Batches:</b> Limited seats per batch ensuring personalized academic tracking and zero back-bench neglect.</li>
          <li><b>Weekly Sunday OMR Mock Tests (720 Marks):</b> Timed 3-hour 20-minute mock exams following the strict NTA NEET examination pattern.</li>
          <li><b>Daily Doubt Resolution:</b> Direct access to subject teachers after every class to resolve difficult numericals and mechanisms.</li>
          <li><b>ASAT Scholarship Test:</b> Up to 90% tuition fee concessions based on merit.</li>
        </ul>

        <h2 style="font-size:1.35rem;font-weight:700;color:#0f2b48;margin-bottom:12px;">Campus Visit & Contact Information</h2>
        <p style="color:#334155;line-height:1.6;">
          <b>Campus Address:</b> #1257, Urban Estate, Near HUDA Ground, Jind-126102 (Haryana)<br/>
          <b>Phone:</b> 99920-17067 | <b>Landline:</b> 01681-247700 | <b>Email:</b> instituteapexjind@gmail.com
        </p>
      </section>
    `,
    schema: {
      "@context": "https://schema.org",
      "@type": ["EducationalOrganization", "LocalBusiness"],
      "name": "Institute APEX",
      "alternateName": "Institute APEX Jind For NEET & IIT",
      "url": "https://instituteapex.in/best-neet-coaching-in-jind",
      "telephone": "+91-99920-17067",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "#1257, Urban Estate, Near HUDA Ground",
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
      "sameAs": [
        "https://www.google.com/search?kgmid=/g/11vyg43452&q=Institute+APEX+Jind+For+NEET+%26+IIT",
        "https://share.google/Z2gJxrqO0cMQCY8VV",
        "https://www.instagram.com/instituteapexjind/",
        "https://www.facebook.com/profile.php?id=61594987565496",
        "https://www.youtube.com/@instituteapexjind"
      ]
    }
  }
];

// Dynamically load additional or updated courses, posts, and pages from snapshot
const snapshotPath = path.join(__dirname, '..', 'src', 'services', 'firestoreSnapshot.json');
let snapshotData = { courses: [], pages: [], posts: [] };
if (fs.existsSync(snapshotPath)) {
  try {
    snapshotData = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
  } catch (e) {
    console.warn('Could not parse firestoreSnapshot.json, using defaults.');
  }
}

// 0. Enrich /results route with genuine Results & Alumni facts from snapshotData
const resultsRoute = routes.find(r => r.path === 'results');
if (resultsRoute) {
  const realResults = Array.isArray(snapshotData.results) ? snapshotData.results : [];
  const realAlumni = Array.isArray(snapshotData.alumni) ? snapshotData.alumni : [];

  const resultsListHtml = realResults.length > 0 ? `
    <h2 style="font-size:1.4rem;font-weight:700;color:#0f2b48;margin:24px 0 12px;">Verified NEET & Entrance Selections</h2>
    <ul style="line-height:1.8;color:#334155;padding-left:20px;margin-bottom:28px;">
      ${realResults.map(r => `<li><strong>${(r.studentName || '').trim()}</strong> — ${r.achievement || r.examType || ''}${r.year ? ` (${r.year})` : ''}</li>`).join('\n      ')}
    </ul>
  ` : '';

  const alumniListHtml = realAlumni.length > 0 ? `
    <h2 style="font-size:1.4rem;font-weight:700;color:#0f2b48;margin:24px 0 12px;">Institute APEX Alumni Network (Doctors, IITians & Researchers)</h2>
    <ul style="line-height:1.8;color:#334155;padding-left:20px;margin-bottom:28px;">
      ${realAlumni.map(a => {
        const role = (a.currentRole || a.course || '').trim();
        const college = (a.college || '').trim();
        return `<li><strong>${(a.name || '').trim()}</strong>${role ? ` — ${role}` : ''}${college ? ` (${college})` : ''}</li>`;
      }).join('\n      ')}
    </ul>
  ` : '';

  resultsRoute.contentHtml = `
    <section style="max-width:1200px;margin:30px auto;padding:0 20px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#0f2b48;">
      <h1 style="font-size:2rem;font-weight:800;color:#0f2b48;margin-bottom:12px;">Our Proud Achievers, Toppers & Alumni — Institute APEX Jind</h1>
      <p style="font-size:1.05rem;line-height:1.6;color:#334155;margin-bottom:20px;">
        Verified NEET-UG, IIT-JEE, and medical college selections from Institute APEX, #1257 Urban Estate, Jind.
      </p>
      ${resultsListHtml}
      ${alumniListHtml}
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:20px;margin-top:20px;">
        <p style="font-size:0.95rem;color:#334155;margin:0;line-height:1.6;">
          Explore our <a href="/courses/c1" style="color:#0284c7;font-weight:600;">NEET Integrated Program</a>, <a href="/courses/c2" style="color:#0284c7;font-weight:600;">IIT-JEE Coaching</a>, <a href="/best-neet-coaching-in-jind" style="color:#0284c7;font-weight:600;">Best NEET Coaching in Jind Guide</a>, or apply for <a href="/scholarships" style="color:#0284c7;font-weight:600;">ASAT Scholarships (Up to 90% Fee Waiver)</a>.
        </p>
      </div>
    </section>
  `;

  if (realAlumni.length > 0) {
    resultsRoute.schema = {
      "@context": "https://schema.org",
      "@type": "EducationalOrganization",
      "name": "Institute APEX",
      "url": "https://instituteapex.in/results",
      "alumni": realAlumni.map(a => ({
        "@type": "Person",
        "name": (a.name || '').trim(),
        ...(a.currentRole || a.course ? { "jobTitle": (a.currentRole || a.course).trim() } : {}),
        ...(a.college ? { "affiliation": { "@type": "Organization", "name": a.college.replace(/^From\s+/i, '').trim() } } : {})
      }))
    };
  }
}

// 1. Dynamic Courses
if (Array.isArray(snapshotData.courses)) {
  snapshotData.courses.forEach(c => {
    if (!c.id) return;
    const coursePath = `courses/${c.id}`;
    const existing = routes.find(r => r.path === coursePath);
    if (!existing) {
      routes.push({
        path: coursePath,
        title: c.seoTitle || c.metaTitle || `${c.title} in Jind | Institute APEX`,
        description: c.seoDescription || c.metaDescription || (c.details ? c.details.replace(/<[^>]*>/g, '').slice(0, 160) : `Join ${c.title} at Institute APEX Jind. Small batches & proven top ranks.`),
        canonical: `https://instituteapex.in/${coursePath}`,
        contentHtml: `
          <article style="max-width:1000px;margin:30px auto;padding:0 20px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#0f2b48;">
            <h1 style="font-size:2.2rem;font-weight:800;color:#0f2b48;margin-bottom:14px;">${c.title} in Jind</h1>
            ${c.subtitle ? `<p style="font-size:1.1rem;line-height:1.6;color:#334155;margin-bottom:24px;">${c.subtitle}</p>` : ''}
            ${c.image ? `<img src="${c.image}" alt="${c.title}" style="width:100%;height:auto;display:block;border-radius:12px;margin-bottom:24px;" />` : ''}
            <div style="background:#f8fafc;padding:24px;border-radius:12px;margin-bottom:28px;border:1px solid #e2e8f0;">
              <h2 style="font-size:1.3rem;font-weight:700;color:#0369a1;margin-bottom:12px;">Curriculum & Course Overview</h2>
              <div style="line-height:1.75;color:#334155;">${c.details || ''}</div>
            </div>
          </article>
        `,
        schema: {
          "@context": "https://schema.org",
          "@type": "Course",
          "name": c.title,
          "description": c.seoDescription || c.metaDescription || c.title,
          "provider": { "@type": "EducationalOrganization", "name": "Institute APEX", "url": "https://instituteapex.in" }
        }
      });
    }
  });
}

// 2. Dynamic Posts
if (Array.isArray(snapshotData.posts)) {
  snapshotData.posts.forEach(p => {
    if (!p.slug) return;
    const postPath = `posts/${p.slug}`;
    const existing = routes.find(r => r.path === postPath);
    if (!existing) {
      routes.push({
        path: postPath,
        title: p.metaTitle || `${p.title} | Institute APEX Jind`,
        description: p.metaDescription || (p.content ? p.content.replace(/<[^>]*>/g, '').slice(0, 160) : `Read ${p.title} on Institute APEX Jind academic blog.`),
        canonical: `https://instituteapex.in/${postPath}`,
        contentHtml: `
          <article style="max-width:1000px;margin:30px auto;padding:0 20px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#0f2b48;">
            <span style="font-size:0.8rem;text-transform:uppercase;color:#0369a1;font-weight:700;">${p.category || 'Academic News'}</span>
            <h1 style="font-size:2.2rem;font-weight:800;color:#0f2b48;margin:10px 0 14px 0;">${p.title}</h1>
            ${p.coverImage ? `<img src="${p.coverImage}" alt="${p.title}" style="width:100%;height:auto;display:block;border-radius:12px;margin-bottom:24px;" />` : ''}
            <div style="font-size:1.05rem;line-height:1.8;color:#334155;">
              ${p.content || ''}
            </div>
          </article>
        `,
        schema: {
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          "headline": p.title,
          "datePublished": p.publishDate || "2026-08-01",
          "author": { "@type": "Organization", "name": "Institute APEX" },
          "publisher": { "@type": "Organization", "name": "Institute APEX", "url": "https://instituteapex.in" }
        }
      });
    }
  });
}

// 3. Dynamic Custom Pages
if (Array.isArray(snapshotData.pages)) {
  snapshotData.pages.forEach(pg => {
    if (!pg.slug || pg.slug === 'about-apex-jind') return;
    const pagePath = `pages/${pg.slug}`;
    const existing = routes.find(r => r.path === pagePath);
    if (!existing) {
      routes.push({
        path: pagePath,
        title: pg.metaTitle || `${pg.title} | Institute APEX Jind`,
        description: pg.metaDescription || (pg.content ? pg.content.replace(/<[^>]*>/g, '').slice(0, 160) : `Official page for ${pg.title} at Institute APEX Jind.`),
        canonical: `https://instituteapex.in/${pagePath}`,
        contentHtml: `
          <section style="max-width:1200px;margin:30px auto;padding:0 20px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#0f2b48;">
            <h1 style="font-size:2rem;font-weight:800;color:#0f2b48;margin-bottom:16px;">${pg.title}</h1>
            <div style="font-size:1.05rem;line-height:1.75;color:#334155;">
              ${pg.content || ''}
            </div>
          </section>
        `,
        schema: {
          "@context": "https://schema.org",
          "@type": "WebPage",
          "name": pg.title,
          "url": `https://instituteapex.in/${pagePath}`
        }
      });
    }
  });
}

console.log('Prerendering static route HTML files for SEO indexing...');

routes.forEach(route => {
  const targetDir = path.join(distDir, ...route.path.split('/'));
  fs.mkdirSync(targetDir, { recursive: true });
  const targetFilePath = path.join(targetDir, 'index.html');

  let html = baseHtml;

  // 1. Replace Title (with data-rh attribute for react-helmet hydration)
  html = html.replace(/<title[\s\S]*?<\/title>/i, `<title data-rh="true">${route.title}</title>`);

  // 2. Replace Meta Description
  html = html.replace(/<meta\s+[^>]*name="description"[^>]*\/?>/i, `<meta data-rh="true" name="description" content="${route.description}" />`);

  // 3. Replace Canonical Link
  html = html.replace(/<link\s+[^>]*rel="canonical"[^>]*\/?>/i, `<link data-rh="true" rel="canonical" href="${route.canonical}" />`);

  // 4. Sanitize: ensure no accidental duplicate title or canonical tags exist
  let titleFound = false;
  html = html.replace(/<title[\s\S]*?<\/title>/gi, (match) => {
    if (!titleFound) {
      titleFound = true;
      return match;
    }
    return '';
  });

  let canonicalFound = false;
  html = html.replace(/<link\s+[^>]*rel="canonical"[^>]*\/?>/gi, (match) => {
    if (!canonicalFound) {
      canonicalFound = true;
      return match;
    }
    return '';
  });

  // 4. Replace homepage JSON-LD with dedicated route JSON-LD Schema (prevents duplicate FAQPage conflicts)
  if (route.schema) {
    html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, '');
    const schemaTag = `\n    <script type="application/ld+json">${JSON.stringify(route.schema, null, 2)}</script>`;
    html = html.replace('</head>', `${schemaTag}\n  </head>`);
  }

  // 5. Inject rich static content into initial shell so Googlebot sees real page content on first pass
  const staticContent = `
    <div class="prerendered-seo-content" style="padding-top:20px;">
      ${route.contentHtml}
    </div>
  `;
  
  // Replace the hero shell with the page's rich content
  html = html.replace(/<div class="shell-hero">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/i, `${staticContent}</div></div>`);

  fs.writeFileSync(targetFilePath, html, 'utf8');
  
  // Also write flat cleanUrl file (e.g. dist/results.html) so Vercel serves extensionless clean URLs directly with 200 OK (no 308 redirect)
  const flatFilePath = path.join(distDir, `${route.path}.html`);
  const flatFileDir = path.dirname(flatFilePath);
  fs.mkdirSync(flatFileDir, { recursive: true });
  fs.writeFileSync(flatFilePath, html, 'utf8');

  console.log(`✓ Prerendered: dist/${route.path}/index.html & ${route.path}.html (${Math.round(fs.statSync(targetFilePath).size / 1024)} KB)`);
});

// Dynamic XML Sitemap Generator
const today = new Date().toISOString().split('T')[0];
const sitemapUrls = [
  { loc: 'https://instituteapex.in/', priority: '1.0', changefreq: 'daily' },
  ...routes.map(r => ({
    loc: r.canonical,
    priority: r.path === 'best-neet-coaching-in-jind' ? '1.0' : r.path.startsWith('courses/') ? '0.9' : r.path.startsWith('posts/') ? '0.8' : r.path.startsWith('pages/') ? '0.8' : '0.9',
    changefreq: r.path === 'best-neet-coaching-in-jind' ? 'weekly' : r.path.startsWith('posts/') ? 'weekly' : 'monthly'
  }))
];

const seenUrls = new Set();
const uniqueSitemapUrls = sitemapUrls.filter(item => {
  if (seenUrls.has(item.loc)) return false;
  seenUrls.add(item.loc);
  return true;
});

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${uniqueSitemapUrls.map(u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
const publicSitemapPath = path.join(__dirname, '..', 'public', 'sitemap.xml');
try {
  fs.writeFileSync(publicSitemapPath, sitemapXml, 'utf8');
} catch (e) {}

console.log(`✓ Generated dynamic sitemap.xml with ${uniqueSitemapUrls.length} indexed URLs.`);
console.log('Prerendering complete! All static routes generated successfully.');
