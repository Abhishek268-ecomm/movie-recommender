export default function LanguageFilter({ setLanguage }) {
  return (
    <div className="flex items-center gap-3">
      <label className="text-xs font-bold text-white/50 uppercase tracking-widest">Filter Language:</label>
      <select
        onChange={(e) => setLanguage(e.target.value)}
        className="bg-black/40 border border-white/10 rounded-lg text-xs px-3 py-2 text-white focus:outline-none focus:border-red-500 transition cursor-pointer"
      >
        <option value="">All Languages</option>
        <option value="en">English</option>
        <option value="hi">Hindi</option>
        <option value="ta">Tamil</option>
        <option value="te">Telugu</option>
        <option value="ko">Korean</option>
        <option value="ja">Japanese</option>
        <option value="es">Spanish</option>
        <option value="fr">French</option>
      </select>
    </div>
  );
}