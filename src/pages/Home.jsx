import Navbar from "../components/layout/Navbar";
import Hero from "../components/sections/Hero";
import OperationsCommandMode from "../components/sections/ocm/OperationsCommandMode";

export default function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <OperationsCommandMode />
    </>
  );
}
