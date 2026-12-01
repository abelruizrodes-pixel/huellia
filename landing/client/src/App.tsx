import { useState, type ChangeEvent, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { SafeAreaTopScrim, fileToBase64 } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api } from "./api";

import heroImg from "./assets/hero-corso.webp";
import huelliaMark from "./assets/huellia-mark.svg";
import frontalImg from "./assets/dije-frontal.webp";
import qrImg from "./assets/dije-qr.webp";
import packagingImg from "./assets/packaging.webp";
import pequenoImg from "./assets/perro-pequeno.webp";
import medianoImg from "./assets/perro-mediano.webp";
import gatoImg from "./assets/gato.webp";

const FIELDS = actionFields<typeof Actions>();
const PRICE = 59;

const fmt = (cents: number) =>
  `${(cents / 100).toLocaleString("es-ES", { maximumFractionDigits: 0 })} €`;

type PetType = "perro" | "gato";
type Network = "apple" | "google";

const inputCls =
  "w-full rounded-lg border border-[var(--border-on-light)] bg-white px-3.5 py-2.5 text-base text-[var(--text-on-light)] placeholder:text-[#a39a8a] focus:border-[var(--gold)] focus:outline-none focus:ring-2 focus:ring-[#a98c5f33]";
const labelCls =
  "block text-sm font-semibold text-[var(--text-on-light)] mb-1.5";
const errorCls = "mt-1.5 text-sm font-medium text-[#b3352b]";

