import { ArrowRight, CalendarPlus, CarFront, Check, Gauge, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/user/lib/utils';
import { useAuth } from '../../auth/AuthContext.jsx';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/accordion.jsx';
import { Badge } from '../components/ui/badge.jsx';
import Reveal from '../components/Reveal.jsx';
import { Button } from '../components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card.jsx';
import { features } from '../content.js';

const steps = [
  {
    icon: UserPlus,
    title: 'Create your account',
    text: 'Sign up with your name, mobile number and a password.',
    ready: true,
  },
  {
    icon: CalendarPlus,
    title: 'Book or drive in',
    text: 'Book a day online, or just visit. The workshop writes down your vehicle and what it needs.',
    ready: true,
  },
  {
    icon: Gauge,
    title: 'Follow your vehicle',
    text: 'Status, parts, bill and payments appear in your account.',
    ready: true,
  },
];

const questions = [
  [
    'What can I do today?',
    'Book a service at a workshop, follow the work on your vehicle, see the bill and what you have paid, and look back at the parts changed on each vehicle. Notifications by message are still being built.',
  ],
  [
    'I left my vehicle without booking. Can I follow it?',
    'Yes. The workshop gives you an 8-letter code when they take your vehicle in. Type it under My jobs and the job appears in your account.',
  ],
  [
    'Why do you ask for my mobile number?',
    'It is what you log in with. Number verification is not available yet, so a job joins your account only when you book online or type the code from the workshop. Nobody sees your records just by knowing your number.',
  ],
  [
    'Can I pay online?',
    'Not yet. You pay at the workshop, and they record it. You can then see every payment and any balance in your account.',
  ],
  ['Is an email address required?', 'No. Email is optional.'],
  [
    'I forgot my password. Can I reset it?',
    'Not yet. Password reset is not available at the moment, so please keep your password somewhere safe.',
  ],
];

const sample = ['Vehicle received', 'Inspection done', 'Repair in progress', 'Ready for pickup'];
// Position of the step shown as "happening now" in the sample.
const current = 2;

// Entrance animation used when the page opens. Add a "delay-*" class to stagger items.
const enter =
  'motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 motion-safe:duration-700 fill-mode-both';
const lift = 'h-full transition duration-300 hover:shadow-lg motion-safe:hover:-translate-y-1.5';

function SectionTitle({ title, text }) {
  return (
    <Reveal className="mx-auto max-w-2xl text-center">
      <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
      <p className="mt-3 text-muted-foreground">{text}</p>
    </Reveal>
  );
}

function SampleStep({ label, index }) {
  const done = index < current;
  const active = index === current;

  return (
    <li
      className="flex items-center gap-3 text-sm motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-left-4 motion-safe:duration-500 fill-mode-both"
      style={{ animationDelay: `${600 + index * 250}ms` }}
    >
      <span
        className={cn(
          'relative flex size-7 items-center justify-center rounded-full border-2 text-muted-foreground',
          done && 'border-primary bg-primary text-white',
          active && 'border-primary font-semibold text-primary',
        )}
      >
        {active && (
          <span
            aria-hidden="true"
            className="absolute -inset-0.5 animate-ping rounded-full border-2 border-primary motion-reduce:hidden"
          />
        )}
        {done ? <Check className="size-4" aria-hidden="true" /> : index + 1}
      </span>
      <span className={cn(active && 'font-semibold', index > current && 'text-muted-foreground')}>{label}</span>
    </li>
  );
}

function Hero() {
  const { user } = useAuth();

  return (
    <section className="bg-brand text-white">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
        <div>
          <h1 className={cn('text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl', enter)}>
            Your vehicle’s service story, in one place
          </h1>
          <p className={cn('mt-5 max-w-xl text-lg text-white/85', enter, 'delay-150')}>
            Book a workshop, follow the work on your vehicle, and keep every bill and payment in one place.
          </p>
          <div className={cn('mt-8 flex flex-wrap gap-3', enter, 'delay-300')}>
            <Button asChild size="lg" className="group bg-white text-black hover:bg-white/90">
              <Link to={user ? '/customer/book' : '/customer/register'}>
                {user ? 'Book a service' : 'Create your account'}
                <ArrowRight aria-hidden="true" className="transition-transform motion-safe:group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/50 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              <Link to="/#how-it-works">How it works</Link>
            </Button>
          </div>
        </div>

        {/* An illustration of the status screen, labelled so it is not read as real data. */}
        <Card className={cn('mx-auto w-full max-w-md text-foreground shadow-2xl', enter, 'delay-300')}>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="flex items-center gap-2">
                <CarFront className="size-5 text-primary" aria-hidden="true" />
                Job status
              </CardTitle>
              <Badge variant="secondary">Sample preview</Badge>
            </div>
            <CardDescription>How you follow a job in your account</CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="space-y-4">
              {sample.map((label, index) => (
                <SampleStep key={label} label={label} index={index} />
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

export default function HomePage() {
  const { user } = useAuth();

  return (
    <>
      <Hero />

      <section id="features" className="scroll-mt-16 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionTitle title="What your account is for" text="Everything about your vehicle’s service, in one place." />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, text, ready }, index) => (
              <Reveal key={title} delay={index * 120}>
                <Card className={cn('group', lift)}>
                  <CardHeader>
                    <span className="mb-2 flex size-11 items-center justify-center rounded-lg bg-secondary text-primary transition duration-300 group-hover:bg-primary group-hover:text-primary-foreground motion-safe:group-hover:scale-110">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <CardTitle>
                      <h3>{title}</h3>
                    </CardTitle>
                    <CardDescription>{text}</CardDescription>
                  </CardHeader>
                  <CardContent className="mt-auto">
                    <Badge variant={ready ? 'default' : 'secondary'}>{ready ? 'Available now' : 'Coming soon'}</Badge>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-16 bg-muted py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionTitle title="How it works" text="Three steps, from sign-up to a finished job." />
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text, ready }, index) => (
              <Reveal as="li" key={title} delay={index * 180} className="group text-center">
                <span className="bg-brand mx-auto flex size-14 items-center justify-center rounded-full text-white transition duration-300 motion-safe:group-hover:scale-110 motion-safe:group-hover:rotate-6">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold">
                  {index + 1}. {title}
                </h3>
                <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">{text}</p>
                <Badge variant={ready ? 'default' : 'outline'} className="mt-3">
                  {ready ? 'Available now' : 'Coming soon'}
                </Badge>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section id="faq" className="scroll-mt-16 py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <SectionTitle title="Questions" text="Straight answers about what works today." />
          <Reveal className="mt-8">
            <Accordion type="single" collapsible>
              {questions.map(([question, answer]) => (
                <AccordionItem key={question} value={question}>
                  <AccordionTrigger className="text-base">{question}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">{answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </section>

      <section className="px-4 pb-20 sm:px-6">
        <Reveal className="bg-brand mx-auto max-w-6xl rounded-2xl px-6 py-12 text-center text-white">
          <h2 className="text-2xl font-bold">{user ? 'Welcome back' : 'Ready to get started?'}</h2>
          <p className="mt-2 text-white/85">
            {user ? 'Your jobs, bills and vehicles are in your account.' : 'Set up your account in about a minute.'}
          </p>
          <Button asChild size="lg" className="mt-6 bg-white text-black hover:bg-white/90">
            <Link to="/customer">{user ? 'Open my account' : 'Sign up'}</Link>
          </Button>
        </Reveal>
      </section>
    </>
  );
}
