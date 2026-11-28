import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import {
  GalleryGrid,
  HorizontalGallery,
  type GalleryLabels,
} from '@/components/motion/HorizontalGallery';
import { Reveal } from '@/components/motion/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Section } from '@/components/ui/Section';
import { officePhotos } from '@/content/media';

async function getGalleryData(locale: Locale) {
  const t = await getTranslations({ locale, namespace: 'office' });
  const tu = await getTranslations({ locale, namespace: 'ui' });
  const photos = officePhotos.map((p) => {
    const alt = t(p.captionKey);
    return {
      src: p.src,
      width: p.width,
      height: p.height,
      alt,
      image: (
        <Image
          src={p.src}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 62vw, 85vw"
          className="object-cover"
        />
      ),
    };
  });
  const labels: GalleryLabels = {
    open: tu('openPhoto'),
    close: tu('close'),
    prev: tu('prev'),
    next: tu('next'),
    counter: tu.raw('photoOf') as string,
  };
  return { t, photos, labels };
}

/** Home: horizontal scroll-driven gallery (desktop) / swipe gallery (mobile). */
export async function OfficeGallery({ locale }: { locale: Locale }) {
  const { t, photos, labels } = await getGalleryData(locale);
  return (
    <section id="office" aria-labelledby="office-title" className="relative">
      <HorizontalGallery
        photos={photos}
        labels={labels}
        intro={
          <div>
            <SectionHeading id="office-title" eyebrow={t('eyebrow')} title={t('title')} />
            <Reveal as="p" className="lg:text-body-l mt-6 text-slate-300">
              {t('text')}
            </Reveal>
          </div>
        }
      />
    </section>
  );
}

/** About page: full gallery grid with lightbox. */
export async function OfficeGalleryGrid({ locale }: { locale: Locale }) {
  const { t, photos, labels } = await getGalleryData(locale);
  return (
    <Section id="office" labelledBy="office-title">
      <div className="mb-14 grid gap-8 lg:mb-20 lg:grid-cols-12">
        <SectionHeading
          id="office-title"
          eyebrow={t('eyebrow')}
          title={t('title')}
          className="lg:col-span-7"
        />
        <Reveal as="p" className="text-body-l self-end text-slate-300 lg:col-span-5">
          {t('text')}
        </Reveal>
      </div>
      <GalleryGrid photos={photos} labels={labels} />
    </Section>
  );
}
