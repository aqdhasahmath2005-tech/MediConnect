from pathlib import Path
import html
W,H=1860,800
S=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',
'<rect width="100%" height="100%" fill="#F7F9FD"/>',
'<text x="45" y="52" fill="#14213D" font-family="Arial,sans-serif" font-size="29" font-weight="bold">MediConnect  /  UX WIREFRAMES</text>',
'<text x="45" y="79" fill="#77839C" font-family="Arial,sans-serif" font-size="16">Task C · Patient journey · low-fidelity screen architecture (not live app screenshots)</text>']
TEAL='#4C63E6'; INK='#14213D'; GREY='#77839C'; BG='#F7F9FD'
def rect(x,y,w,h,fill='white',r=8,stroke=None):
 S.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}"'+(f' stroke="{stroke}" stroke-width="1"' if stroke else '')+'/>')
def txt(x,y,t,size=13,color=INK,bold=False):
 S.append(f'<text x="{x}" y="{y}" fill="{color}" font-size="{size}" font-family="Arial,sans-serif"'+(' font-weight="bold"' if bold else '')+'>'+html.escape(t)+'</text>')
def base(index,title):
 x=45+index*301;y=117;rect(x,y,274,589,'#FFFFFF',28,'#E5EAF3');rect(x+92,y+13,90,6,'#E5EAF3',3)
 txt(x+12,y+616,title,17,INK,True)
 return x,y
# 1 AUTH
x,y=base(0,'01   Sign in / Register')
rect(x+10,y+33,254,155,TEAL,18);txt(x+29,y+76,'✚  MediConnect',19,'white',True);txt(x+29,y+113,'Healthcare, made',22,'white',True);txt(x+29,y+142,'simple for you.',17,'white')
txt(x+22,y+222,'Welcome back',21,INK,True);txt(x+22,y+245,'Sign in to your dashboard',12,GREY)
txt(x+22,y+283,'Email / mobile',12,INK,True);rect(x+22,y+294,230,39,BG,7);txt(x+34,y+319,'you@example.com',12,GREY)
txt(x+22,y+366,'Password',12,INK,True);rect(x+22,y+377,230,39,BG,7);txt(x+34,y+402,'••••••••',14,GREY)
rect(x+22,y+443,230,41,TEAL,8);txt(x+114,y+468,'Sign in',14,'white',True);txt(x+68,y+513,'Create an account',13,TEAL,True)
rect(x+22,y+540,230,32,'#EEF0FF',8);txt(x+42,y+562,'Sign in / Create account',12,TEAL,True)
#2 HOME
x,y=base(1,'02   Home')
txt(x+20,y+58,'Hello, Patient',13,GREY);txt(x+20,y+90,'Ready for better care?',23,INK,True)
rect(x+15,y+116,244,143,TEAL,16);txt(x+31,y+143,'CARE MADE SIMPLE',10,'#E6EAFF',True);txt(x+31,y+180,'Better care',22,'white',True);txt(x+31,y+206,'starts here.',22,'white',True);rect(x+31,y+219,110,28,'white',7);txt(x+44,y+238,'Find a doctor →',11,TEAL,True)
txt(x+18,y+293,'What do you need?',17,INK,True)
for i,l in enumerate(['Doctors','Lab tests','Check-ups']):
 xx=x+15+i*83;rect(xx,y+307,75,87,BG,12);txt(xx+22,y+348,['✚','▣','♡'][i],19,TEAL,True);txt(xx+8,y+379,l,11,INK,True)
txt(x+18,y+433,'Specialties',17,INK,True)
for i,l in enumerate(['General','Cardio','Skin']):
 xx=x+16+i*81;rect(xx,y+447,72,57,'#EEF0FF',12);txt(xx+11,y+480,l,11,INK)
txt(x+18,y+533,'Popular doctors',15,INK,True);rect(x+16,y+546,242,32,BG,9);txt(x+31,y+567,'Dr. A. Fernando       →',12,INK)
#3 EXPLORE
x,y=base(2,'03   Browse & filter')
txt(x+20,y+65,'Find your care',21,INK,True);rect(x+19,y+90,236,44,BG,12);txt(x+33,y+118,'⌕  Search doctor or hospital',12,GREY)
for i,(l,sel) in enumerate([('Doctors',True),('Lab',False),('Packages',False)]):
 xx=x+17+i*81;rect(xx,y+155,76,31,TEAL if sel else BG,12);txt(xx+12,y+176,l,11,'white' if sel else INK,True)
txt(x+18,y+213,'LOCATION',11,GREY,True)
for i,l in enumerate(['All','Colombo','Kandy']):
 xx=x+19+i*77;rect(xx,y+226,70,32,TEAL if i==0 else BG,12);txt(xx+15,y+247,l,11,'white' if i==0 else INK)
txt(x+18,y+285,'SPECIALTY',11,GREY,True)
for i,l in enumerate(['All','Cardio','GP']):
 xx=x+19+i*77;rect(xx,y+297,70,33,TEAL if i==0 else BG,12);txt(xx+16,y+318,l,11,'white' if i==0 else INK)
