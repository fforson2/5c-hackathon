import { Details } from "@/components/Details";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { RegisterForm } from "@/components/RegisterForm";

export default function HomePage() {
  return (
    <main>
      <Hero />
      <Details />
      <RegisterForm />
      <Footer />
    </main>
  );
}
