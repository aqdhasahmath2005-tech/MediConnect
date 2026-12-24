# Task F — MediConnect patient user guide

## Before you start
MediConnect is a **coursework demonstration**, not a real appointment platform. Fictional doctor and clinic profiles are used, and bookings remain on your own phone. Do not provide real medical or personally sensitive details. Actual clinics are not contacted, and no payments are processed.

## First launch and sign-in
1. Install and launch the Expo version on your Android/iOS device (see README for Expo Go/EAS instructions).
2. For a guided demo, tap **Use demo credentials**, then **Sign in**. The demo email is `demo@mediconnect.lk` and password is `Demo@1234`.
3. To create another local account, tap **Sign up**, provide a full name, email or Sri Lankan number (such as `0712345678`), and a password with at least eight characters, upper/lower-case letters and a number. Repeat it in the confirmation field.
4. A registration is local only. It does **not** verify phone/email ownership.

## Find a doctor
Open **Explore** and choose **Doctors**. Enter all or part of a name, speciality or hospital in the search box; filter by city and specialty. If you want a sooner appointment, tap **Available next 7 days**. Doctor cards and profiles show the associated hospital name, city and address from the local catalogue.

## Book a consultation
1. From the doctor profile, choose **Book an appointment**.
2. Select **In person** or **Online** for doctors. The fee estimate changes based on the chosen type.
3. Tap an allowed calendar date. Days when the doctor is unavailable appear faded.
4. Tap an active time slot (faded slots are already booked or otherwise unavailable).
5. Review the patient, provider, hospital name, city, address, date, time and fee, then tap **Save appointment**.
6. The detail screen shows a booking reference and **Saved locally** status. This is not a hospital-confirmed booking: no live hospital API is connected. The associated hospital details remain available from the saved SQLite relationship after restarting the app. An online selection does not create a video link.

## Book a lab test or check-up package
Open **Explore** > **Lab tests** or **Packages**. Select an item, review its description, estimated price and clinic, then tap **Book this service**. Services are available for **in-person** booking only. Ask an actual professional before attending any test that may require fasting or other preparation.

## View, reschedule or cancel a booking
Open **Bookings** > **Upcoming**. Tap a card to view full details. Tap **Reschedule appointment**, select a different available date/time, and save. Tap **Cancel appointment** to cancel after confirming. Both actions update the local database; cancellation releases the slot for another demo account on the same device. Old and cancelled bookings appear under **History**.

## Notification inbox and reminders
Tap the bell on Home or go to **Profile** > **Notifications** to see confirmation and demo wellness messages. The app requests operating-system permission to schedule local reminders; choose Allow to receive them when supported. Notifications can arrive late or not at all due to device settings. Declining permission does not prevent booking.

## Profile, notes, wellness, and support
**Profile** > **Personal details** lets you edit your name, optional date of birth, gender and blood group. **Medical history** lets you save/delete simple fictional notes. **Wellness** includes general wellbeing tips. **Help and FAQs** answers common questions. **Contact support** stores a support ticket locally for demonstration; it is not sent to real personnel.

## Log out and troubleshooting
Tap **Profile** > **Sign out**. Signing out does not delete your local user or appointments. If login fails, check identifier format and password; demo credentials are case-sensitive. If no appointment slots appear, try a different date or doctor. If reminders do not appear, review device notification permission, OS power settings and whether the booking is sufficiently far in the future. If an app is reinstalled and storage is removed, local accounts and bookings may be lost.

## Privacy and safety
Use fictional data only. Local SQLite contents (including any medical notes) are not encrypted at rest. The app is not an emergency channel, medical advice service, or hospital booking confirmation system. In a real emergency, contact an appropriate emergency service or medical professional.


## Live SQLite storage status (v1.1)
From **Profile > My data & storage**, review the SQLite database filename, eight table counts, your personal record totals, and the integrity and foreign-key results. Tap **Refresh live counts** after editing or booking to confirm that records changed. To check device persistence, fully close MediConnect, relaunch, sign in if necessary and compare counts and booking history. Device restart testing must be performed on a real installation, not inferred from these on-screen counts.

To request an immediate local notification, tap **Send a test phone notification**. Android/iOS permission settings, focus modes and the installed app build determine whether the OS shows it. An alert explains when delivery is unavailable. Appointment changes also request an immediate phone notification, while an in-app confirmation remains in Notifications.

For a local privacy reset, tap **Erase my local account and records** and confirm twice. This deletes your device-side account and associated appointments, notes, inbox items and support requests; it cannot be undone. It does not remove information in device backups. Do not enter real medical or personal clinical data because local SQLite records are not encrypted at rest.

Saved support requests now appear under **Help & Support > Previously saved requests**; they remain local and are not delivered to a staff member.
