import { Hero } from '@/components/nww/Hero';
import { TierShowcase } from '@/components/nww/TierShowcase';
import { AiFeatureSection } from '@/components/nww/AiFeatureSection';
import { TurnaroundTimeline } from '@/components/nww/TurnaroundTimeline';
import { HouseRulesCard } from '@/components/nww/HouseRulesCard';
import { FaqAccordion } from '@/components/nww/FaqAccordion';
import { BookingTabs } from '@/components/nww/BookingTabs';
import { DeliverySection } from '@/components/nww/DeliverySection';
import { ContactStrip } from '@/components/nww/ContactStrip';
import { MadeWithDyad } from '@/components/made-with-dyad';

export const Index = () => {
  return (
    <div className="grid w-full max-w-7xl mx-auto min-h-screen items-center gap-0 pb-8">
      <Hero />
      <TurnaroundTimeline />
      <div id="doors" className="relative">
        <div className="absolute inset-0 pointer-events-none grain-overlay" />
        <BookingTabs />
      </div>
      <TierShowcase />
      <AiFeatureSection />
      <FaqAccordion />
      <HouseRulesCard />
      <DeliverySection />
      <div className="flex items-center justify-between gap-4 p-6 border-t border-border">
        <ContactStrip />
        <div className="text-xs uppercase tracking-widest text-muted-foreground">
          No Wait Weddings — we never make you wait for the footage.
        </div>
        <MadeWithDyad />
      </div>
    </div>
  );
};

export default Index;