txt(x+19,y+363,'12 doctors found',14,INK,True)
for i,(name,city) in enumerate([('Dr. A. Fernando','Colombo'),('Dr. N. Perera','Colombo'),('Dr. S. Jayasinghe','Kandy')]):
 yy=y+380+i*68;rect(x+17,yy,238,59,BG,12);rect(x+27,yy+10,38,38,'#EEF0FF',19);txt(x+77,yy+23,name,12,INK,True);txt(x+77,yy+42,city+'  •  4.9 stars',11,GREY)
# 4 doctor
x,y=base(3,'04   Doctor details')
rect(x+91,y+40,92,92,'#EEF0FF',47);txt(x+120,y+100,'✚',37,TEAL,True)
txt(x+61,y+165,'Dr. A. Fernando',21,INK,True);txt(x+95,y+188,'General Practice',12,TEAL,True)
rect(x+20,y+221,234,67,BG,13)
for i,vals in enumerate([('4.9','Rating'),('12 yrs','Experience'),('Colombo','City')]):
 xx=x+33+i*77;txt(xx,y+245,vals[0],14,INK,True);txt(xx,y+269,vals[1],10,GREY)
txt(x+20,y+332,'About the doctor',17,INK,True);txt(x+20,y+361,'Focuses on preventive medicine,',12,GREY);txt(x+20,y+381,'everyday illnesses and care.',12,GREY)
txt(x+20,y+426,'Consultation fees',16,INK,True);rect(x+20,y+441,232,86,BG,10);txt(x+34,y+468,'In person          Rs. 2,800',12,INK);txt(x+34,y+502,'Online               Rs. 1,900',12,INK)
rect(x+20,y+538,232,37,TEAL,10);txt(x+66,y+562,'Book appointment',13,'white',True)
#5 booking
x,y=base(4,'05   Select date & time')
txt(x+20,y+61,'Book appointment',21,INK,True);rect(x+19,y+79,236,68,BG,12);txt(x+31,y+104,'Dr. A. Fernando',13,INK,True);txt(x+31,y+125,'General Practice',11,GREY)
txt(x+18,y+180,'Consultation type',15,INK,True);rect(x+18,y+193,113,34,TEAL,10);txt(x+35,y+215,'In person',12,'white',True);rect(x+142,y+193,112,34,BG,10);txt(x+165,y+215,'Online',12,INK)
txt(x+18,y+264,'Choose a date',15,INK,True)
for i,day in enumerate(['MON','TUE','WED','THU']):
 xx=x+18+i*61;rect(xx,y+279,54,72,TEAL if i==1 else BG,9);txt(xx+8,y+300,day,10,'white' if i==1 else GREY);txt(xx+18,y+332,str(17+i),19,'white' if i==1 else INK,True)
txt(x+18,y+388,'Available time slots',15,INK,True)
for i,time in enumerate(['09:00','09:30','10:00','10:30','11:00','14:00']):
 xx=x+17+(i%3)*80;yy=y+406+(i//3)*44;rect(xx,yy,72,36,TEAL if i==2 else BG,9);txt(xx+13,yy+23,time,12,'white' if i==2 else INK,True)
rect(x+18,y+505,237,39,BG,9);txt(x+31,y+531,'Estimated total     Rs. 2,800',12,INK,True)
rect(x+18,y+552,237,30,TEAL,9);txt(x+78,y+573,'Confirm booking',12,'white',True)
#6 bookings
x,y=base(5,'06   Manage bookings')
txt(x+20,y+63,'My appointments',21,INK,True);txt(x+20,y+83,'Consultations and history',12,GREY)
rect(x+16,y+109,116,35,TEAL,11);txt(x+29,y+132,'Upcoming (1)',12,'white',True);rect(x+142,y+109,112,35,BG,11);txt(x+160,y+132,'History (2)',12,INK)
rect(x+18,y+170,235,160,BG,13);txt(x+30,y+197,'Dr. A. Fernando',14,INK,True);txt(x+30,y+216,'General Practice',11,GREY);rect(x+170,y+192,72,20,'#E5F9F4',7);txt(x+180,y+207,'CONFIRMED',8,TEAL,True)
txt(x+30,y+265,'Tue, 17 Nov 2026',12,INK);txt(x+30,y+290,'10:00  ·  In-person',12,GREY)
txt(x+20,y+369,'Appointment actions',17,INK,True);rect(x+18,y+389,236,49,'white',10,'#DAE3E7');txt(x+63,y+419,'Reschedule   →',14,TEAL,True);rect(x+18,y+448,236,48,'#FFF0EF',10);txt(x+76,y+478,'Cancel booking',14,'#C94B4B',True)
txt(x+21,y+543,'View past bookings in History',11,GREY)
S.append('</svg>')
Path('docs/wireframes.svg').write_text('\n'.join(S))
print('Created refreshed SVG',Path('docs/wireframes.svg').stat().st_size,'bytes')
