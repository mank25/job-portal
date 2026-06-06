import React from 'react'

const WhyUs = () => {
  const cards = [
    {
      number: "01",
      title: "More Visibility",
      description:
        "Your listings reach qualified candidates faster. No noise, no irrelevant clicks — just people who are genuinely looking.",
    },
    {
      number: "02",
      title: "Organised Pipeline",
      description:
        "Keep track of every applicant in one place. Review, shortlist, and move candidates through stages without juggling spreadsheets.",
    },
    {
      number: "03",
      title: "Verified Skills",
      description:
        "Candidates list their skills upfront. Filter by what matters to you and spend less time on mismatched applications.",
    },
  ];

  return (
    <section className="py-16 bg-white border-t border-b border-[#DDD9D2]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-10">
          <p className="text-[#C94F2C] text-xs font-medium tracking-widest uppercase mb-2">Why MyJobs</p>
          <h2 className="text-[#1A1917] text-2xl font-bold">Built to make hiring less painful</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {cards.map((card, index) => (
            <div key={index} className="border-t-2 border-[#C94F2C] pt-5">
              <span className="text-[#C94F2C] text-xs font-medium tracking-widest">{card.number}</span>
              <h3 className="text-[#1A1917] text-lg font-semibold mt-2 mb-3">{card.title}</h3>
              <p className="text-[#6B6860] text-sm leading-relaxed">{card.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyUs;
