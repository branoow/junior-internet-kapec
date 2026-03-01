"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function StoreNewPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/create/step/1");
  }, [router]);
  return null;
}
