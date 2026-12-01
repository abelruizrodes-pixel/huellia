import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim, fileToBase64 } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";
import heroPhoto from "./assets/huellia-photo.webp";

const FIELDS = actionFields<typeof Actions>();

type State = ApiResponse<typeof api, "getState">;
type Profile = NonNullable<State["profile"]>;
type Walk = State["walks"][number];
type HealthEvent = State["health_events"][number];
type Feeding = State["feeding_logs"][number];
type Vitality = State["vitality_logs"][number];
type Photo = State["photos"][number];

type Tab = "perfil" | "panel" | "paseos" | "salud" | "fotos";

/* ---------- Iconos (SVG propios, trazo redondeado) ---------- */

function PawIcon({ filled = true, className = "w-5 h-5" }: { filled?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={filled ? 0 : 1.8} aria-hidden="true">
      <ellipse cx="12" cy="15.5" rx="4.4" ry="3.8" />
      <ellipse cx="4.6" cy="10.5" rx="1.9" ry="2.4" transform="rotate(-18 4.6 10.5)" />
      <ellipse cx="8.3" cy="6.9" rx="2" ry="2.6" transform="rotate(-6 8.3 6.9)" />
      <ellipse cx="15.7" cy="6.9" rx="2" ry="2.6" transform="rotate(6 15.7 6.9)" />
      <ellipse cx="19.4" cy="10.5" rx="1.9" ry="2.4" transform="rotate(18 19.4 10.5)" />
    </svg>
  );
}

function StrokeIcon({ d, className = "w-5 h-5", extra }: { d: string; className?: string; extra?: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
      {extra}
    </svg>
  );
}

const PhoneIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <StrokeIcon className={className} d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
);

const PinIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <StrokeIcon className={className} d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" extra={<circle cx="12" cy="10" r="3" />} />
);

const HeartIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <StrokeIcon className={className} d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
);

const CameraIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <StrokeIcon className={className} d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" extra={<circle cx="12" cy="13" r="4" />} />
);

const ActivityIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <StrokeIcon className={className} d="M22 12h-4l-3 9L9 3l-3 9H2" />
);

const ClockIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <StrokeIcon className={className} d="" extra={<><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>} />
);

const TrashIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <StrokeIcon className={className} d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" extra={<polyline points="3 6 5 6 21 6" />} />
);

const PlayIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3" /></svg>
);

const StopIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="3" /></svg>
);

const BowlIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <StrokeIcon className={className} d="M3 12h18a9 6.5 0 0 1-18 0z" extra={<><path d="M8 8c0-1.5 1-1.5 1-3" /><path d="M13 8c0-1.5 1-1.5 1-3" /></>} />
);

const QrIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <StrokeIcon className={className} d="" extra={<><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><path d="M14 14h3v3h-3zM21 14v.01M14 21v.01M18 18h3v3h-3z" /></>} />
);

const HomeIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <StrokeIcon className={className} d="M3 10.5 12 3l9 7.5" extra={<path d="M5 9.5V21h14V9.5" />} />
);

/* ---------- Utilidades ---------- */

function fmtKm(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(2).replace(".", ",")} km`;
}

function fmtDuration(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h} h ${String(m).padStart(2, "0")} min`;
  if (m > 0) return `${m} min ${String(s).padStart(2, "0")} s`;
  return `${s} s`;
}

function fmtDateTime(iso: string): string {
  return new Date(iso).toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

function fmtDay(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
}

function ageText(birthDate: string | null): string | null {
  if (!birthDate) return null;
  const born = new Date(`${birthDate}T00:00:00`);
  const now = new Date();
  let years = now.getFullYear() - born.getFullYear();
  let months = now.getMonth() - born.getMonth();
  if (now.getDate() < born.getDate()) months -= 1;
  if (months < 0) { years -= 1; months += 12; }
  if (years <= 0) return months <= 1 ? "cachorro" : `${months} meses`;
  return months > 0 ? `${years} años y ${months} meses` : `${years} años`;
}

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function isToday(iso: string): boolean {
  const d = new Date(iso);
  const t = new Date();
  return d.getFullYear() === t.getFullYear() && d.getMonth() === t.getMonth() && d.getDate() === t.getDate();
}

function haversineM(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const R = 6_371_000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

/* ---------- Piezas de UI ---------- */

function Chip({ children, color = "var(--surface-soft)" }: { children: ReactNode; color?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold text-[var(--text)]" style={{ background: color }}>
      {children}
    </span>
  );
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-[var(--radius)] border-2 border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_2px_14px_rgba(122,92,56,0.10)] ${className}`}>
      {children}
    </section>
  );
}

function PawRating({ value, onChange, label, color }: { value: number; onChange?: (v: number) => void; label: string; color: string }) {
  return (
    <div>
      <span className="text-sm font-bold text-[var(--text)]">{label}</span>
      <div className="mt-1 flex gap-1" role={onChange ? "radiogroup" : undefined} aria-label={label}>
        {[1, 2, 3, 4, 5].map((n) =>
          onChange ? (
            <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${label}: ${n} de 5`}
              onClick={() => onChange(n)}
              className="p-1 transition-transform active:scale-125"
              style={{ color: n <= value ? color : "var(--border)" }}>
              <PawIcon className="h-7 w-7" />
            </button>
          ) : (
            <span key={n} style={{ color: n <= value ? color : "var(--border)" }}>
              <PawIcon className="h-5 w-5" />
            </span>
          ),
        )}
      </div>
    </div>
  );
}

function PawDisplay({ value, color }: { value: number; color: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value} de 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} style={{ color: n <= value ? color : "var(--border)" }}>
          <PawIcon className="h-4 w-4" />
        </span>
      ))}
    </span>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-bold text-[var(--text)]">{label}</span>
      {children}
    </label>
  );
}

const inputCls =
  "w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-base text-[var(--text)] outline-none focus:border-[var(--accent)]";

function DeleteButton({ label, onDelete, pending }: { label: string; onDelete: () => void; pending: boolean }) {
  return (
    <button type="button" aria-label={label} onClick={onDelete} disabled={pending}
      className="rounded-full p-2 text-[var(--dim)] transition-transform hover:text-[var(--accent)] active:scale-110">
      <TrashIcon />
    </button>
  );
}

function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return <p className="pop-in rounded-2xl bg-[#F6E2D4] px-3 py-2 text-sm font-bold text-[#a3271e] dark:bg-[#4a2320] dark:text-[#ffb4ab]">{message}</p>;
}

/* ---------- Formulario de perfil ---------- */

