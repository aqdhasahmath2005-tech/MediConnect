"""Generate a clearly labelled draft assessment support PDF from the included docs.
Uses WeasyPrint; does not claim mobile runtime testing.
"""
from pathlib import Path
import html,re
import mistune
from weasyprint import HTML, CSS
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT.parent/'MediConnect_Assessment_Draft.pdf'
markdown=mistune.create_markdown(plugins=['table'])
cover='''<section class="cover"><div class="brand">CARDIFF MET / ICBT • COURSEWORK SUPPORT DRAFT</div><div class="stripe"></div><h1>MediConnect</h1><h2>Mobile Application Development</h2><p class="lead">CSE5201 • WRIT1 • Assessment tasks A–F</p><div class="panel"><b>Student ID:</b> [ENTER YOUR STUDENT ID]<br><b>Student name:</b> [ENTER YOUR NAME]<br><b>Academic year:</b> 2026<br><b>Module:</b> CSE5201 Mobile Application Development<br><b>Submission:</b> PDF draft — update screenshots and evidence before submitting</div><p class="warning">This is coursework support material, not a completed evaluated submission. All providers are fictional. JavaScript and SQLite tests passed; mobile builds and device testing have NOT been executed here. Add your own verified screenshots, test outcomes and critical reflection.</p></section>'''
intro='''<section class="pbreak"><h2>Assessment overview</h2><p>The brief requires a cross-platform Sri Lankan patient-only mobile app with registration/login, patient profiles and medical history, doctor/service browsing, search/filter, appointment booking and management, reminders, information about check-up packages, health advice and support. This draft documents the provided React Native/Expo prototype, whose backend is local SQLite. No real hospital is contacted.</p><table><thead><tr><th>Task</th><th>Marks</th><th>Included evidence</th></tr></thead><tbody><tr><td>A · Critical evaluation</td><td>10</td><td>Comparison with justified framework and data-layer trade-offs</td></tr><tr><td>B · System and database design</td><td>10</td><td>Use case, class, activity, ER, schema and rationale</td></tr><tr><td>C · UI and wireframes</td><td>20</td><td>Six-screen UX wireframe sheet and design decisions</td></tr><tr><td>D · Cross-platform implementation</td><td>40</td><td>Full source project, SQLite transaction logic and validation</td></tr><tr><td>E · Test plan</td><td>10</td><td>6 unit + 6 database checks executed; device cases still NOT RUN</td></tr><tr><td>F · Documentation</td><td>10</td><td>User and technical guides</td></tr></tbody></table></section>'''
parts=[cover,intro]
files=[('Task A', 'Task-A-Comparison.md'), ('Task B','Task-B-System-Design.md'),('Task C','Task-C-Wireframes.md'),('Task D',''),('Task E','Task-E-Test-Plan.md'),('Task F — User guide','Task-F-User-Guide.md'),('Task F — Technical guide','Task-F-Technical-Guide.md')]
figfiles={'use-case':'use-case','class':'class','activity':'activity','er':'er'}
i=0
for section,file in files:
 if section=='Task D':
  code='''# Task D — Implementation evidence and discussion

**Source code:** `App.tsx`, `src/screens`, `src/context`, `src/db`, `src/services` and `src/utils` in the accompanying project ZIP.

**Cross-platform framework:** React Native / Expo SDK 58; Android and iOS share the same TypeScript UI components and database API. The five-tab structure is Home, Explore, Bookings, Wellness and Profile. Detail pages are accessed through a simple state-based navigation stack.

**Database integration:** On first launch the SQLite database is created with seven related tables plus the support table. Six hospitals, twelve doctors and ten services are seeded as **fictional demonstration records**. Appointments, account profiles, notes, inbox messages and support tickets are inserted, selected and updated using parameterised SQL, foreign keys and `withExclusiveTransactionAsync` for booking operations. The `unique_doctor_active_slot` and `unique_patient_active_slot` partial indexes reject double bookings. See `src/db/schema.sql` for exact DDL.

**Validation:** Client and data layers validate email/mobile, name, password, DOB, appointment dates, clinic hours, ownership, booking status and available slots; SQL adds uniqueness, CHECK and foreign-key constraints. Confirmation/cancellation create inbox notices, and optional device-local reminders are scheduled after successful booking.

**Platform scope:** Shared React Native code is intended for Android and iOS, but native testing and APK/IPA builds remain to be completed. No real provider API or remote synchronization is included. Passwords use PBKDF2 with a salt, while medical notes are stored in plain local SQLite; this app must not handle real medical records.

**Screenshots:** Insert actual Android/iOS runtime screenshots here after running the app; screenshots are currently **not supplied**, and wireframes should not be passed off as runtime evidence.
'''
 else:code=(ROOT/'docs'/file).read_text()
 if section=='Task B':
  def diagram_repl(m):
   nonlocal_name=['architecture','use-case','class','activity','er'][diagram_repl.idx];diagram_repl.idx+=1
   return f'\n\nGRAPH_{nonlocal_name.upper().replace("-","_")}\n\n'
  diagram_repl.idx=0
  code=re.sub(r'```mermaid[\s\S]*?```',diagram_repl,code)
 if section=='Task C':
  code+='\n\n## Six-screen design sheet\n\nGRAPH_WIREFRAMES_1\n\nGRAPH_WIREFRAMES_2\n\n'
 # Prevent unsupported fenced code from appearing as huge blocks in typeset PDF
 body=markdown(code)
 for name in ['architecture','use-case','class','activity','er']:
  token='GRAPH_'+name.upper().replace('-','_')
  uri=(ROOT/'docs'/'diagrams'/(name+'.png')).as_uri()
  body=body.replace('<p>'+token+'</p>',f'<figure><img src="{uri}" alt="{name} diagram"><figcaption>Figure: {name.title()} diagram</figcaption></figure>')
 for j,filename in enumerate(['wireframes-01-03.png','wireframes-04-06.png'],1):
  body=body.replace('<p>GRAPH_WIREFRAMES_'+str(j)+'</p>', f'<figure><img src="{(ROOT/'docs'/filename).as_uri()}" alt="Patient wireframes, part {j}"><figcaption>Figure: Patient wireframes, part {j} (not application screenshots)</figcaption></figure>')
 parts.append('<section class="pbreak"><div class="section-tag">'+html.escape(section)+'</div>'+body+'</section>')
