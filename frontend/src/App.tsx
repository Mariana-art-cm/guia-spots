import { Header } from "./Header/Header";
import { SpotsProvider } from "./Contexts/SpotsProvider";
import { Form } from "./Spots/Form/Form";
import { Map } from "./Spots/Map/Map";
import { List } from "./Spots/List/List";

export function App() {
  return (
    <SpotsProvider>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />

        <main className="max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <Form />
          </div>

          <div className="lg:col-span-7 flex flex-col gap-6">
            <List />
          </div>
        </main>
      </div>
    </SpotsProvider>
  );
}

export default App;
