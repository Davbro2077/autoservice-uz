"use client";

import { useMemo, useState } from "react";
import type { ServiceItem, SiteContentMap } from "@/lib/types";
import { Header } from "./Header";
import { HeroSection } from "./HeroSection";
import { ServicesSection } from "./ServicesSection";
import { CAR_TIERS, CalculatorSection } from "./CalculatorSection";
import { ProcessAndReviews } from "./ProcessAndReviews";
import { FeedbackSection } from "./FeedbackSection";
import { Footer } from "./Footer";
import { AiAssistantWidget } from "./AiAssistantWidget";

interface AutoServiceSiteProps {
  initialContent: SiteContentMap;
  initialServices: ServiceItem[];
}

export function AutoServiceSite({
  initialContent,
  initialServices,
}: AutoServiceSiteProps) {
  const [activeCategory, setActiveCategory] = useState("Все услуги");
  const [selectedServiceIds, setSelectedServiceIds] = useState<number[]>(() =>
    initialServices.length > 0 ? [initialServices[0].id] : []
  );
  const [selectedTierId, setSelectedTierId] = useState<string>(CAR_TIERS[0].id);

  const toggleService = (id: number) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const tier =
    CAR_TIERS.find((t) => t.id === selectedTierId) ?? CAR_TIERS[0];

  const selectedServices = useMemo(
    () => initialServices.filter((s) => selectedServiceIds.includes(s.id)),
    [initialServices, selectedServiceIds]
  );

  const estimatedUzs = useMemo(() => {
    const raw = selectedServices.reduce((sum, s) => sum + s.priceUzs, 0);
    return Math.round((raw * tier.multiplier) / 5000) * 5000;
  }, [selectedServices, tier.multiplier]);

  const handleApplyToBooking = () => {
    const el = document.getElementById("booking");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#0E1012] text-[#F5F5F2]">
      <Header content={initialContent} />
      <main>
        <HeroSection
          content={initialContent}
          onQuickSelectCategory={(category) => setActiveCategory(category)}
        />
        <ServicesSection
          services={initialServices}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          selectedServiceIds={selectedServiceIds}
          onToggleService={toggleService}
        />
        <CalculatorSection
          services={initialServices}
          selectedServiceIds={selectedServiceIds}
          onToggleService={toggleService}
          selectedTierId={selectedTierId}
          onTierChange={setSelectedTierId}
          onApplyToBooking={handleApplyToBooking}
        />
        <ProcessAndReviews />
        <FeedbackSection
          content={initialContent}
          selectedServiceTitles={selectedServices.map((s) => s.title)}
          estimatedUzs={estimatedUzs}
          source="website"
        />
      </main>
      <Footer content={initialContent} />
      <AiAssistantWidget />
    </div>
  );
}
