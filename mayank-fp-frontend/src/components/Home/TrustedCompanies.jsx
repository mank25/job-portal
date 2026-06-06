import React from "react";

const TrustedCompanies = () => {
  const companies = [
    {
      name: "Google",
      logo: "https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg",
    },
    {
      name: "Facebook",
      logo: "https://upload.wikimedia.org/wikipedia/commons/5/51/Facebook_f_logo_%282019%29.svg",
    },
    {
      name: "Amazon",
      logo: "https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg",
    },
    {
      name: "Netflix",
      logo: "https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg",
    },
    {
      name: "Airbnb",
      logo: "https://upload.wikimedia.org/wikipedia/commons/6/69/Airbnb_Logo_Bélo.svg",
    },
    {
      name: "Spotify",
      logo: "https://upload.wikimedia.org/wikipedia/commons/1/19/Spotify_logo_without_text.svg",
    },
    {
      name: "Slack",
      logo: "https://upload.wikimedia.org/wikipedia/commons/7/76/Slack_Icon.png",
    },
    {
      name: "Uber",
      logo: "https://upload.wikimedia.org/wikipedia/commons/c/cc/Uber_logo_2018.png",
    },
  ];

  return (
    <section className="py-14 bg-[#F9F7F4]">
      <div className="max-w-6xl mx-auto px-6">
        <p className="text-center text-[#BEBBB4] text-xs font-medium tracking-widest uppercase mb-8">
          Trusted by teams at
        </p>
        <div className="flex flex-wrap justify-center items-center gap-10">
          {companies.map((company, index) => (
            <div key={index} className="flex items-center justify-center opacity-50 hover:opacity-80 transition">
              <img
                src={company.logo}
                alt={`${company.name} logo`}
                className="h-6 object-contain grayscale"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustedCompanies;
