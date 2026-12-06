import { SpotsProvider } from "./Contexts/SpotsProvider";
import { Header } from "./Header/Header";
import { Form } from "./Spots/Form/Form";
import { Map } from "./Spots/Map/Map";
import { List } from "./Spots/List/List";

export default function App() {
  return (
    <SpotsProvider>
      <div className="min-h-screen bg-slate-50 text-slate-800">
        <Header />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-6">
            <Form />
            <Map />
          </div>

          <div className="lg:col-span-7">
            <List />
          </div>
        </main>
      </div>
    </SpotsProvider>
  );
}
