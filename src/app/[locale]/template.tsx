import { PageEnter } from '@/components/motion/PageTransition';

/** Route-change transition: the incoming page fades in from 20 px below. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <PageEnter>{children}</PageEnter>;
}
