import { Package, ShieldCheck, FileCheck, Layers } from "lucide-react";

export function BusinessOverview() {
  const pillars = [
    {
      icon: Package,
      title: "Commodity Specialization",
      description:
        "Focusing our wholesale trade operations on essential agricultural spices including Dry Whole Ginger, Dry Ginger Slices, Nutmeg, and Turmeric for UAE industrial and commercial procurement.",
    },
    {
      icon: Layers,
      title: "Batch Sorting & Lot Quality",
      description:
        "Every commodity lot is reviewed for physical grade uniformity, clean foreign-matter separation, and compliant wholesale packaging before dispatch.",
    },
    {
      icon: FileCheck,
      title: "Trade Documentation & Compliance",
      description:
        "Complete export packaging and trade paperwork provided: Certificate of Origin, Phytosanitary Certificate, Commercial Invoices, and detailed Packing Lists.",
    },
    {
      icon: ShieldCheck,
      title: "Structured Quotation Protocol",
      description:
        "Deterministic multi-line RFQ handling with designated commercial reference numbers, explicit volume pricing, and reliable delivery window schedules.",
    },
  ];

  return (
    <section className="bg-ivory py-20 lg:py-24 border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-xs uppercase tracking-[0.25em] font-semibold text-gold mb-2.5">
            Trade Standards & Capabilities
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-forest">
            A Disciplined Framework for Commercial Foodstuff Trading
          </h2>
          <p className="mt-4 text-sm sm:text-base text-charcoal/75 leading-relaxed">
            We provide wholesale importers, regional distributors, and food processors with
            verified commodity lots backed by orderly commercial documentation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div
                key={idx}
                className="bg-white border border-border p-7 rounded-sm shadow-xs hover:border-gold hover:shadow-md transition-all duration-200 flex flex-col justify-between group"
              >
                <div>
                  <div className="w-12 h-12 rounded-sm bg-forest/10 group-hover:bg-forest flex items-center justify-center text-forest group-hover:text-gold transition-colors mb-6">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-heading text-xl font-bold text-charcoal mb-3 group-hover:text-forest transition-colors">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-charcoal/70 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-border/50 text-[11px] font-semibold uppercase tracking-wider text-gold">
                  Standard Protocol 0{idx + 1}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
