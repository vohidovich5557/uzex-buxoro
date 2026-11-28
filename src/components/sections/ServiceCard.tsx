import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { TiltCard } from '@/components/motion/TiltCard';
import { Icon } from '@/components/ui/Icon';
import { serviceNumber, type ServiceDef } from '@/content/services';

export function ServiceCard({
  service,
  locale,
  title,
  text,
  more,
  headingLevel = 'h3',
}: {
  service: ServiceDef;
  locale: Locale;
  title: string;
  text: string;
  more: string;
  headingLevel?: 'h2' | 'h3';
}) {
  const H = headingLevel;
  return (
    <TiltCard>
      <Link
        href={{ pathname: '/xizmatlar/[slug]', params: { slug: service.slug[locale] } }}
        className="group relative flex h-full flex-col p-7 lg:p-8"
      >
        <div className="flex items-start justify-between">
          <span className="icon-draw grid h-16 w-16 place-items-center rounded-full border border-teal-300/40 bg-teal-300/[0.08] text-teal-300">
            <Icon name={service.icon} size={28} />
          </span>
          <span className="nums text-sm font-bold tracking-[0.2em] text-teal-300">
            {serviceNumber(service.id)}
          </span>
        </div>
        <H className="text-h3 mt-8 text-[1.5rem] lg:text-[1.625rem]">{title}</H>
        <p className="mt-3 line-clamp-3 text-slate-300">{text}</p>
        <span className="mt-auto pt-8">
          <span className="ghost-link text-teal-300">
            {more}
            <Icon
              name="ArrowRight"
              size={18}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </span>
        </span>
      </Link>
    </TiltCard>
  );
}
