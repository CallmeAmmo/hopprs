import { CalendarDays, Clock3, ArrowRight } from 'lucide-react';

export const indiaToday = () => new Intl.DateTimeFormat('en-CA', {
  timeZone:'Asia/Kolkata', year:'numeric', month:'2-digit', day:'2-digit'
}).format(new Date());

export function displayReservationDate(reservation) {
  const date = reservation.date || (reservation.createdAt && indiaDateFrom(reservation.createdAt));
  return date ? new Intl.DateTimeFormat('en-IN', {day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z')) : '';
}

function indiaDateFrom(value) {
  return new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value));
}

export default function ReservationForm({venue, name, setName, phone, setPhone, date, setDate, time, setTime, busy, error, onSubmit}) {
  const times = ['17:00','17:30','18:00','18:30','19:00','19:30','20:00','20:30','21:00','21:30'];
  return <form className="reservation-form booking-form" onSubmit={onSubmit}>
    <div className="booking-intro"><span>YOUR VISIT</span><h2>Save your seat.</h2><p>{venue}</p></div>
    <label className="booking-name-field" htmlFor="reservation-name">Your name<input id="reservation-name" name="name" type="text" autoComplete="name" maxLength={60} required value={name} onChange={event=>setName(event.target.value)}/></label>
    <label className="booking-name-field" htmlFor="reservation-phone">Phone number<input id="reservation-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={20} pattern="\+?[0-9()\-\s]{7,20}" title="Enter a phone number with at least 7 digits." required value={phone} onChange={event=>setPhone(event.target.value)}/><small>Required for the person booking</small></label>
    <div className="booking-field"><label htmlFor="reservation-date"><CalendarDays size={17}/> Choose a date</label>
      <input id="reservation-date" type="date" min={indiaToday()} required value={date} onChange={e=>setDate(e.target.value)}/></div>
    <fieldset className="booking-field"><legend><Clock3 size={17}/> Choose a time</legend>
      <div className="booking-times">{times.map(option=><button type="button" key={option} aria-pressed={time===option} onClick={()=>setTime(option)}>{option}</button>)}</div>
      <label className="booking-custom-time" htmlFor="reservation-time">Or select another time</label>
      <input id="reservation-time" type="time" required value={time} onChange={e=>setTime(e.target.value)}/>
    </fieldset>
    {error&&<p role="alert" className="guest-action-inline-error">{error}</p>}
    <button className="guest-primary" disabled={busy}>{busy?'Saving…':'Confirm reservation'} <ArrowRight size={15}/></button>
  </form>;
}
