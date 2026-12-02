"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getMarkupGuest, type MarkupGuest } from "@/lib/markup/guest";
import styles from "./markup/markup.module.css";

export default function MarkupEntry({ href }: { href: string }) {
  const [guest, setGuest] = useState<MarkupGuest>();

  useEffect(() => {
    setGuest(getMarkupGuest());
  }, []);

  return (
    <div className={styles.entry}>
      <Link className="text-link" href={href}>Open live markup</Link>
      {guest ? <span className={styles.guestChip} title="Your display name in live markup"><span aria-hidden="true">{guest.icon}</span> {guest.name}</span> : null}
    </div>
  );
}
