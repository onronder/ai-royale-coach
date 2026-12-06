import { useTranslation } from "react-i18next";
import { Shield, Lock, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

interface TrustBadge {
  icon: React.ReactNode;
  titleKey: string;
  descKey: string;
}

const trustBadges: TrustBadge[] = [
  { icon: <Shield className="h-5 w-5" />, titleKey: "landing.trust.badges.secure.title", descKey: "landing.trust.badges.secure.desc" },
  { icon: <Lock className="h-5 w-5" />, titleKey: "landing.trust.badges.noPassword.title", descKey: "landing.trust.badges.noPassword.desc" },
  { icon: <BarChart3 className="h-5 w-5" />, titleKey: "landing.trust.badges.privacy.title", descKey: "landing.trust.badges.privacy.desc" },
];

export function TrustSection() {
  const { t } = useTranslation();
  const { ref: sectionRef, isVisible } = useScrollAnimation({ threshold: 0.15 });

  return (
    <section ref={sectionRef} className="py-16 bg-gradient-to-b from-card/30 via-background to-card/20 relative overflow-hidden">
      <div className="container mx-auto px-4 relative z-10">
        <div className={cn(
          "flex flex-wrap justify-center gap-4 md:gap-8 transition-all duration-700 ease-out",
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        )}>
          {trustBadges.map((badge) => (
            <div key={badge.titleKey} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-card/30 border border-border/50 transition-colors duration-500 hover:bg-card/50 hover:border-emerald/30">
              <div className="text-emerald">{badge.icon}</div>
              <div>
                <p className="font-rajdhani font-semibold text-sm text-foreground">{t(badge.titleKey)}</p>
                <p className="text-xs text-muted-foreground">{t(badge.descKey)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
