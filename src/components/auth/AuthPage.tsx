import { BrandBackground, UILanguageSwitcher, UIText } from '@/ui/components';
import { type ReactNode } from 'react';
import { AuthBrand } from './AuthBrand';

type AuthLayoutProps = {
  children: ReactNode;
};

export const AuthLayout = ({ children }: AuthLayoutProps) => {
  return (
    <main className="min-h-svh">
      <BrandBackground variant="app" className="relative flex min-h-svh flex-row overflow-hidden">
        <div className="relative flex flex-1 px-16 py-8">
          <AuthBrand />
        </div>
        <div className="absolute top-8 right-12 z-10">
          <UILanguageSwitcher />
        </div>
        <section className="relative flex w-1/3 min-w-110 flex-col justify-center border-l border-border bg-card px-12 py-12">
          <div className="mx-auto flex w-full max-w-110 flex-col">{children}</div>
        </section>
      </BrandBackground>
    </main>
  );
};

type AuthPageProps = {
  children: ReactNode;
  topText: string;
  bottomText: string;
  beforeTitle?: ReactNode;
  headingIcon?: ReactNode;
};

export const AuthPage = ({
  children,
  topText,
  bottomText,
  beforeTitle,
  headingIcon,
}: AuthPageProps) => (
  <div className="flex flex-col gap-6">
    {beforeTitle}
    {/* on a phone, rises in like the mobile app's FadeInDown headline */}
    <div className="flex flex-col items-start gap-2">
      {headingIcon}
      <UIText as="h2" size="xl" weight="semibold" className="">
        {topText}
      </UIText>
      <UIText size="sm" color="secondary" className="leading-5">
        {bottomText}
      </UIText>
    </div>
    {children}
  </div>
);
