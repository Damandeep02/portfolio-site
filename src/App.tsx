import Story from "./components/Story";
import Details from "./components/Details";
import Contact from "./components/Contact";
import Remote from "./components/Remote";
import "./App.css";

export default function App() {
  return (
    <>
      <main>
        <Story />
        <Details />
        <Contact />
      </main>
      <Remote />
    </>
  );
}
