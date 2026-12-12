import { Clock, MapPin, Navigation } from "lucide-react";
import { siteConfig, whatsappMessages } from "@/config/site";
import { instagramLink, mapsEmbedUrl, mapsLink, whatsappLink } from "@/lib/whatsapp";
import { InstagramIcon, WhatsappIcon } from "./icons";
import { Reveal } from "./reveal";

export function Contact() {
  const a = siteConfig.address;
  const insta = instagramLink();

  return (
    <section id="contato" aria-labelledby="contato-titulo" className="relative scroll-mt-20 bg-cream py-20 sm:py-28">
      <div className="bg-paws pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="font-display text-lg font-bold text-orange-600">Venha nos visitar</p>
          <h2 id="contato-titulo" className="mt-1 font-display text-4xl font-extrabold leading-tight text-blue-900 sm:text-5xl">
            Contato e <span className="text-brand-gradient">localização</span>
          </h2>
          <p className="mt-4 text-lg text-blue-950/70">Tire dúvidas, consulte preços ou combine sua visita.</p>
        </Reveal>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.25fr]">
          <Reveal className="flex flex-col gap-4">
            <div className="rounded-[2rem] bg-white p-6 shadow-[0_14px_40px_-24px_rgba(13,31,92,0.45)] ring-1 ring-blue-900/[0.06] sm:p-8">
              <h3 className="font-display text-2xl font-extrabold text-blue-900">{siteConfig.name}</h3>

              <dl className="mt-6 space-y-5">
                <div className="flex gap-4">
                  <dt className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-orange-100 text-orange-600">
                    <MapPin className="h-6 w-6" />
                    <span className="sr-only">Endereço</span>
                  </dt>
                  <dd className="text-blue-950/80">
                    <address className="not-italic leading-relaxed">
                      <strong className="text-blue-900">{a.line1}</strong>
                      <br />
                      {a.city}, {a.stateName} — CEP {a.postalCode}
                    </address>
                  </dd>
                </div>

                <div className="flex gap-4">
                  <dt className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-green-100 text-[#1faa59]">
                    <WhatsappIcon className="h-6 w-6" />
                    <span className="sr-only">WhatsApp</span>
                  </dt>
                  <dd>
                    <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="font-display text-xl font-bold text-blue-900 underline-offset-4 hover:text-orange-600 hover:underline">
                      {siteConfig.whatsappDisplay}
                    </a>
                    <p className="text-sm text-blue-950/60">Atendimento pelo WhatsApp</p>
                  </dd>
                </div>

                {insta && (
                  <div className="flex gap-4">
                    <dt className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-pink-100 text-pink-600">
                      <InstagramIcon className="h-6 w-6" />
                      <span className="sr-only">Instagram</span>
                    </dt>
                    <dd>
                      <a href={insta} target="_blank" rel="noopener noreferrer" className="font-display text-xl font-bold text-blue-900 hover:text-orange-600">
                        @{siteConfig.instagram}
                      </a>
                    </dd>
                  </div>
                )}

                <div className="flex gap-4">
                  <dt className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-blue-100 text-blue-600">
                    <Clock className="h-6 w-6" />
                    <span className="sr-only">Horário de funcionamento</span>
                  </dt>
                  <dd className="text-blue-950/80">
                    {siteConfig.openingHours.length ? (
                      <ul className="space-y-1">
                        {siteConfig.openingHours.map((h) => (
                          <li key={h.days}>
                            <strong className="text-blue-900">{h.days}:</strong> {h.hours}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>
                        <strong className="text-blue-900">Horário de funcionamento</strong>
                        <br />
                        Consulte pelo WhatsApp antes da sua visita.
                      </p>
                    )}
                  </dd>
                </div>
              </dl>

              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <a
                  href={whatsappLink(whatsappMessages.location)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-2xl bg-[#1faa59] whitespace-nowrap px-4 py-4 font-display text-base font-bold text-white shadow-lg shadow-green-700/20 transition hover:-translate-y-0.5 hover:bg-[#178f4a] active:scale-95"
                >
                  <WhatsappIcon className="h-5 w-5" /> Chamar no WhatsApp
                </a>
                <a
                  href={mapsLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-2xl bg-blue-600 whitespace-nowrap px-4 py-4 font-display text-base font-bold text-white shadow-lg shadow-blue-700/25 transition hover:-translate-y-0.5 hover:bg-blue-700 active:scale-95"
                >
                  <Navigation className="h-5 w-5" /> Abrir no Google Maps
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="overflow-hidden rounded-[2rem] bg-white p-2 shadow-[0_14px_40px_-24px_rgba(13,31,92,0.45)] ring-1 ring-blue-900/[0.06]">
            <iframe
              title={`Mapa: ${siteConfig.name} em ${a.city}`}
              src={mapsEmbedUrl()}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-[360px] w-full rounded-[1.6rem] border-0 sm:h-[460px] lg:h-full lg:min-h-[480px]"
              allowFullScreen
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