function ProfileForm({ profile, onDone }: { profile: Profile | null; onDone: () => void }) {
  const [name, setName] = useState(profile?.name ?? "");
  const [species, setSpecies] = useState(profile?.species ?? "perro");
  const [breed, setBreed] = useState(profile?.breed ?? "");
  const [birthDate, setBirthDate] = useState(profile?.birth_date ?? "");
  const [sex, setSex] = useState(profile?.sex ?? "");
  const [weight, setWeight] = useState(profile?.weight_kg != null ? String(profile.weight_kg) : "");
  const [ownerName, setOwnerName] = useState(profile?.owner_name ?? "");
  const [phone, setPhone] = useState(profile?.contact_phone ?? "");
  const [lostMessage, setLostMessage] = useState(profile?.lost_message ?? "");
  const [about, setAbout] = useState(profile?.about ?? "");
  const [vetName, setVetName] = useState(profile?.vet_name ?? "");
  const [vetPhone, setVetPhone] = useState(profile?.vet_phone ?? "");
  const [allergies, setAllergies] = useState(profile?.allergies ?? "");
  const [conditions, setConditions] = useState(profile?.conditions ?? "");
  const [foodName, setFoodName] = useState(profile?.food_name ?? "");
  const [foodAmount, setFoodAmount] = useState(profile?.food_amount ?? "");
  const [feedingsPerDay, setFeedingsPerDay] = useState(profile?.feedings_per_day != null ? String(profile.feedings_per_day) : "");
  const [feedingNotes, setFeedingNotes] = useState(profile?.feeding_notes ?? "");
  const [network, setNetwork] = useState(profile?.tracker_network ?? "none");
  const [error, setError] = useState<string | null>(null);

  const save = useMutation({
    mutationFn: async () =>
      await api.saveProfile({
        name: name.trim(),
        species: (species || "perro") as "perro" | "gato" | "otro",
        breed: breed.trim() || undefined,
        birth_date: birthDate || undefined,
        sex: sex.trim() || undefined,
        weight_kg: weight ? Number(weight.replace(",", ".")) : undefined,
        owner_name: ownerName.trim() || undefined,
        contact_phone: phone.trim() || undefined,
        lost_message: lostMessage.trim() || undefined,
        about: about.trim() || undefined,
        vet_name: vetName.trim() || undefined,
        vet_phone: vetPhone.trim() || undefined,
        allergies: allergies.trim() || undefined,
        conditions: conditions.trim() || undefined,
        food_name: foodName.trim() || undefined,
        food_amount: foodAmount.trim() || undefined,
        feedings_per_day: feedingsPerDay ? Number(feedingsPerDay) : undefined,
        feeding_notes: feedingNotes.trim() || undefined,
        tracker_network: (network || "none") as "find_my" | "find_hub" | "none",
      }),
    onSuccess: onDone,
    onError: (e) => setError(e instanceof Error ? e.message : "No se pudo guardar. Inténtalo otra vez."),
  });

  const submit = () => {
    if (!name.trim()) {
      setError("Tu mascota necesita un nombre para su perfil.");
      return;
    }
    setError(null);
    save.mutate();
  };

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); submit(); }}
      className="space-y-5"
    >
      <div className="space-y-3">
        <h3 className="font-display text-lg font-bold text-[var(--text)]">La estrella</h3>
        <Field label="Nombre *">
          <input {...FIELDS.saveProfile.name} className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="¿Cómo se llama?" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Especie">
            <select aria-label="Especie" className={inputCls} value={species} onChange={(e) => setSpecies(e.target.value)}>
              <option value="perro">Perro</option>
              <option value="gato">Gato</option>
              <option value="otro">Otro</option>
            </select>
          </Field>
          <Field label="Raza">
            <input {...FIELDS.saveProfile.breed} className={inputCls} value={breed} onChange={(e) => setBreed(e.target.value)} placeholder="Cane Corso, mestizo…" />
          </Field>
          <Field label="Fecha de nacimiento">
            <input type="date" aria-label="Fecha de nacimiento" className={inputCls} value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
          </Field>
          <Field label="Sexo">
            <input {...FIELDS.saveProfile.sex} className={inputCls} value={sex} onChange={(e) => setSex(e.target.value)} placeholder="Macho / Hembra" />
          </Field>
          <Field label="Peso (kg)">
            <input {...FIELDS.saveProfile.weight_kg} className={inputCls} value={weight} onChange={(e) => setWeight(e.target.value)} inputMode="decimal" placeholder="p. ej. 42" />
          </Field>
        </div>
        <Field label="Cuéntanos algo de él o ella">
          <textarea {...FIELDS.saveProfile.about} className={inputCls} rows={2} value={about} onChange={(e) => setAbout(e.target.value)} placeholder="Es un trasto adorable, le encanta…" />
        </Field>
      </div>

      <div className="space-y-3">
        <h3 className="font-display text-lg font-bold text-[var(--text)]">Lo que ve quien escanea el QR</h3>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Tu nombre (dueño/a)">
            <input {...FIELDS.saveProfile.owner_name} className={inputCls} value={ownerName} onChange={(e) => setOwnerName(e.target.value)} />
          </Field>
          <Field label="Teléfono de contacto">
            <input {...FIELDS.saveProfile.contact_phone} className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="+352 …" />
          </Field>
        </div>
        <Field label="Mensaje si se pierde">
          <textarea {...FIELDS.saveProfile.lost_message} className={inputCls} rows={2} value={lostMessage} onChange={(e) => setLostMessage(e.target.value)} placeholder="Si me has encontrado, llama a mi familia, por favor. ¡Gracias!" />
        </Field>
      </div>

      <div className="space-y-3">
        <h3 className="font-display text-lg font-bold text-[var(--text)]">Salud</h3>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Veterinario / clínica">
            <input {...FIELDS.saveProfile.vet_name} className={inputCls} value={vetName} onChange={(e) => setVetName(e.target.value)} />
          </Field>
          <Field label="Teléfono del veterinario">
            <input {...FIELDS.saveProfile.vet_phone} className={inputCls} value={vetPhone} onChange={(e) => setVetPhone(e.target.value)} inputMode="tel" />
          </Field>
        </div>
        <Field label="Alergias">
          <input {...FIELDS.saveProfile.allergies} className={inputCls} value={allergies} onChange={(e) => setAllergies(e.target.value)} placeholder="Pollo, polen… (o «ninguna»)" />
        </Field>
        <Field label="Condiciones o medicación">
          <input {...FIELDS.saveProfile.conditions} className={inputCls} value={conditions} onChange={(e) => setConditions(e.target.value)} />
        </Field>
      </div>

      <div className="space-y-3">
        <h3 className="font-display text-lg font-bold text-[var(--text)]">Su plan de comidas</h3>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Comida habitual">
            <input {...FIELDS.saveProfile.food_name} className={inputCls} value={foodName} onChange={(e) => setFoodName(e.target.value)} placeholder="Pienso de salmón…" />
          </Field>
          <Field label="Cantidad por comida">
            <input {...FIELDS.saveProfile.food_amount} className={inputCls} value={foodAmount} onChange={(e) => setFoodAmount(e.target.value)} placeholder="300 g" />
          </Field>
          <Field label="Comidas al día">
            <input {...FIELDS.saveProfile.feedings_per_day} className={inputCls} value={feedingsPerDay} onChange={(e) => setFeedingsPerDay(e.target.value)} inputMode="numeric" placeholder="2" />
          </Field>
        </div>
        <Field label="Notas de alimentación">
          <input {...FIELDS.saveProfile.feeding_notes} className={inputCls} value={feedingNotes} onChange={(e) => setFeedingNotes(e.target.value)} placeholder="Sin cereales, premio después del paseo…" />
        </Field>
      </div>

      <div className="space-y-3">
        <h3 className="font-display text-lg font-bold text-[var(--text)]">El localizador del dije</h3>
        <Field label="¿Con qué red está enlazado?">
          <select aria-label="Red del localizador" className={inputCls} value={network} onChange={(e) => setNetwork(e.target.value)}>
            <option value="none">Aún sin enlazar</option>
            <option value="find_my">Apple Find My</option>
            <option value="find_hub">Google Find Hub</option>
          </select>
        </Field>
        <p className="text-sm text-[var(--dim)]">
          El dije localiza por Bluetooth a través de una sola red: Apple Find My o Google Find Hub, la que elijas al configurarlo. La ubicación se ve en la app de esa red; esta app enlaza con ella desde la pestaña «Su perfil».
        </p>
      </div>

      <ErrorNote message={error} />
      <button type="submit" disabled={save.isPending}
        className="w-full rounded-full bg-[var(--accent)] px-6 py-3.5 font-display text-lg font-bold text-[var(--accent-ink)] shadow-[0_3px_12px_rgba(122,92,56,0.28)] transition-transform active:translate-y-1 active:shadow-none disabled:opacity-60">
        {save.isPending ? "Guardando…" : profile ? "Guardar cambios" : "Crear su perfil"}
      </button>
    </form>
  );
}

