export type ConsultationType = 'in-person' | 'online';
export type BookingStatus = 'confirmed' | 'cancelled' | 'completed';
export type ServiceKind = 'lab' | 'package';
export type TabName = 'home' | 'explore' | 'bookings' | 'wellness' | 'profile';
export type RouteName = TabName | 'doctor' | 'service' | 'booking' | 'booking-detail' | 'notifications' | 'hospitals' | 'hospital' | 'medical' | 'edit-profile' | 'support' | 'faq' | 'storage';
export type Route = {name: RouteName; id?: string; kind?: 'doctor'|'service'; date?: string; mode?: 'reschedule'; filter?: 'doctors'|'lab'|'package'; specialty?: string};
export interface Patient { id: string; full_name: string; contact: string; date_of_birth: string|null; gender: string|null; blood_group: string|null; created_at: string; }
export interface Hospital { id: string; name: string; city: string; address: string; phone: string; description: string; hours: string; }
export interface Doctor { id: string; hospital_id: string; name: string; specialty: string; qualification: string; experience: number; fee_inperson: number; fee_online: number; bio: string; rating: number; accent: string; days: string; slots: string; hospital_name?: string; city?: string; hospital_address?: string; }
export interface MedicalService { id: string; hospital_id: string; kind: ServiceKind; name: string; description: string; price: number; duration: string; category: string; hospital_name?: string; city?: string; hospital_address?: string; }
export interface Booking { id: string; user_id: string; doctor_id: string|null; service_id: string|null; hospital_id: string; appointment_date: string; slot: string; consultation_type: ConsultationType; price: number; status: BookingStatus; created_at: string; updated_at: string; notification_id: string|null; provider_name?: string; provider_subtitle?: string; hospital_name?: string; city?: string; hospital_address?: string; }
export interface MedicalEntry { id: string; user_id: string; title: string; details: string; recorded_on: string; }
export interface InboxNotification { id: string; user_id: string; title: string; body: string; kind: string; created_at: string; read_at: string|null; }
