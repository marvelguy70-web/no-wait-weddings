const Hero = () => {
  return (
    <div className="relative w-full overflow-hidden rounded-md">
      <img
        alt="Bride and groom laughing at golden hour on a vineyard terrace"
        className="absolute inset-0 h-full w-full object-cover"
        src="/assets/hero-couple.svg"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/10" />
      <div className="flex flex-col gap-4 pt-16 px-8 pb-10">
        <div className="flex items-center gap-3">
          <img alt="No Wait Weddings logo mark" className="h-8 w-8" src="/assets/logo.svg" />
          <div className="text-xs uppercase tracking-widest text-primary">
            AI-accelerated wedding cinema
          </div>
        </div>
        <div className="font-display text-6xl leading-none text-foreground">
          No Wait Weddings
        </div>
        <div className="font-display text-xl text-primary">
          Same-day clips, same-day videos, same-day everything.
        </div>
        <div className="text-sm text-muted-foreground max-w-1/2">
          The AI rig runs the edit while the cake is still being cut. Vertical posts for Instagram and TikTok,
          horizontal features for YouTube, live broadcast on request — all cinema-graded, all the day you booked it.
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-4">
          <a href="#doors" className="rounded-sm bg-primary px-4 py-2 text-sm text-primary-foreground font-medium">
            Book your day
          </a>
          <a href="#doors" className="rounded-sm border border-input px-4 py-2 text-sm text-foreground">
            Pay for your day
          </a>
        </div>
      </div>
    </div>
  );
};

export default Hero;
