const DELIVERY_NOTES = [
  'Every wedding leaves the studio on two physical deliverables: a custom flash drive and a printed DVD.',
  'The flash drive holds the same-day cinema cuts, vertical platform edits, and any AI series or CGI passes you requested.',
  'The DVD holds the full ceremony broadcast, the feature-length edit, and every one of the revisions you asked for.',
  'They are mailed the day the wedding ends, so the copy arrives before the thank-you notes do.',
];

const DeliverySection = () => {
  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-10 py-12 px-6">
      <div className="relative overflow-hidden rounded-md shadow-xl w-full md:w-1/3">
        <img
          alt="Custom wedding flash drive beside the printed DVD"
          className="block"
          src="/assets/delivery-drive-dvd.jpg"
          style={{ width: '100%' }}
        />
      </div>
      <div className="flex flex-col gap-4 md:flex-1 pb-8">
        <div className="text-xs uppercase tracking-widest text-primary">
          What ships to you
        </div>
        <div className="font-display text-2xl text-foreground leading-tight">
          A flash drive and a DVD, always.
        </div>
        <div className="grid gap-3">
          {DELIVERY_NOTES.map((note) => (
            <div key={note} className="flex items-start gap-3 text-sm text-muted-foreground">
              <span className="text-primary text-xs">◆</span>
              <span>{note}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DeliverySection;
