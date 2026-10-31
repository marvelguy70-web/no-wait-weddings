import { useEffect, useState } from 'react';
import { getCachedSettings } from '@/lib/nwwConfig';

const ContactStrip = () => {
  const [email, setEmail] = useState('bookings@nowaitweddings.com');
  useEffect(() => {
    getCachedSettings().then((s) => setEmail(s.contactEmail));
  }, []);

  return (
    <div className="flex flex-wrap items-center gap-3 pb-2">
      <a
        href={`mailto:${email}`}
        className="rounded-sm px-3 py-1.5 text-sm text-muted-foreground border-1 border-border bg-popover hover:bg-muted hover:text-foreground"
      >
        Email the studio: {email}
      </a>
      <a
        href="/admin"
        className="rounded-sm px-3 py-1.5 text-sm text-primary border-1 border-border bg-card hover:bg-muted hover:text-foreground"
      >
        Studio control panel
      </a>
    </div>
  );
};

export default ContactStrip;
