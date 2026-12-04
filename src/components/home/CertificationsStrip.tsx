function FssaiSeal() {
  return (
    <svg className="w-20 h-10 shrink-0" viewBox="0 0 96 44" fill="none" aria-hidden="true">
      <text
        x="48"
        y="25"
        textAnchor="middle"
        fill="#C59B3E"
        fontSize="24"
        fontWeight="700"
        fontStyle="italic"
        fontFamily="Georgia, serif"
        letterSpacing="1"
      >
        fssai
      </text>
      <path
        d="M14 33C32 37 64 29 82 34"
        stroke="#C59B3E"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M72 10C75 7.5 79 8 80 10.5C77.5 11.8 74.5 11.5 72 10Z"
        stroke="#F6F4EF"
        strokeWidth="1"
      />
    </svg>
  );
}

function ApedaSeal() {
  return (
    <svg className="w-10 h-10 shrink-0" viewBox="0 0 44 44" fill="none" aria-hidden="true">
      <path
        d="M22 6C15 11 12 20 22 33C32 20 29 11 22 6Z"
        stroke="#C59B3E"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M22 12V36"
        stroke="#F6F4EF"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M22 23L15.5 17.5M22 19L28.5 14"
        stroke="#F6F4EF"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M12 37C18 39.5 26 39.5 32 37"
        stroke="#C59B3E"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IsoSeal() {
  return (
    <svg className="w-10 h-10 shrink-0" viewBox="0 0 44 44" fill="none" aria-hidden="true">
      {/* Notched circular quality seal */}
      <circle
        cx="22"
        cy="22"
        r="16.5"
        stroke="#C59B3E"
        strokeWidth="1.3"
        strokeDasharray="3 1.5"
      />
      <circle cx="22" cy="22" r="13" stroke="#F6F4EF" strokeWidth="0.9" strokeOpacity="0.6" />
      <text
        x="22"
        y="25.5"
        textAnchor="middle"
        fill="#C59B3E"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="Georgia, serif"
        letterSpacing="1"
      >
        ISO
      </text>
    </svg>
  );
}

function HaccpSeal() {
  return (
    <svg className="w-10 h-10 shrink-0" viewBox="0 0 44 44" fill="none" aria-hidden="true">
      {/* Laurel-wreath certification badge */}
      <path
        d="M12 29C7.5 23.5 8 15 13 10.5M32 29C36.5 23.5 36 15 31 10.5"
        stroke="#C59B3E"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M10.5 19H8M11 14L8.5 12.5M12.5 24.5L10 25.5M33.5 19H36M33 14L35.5 12.5M31.5 24.5L34 25.5"
        stroke="#F6F4EF"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M15 33.5C19 36 25 36 29 33.5"
        stroke="#C59B3E"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <text
        x="22"
        y="24"
        textAnchor="middle"
        fill="#F6F4EF"
        fontSize="7.5"
        fontWeight="700"
        letterSpacing="0.8"
      >
        HACCP
      </text>
    </svg>
  );
}

function SpicesBoardSeal() {
  return (
    <svg className="w-10 h-10 shrink-0" viewBox="0 0 44 44" fill="none" aria-hidden="true">
      <circle cx="22" cy="22" r="16" stroke="#C59B3E" strokeWidth="1.3" />
      <circle
        cx="22"
        cy="22"
        r="12.2"
        stroke="#F6F4EF"
        strokeWidth="0.8"
        strokeDasharray="2 2"
      />
      <path
        d="M22 13.5C18 17.5 18 24.5 22 30.5C26 24.5 26 17.5 22 13.5Z"
        stroke="#C59B3E"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path d="M22 16.5V30" stroke="#F6F4EF" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

function DubaiUaeSeal() {
  return (
    <svg className="w-10 h-10 shrink-0" viewBox="0 0 44 44" fill="none" aria-hidden="true">
      {/* Angled gold-and-green shield emblem */}
      <path
        d="M22 5.5L35 11.2V21.5C35 29.5 29.5 35.5 22 38.5C14.5 35.5 9 29.5 9 21.5V11.2L22 5.5Z"
        stroke="#C59B3E"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M16 22L20 26L28.5 17"
        stroke="#2B7A30"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22 9.5L31 13.5V21.2"
        stroke="#F6F4EF"
        strokeWidth="0.8"
        strokeOpacity="0.45"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CertificationsStrip() {
  const badges = [
    {
      id: "fssai",
      label: "FSSAI",
      sub: "Food Safety Standards",
      renderSeal: () => <FssaiSeal />,
    },
    {
      id: "apeda",
      label: "APEDA",
      sub: "Export Development Authority",
      renderSeal: () => <ApedaSeal />,
    },
    {
      id: "iso",
      label: "ISO 22000",
      sub: "Food Safety Management",
      renderSeal: () => <IsoSeal />,
    },
    {
      id: "haccp",
      label: "HACCP",
      sub: "Hazard Control Certified",
      renderSeal: () => <HaccpSeal />,
    },
    {
      id: "spices-board",
      label: "SPICES BOARD INDIA",
      sub: "Ministry of Commerce",
      renderSeal: () => <SpicesBoardSeal />,
    },
    {
      id: "dubai-uae",
      label: "DUBAI MUNICIPALITY & UAE COMPLIANT",
      sub: "Port Health & Entry Standards",
      renderSeal: () => <DubaiUaeSeal />,
    },
  ];

  return (
    <section className="relative bg-[#06152D] text-[#F6F4EF] py-14 sm:py-16 lg:py-20 px-4 sm:px-8 lg:px-16 border-y border-[#C59B3E]/30 overflow-hidden">
      {/* Centered Soft Ambient Gold Glow behind heading */}
      <div
        className="ambient-gold-glow absolute top-0 left-1/2 -translate-x-1/2 w-[520px] h-[280px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto relative z-10 border border-[#C59B3E]/30 px-4 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12 space-y-2">
          <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.24em] font-semibold text-[#C59B3E]/90">
            Accreditation Vault
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#F6F4EF]">
            International Trade Compliance &amp; Audits
          </h2>
        </div>

        {/* 6 Frosted Plaques */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className="plaque-frosted rounded-md px-5 py-5 flex items-center gap-4"
            >
              {badge.renderSeal()}
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#F6F4EF] leading-snug">
                  {badge.label}
                </p>
                <p className="text-[10px] text-[#C59B3E]/85 mt-0.5">
                  {badge.sub}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
