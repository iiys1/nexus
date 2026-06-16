import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import HeroSection from '../../components/sections/HeroSection';
import ServicesSection from '../../components/sections/ServicesSection';
import HowItWorksSection from '../../components/sections/HowItWorksSection';
import PortfolioSection from '../../components/sections/PortfolioSection';
import ContactSection from '../../components/sections/ContactSection';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-void">
      <Navbar />
      <HeroSection />
      <ServicesSection />
      <HowItWorksSection />
      <PortfolioSection />
      <ContactSection />
      <Footer />
    </div>
  );
}