parts.append('<section class="pbreak"><h2>Final evidence and compliance checklist</h2>'+markdown((ROOT/'docs'/'Submission-Checklist.md').read_text())+'</section>')
css='''
@page { size: A4; margin: 25.4mm 25.4mm 25.4mm 38.1mm; @bottom-right { content: counter(page); font: 10pt "Liberation Serif",serif; color: #23394b; } }
html, body {margin:0; padding:0;}
body{font-family:"Times New Roman","Liberation Serif",serif; font-size:12pt; line-height:1.5; color:#1c2b38; overflow-wrap:break-word;}
h1,h2,h3,h4 {font-family:"Times New Roman","Liberation Serif",serif; color:#16374e; font-weight:bold; break-after:avoid;}
h1{font-size:14pt;margin:0 0 10pt;}h2{font-size:14pt;margin:15pt 0 7pt;}h3{font-size:13pt;margin:13pt 0 5pt;} h4{font-size:12pt;}
p{margin:6pt 0 10pt; orphans:3; widows:3;}
ul,ol{margin-top:4pt;margin-bottom:8pt;padding-left:22pt;}
li{margin-bottom:3pt;}
a{color:#0b7479;text-decoration:none;}
code{font:9pt "Liberation Mono",monospace; overflow-wrap:anywhere;}
pre{background:#f1f6f8;white-space:pre-wrap;overflow-wrap:anywhere;padding:8pt;font:8pt "Liberation Mono",monospace;}
img{display:block;max-width:100%;max-height:205mm;height:auto;width:auto;margin:11pt auto;object-fit:contain; break-inside:avoid;}
table{border-collapse:collapse;width:100%;margin:12pt 0;font-size:9pt;line-height:1.3;}
tr{break-inside:avoid;}
th,td{border:1px solid #becdd7;vertical-align:top;padding:5pt 6pt;overflow-wrap:anywhere;}
th{background:#e6f0f5;color:#17374B;text-align:left;}
.pbreak{break-before:page;}
.section-tag{font-family:Arial,sans-serif; font-size:10pt; font-weight:bold; letter-spacing:1.7px; color:#0a7b80; border-bottom:1px solid #b8d6d9; padding-bottom:7pt;margin-bottom:15pt;}
.cover{position:relative;} .cover .brand{font-family:Arial,sans-serif;font-size:11pt;color:#0f6975;letter-spacing:1px;font-weight:bold;padding-top:29mm;}
.cover .stripe{height:7mm;width:50mm;background:#0b8281;margin-top:19mm;}
.cover h1{font-family:Arial,sans-serif;font-size:40pt;line-height:1.2;margin-top:13mm;letter-spacing:-1px;}
.cover h2{font-family:Arial,sans-serif;font-size:18pt;margin:0;}
.cover .lead{color:#5a7281;font:12pt Arial,sans-serif;margin-top:10mm;}
.cover .panel{background:#ecf4f7;border-left:5px solid #0b8281;padding:17pt;margin-top:20mm;line-height:1.8;font-size:12pt;}
.cover .warning{font:10pt/1.45 Arial,sans-serif;background:#fff4e8;padding:13pt;margin-top:11mm;color:#734d27;}
'''
text='''<!DOCTYPE html><html><head><meta charset="utf-8"><title>MediConnect Coursework Assessment Draft</title></head><body>'''+''.join(parts)+'''</body></html>'''
HTML(string=text,base_url=ROOT.as_uri()+'/').write_pdf(str(OUT),stylesheets=[CSS(string=css)])
print(f'Created {OUT} {OUT.stat().st_size:,} bytes')
