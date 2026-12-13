import React from 'react';

const LandingPage = () => {
  return (
    <div style={{ width: '100%', overflowX: 'hidden' }}>
      {/* Hero Section */}
      <section className="hero-section" style={{ padding: '6rem 2rem', textAlign: 'center', minHeight: '60vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <h1 style={{ fontSize: '3.5rem', fontWeight: 'bold', marginBottom: '1rem', background: 'linear-gradient(to right, #fff, #a5b4fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          IT4T Solutions Pvt Ltd
        </h1>
        <p style={{ fontSize: '1.2rem', maxWidth: '800px', lineHeight: '1.6', color: '#cbd5e1', marginBottom: '2rem' }}>
          Welcome to our travel technology company with over 19 years of experience serving clients across the globe. Our team is dedicated to providing innovative solutions for travel companies, including OTA's, travel agents, tour operators, DMCs, visa processing companies, and more.
        </p>
        <button className="btn-primary" style={{ fontSize: '1.1rem', padding: '1rem 2.5rem', borderRadius: '30px' }} onClick={() => document.getElementById('join-us').scrollIntoView({ behavior: 'smooth' })}>
          Join Us Today
        </button>
      </section>

      {/* Solutions Section */}
      <section style={{ padding: '5rem 2rem', background: 'rgba(0,0,0,0.2)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '2.5rem', textAlign: 'center', marginBottom: '1rem', color: '#fff' }}>World Class Solutions</h2>
          <p style={{ textAlign: 'center', color: '#94a3b8', marginBottom: '3rem', fontSize: '1.1rem' }}>Leading Travel Technology Company</p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            {/* Solution Cards */}
            {[
              { title: 'B2C Booking Engine', desc: 'Highly effective B2C portals are essential for travel companies, providing a seamless platform for customers to explore, book, and manage their travel experiences.', link: 'https://www.it4tsolutions.com/service/b2c-booking-engine/' },
              { title: 'B2B Booking Engine', desc: 'Explore top-tier B2B portals tailored for travel companies to streamline business operations and enhance collaboration within the industry. Distribute your rates to travel agents, with Credit or Deposits.', link: 'https://www.it4tsolutions.com/service/b2b-travel-software-b2b-booking-engine' },
              { title: 'Travel Midoffice', desc: 'Efficiently handle pre and post-booking operations, manage inquiries, leads, and generate quotes seamlessly.', link: 'https://www.it4tsolutions.com/service/travel-backoffice-solution-travel-midoffice-solution/' },
              { title: 'DMC Solution', desc: 'Quote Approval system, robust in-house contracting capabilities, scheduled reporting, and seamless transfer functionalities.', link: 'https://www.it4tsolutions.com/service/travel-dmc-software-solution/' },
              { title: 'xTranet / Nego Contract', desc: 'Add and Manage your own contracts for Hotels, Transfer, Sightseeing, Packages with allocation, markups, seasons', link: 'https://www.it4tsolutions.com/service/extranet-contract-management/' },
              { title: 'Visa Solution', desc: 'We specialize in both the backend processing of visas and the development of customer-facing portals for efficient visa services.', link: 'https://www.it4tsolutions.com/service/b2c-booking-engine/' },
            ].map((sol, idx) => (
              <a key={idx} href={sol.link} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="glass" style={{ padding: '2rem', borderRadius: '16px', height: '100%', transition: 'transform 0.3s', cursor: 'pointer' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-10px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                  <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: '#a5b4fc' }}>{sol.title}</h3>
                  <p style={{ color: '#cbd5e1', lineHeight: '1.5' }}>{sol.desc}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section style={{ padding: '5rem 2rem' }}>
        <div className="glass-card" style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '1.5rem', color: '#fff' }}>About Us</h2>
          <h4 style={{ fontSize: '1.2rem', color: '#a5b4fc', marginBottom: '1rem' }}>IT4T Solutions Creative Works</h4>
          <p style={{ color: '#cbd5e1', lineHeight: '1.7', marginBottom: '2rem', fontSize: '1.1rem' }}>
            We are committed to providing our customers with exceptional service while offering our employees the best training and keeping the prices reasonable.
            As a visionary <a href="https://www.it4tsolutions.com/" target="_blank" rel="noreferrer" style={{ color: '#818cf8' }}>travel technology company</a>, our mission is to transform the travel industry through the development of innovative software solutions that seamlessly integrate creativity, technology, and the essence of travel. We recognize travel as an inherently creative experience, aiming to empower travel businesses, agents, and individuals with state-of-the-art tools that unlock their creative potential, revolutionizing the way people explore, plan, book, and experience travel.
          </p>
          <div style={{ textAlign: 'left', display: 'inline-block', color: '#cbd5e1' }}>
            <p style={{ marginBottom: '1rem', fontWeight: 'bold' }}>Our guiding principles as a creative travel technology company are:</p>
            <ul style={{ listStyleType: 'circle', paddingLeft: '2rem', lineHeight: '1.8' }}>
              <li>Transforming Travel Experience</li>
              <li>Innovation and Disruption</li>
              <li>User-centric Approach</li>
              <li>Seamless Integration and Connectivity</li>
              <li>Data-driven Decision Making</li>
              <li>Security and Privacy</li>
              <li>Scalability and Cost Effectiveness</li>
            </ul>
          </div>

          <div style={{ marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <h3 style={{ fontSize: '1.8rem', color: '#fff', marginBottom: '1rem' }}>Leading Travel Technology Company</h3>
            <p style={{ color: '#cbd5e1', lineHeight: '1.7', marginBottom: '1rem' }}>
              As a globally recognized leader in affordable travel technology software, our mission is to empower the worldwide travel industry through state-of-the-art software solutions that foster innovation, improve efficiency and provide outstanding customer experiences. We are committed to being at the forefront of the travel technology landscape, setting industry benchmarks, and pioneering the development of cutting-edge software solutions that effectively address the distinctive challenges and opportunities within the travel and tourism sector.
            </p>
            <p style={{ color: '#cbd5e1', lineHeight: '1.7' }}>
              We specialize in Travel Portal Software, <a href="https://www.it4tsolutions.com/travel-portal-development/" target="_blank" rel="noreferrer" style={{ color: '#818cf8' }}>Travel Portal Development</a>, and Travel Booking Engine Software. A robust travel portal solution is vital for efficiently managing your travel services across diverse regions of the world. Our team of expert designers and experienced developers is always ready to support your project. As your dedicated travel technology solutions partner, we offer the technological expertise needed to ensure the success of your travel-related endeavors.
            </p>
          </div>
        </div>
      </section>
      {/* Footer */}
      <footer style={{ background: '#0f172a', borderTop: '1px solid rgba(255,255,255,0.1)', padding: '4rem 2rem 2rem', color: '#94a3b8' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '3rem', marginBottom: '3rem' }}>
          <div>
            <h3 style={{ color: '#fff', fontSize: '1.5rem', marginBottom: '1rem' }}>IT4T Solutions Pvt Ltd</h3>
            <p style={{ lineHeight: '1.6' }}>Empowering the worldwide travel industry through state-of-the-art software solutions that foster innovation and improve efficiency.</p>
          </div>
          <div>
            <h4 style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '1rem' }}>Contacts</h4>
            <p style={{ marginBottom: '0.5rem' }}><strong>Email:</strong> info@it4tsolutions.com</p>
            <p style={{ marginBottom: '0.5rem' }}><strong>India Phone:</strong> (+91) 98737-46635 (IN)</p>
            <p><strong>UK Phone:</strong> (+44) 7935 480 688 (UK)</p>
          </div>
          <div>
            <h4 style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '1rem' }}>Locations</h4>
            <p style={{ marginBottom: '1rem', lineHeight: '1.5' }}><strong>India:</strong><br />Tower B, Logix Cyber Park, Sector 62, Noida (DELHI-NCR), Uttar Pradesh 201309</p>
            <p style={{ lineHeight: '1.5' }}><strong>UK:</strong><br />New Malden (Greater London Area), KT3 5NA (UK – United Kingdom)</p>
          </div>
        </div>

      </footer>
    </div>
  );
};

export default LandingPage;