/* ---------- Perfil público (lo que abre el QR) ---------- */

function PublicProfile({ profile, onEdit }: { profile: Profile; onEdit: () => void }) {
  const queryClient = useQueryClient();
  const [photoError, setPhotoError] = useState<string | null>(null);
  const setPhoto = useMutation({
    mutationFn: async (file: File) => {
      const { dataBase64, mimeType } = await fileToBase64(file);
      return await api.setPetPhoto({ dataBase64, mimeType });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
    onError: (e) => setPhotoError(e instanceof Error ? e.message : "No se pudo subir la foto."),
  });

  const onPhotoFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) { setPhotoError(null); setPhoto.mutate(file); }
  };

  const age = ageText(profile.birth_date);
  const speciesLabel = profile.species === "perro" ? "Perro" : profile.species === "gato" ? "Gato" : "Mascota";

  return (
    <div className="space-y-4">
      <p className="flex items-center gap-2 text-sm font-bold text-[var(--dim)]">
        <QrIcon className="h-4 w-4" /> Así lo ve quien escanea el QR del dije:
      </p>

      <Card className="pop-in overflow-hidden p-0">
        <div className="relative">
          {profile.photo_url ? (
            <img src={profile.photo_url} alt={`Foto de ${profile.name}`} className="aspect-[4/3] w-full object-cover" />
          ) : (
            <img src={heroPhoto} alt="" className="aspect-[4/3] w-full object-cover" />
          )}
          <span className="absolute right-3 top-3 -rotate-6 rounded-full bg-[var(--sun)] px-3 py-1 font-display text-sm font-bold text-[#4a3200] shadow">
            Hola, soy yo
          </span>
        </div>
        <div className="space-y-3 p-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 className="font-display text-4xl font-extrabold leading-none text-[var(--text)]">{profile.name}</h2>
            <span className="text-[var(--teal)]"><PawIcon className="h-8 w-8" /></span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip>{speciesLabel}</Chip>
            {profile.breed && <Chip color="#F4E8CF">{profile.breed}</Chip>}
            {age && <Chip color="#E4E7D6">{age}</Chip>}
            {profile.sex && <Chip color="#EFE7DA">{profile.sex}</Chip>}
            {profile.weight_kg != null && <Chip color="#F6E2D4">{profile.weight_kg} kg</Chip>}
          </div>
          {profile.about && <p className="text-base text-[var(--text)]">{profile.about}</p>}

          {profile.lost_message && (
            <div className="rounded-2xl border-2 border-dashed border-[var(--sun)] bg-[#FAF2DC] p-3 dark:bg-[#3d3413]">
              <p className="font-display text-base font-bold text-[var(--text)]">¿Me has encontrado?</p>
              <p className="text-sm text-[var(--text)]">{profile.lost_message}</p>
            </div>
          )}
          {profile.allergies && (
            <p className="rounded-2xl bg-[#F6E2D4] px-3 py-2 text-sm font-bold text-[#a3271e] dark:bg-[#4a2320] dark:text-[#ffb4ab]">
              Ojo, alergias: {profile.allergies}
            </p>
          )}

          {profile.contact_phone ? (
            <a href={`tel:${profile.contact_phone.replace(/\s/g, "")}`}
              className="flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3.5 font-display text-lg font-bold text-[var(--accent-ink)] shadow-[0_3px_12px_rgba(122,92,56,0.28)] transition-transform active:translate-y-1 active:shadow-none">
              <PhoneIcon /> Llamar a {profile.owner_name ?? "su familia"}
            </a>
          ) : (
            <p className="rounded-2xl bg-[var(--surface-soft)] px-3 py-2 text-sm font-bold text-[var(--dim)]">
              Añade un teléfono de contacto en «Editar perfil» para que quien lo encuentre pueda llamarte.
            </p>
          )}
          {profile.vet_name && (
            <p className="flex items-center gap-2 text-sm text-[var(--dim)]">
              <HeartIcon className="h-4 w-4" /> Veterinario: {profile.vet_name}
              {profile.vet_phone && (
                <a className="font-bold text-[var(--teal)] underline" href={`tel:${profile.vet_phone.replace(/\s/g, "")}`}>{profile.vet_phone}</a>
              )}
            </p>
          )}
        </div>
      </Card>

      <Card>
        <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[var(--text)]">
          <span className="text-[var(--teal)]"><PinIcon /></span> ¿Dónde está ahora?
        </h3>
        {profile.tracker_network === "find_my" && (
          <div className="mt-2 space-y-3">
            <p className="text-sm text-[var(--text)]">Su dije está enlazado con <strong>Apple Find My</strong>. Su ubicación se ve en la app Encontrar de Apple.</p>
            <div className="flex flex-wrap gap-2">
              <a href="https://www.icloud.com/find" target="_blank" rel="noreferrer" className="rounded-full bg-[var(--teal)] px-5 py-2.5 font-display font-bold text-white shadow-[0_3px_10px_rgba(122,92,56,0.22)] transition-transform active:translate-y-0.5">Abrir Find My</a>
              <a href="https://support.apple.com/es-es/find-my" target="_blank" rel="noreferrer" className="rounded-full border-2 border-[var(--border)] px-5 py-2.5 font-display font-bold text-[var(--text)]">Ayuda de Apple</a>
            </div>
          </div>
        )}
        {profile.tracker_network === "find_hub" && (
          <div className="mt-2 space-y-3">
            <p className="text-sm text-[var(--text)]">Su dije está enlazado con <strong>Google Find Hub</strong>. Su ubicación se ve en la app Localizador de Google.</p>
            <div className="flex flex-wrap gap-2">
              <a href="https://www.google.com/android/find" target="_blank" rel="noreferrer" className="rounded-full bg-[var(--teal)] px-5 py-2.5 font-display font-bold text-white shadow-[0_3px_10px_rgba(122,92,56,0.22)] transition-transform active:translate-y-0.5">Abrir Find Hub</a>
              <a href="https://support.google.com/android/answer/6160491?hl=es" target="_blank" rel="noreferrer" className="rounded-full border-2 border-[var(--border)] px-5 py-2.5 font-display font-bold text-[var(--text)]">Ayuda de Google</a>
            </div>
          </div>
        )}
        {profile.tracker_network === "none" && (
          <p className="mt-2 text-sm text-[var(--text)]">
            Todavía no has enlazado el localizador del dije. Cuando lo configures, funcionará con Apple Find My o con Google Find Hub (una sola red, la que elijas) y desde aquí podrás saltar directo a ver dónde está.
          </p>
        )}
      </Card>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onEdit}
          className="rounded-full bg-[var(--grape)] px-5 py-2.5 font-display font-bold text-white shadow-[0_3px_10px_rgba(122,92,56,0.22)] transition-transform active:translate-y-0.5">
          Editar perfil
        </button>
        <label className="cursor-pointer rounded-full border-2 border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 font-display font-bold text-[var(--text)] transition-transform active:scale-95">
          <span className="flex items-center gap-2"><CameraIcon className="h-4 w-4" /> {profile.photo_url ? "Cambiar su foto" : "Ponle su foto"}</span>
          <input type="file" accept="image/*" className="hidden" aria-label="Subir foto de la mascota" onChange={onPhotoFile} />
        </label>
      </div>
      {setPhoto.isPending && <p className="text-sm font-bold text-[var(--dim)]">Subiendo su mejor pose…</p>}
      <ErrorNote message={photoError} />
    </div>
  );
}

