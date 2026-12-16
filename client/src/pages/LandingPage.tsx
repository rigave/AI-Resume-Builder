import AnnouncementBar from "../components/AnnouncementBar";
import CallToAction from "../components/CallToAction";
import Features from "../components/Features";
import Footer from "../components/Footer";
import Hero from "../components/Hero";
import Navbar from "../components/Navbar";
import Testimonials from "../components/Testimonials";

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-white">
      <AnnouncementBar />
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Testimonials />
        <CallToAction />
      </main>
      <Footer />
    </div>
  );
}
