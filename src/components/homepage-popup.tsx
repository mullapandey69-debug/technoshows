import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type PopupContent = {
  enabled: boolean;
  title: string;
  message: string;
  image_url: string | null;
};


export function HomepagePopup() {
  const [popup, setPopup] = useState<PopupContent | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      const { data, error } = await supabase
        .from("homepage_popup")
        .select("enabled,title,message,image_url")
        .eq("id", 1)
        .maybeSingle();
      if (!active || error || !data?.enabled) return;
      if (!data.title?.trim() && !data.message?.trim() && !data.image_url) return;
      setPopup(data);
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!popup) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPopup(null);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [popup]);

  if (!popup) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setPopup(null); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="homepage-popup-title" className="glass glass-sheen relative max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-[28px]">
        <button type="button" onClick={() => setPopup(null)} aria-label="Close announcement" className="glass-btn absolute right-3 top-3 z-10 rounded-full p-2"><X className="h-4 w-4" /></button>
        {popup.image_url && <img src={popup.image_url} alt="" className="max-h-[45vh] w-full object-contain bg-black/20" />}
        <div className="p-6 md:p-7">
          {popup.title && <h2 id="homepage-popup-title" className="pr-8 text-2xl font-extrabold">{popup.title}</h2>}
          {popup.message && <p className={`whitespace-pre-wrap text-sm leading-6 text-foreground/80 ${popup.title ? "mt-3" : ""}`}>{popup.message}</p>}
          <button type="button" onClick={() => setPopup(null)} className="primary-glass mt-6 w-full rounded-full px-5 py-3 text-sm font-semibold">Got it</button>
        </div>
      </section>
    </div>
  );
}