function scrollToOrder() {
  document
    .getElementById("pedido")
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function App() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="#141311" />

      {/* ---------- HERO ---------- */}
      <header className="relative">
        <div className="pt-safe absolute inset-x-0 top-0 z-10">
          <div className="flex items-center gap-3 px-5 pt-4 sm:px-8">
            <img src={huelliaMark} alt="" className="h-11 w-11" />
            <span className="font-display text-2xl font-semibold tracking-[0.34em] text-[var(--text)]">
              HUELLIA
            </span>
          </div>
        </div>
        <img
          src={heroImg}
          alt="Cane Corso negro de ojos claros con el dije localizador de 32 mm colgando del collar: su foto bajo la cúpula de resina, abrazado por el arco abierto de metal plateado en forma de coma"
          className="h-[92svh] min-h-[540px] w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141311] via-[#14131159] to-transparent" />
        <div className="absolute inset-x-0 bottom-0 px-5 pb-8 sm:px-8">
          <div className="mx-auto max-w-3xl">
            <p className="text-sm font-bold tracking-[0.22em] text-[var(--accent)] uppercase">
              Dije localizador personalizado
            </p>
            <h1 className="font-display mt-3 text-4xl leading-[1.08] font-semibold sm:text-5xl">
              Su foto en el dije.
              <br />
              Su ubicación en tu móvil.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#e8e2d6] sm:text-lg">
              Un dije de acabado joyero con la foto de tu mascota sellada bajo
              resina, localizador compatible con Apple Find My y Google Find
              Hub, y su perfil completo tras un QR grabado a láser. Pequeño de
              verdad: 32 mm de diámetro, el tamaño de un AirTag.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <div>
                <span className="font-display text-5xl font-semibold text-[var(--gold-bright)]">
                  59 €
                </span>
                <span className="ml-2 text-sm text-[#cfc7b8]">
                  precio final · envío aparte según destino
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={scrollToOrder}
              className="mt-6 min-h-12 w-full rounded-full bg-[var(--gold)] px-8 text-base font-bold text-[#141311] transition hover:bg-[var(--gold-bright)] sm:w-auto"
            >
              Hacer mi pedido
            </button>
          </div>
        </div>
      </header>

      {/* ---------- EL DIJE, DE CERCA ---------- */}
      <section className="px-5 py-14 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">
            Dos caras, un solo dije
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--dim)]">
            El disco mide 32 mm de diámetro — el tamaño exacto de un AirTag
            (31,9 mm) — y va abrazado por un arco abierto de metal plateado
            pulido en forma de coma que lo sujeta solo por parte del borde y
            deja ambas caras y el resto del canto a la vista. Cuelga del collar como una joya pequeña, no como un aparato
            escondido: incluso en un chihuahua o un yorkshire miniatura se ve
            como lo que es, una medalla pequeña y proporcionada.
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <figure>
              <img
                src={frontalImg}
                alt="Cara delantera del dije de 32 mm sostenido entre dos dedos: la foto del Cane Corso sellada bajo la cúpula de resina transparente, con el disco abrazado por el arco abierto de metal plateado en forma de coma"
                className="aspect-[4/3] w-full rounded-[var(--radius)] object-cover"
              />
              <figcaption className="mt-3 text-base">
                <strong className="font-semibold">Delante, su foto.</strong>{" "}
                <span className="text-[var(--dim)]">
                  Impresa y sellada con una cúpula de resina transparente que
                  la protege del agua, el sol y los arañazos.
                </span>
              </figcaption>
            </figure>
            <figure>
              <img
                src={qrImg}
                alt="Cara trasera del dije de 32 mm sostenido entre dos dedos: código QR grabado a láser sobre el disco blanco, abrazado por el arco abierto de metal plateado en forma de coma"
                className="aspect-[4/3] w-full rounded-[var(--radius)] object-cover"
              />
              <figcaption className="mt-3 text-base">
                <strong className="font-semibold">Detrás, su QR.</strong>{" "}
                <span className="text-[var(--dim)]">
                  Grabado a láser, único para tu mascota. Quien lo encuentre
                  escanea el código y llega a su perfil: contacto, dirección y
                  álbum de fotos.
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* ---------- PARA TODAS LAS TALLAS ---------- */}
      <section className="bg-[var(--surface)] px-5 py-14 text-[var(--text-on-light)] sm:px-8">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">
            Talla única: 32 mm para todos
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--dim-on-light)]">
            No hay tallas que elegir: el dije es uno solo, de 32 mm — el tamaño
            de un AirTag —, para el perro más pequeño, para el más grande y
            también para gatos. Por eso su tamaño relativo cambia con cada
            animal, exactamente como en las fotos: frente al chihuahua ocupa
            cerca de un tercio de su cabeza; en un perro mediano, una quinta
            parte; y en un gato, una cuarta parte. Siempre los mismos 32 mm,
            proporcionados a cada animal.
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            <figure>
              <img
                src={pequenoImg}
                alt="Chihuahua con el dije localizador de 32 mm con su foto colgando de un collar fino negro: una medalla pequeña, proporcionada a su tamaño"
                className="aspect-[3/4] w-full rounded-[var(--radius)] object-cover"
              />
              <figcaption className="mt-3">
                <strong className="font-semibold">Perros pequeños</strong>
                <br />
                <span className="text-[var(--dim-on-light)]">
                  Chihuahuas, yorkshires y demás miniaturas: con 32 mm, el
                  dije queda como una medalla pequeña, sin abultar.
                </span>
              </figcaption>
            </figure>
            <figure>
              <img
                src={medianoImg}
                alt="Beagle tricolor con el dije localizador con su foto colgando del collar en un jardín"
                className="aspect-[3/4] w-full rounded-[var(--radius)] object-cover"
              />
              <figcaption className="mt-3">
                <strong className="font-semibold">Perros medianos</strong>
                <br />
                <span className="text-[var(--dim-on-light)]">
                  Beagles, cockers, border collies…
                </span>
              </figcaption>
            </figure>
            <figure>
              <img
                src={gatoImg}
                alt="Gato British Shorthair gris con el dije localizador con su foto colgando del collar"
                className="aspect-[3/4] w-full rounded-[var(--radius)] object-cover"
              />
              <figcaption className="mt-3">
                <strong className="font-semibold">Gatos</strong>
                <br />
                <span className="text-[var(--dim-on-light)]">
                  También para los que salen y vuelven cuando quieren.
                </span>
              </figcaption>
            </figure>
          </div>
          <p className="mt-6 text-base text-[var(--dim-on-light)]">
            ¿Y en un gigante como el Cane Corso de la portada? Esos mismos
            32 mm se ven diminutos colgando de su collar: así de pequeño es
            el dije en la realidad, sea cual sea el animal.
          </p>
        </div>
      </section>

      {/* ---------- CÓMO FUNCIONA ---------- */}
      <section className="px-5 py-14 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">
            Cómo funciona
          </h2>
          <div className="mt-8 grid gap-8 sm:grid-cols-3">
            <div>
              <p className="font-display text-4xl text-[var(--gold-bright)]">1</p>
              <h3 className="mt-2 text-lg font-bold">Haz tu pedido y sube su foto</h3>
              <p className="mt-2 leading-relaxed text-[var(--dim)]">
                Rellena tus datos, dinos cómo se llama tu mascota y sube la foto
                que quieres llevar en el dije. Sin foto no podemos fabricarlo:
                es su retrato el que va sellado en resina.
              </p>
            </div>
            <div>
              <p className="font-display text-4xl text-[var(--gold-bright)]">2</p>
              <h3 className="mt-2 text-lg font-bold">Lo fabricamos para ti</h3>
              <p className="mt-2 leading-relaxed text-[var(--dim)]">
                Sellamos su foto bajo la cúpula de resina, grabamos su QR único
                a láser en la trasera y montamos el disco de 32 mm en su arco
                abierto de metal plateado en forma de coma. Lo recibes en su caja premium de
                terciopelo con la tarjeta de activación.
              </p>
            </div>
            <div>
              <p className="font-display text-4xl text-[var(--gold-bright)]">3</p>
              <h3 className="mt-2 text-lg font-bold">Actívalo y localízalo</h3>
              <p className="mt-2 leading-relaxed text-[var(--dim)]">
                Elige tu red al configurarlo — Apple Find My o Google Find Hub —
                y verás dónde está desde la app de tu móvil, sin suscripción.
                Funciona por Bluetooth a través de la red de dispositivos
                Apple o Google: no es un GPS con señal propia en tiempo real.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- PACKAGING + PRECIO ---------- */}
      <section className="bg-[var(--bg-soft)] px-5 py-14 sm:px-8">
        <div className="mx-auto grid max-w-5xl items-center gap-8 sm:grid-cols-2">
          <img
            src={packagingImg}
            alt="Caja premium negra con interior de terciopelo: el dije con la foto de un golden retriever y, al lado, la tarjeta de activación"
            className="aspect-[4/3] w-full rounded-[var(--radius)] object-cover"
          />
          <div>
            <h2 className="font-display text-3xl font-semibold sm:text-4xl">
              Llega como una joya
            </h2>
            <ul className="mt-5 space-y-3 text-base leading-relaxed text-[#ddd5c6]">
              <li>· Dije localizador Ø 32 mm (tamaño AirTag) en su arco abierto de metal plateado en forma de coma</li>
              <li>· Su foto sellada bajo cúpula de resina</li>
              <li>· QR único grabado a láser en la trasera</li>
              <li>· Compatible con Apple Find My y Google Find Hub</li>
              <li>· Caja premium con interior de terciopelo negro</li>
              <li>· Tarjeta de activación e instrucciones</li>
              <li>· Sin suscripción mensual</li>
            </ul>
            <p className="mt-6">
              <span className="font-display text-5xl font-semibold text-[var(--gold-bright)]">
                59 €
              </span>
              <span className="ml-2 text-[var(--dim)]">precio final</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
              Envío aparte, según el país de destino: te lo confirmamos antes
              de enviar tu pedido. No pagas nada al hacer el pedido aquí; te
              contactamos para confirmar el total con el envío y la forma de
              pago.
            </p>
            <button
              type="button"
              onClick={scrollToOrder}
              className="mt-6 min-h-12 w-full rounded-full bg-[var(--gold)] px-8 text-base font-bold text-[#141311] transition hover:bg-[var(--gold-bright)] sm:w-auto"
            >
              Quiero el mío — 59 €
            </button>
          </div>
        </div>
      </section>

      {/* ---------- PEDIDO ---------- */}
      <OrderForm />

      <footer className="px-5 py-12 text-center sm:px-8">
        <img
          src={huelliaMark}
          alt="Logotipo de HUELLIA: una huella dorada dentro del aro de un dije"
          className="mx-auto h-16 w-16"
        />
        <p className="font-display mt-3 text-3xl font-semibold tracking-[0.34em]">
          HUELLIA
        </p>
        <p className="mt-4 text-sm text-[var(--dim)]">
          Dije localizador personalizado · 59 € · Envío aparte según destino ·
          Localización Bluetooth vía Apple Find My / Google Find Hub (una red
          cada vez, a elegir en la activación)
        </p>
      </footer>
    </div>
  );
}