/* ---------- Panel del dueño: resumen, vitalidad y alimentación ---------- */

function Panel({ state, goTab }: { state: State; goTab: (t: Tab) => void }) {
  const profile = state.profile;
  if (!profile) return null;
  const totalM = state.walks.reduce((acc, w) => acc + w.distance_m, 0);
  const feedingsToday = state.feeding_logs.filter((f) => isToday(f.fed_at));
  const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
  const recentVitality = state.vitality_logs.filter((v) => new Date(v.logged_at).getTime() >= weekAgo);
  const avgEnergy = recentVitality.length
    ? recentVitality.reduce((a, v) => a + v.energy, 0) / recentVitality.length
    : null;
  const today = todayKey();
  const nextHealth = state.health_events
    .filter((h) => h.next_date && h.next_date >= today)
    .sort((a, b) => (a.next_date ?? "").localeCompare(b.next_date ?? ""))[0];

  return (
    <div className="space-y-4">
      <h2 className="font-display text-3xl font-extrabold text-[var(--text)]">
        ¿Cómo está {profile.name} hoy?
      </h2>

      <div className="grid grid-cols-3 gap-3">
        <button type="button" onClick={() => goTab("paseos")} className="rounded-[var(--radius)] border-2 border-[#EDDCC8] bg-[#FAF1E3] p-3 text-left shadow-[0_2px_12px_rgba(122,92,56,0.10)] transition-transform active:scale-95 dark:bg-[#3a2320] dark:border-[#5a3530]">
          <span className="text-[var(--accent)]"><ActivityIcon /></span>
          <p className="mt-1 font-display text-xl font-extrabold leading-tight text-[var(--text)]">{fmtKm(totalM)}</p>
          <p className="text-xs font-bold text-[var(--dim)]">{state.walks.length} paseos</p>
        </button>
        <div className="rounded-[var(--radius)] border-2 border-[#F0E2C4] bg-[#FAF3E0] p-3 shadow-[0_2px_12px_rgba(122,92,56,0.10)] dark:bg-[#3d3413] dark:border-[#5c4d1d]">
          <span className="text-[#B07E2B]"><BowlIcon /></span>
          <p className="mt-1 font-display text-xl font-extrabold leading-tight text-[var(--text)]">{feedingsToday.length}{profile.feedings_per_day ? `/${profile.feedings_per_day}` : ""}</p>
          <p className="text-xs font-bold text-[var(--dim)]">comidas hoy</p>
        </div>
        <div className="rounded-[var(--radius)] border-2 border-[#DCE0CE] bg-[#F1F2E8] p-3 shadow-[0_2px_12px_rgba(122,92,56,0.10)] dark:bg-[#173331] dark:border-[#265653]">
          <span className="text-[var(--teal)]"><HeartIcon /></span>
          <p className="mt-1 font-display text-xl font-extrabold leading-tight text-[var(--text)]">
            {avgEnergy != null ? `${avgEnergy.toFixed(1).replace(".", ",")}/5` : "—"}
          </p>
          <p className="text-xs font-bold text-[var(--dim)]">energía (7 días)</p>
        </div>
      </div>

      {nextHealth && (
        <button type="button" onClick={() => goTab("salud")} className="block w-full rounded-[var(--radius)] border-2 border-dashed border-[var(--sun)] bg-[#FAF2DC] p-4 text-left transition-transform active:scale-[0.98] dark:bg-[#3d3413]">
          <p className="font-display text-base font-bold text-[var(--text)]">Próxima cita de salud</p>
          <p className="text-sm text-[var(--text)]">{nextHealth.title} — {nextHealth.next_date ? fmtDay(nextHealth.next_date) : ""}</p>
        </button>
      )}

      <VitalityCard logs={state.vitality_logs} />
      <FeedingCard profile={profile} logs={state.feeding_logs} />

      {state.photos.length > 0 && (
        <Card>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-[var(--text)]">Sus últimas poses</h3>
            <button type="button" onClick={() => goTab("fotos")} className="font-display text-sm font-bold text-[var(--teal)]">Ver álbum</button>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {state.photos.slice(0, 4).map((p) => (
              <img key={p.id} src={p.url} alt={p.caption ?? `Foto de ${profile.name}`} className="aspect-square w-full rounded-2xl object-cover" />
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

function VitalityCard({ logs }: { logs: Vitality[] }) {
  const queryClient = useQueryClient();
  const [energy, setEnergy] = useState(4);
  const [appetite, setAppetite] = useState(4);
  const [mood, setMood] = useState("");
  const [weight, setWeight] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  const add = useMutation({
    mutationFn: async () =>
      await api.addVitality({
        energy,
        appetite,
        mood: mood.trim() || undefined,
        weight_kg: weight ? Number(weight.replace(",", ".")) : undefined,
        note: note.trim() || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["state"] });
      setMood(""); setWeight(""); setNote("");
      setJustSaved(true);
      window.setTimeout(() => setJustSaved(false), 2500);
    },
    onError: (e) => setError(e instanceof Error ? e.message : "No se pudo guardar."),
  });
  const del = useMutation({
    mutationFn: async (id: number) => await api.deleteVitality({ id }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
    onError: (e) => setError(e instanceof Error ? e.message : "No se pudo borrar."),
  });

  return (
    <Card>
      <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[var(--text)]">
        <span className="text-[var(--accent)]"><HeartIcon /></span> ¿Cómo está hoy?
      </h3>
      <div className="mt-3 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
        <PawRating label="Energía" value={energy} onChange={setEnergy} color="var(--accent)" />
        <PawRating label="Apetito" value={appetite} onChange={setAppetite} color="var(--sun)" />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Field label="Ánimo">
          <input {...FIELDS.addVitality.mood} className={inputCls} value={mood} onChange={(e) => setMood(e.target.value)} placeholder="Juguetón, mimoso…" />
        </Field>
        <Field label="Peso hoy (kg)">
          <input {...FIELDS.addVitality.weight_kg} className={inputCls} value={weight} onChange={(e) => setWeight(e.target.value)} inputMode="decimal" placeholder="Opcional" />
        </Field>
      </div>
      <div className="mt-3">
        <Field label="Nota">
          <input {...FIELDS.addVitality.note} className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Durmió genial, estrenó parque…" />
        </Field>
      </div>
      <ErrorNote message={error} />
      <button type="button" disabled={add.isPending} onClick={() => { setError(null); add.mutate(); }}
        className={`mt-3 w-full rounded-full px-5 py-3 font-display text-base font-bold text-white shadow-[0_3px_10px_rgba(122,92,56,0.22)] transition-all active:translate-y-0.5 ${justSaved ? "bg-[var(--teal)]" : "bg-[var(--accent)] text-[var(--accent-ink)]"}`}>
        {add.isPending ? "Guardando…" : justSaved ? "Anotado. A seguir disfrutando" : "Registrar cómo está"}
      </button>

      {logs.length > 0 && (
        <ul className="mt-4 space-y-2">
          {logs.slice(0, 5).map((v) => (
            <li key={v.id} className="flex items-start justify-between gap-2 rounded-2xl bg-[var(--surface-soft)] px-3 py-2">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[var(--dim)]">{fmtDateTime(v.logged_at)}{v.mood ? ` · ${v.mood}` : ""}{v.weight_kg != null ? ` · ${v.weight_kg} kg` : ""}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--text)]">
                  <span className="flex items-center gap-1">Energía <PawDisplay value={v.energy} color="var(--accent)" /></span>
                  <span className="flex items-center gap-1">Apetito <PawDisplay value={v.appetite} color="var(--sun)" /></span>
                </p>
                {v.note && <p className="text-sm text-[var(--dim)]">{v.note}</p>}
              </div>
              <DeleteButton label={`Borrar registro de vitalidad del ${fmtDateTime(v.logged_at)}`} pending={del.isPending} onDelete={() => del.mutate(v.id)} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function FeedingCard({ profile, logs }: { profile: Profile; logs: Feeding[] }) {
  const queryClient = useQueryClient();
  const [food, setFood] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);

  const add = useMutation({
    mutationFn: async (vars: { food?: string; amount?: string }) =>
      await api.addFeeding({ fed_at_ms: Date.now(), food: vars.food, amount: vars.amount }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["state"] });
      setFood(""); setAmount("");
    },
    onError: (e) => setError(e instanceof Error ? e.message : "No se pudo registrar la comida."),
  });
  const del = useMutation({
    mutationFn: async (id: number) => await api.deleteFeeding({ id }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
    onError: (e) => setError(e instanceof Error ? e.message : "No se pudo borrar."),
  });

  return (
    <Card>
      <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[var(--text)]">
        <span className="text-[#B07E2B]"><BowlIcon /></span> Hora de comer
      </h3>
      {(profile.food_name || profile.food_amount || profile.feeding_notes) && (
        <p className="mt-1 text-sm text-[var(--dim)]">
          Su plan: {[profile.food_name, profile.food_amount, profile.feedings_per_day ? `${profile.feedings_per_day} veces al día` : null].filter(Boolean).join(" · ")}
          {profile.feeding_notes ? ` — ${profile.feeding_notes}` : ""}
        </p>
      )}
      <button type="button" disabled={add.isPending}
        onClick={() => { setError(null); add.mutate({ food: profile.food_name ?? undefined, amount: profile.food_amount ?? undefined }); }}
        className="mt-3 w-full rounded-full bg-[var(--sun)] px-5 py-3 font-display text-base font-bold text-[#4a3200] shadow-[0_3px_10px_rgba(122,92,56,0.22)] transition-transform active:translate-y-0.5 disabled:opacity-60">
        Registrar la comida de ahora
      </button>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Field label="Otra comida">
          <input {...FIELDS.addFeeding.food} className={inputCls} value={food} onChange={(e) => setFood(e.target.value)} placeholder="Premio, lata…" />
        </Field>
        <Field label="Cantidad">
          <input {...FIELDS.addFeeding.amount} className={inputCls} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="100 g" />
        </Field>
      </div>
      <button type="button" disabled={add.isPending || (!food.trim() && !amount.trim())}
        onClick={() => { setError(null); add.mutate({ food: food.trim() || undefined, amount: amount.trim() || undefined }); }}
        className="mt-2 w-full rounded-full border-2 border-[var(--border)] px-5 py-2.5 font-display font-bold text-[var(--text)] transition-transform active:scale-95 disabled:opacity-50">
        Registrar esta comida
      </button>
      <ErrorNote message={error} />
      {logs.length > 0 && (
        <ul className="mt-4 space-y-2">
          {logs.slice(0, 6).map((f) => (
            <li key={f.id} className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--surface-soft)] px-3 py-2">
              <p className="min-w-0 text-sm text-[var(--text)]">
                <span className="font-bold">{fmtDateTime(f.fed_at)}</span>
                {(f.food || f.amount) && <span> · {[f.food, f.amount].filter(Boolean).join(" — ")}</span>}
                {f.note && <span className="text-[var(--dim)]"> · {f.note}</span>}
              </p>
              <DeleteButton label={`Borrar comida del ${fmtDateTime(f.fed_at)}`} pending={del.isPending} onDelete={() => del.mutate(f.id)} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/* ---------- Paseos ---------- */

function Walks({ walks, petName }: { walks: Walk[]; petName: string }) {
  const queryClient = useQueryClient();
  const [recording, setRecording] = useState(false);
  const [distanceM, setDistanceM] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [geoError, setGeoError] = useState<string | null>(null);
  const watchRef = useRef<number | null>(null);
  const lastPosRef = useRef<{ lat: number; lon: number } | null>(null);
  const startRef = useRef(0);
  const distanceRef = useRef(0);

  const [mDate, setMDate] = useState(todayKey());
  const [mKm, setMKm] = useState("");
  const [mMin, setMMin] = useState("");
  const [mNote, setMNote] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const record = useMutation({
    mutationFn: async (vars: { started_at_ms: number; ended_at_ms?: number; distance_m: number; duration_sec: number; source: "gps" | "manual"; note?: string }) =>
      await api.recordWalk(vars),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
    onError: (e) => setFormError(e instanceof Error ? e.message : "No se pudo guardar el paseo."),
  });
  const del = useMutation({
    mutationFn: async (id: number) => await api.deleteWalk({ id }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
    onError: (e) => setFormError(e instanceof Error ? e.message : "No se pudo borrar el paseo."),
  });

  useEffect(() => {
    if (!recording) return;
    const t = window.setInterval(() => setElapsed(Math.floor((Date.now() - startRef.current) / 1000)), 500);
    return () => window.clearInterval(t);
  }, [recording]);

  useEffect(() => () => {
    if (watchRef.current != null) navigator.geolocation?.clearWatch(watchRef.current);
  }, []);

  const startWalk = () => {
    setGeoError(null);
    if (!("geolocation" in navigator)) {
      setGeoError("Este dispositivo no tiene GPS disponible. Puedes añadir el paseo a mano aquí abajo.");
      return;
    }
    distanceRef.current = 0;
    lastPosRef.current = null;
    startRef.current = Date.now();
    setDistanceM(0);
    setElapsed(0);
    setRecording(true);
    watchRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        if (pos.coords.accuracy > 40) return;
        const cur = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        const last = lastPosRef.current;
        if (last) {
          const seg = haversineM(last, cur);
          if (seg >= 2 && seg < 500) {
            distanceRef.current += seg;
            setDistanceM(distanceRef.current);
          }
        }
        lastPosRef.current = cur;
      },
      () => {
        setGeoError("No hemos podido usar tu ubicación. Revisa los permisos de ubicación y vuelve a intentarlo, o añade el paseo a mano.");
        stopWatch();
        setRecording(false);
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 15000 },
    );
  };

  const stopWatch = () => {
    if (watchRef.current != null) {
      navigator.geolocation.clearWatch(watchRef.current);
      watchRef.current = null;
    }
  };

  const stopWalk = () => {
    stopWatch();
    setRecording(false);
    const dur = Math.floor((Date.now() - startRef.current) / 1000);
    if (dur >= 10 || distanceRef.current >= 20) {
      record.mutate({
        started_at_ms: startRef.current,
        ended_at_ms: Date.now(),
        distance_m: Math.round(distanceRef.current),
        duration_sec: dur,
        source: "gps",
      });
    }
  };

  const addManual = () => {
    const km = Number(mKm.replace(",", "."));
    const min = Number(mMin);
    if (!mKm.trim() || Number.isNaN(km) || km <= 0) { setFormError("Escribe la distancia del paseo en km para poder guardarlo."); return; }
    if (!mMin.trim() || Number.isNaN(min) || min <= 0) { setFormError("Escribe cuántos minutos duró el paseo."); return; }
    const start = new Date(`${mDate}T12:00:00`).getTime();
    setFormError(null);
    record.mutate(
      { started_at_ms: start, ended_at_ms: start + min * 60_000, distance_m: Math.round(km * 1000), duration_sec: Math.round(min * 60), source: "manual", note: mNote.trim() || undefined },
      { onSuccess: () => { setMKm(""); setMMin(""); setMNote(""); } },
    );
  };

  const totalM = walks.reduce((a, w) => a + w.distance_m, 0);
  const totalSec = walks.reduce((a, w) => a + w.duration_sec, 0);

  return (
    <div className="space-y-4">
      <h2 className="font-display text-3xl font-extrabold text-[var(--text)]">Los paseos de {petName}</h2>

      <Card className="text-center">
        {recording ? (
          <div className="pop-in space-y-3 py-2">
            <p className="flex items-center justify-center gap-2 font-display text-lg font-bold text-[var(--accent)]">
              <span className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-[var(--accent)]" />
              </span>
              Paseo en marcha, a disfrutar
            </p>
            <p className="font-display text-5xl font-extrabold text-[var(--text)]">{fmtKm(distanceM)}</p>
            <p className="flex items-center justify-center gap-2 text-base font-bold text-[var(--dim)]"><ClockIcon className="h-4 w-4" /> {fmtDuration(elapsed)}</p>
            <p className="text-sm text-[var(--dim)]">El GPS de tu móvil va midiendo el recorrido. El dije no mide distancias: él solo ayuda a encontrar a {petName} si se pierde.</p>
            <button type="button" onClick={stopWalk}
              className="mx-auto flex items-center gap-2 rounded-full bg-[var(--accent)] px-8 py-3.5 font-display text-lg font-bold text-[var(--accent-ink)] shadow-[0_3px_12px_rgba(122,92,56,0.28)] transition-transform active:translate-y-1 active:shadow-none">
              <StopIcon /> Terminar paseo
            </button>
          </div>
        ) : (
          <div className="space-y-3 py-2">
            <span className="inline-block text-[var(--teal)]"><PawIcon className="h-12 w-12" /></span>
            <p className="text-base text-[var(--text)]">Pulsa el botón, sal a la calle y la app medirá el recorrido y la distancia con el GPS de tu móvil.</p>
            <button type="button" onClick={startWalk}
              className="mx-auto flex items-center gap-2 rounded-full bg-[var(--teal)] px-8 py-3.5 font-display text-lg font-bold text-white shadow-[0_3px_12px_rgba(122,92,56,0.28)] transition-transform active:translate-y-1 active:shadow-none">
              <PlayIcon /> Empezar el paseo
            </button>
          </div>
        )}
        <ErrorNote message={geoError} />
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-[var(--radius)] border-2 border-[#DCE0CE] bg-[#F1F2E8] p-4 text-center shadow-[0_2px_12px_rgba(122,92,56,0.10)] dark:bg-[#173331] dark:border-[#265653]">
          <p className="font-display text-2xl font-extrabold text-[var(--text)]">{fmtKm(totalM)}</p>
          <p className="text-xs font-bold text-[var(--dim)]">distancia total</p>
        </div>
        <div className="rounded-[var(--radius)] border-2 border-[#EFE7DA] bg-[#FAF5EB] p-4 text-center shadow-[0_2px_12px_rgba(122,92,56,0.10)] dark:bg-[#262040] dark:border-[#453a75]">
          <p className="font-display text-2xl font-extrabold text-[var(--text)]">{fmtDuration(totalSec)}</p>
          <p className="text-xs font-bold text-[var(--dim)]">tiempo de paseo</p>
        </div>
      </div>

      <Card>
        <h3 className="font-display text-lg font-bold text-[var(--text)]">¿Paseo sin GPS? Añádelo a mano</h3>
        <div className="mt-3 grid grid-cols-3 gap-3">
          <Field label="Día">
            <input type="date" aria-label="Día del paseo" className={inputCls} value={mDate} onChange={(e) => setMDate(e.target.value)} />
          </Field>
          <Field label="Distancia (km)">
            <input {...FIELDS.recordWalk.distance_m} className={inputCls} value={mKm} onChange={(e) => setMKm(e.target.value)} inputMode="decimal" placeholder="2,5" />
          </Field>
          <Field label="Minutos">
            <input {...FIELDS.recordWalk.duration_sec} className={inputCls} value={mMin} onChange={(e) => setMMin(e.target.value)} inputMode="numeric" placeholder="40" />
          </Field>
        </div>
        <div className="mt-3">
          <Field label="Nota">
            <input {...FIELDS.recordWalk.note} className={inputCls} value={mNote} onChange={(e) => setMNote(e.target.value)} placeholder="Por el río, con su amigo Toby…" />
          </Field>
        </div>
        <ErrorNote message={formError} />
        <button type="button" disabled={record.isPending} onClick={addManual}
          className="mt-3 w-full rounded-full bg-[var(--grape)] px-5 py-3 font-display font-bold text-white shadow-[0_3px_10px_rgba(122,92,56,0.22)] transition-transform active:translate-y-0.5 disabled:opacity-60">
          Guardar paseo
        </button>
      </Card>

      {walks.length > 0 && (
        <Card>
          <h3 className="mb-2 font-display text-lg font-bold text-[var(--text)]">Historial de aventuras</h3>
          <ul className="space-y-2">
            {walks.map((w) => (
              <li key={w.id} className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--surface-soft)] px-3 py-2">
                <div className="min-w-0">
                  <p className="font-display text-base font-bold text-[var(--text)]">{fmtKm(w.distance_m)} <span className="text-sm font-bold text-[var(--dim)]">· {fmtDuration(w.duration_sec)}</span></p>
                  <p className="text-xs font-bold text-[var(--dim)]">
                    {fmtDateTime(w.started_at)} · {w.source === "gps" ? "Medido con GPS" : "Añadido a mano"}{w.note ? ` · ${w.note}` : ""}
                  </p>
                </div>
                <DeleteButton label={`Borrar paseo del ${fmtDateTime(w.started_at)}`} pending={del.isPending} onDelete={() => del.mutate(w.id)} />
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

/* ---------- Salud ---------- */

const HEALTH_KINDS: Record<string, { label: string; color: string; bg: string }> = {
  vacuna: { label: "Vacuna", color: "#7D8C6F", bg: "#E4E7D6" },
  visita: { label: "Visita", color: "#A9714B", bg: "#EFE7DA" },
  peso: { label: "Peso", color: "#B07E2B", bg: "#F4E8C8" },
  desparasitacion: { label: "Desparasitación", color: "#C2703D", bg: "#F6E2D4" },
  otro: { label: "Otro", color: "#8a7461", bg: "#f3ddc4" },
};

function Health({ profile, events }: { profile: Profile; events: HealthEvent[] }) {
  const queryClient = useQueryClient();
  const [kind, setKind] = useState("vacuna");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(todayKey());
  const [nextDate, setNextDate] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  const add = useMutation({
    mutationFn: async () =>
      await api.addHealthEvent({
        kind: kind as "vacuna" | "visita" | "peso" | "desparasitacion" | "otro",
        title: title.trim(),
        date,
        next_date: nextDate || undefined,
        note: note.trim() || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["state"] });
      setTitle(""); setNextDate(""); setNote("");
    },
    onError: (e) => setError(e instanceof Error ? e.message : "No se pudo guardar."),
  });
  const del = useMutation({
    mutationFn: async (id: number) => await api.deleteHealthEvent({ id }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
    onError: (e) => setError(e instanceof Error ? e.message : "No se pudo borrar."),
  });

  const submit = () => {
    if (!title.trim()) { setError("Escribe qué pasó: «Vacuna de la rabia», «Revisión anual»…"); return; }
    setError(null);
    add.mutate();
  };

  const today = todayKey();

  return (
    <div className="space-y-4">
      <h2 className="font-display text-3xl font-extrabold text-[var(--text)]">Salud de {profile.name}</h2>

      <Card>
        <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[var(--text)]">
          <span className="text-[var(--accent)]"><HeartIcon /></span> Su equipo médico
        </h3>
        <div className="mt-2 space-y-1 text-sm text-[var(--text)]">
          <p>{profile.vet_name ? <>Veterinario: <strong>{profile.vet_name}</strong></> : "Aún no has puesto su veterinario. Está en «Editar perfil», en Su perfil."}
            {profile.vet_phone && <> · <a className="font-bold text-[var(--teal)] underline" href={`tel:${profile.vet_phone.replace(/\s/g, "")}`}>{profile.vet_phone}</a></>}
          </p>
          {profile.allergies && <p>Alergias: <strong>{profile.allergies}</strong></p>}
          {profile.conditions && <p>Condiciones / medicación: <strong>{profile.conditions}</strong></p>}
          {profile.weight_kg != null && <p>Peso de referencia: <strong>{profile.weight_kg} kg</strong></p>}
        </div>
      </Card>

      <Card>
        <h3 className="font-display text-lg font-bold text-[var(--text)]">Anotar algo de salud</h3>
        <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Tipo de evento">
          {Object.entries(HEALTH_KINDS).map(([key, k]) => (
            <button key={key} type="button" role="radio" aria-checked={kind === key} onClick={() => setKind(key)}
              className="rounded-full px-4 py-2 font-display text-sm font-bold transition-transform active:scale-95"
              style={kind === key ? { background: k.color, color: "#fff" } : { background: k.bg, color: "var(--text)" }}>
              {k.label}
            </button>
          ))}
        </div>
        <div className="mt-3 space-y-3">
          <Field label="¿Qué pasó? *">
            <input {...FIELDS.addHealthEvent.title} className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Vacuna de la rabia, revisión…" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Fecha">
              <input type="date" aria-label="Fecha del evento" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
            <Field label="Próxima vez">
              <input type="date" aria-label="Fecha de la próxima vez" className={inputCls} value={nextDate} onChange={(e) => setNextDate(e.target.value)} />
            </Field>
          </div>
          <Field label="Nota">
            <input {...FIELDS.addHealthEvent.note} className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Todo bien, un poco de sueño después…" />
          </Field>
        </div>
        <ErrorNote message={error} />
        <button type="button" disabled={add.isPending} onClick={submit}
          className="mt-3 w-full rounded-full bg-[var(--accent)] px-5 py-3 font-display font-bold text-[var(--accent-ink)] shadow-[0_3px_10px_rgba(122,92,56,0.22)] transition-transform active:translate-y-0.5 disabled:opacity-60">
          Guardar en su historial
        </button>
      </Card>

      {events.length > 0 && (
        <Card>
          <h3 className="mb-3 font-display text-lg font-bold text-[var(--text)]">Su historial</h3>
          <ul className="space-y-3">
            {events.map((h) => {
              const k = HEALTH_KINDS[h.kind] ?? HEALTH_KINDS.otro!;
              const upcoming = h.next_date != null && h.next_date >= today;
              return (
                <li key={h.id} className="flex items-start gap-3">
                  <span className="mt-1 h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: k.color }} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-[var(--text)]">{h.title}</p>
                    <p className="text-xs font-bold text-[var(--dim)]">
                      <span style={{ color: k.color }}>{k.label}</span> · {fmtDay(h.date)}
                      {h.next_date && <span className={upcoming ? "text-[var(--accent)]" : ""}> · Próxima: {fmtDay(h.next_date)}</span>}
                    </p>
                    {h.note && <p className="text-sm text-[var(--dim)]">{h.note}</p>}
                  </div>
                  <DeleteButton label={`Borrar «${h.title}»`} pending={del.isPending} onDelete={() => del.mutate(h.id)} />
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </div>
  );
}

/* ---------- Fotos ---------- */

function Photos({ photos, petName }: { photos: Photo[]; petName: string }) {
  const queryClient = useQueryClient();
  const [caption, setCaption] = useState("");
  const [error, setError] = useState<string | null>(null);

  const add = useMutation({
    mutationFn: async (file: File) => {
      const { dataBase64, mimeType } = await fileToBase64(file);
      return await api.addPhoto({ dataBase64, mimeType, caption: caption.trim() || undefined });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["state"] });
      setCaption("");
    },
    onError: (e) => setError(e instanceof Error ? e.message : "No se pudo subir la foto."),
  });
  const del = useMutation({
    mutationFn: async (id: number) => await api.deletePhoto({ id }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
    onError: (e) => setError(e instanceof Error ? e.message : "No se pudo borrar la foto."),
  });

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) { setError(null); add.mutate(file); }
  };

  return (
    <div className="space-y-4">
      <h2 className="font-display text-3xl font-extrabold text-[var(--text)]">El álbum de {petName}</h2>
      <Card>
        <div className="flex flex-col gap-3 min-[420px]:flex-row">
          <div className="flex-1">
            <Field label="Pie de foto (opcional)">
              <input {...FIELDS.addPhoto.caption} className={inputCls} value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Su primer baño, menuda cara…" />
            </Field>
          </div>
          <label className="flex cursor-pointer items-end">
            <span className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--teal)] px-6 py-3 font-display font-bold text-white shadow-[0_3px_10px_rgba(122,92,56,0.22)] transition-transform active:translate-y-0.5 min-[420px]:w-auto">
              <CameraIcon className="h-5 w-5" /> Subir una foto
            </span>
            <input type="file" accept="image/*" className="hidden" aria-label="Subir foto al álbum" onChange={onFile} />
          </label>
        </div>
        {add.isPending && <p className="mt-2 text-sm font-bold text-[var(--dim)]">Subiendo su mejor pose…</p>}
        <ErrorNote message={error} />
      </Card>

      {photos.length === 0 ? (
        <Card className="text-center">
          <img src={heroPhoto} alt="" className="mx-auto aspect-[16/10] w-full max-w-md rounded-[var(--radius)] object-cover" />
          <p className="mt-3 font-display text-lg font-bold text-[var(--text)]">Aún no hay fotos por aquí</p>
          <p className="text-sm text-[var(--dim)]">Sube la primera y empieza el álbum de sus mejores momentos.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {photos.map((p) => (
            <figure key={p.id} className="pop-in relative overflow-hidden rounded-[var(--radius)] border-2 border-[var(--border)] bg-[var(--surface)] shadow-[0_2px_14px_rgba(122,92,56,0.10)]">
              <img src={p.url} alt={p.caption ?? `Foto de ${petName}`} className="aspect-square w-full object-cover" />
              <div className="absolute right-1.5 top-1.5 rounded-full bg-[var(--surface)]/90">
                <DeleteButton label={`Borrar foto${p.caption ? ` «${p.caption}»` : ""}`} pending={del.isPending} onDelete={() => del.mutate(p.id)} />
              </div>
              {p.caption && <figcaption className="px-3 py-2 text-sm font-bold text-[var(--text)]">{p.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- App ---------- */

const TABS: { key: Tab; label: string; icon: (cls: string) => ReactNode }[] = [
  { key: "perfil", label: "Su perfil", icon: (c) => <QrIcon className={c} /> },
  { key: "panel", label: "Panel", icon: (c) => <HomeIcon className={c} /> },
  { key: "paseos", label: "Paseos", icon: (c) => <ActivityIcon className={c} /> },
  { key: "salud", label: "Salud", icon: (c) => <HeartIcon className={c} /> },
  { key: "fotos", label: "Fotos", icon: (c) => <CameraIcon className={c} /> },
];

export function App() {
  const [tab, setTab] = useState<Tab>("perfil");
  const [editing, setEditing] = useState(false);
  const state = useQuery({ queryKey: ["state"], queryFn: () => api.getState({}) });

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <main className="mx-auto w-full max-w-2xl px-4 pb-32 pt-5">
        {state.isPending && (
          <div className="py-16 text-center">
            <span className="inline-block text-[var(--accent)]"><PawIcon className="h-12 w-12 animate-pulse motion-reduce:animate-none" /></span>
            <p className="mt-3 font-display text-lg font-bold text-[var(--dim)]">Olfateando tus datos…</p>
          </div>
        )}
        {state.error && (
          <Card className="mt-8 text-center">
            <p className="font-display text-lg font-bold">Vaya, algo se ha torcido al cargar.</p>
            <p className="mt-1 text-sm text-[var(--dim)]">Revisa tu conexión y vuelve a intentarlo.</p>
            <button type="button" onClick={() => state.refetch()}
              className="mt-3 rounded-full bg-[var(--accent)] px-6 py-2.5 font-display font-bold text-[var(--accent-ink)]">
              Reintentar
            </button>
          </Card>
        )}
        {state.data && !state.data.profile && (
          <div className="space-y-5">
            <img src={heroPhoto} alt="Cachorro cocker caramelo y crema de cara completa sobre una manta de punto con luz cálida, con su dije HUELLIA grande y nítido en el centro del pecho: el disco redondo con su foto bajo la cúpula de resina, abrazado por la cuna de Arc de cromo pulido en forma de S, con el gancho alto arriba, la banda por la derecha y por abajo y la punta ondulada abajo a la izquierda" className="w-full rounded-[2rem] border-2 border-[var(--border)] object-cover shadow-[0_2px_14px_rgba(122,92,56,0.12)]" />
            <div className="text-center">
              <h1 className="font-display text-4xl font-extrabold leading-tight">Bienvenidos a HUELLIA</h1>
              <p className="mx-auto mt-2 max-w-md text-base text-[var(--dim)]">
                Crea el perfil de tu mascota: quien escanee el QR de su dije verá su ficha y podrá llamarte, y tú llevarás aquí sus paseos, su salud, sus comidas y sus fotos.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Chip color="#F6E2D4">Perfil público del QR</Chip>
              <Chip color="#E4E7D6">Paseos con GPS del móvil</Chip>
              <Chip color="#F4E8C8">Salud y vacunas</Chip>
              <Chip color="#EFE7DA">Comidas y vitalidad</Chip>
            </div>
            <Card>
              <ProfileForm profile={null} onDone={() => state.refetch()} />
            </Card>
          </div>
        )}
        {state.data?.profile && editing && (
          <div className="space-y-4">
            <h2 className="font-display text-3xl font-extrabold">Editar el perfil de {state.data.profile.name}</h2>
            <Card>
              <ProfileForm profile={state.data.profile} onDone={() => setEditing(false)} />
            </Card>
            <button type="button" onClick={() => setEditing(false)}
              className="w-full rounded-full border-2 border-[var(--border)] bg-[var(--surface)] px-5 py-3 font-display font-bold text-[var(--text)]">
              Volver sin cambiar nada más
            </button>
          </div>
        )}
        {state.data?.profile && !editing && (
          <>
            {tab === "perfil" && <PublicProfile profile={state.data.profile} onEdit={() => setEditing(true)} />}
            {tab === "panel" && <Panel state={state.data} goTab={setTab} />}
            {tab === "paseos" && <Walks walks={state.data.walks} petName={state.data.profile.name} />}
            {tab === "salud" && <Health profile={state.data.profile} events={state.data.health_events} />}
            {tab === "fotos" && <Photos photos={state.data.photos} petName={state.data.profile.name} />}
          </>
        )}
      </main>

      {state.data?.profile && !editing && (
        <nav aria-label="Secciones de la app" className="fixed inset-x-0 bottom-0 z-10 border-t-2 border-[var(--border)] bg-[var(--surface)] pb-safe">
          <div className="mx-auto grid max-w-2xl grid-cols-5">
            {TABS.map((t) => {
              const active = tab === t.key;
              return (
                <button key={t.key} type="button" onClick={() => setTab(t.key)} aria-current={active ? "page" : undefined}
                  className="flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-extrabold transition-transform active:scale-90"
                  style={{ color: active ? "var(--accent)" : "var(--dim)" }}>
                  <span className={active ? "inline-flex rounded-full bg-[#F6E2D4] p-1.5 dark:bg-[#4a2320]" : "inline-flex p-1.5"}>
                    {t.icon("w-5 h-5")}
                  </span>
                  {t.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
