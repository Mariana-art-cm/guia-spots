export function Header() {
  return (
    <header className="w-full bg-white border-b border-gray-200 px-6 py-3.5 flex items-center justify-between shadow-xs">
      <div className="flex items-center gap-2.5">
        <span className="bg-orange-500 text-white font-bold px-2.5 py-1 rounded-lg text-sm">
          SG
        </span>
        <h1 className="font-bold text-gray-800 text-base sm:text-lg">
          SpotGuide Colaborativo
        </h1>
      </div>

      <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-200">
        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
        En Línea
      </span>
    </header>
  );
}