/* ---------------- Formulario de pedido ---------------- */

function OrderForm() {
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("");
  const [petName, setPetName] = useState("");
  const [petType, setPetType] = useState<PetType>("perro");
  const [network, setNetwork] = useState<Network>("apple");
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [photo, setPhoto] = useState<
    { dataBase64: string; mimeType: string } | undefined
  >(undefined);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [placed, setPlaced] = useState<{
    orderId: number;
    totalCents: number;
  } | null>(null);

  const mutation = useMutation({
    mutationFn: async () =>
      await api.createOrder({
        customerName,
        email,
        phone,
        address,
        city,
        postalCode,
        country,
        petName,
        petType,
        network,
        quantity,
        photo,
        notes,
      }),
    onSuccess: (data) => {
      setPlaced({ orderId: data.orderId, totalCents: data.totalCents });
    },
    onError: () => {
      setFormError(
        "No se pudo registrar el pedido. Revisa los datos e inténtalo de nuevo.",
      );
    },
  });

  async function handlePhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setPhotoError("La foto debe ser JPG, PNG o WebP.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setPhotoError("La foto es demasiado grande (máximo 8 MB).");
      return;
    }
    setPhotoError("");
    const encoded = await fileToBase64(file);
    setPhoto({ dataBase64: encoded.dataBase64, mimeType: encoded.mimeType });
    setPhotoPreview(URL.createObjectURL(file));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (customerName.trim().length < 2)
      next.customerName = "Escribe tu nombre y apellidos.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      next.email = "Escribe un correo electrónico válido.";
    if (phone.trim().length < 6)
      next.phone = "Escribe tu teléfono para poder contactarte.";
    if (address.trim().length < 5)
      next.address = "Escribe tu dirección completa de envío.";
    if (city.trim().length < 2) next.city = "Escribe tu ciudad.";
    if (postalCode.trim().length < 3)
      next.postalCode = "Escribe tu código postal.";
    if (country.trim().length < 2) next.country = "Escribe tu país.";
    if (petName.trim().length < 1)
      next.petName = "Escribe el nombre de tu mascota.";
    setErrors(next);
    setFormError("");
    if (Object.keys(next).length > 0) return;
    mutation.mutate();
  }

  if (placed) {
    return (
      <section id="pedido" className="px-5 py-14 sm:px-8">
        <div className="mx-auto max-w-2xl rounded-[var(--radius)] bg-[var(--surface)] p-7 text-[var(--text-on-light)] sm:p-10">
          <h2 className="font-display text-3xl font-semibold">
            ¡Pedido recibido!
          </h2>
          <p className="mt-4 text-base leading-relaxed">
            Tu pedido <strong>n.º {placed.orderId}</strong> ha quedado
            registrado por un total de{" "}
            <strong>{fmt(placed.totalCents)}</strong> (envío aparte, según tu
            país). Te contactaremos en <strong>{email}</strong> para
            confirmar el envío y la forma de pago antes de fabricar el dije
            de {petName || "tu mascota"}.
          </p>
          <p className="mt-3 text-base leading-relaxed text-[var(--dim-on-light)]">
            Si la foto que subiste no sirve para el dije (borrosa, muy oscura…),
            te pediremos otra en ese mismo correo.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section id="pedido" className="scroll-mt-4 px-5 py-14 sm:px-8">
      <div className="mx-auto max-w-2xl">
        <h2 className="font-display text-3xl font-semibold sm:text-4xl">
          Haz tu pedido
        </h2>
        <p className="mt-3 text-base leading-relaxed text-[var(--dim)]">
          Todos los campos son obligatorios: sin tus datos no podemos fabricar
          el dije ni enviártelo. La foto es la que irá sellada en resina, así
          que elige una nítida y con su cara bien visible.
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-8 rounded-[var(--radius)] bg-[var(--surface)] p-6 sm:p-8"
        >
          <h3 className="text-lg font-bold text-[var(--text-on-light)]">
            Tu mascota
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="petName" className={labelCls}>
                Nombre de tu mascota *
              </label>
              <input
                id="petName"
                {...FIELDS.createOrder.petName}
                className={inputCls}
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
                placeholder="Ej.: Rocky"
              />
              {errors.petName && <p className={errorCls}>{errors.petName}</p>}
            </div>
            <div>
              <label htmlFor="quantity" className={labelCls}>
                Cantidad *
              </label>
              <input
                id="quantity"
                {...FIELDS.createOrder.quantity}
                className={inputCls}
                value={quantity}
                onChange={(e) =>
                  setQuantity(Math.max(1, Math.min(10, Number(e.target.value) || 1)))
                }
              />
            </div>
          </div>

          <div className="mt-4">
            <span className={labelCls}>¿Perro o gato? *</span>
            <div className="flex gap-3">
              {(
                [
                  ["perro", "Perro"],
                  ["gato", "Gato"],
                ] as [PetType, string][]
              ).map(([value, text]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={petType === value}
                  onClick={() => setPetType(value)}
                  className={`min-h-11 flex-1 rounded-lg border px-4 font-semibold ${
                    petType === value
                      ? "border-[var(--gold)] bg-[#a98c5f26] text-[var(--text-on-light)]"
                      : "border-[var(--border-on-light)] bg-white text-[var(--dim-on-light)]"
                  }`}
                >
                  {text}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[var(--dim-on-light)]">
            El dije es talla única de 32 mm para todos los animales: no hay
            talla que elegir.
          </p>

          <div className="mt-4">
            <span className={labelCls}>Red de localización *</span>
            <div className="flex gap-3">
              {(
                [
                  ["apple", "Apple Find My"],
                  ["google", "Google Find Hub"],
                ] as [Network, string][]
              ).map(([value, text]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={network === value}
                  onClick={() => setNetwork(value)}
                  className={`min-h-11 flex-1 rounded-lg border px-3 font-semibold ${
                    network === value
                      ? "border-[var(--gold)] bg-[#a98c5f26] text-[var(--text-on-light)]"
                      : "border-[var(--border-on-light)] bg-white text-[var(--dim-on-light)]"
                  }`}
                >
                  {text}
                </button>
              ))}
            </div>
            <p className="mt-2 text-sm text-[var(--dim-on-light)]">
              El dije funciona con una red cada vez; eliges la tuya al
              activarlo y esta respuesta nos dice cuál preparar.
            </p>
          </div>

          <div className="mt-5">
            <label htmlFor="photo" className={labelCls}>
              La foto de tu mascota
            </label>
            <input
              id="photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhoto}
              className="w-full rounded-lg border border-dashed border-[var(--border-on-light)] bg-white px-3.5 py-3 text-base text-[var(--text-on-light)]"
            />
            {photoError && <p className={errorCls}>{photoError}</p>}
            {photoPreview ? (
              <div className="mt-3 flex items-center gap-4">
                <img
                  src={photoPreview}
                  alt="Vista previa de la foto que llevará el dije"
                  className="h-24 w-24 rounded-full border-4 border-[var(--accent)] object-cover"
                />
                <p className="text-sm text-[var(--dim-on-light)]">
                  Así se verá, recortada en redondo, dentro de tu dije.
                </p>
              </div>
            ) : (
              <p className="mt-2 text-sm text-[var(--dim-on-light)]">
                Recomendada: sin la foto fabricaremos el dije solo con el
                localizador y el QR, y te pediremos la foto por correo antes
                de sellarlo.
              </p>
            )}
          </div>

          <h3 className="mt-8 text-lg font-bold text-[var(--text-on-light)]">
            Tus datos y el envío
          </h3>
          <div className="mt-4 grid gap-4">
            <div>
              <label htmlFor="customerName" className={labelCls}>
                Nombre y apellidos *
              </label>
              <input
                id="customerName"
                {...FIELDS.createOrder.customerName}
                className={inputCls}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                autoComplete="name"
              />
              {errors.customerName && (
                <p className={errorCls}>{errors.customerName}</p>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="email" className={labelCls}>
                  Correo electrónico *
                </label>
                <input
                  id="email"
                  {...FIELDS.createOrder.email}
                  className={inputCls}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  placeholder="tu@correo.com"
                />
                {errors.email && <p className={errorCls}>{errors.email}</p>}
              </div>
              <div>
                <label htmlFor="phone" className={labelCls}>
                  Teléfono *
                </label>
                <input
                  id="phone"
                  {...FIELDS.createOrder.phone}
                  className={inputCls}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                  placeholder="+352 …"
                />
                {errors.phone && <p className={errorCls}>{errors.phone}</p>}
              </div>
            </div>
            <div>
              <label htmlFor="address" className={labelCls}>
                Dirección (calle y número) *
              </label>
              <input
                id="address"
                {...FIELDS.createOrder.address}
                className={inputCls}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                autoComplete="street-address"
              />
              {errors.address && <p className={errorCls}>{errors.address}</p>}
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="city" className={labelCls}>
                  Ciudad *
                </label>
                <input
                  id="city"
                  {...FIELDS.createOrder.city}
                  className={inputCls}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  autoComplete="address-level2"
                />
                {errors.city && <p className={errorCls}>{errors.city}</p>}
              </div>
              <div>
                <label htmlFor="postalCode" className={labelCls}>
                  Código postal *
                </label>
                <input
                  id="postalCode"
                  {...FIELDS.createOrder.postalCode}
                  className={inputCls}
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  autoComplete="postal-code"
                />
                {errors.postalCode && (
                  <p className={errorCls}>{errors.postalCode}</p>
                )}
              </div>
              <div>
                <label htmlFor="country" className={labelCls}>
                  País *
                </label>
                <input
                  id="country"
                  {...FIELDS.createOrder.country}
                  className={inputCls}
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  autoComplete="country-name"
                />
                {errors.country && <p className={errorCls}>{errors.country}</p>}
              </div>
            </div>
            <div>
              <label htmlFor="notes" className={labelCls}>
                Notas (opcional)
              </label>
              <textarea
                id="notes"
                {...FIELDS.createOrder.notes}
                className={`${inputCls} min-h-20`}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Raza, color del collar, cualquier detalle útil…"
              />
            </div>
          </div>

          <div className="mt-6 flex items-baseline justify-between border-t border-[var(--border-on-light)] pt-5">
            <span className="text-base font-semibold text-[var(--text-on-light)]">
              Total del pedido
            </span>
            <span className="font-display text-3xl font-semibold text-[var(--text-on-light)]">
              {fmt(PRICE * 100 * quantity)}
            </span>
          </div>
          <p className="mt-1 text-right text-sm text-[var(--dim-on-light)]">
            {quantity} × {PRICE} € · envío aparte según país
          </p>

          {formError && <p className={errorCls}>{formError}</p>}

          <button
            type="submit"
            disabled={mutation.isPending}
            className="mt-5 min-h-12 w-full rounded-full bg-[var(--gold)] px-8 text-base font-bold text-[#141311] transition hover:bg-[var(--gold-bright)] disabled:opacity-60"
          >
            {mutation.isPending
              ? "Registrando tu pedido…"
              : `Confirmar pedido — ${fmt(PRICE * 100 * quantity)}`}
          </button>
          <p className="mt-3 text-center text-sm text-[var(--dim-on-light)]">
            Sin pago por adelantado: te contactamos para confirmar el envío y
            la forma de pago.
          </p>
        </form>
      </div>
    </section>
  );
}
